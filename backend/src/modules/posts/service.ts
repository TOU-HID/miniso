import { Types } from 'mongoose';
import { Post } from '../../models/Post';
import { Like } from '../../models/Like';
import { Comment } from '../../models/Comment';
import { User } from '../../models/User';
import { ApiError } from '../../utils/ApiError';
import { escapeRegExp } from '../../utils/regex';
import { CreatePostInput, ListPostsQuery } from './schema';

export interface PostDTO {
  id: string;
  content: string;
  author: { id: string; username: string };
  createdAt: Date;
  likeCount: number;
  commentCount: number;
  likedByMe: boolean;
}

export async function createPost(authorId: string, input: CreatePostInput): Promise<PostDTO> {
  const post = await Post.create({ author: authorId, content: input.content });
  const author = await User.findById(authorId);
  if (!author) {
    throw ApiError.notFound('Author not found', 'USER_NOT_FOUND');
  }

  return {
    id: post.id,
    content: post.content,
    author: { id: author.id, username: author.username },
    createdAt: post.createdAt,
    likeCount: 0,
    commentCount: 0,
    likedByMe: false,
  };
}

async function buildPostDTO(params: {
  id: Types.ObjectId;
  content: string;
  authorId: Types.ObjectId;
  authorUsername: string;
  createdAt: Date;
  requestingUserId: string;
}): Promise<PostDTO> {
  const { id, content, authorId, authorUsername, createdAt, requestingUserId } = params;

  const [likeCount, likedByMe, commentCount] = await Promise.all([
    Like.countDocuments({ post: id }),
    Like.exists({ post: id, user: requestingUserId }),
    Comment.countDocuments({ post: id }),
  ]);

  return {
    id: id.toString(),
    content,
    author: { id: authorId.toString(), username: authorUsername },
    createdAt,
    likeCount,
    commentCount,
    likedByMe: Boolean(likedByMe),
  };
}

// Used to open a specific post straight from a push notification (like/comment), where the
// mobile app may not have that post in any already-loaded feed page.
export async function getPostById(postId: string, requestingUserId: string): Promise<PostDTO> {
  const post = await Post.findById(postId)
    .populate<{ author: { _id: Types.ObjectId; username: string } }>('author', 'username')
    .lean();

  if (!post) {
    throw ApiError.notFound('Post not found', 'POST_NOT_FOUND');
  }

  return buildPostDTO({
    id: post._id,
    content: post.content,
    authorId: post.author._id,
    authorUsername: post.author.username,
    createdAt: post.createdAt,
    requestingUserId,
  });
}

export async function updatePost(postId: string, authorId: string, content: string): Promise<PostDTO> {
  const post = await Post.findById(postId);
  if (!post) {
    throw ApiError.notFound('Post not found', 'POST_NOT_FOUND');
  }
  if (post.author.toString() !== authorId) {
    throw ApiError.forbidden('You can only edit your own posts', 'NOT_POST_AUTHOR');
  }

  post.content = content;
  await post.save();

  const author = await User.findById(authorId).select('username').lean();
  if (!author) {
    throw ApiError.notFound('Author not found', 'USER_NOT_FOUND');
  }

  return buildPostDTO({
    id: post._id,
    content: post.content,
    authorId: new Types.ObjectId(authorId),
    authorUsername: author.username,
    createdAt: post.createdAt,
    requestingUserId: authorId,
  });
}

export async function deletePost(postId: string, authorId: string): Promise<void> {
  const post = await Post.findById(postId);
  if (!post) {
    throw ApiError.notFound('Post not found', 'POST_NOT_FOUND');
  }
  if (post.author.toString() !== authorId) {
    throw ApiError.forbidden('You can only delete your own posts', 'NOT_POST_AUTHOR');
  }

  // Cascade — comments/likes referencing this post would otherwise be orphaned.
  await Promise.all([Like.deleteMany({ post: postId }), Comment.deleteMany({ post: postId })]);
  await post.deleteOne();
}

export async function listPosts(
  query: ListPostsQuery,
  requestingUserId: string
): Promise<{ posts: PostDTO[]; page: number; limit: number; hasMore: boolean }> {
  const { page, limit, username } = query;

  const filter: Record<string, unknown> = {};
  if (username) {
    // Case-insensitive substring match — "ali" matches "Alice", "kalia", "MALIK", etc.
    // Posts from every matching user are returned, not just the first/exact match.
    const matchingAuthors = await User.find({ username: { $regex: escapeRegExp(username), $options: 'i' } })
      .select('_id')
      .lean();

    if (matchingAuthors.length === 0) {
      return { posts: [], page, limit, hasMore: false };
    }
    filter.author = { $in: matchingAuthors.map((author) => author._id) };
  }

  // Fetch one extra document to know whether there's a next page, without a separate count query.
  const rawPosts = await Post.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit + 1)
    .populate<{ author: { _id: Types.ObjectId; username: string } }>('author', 'username')
    .lean();

  const hasMore = rawPosts.length > limit;
  const pagePosts = rawPosts.slice(0, limit);
  const postIds = pagePosts.map((p) => p._id);

  const requestingUserObjectId = new Types.ObjectId(requestingUserId);

  const [likeAgg, commentAgg] = await Promise.all([
    Like.aggregate([
      { $match: { post: { $in: postIds } } },
      {
        $group: {
          _id: '$post',
          count: { $sum: 1 },
          likedByMe: { $sum: { $cond: [{ $eq: ['$user', requestingUserObjectId] }, 1, 0] } },
        },
      },
    ]),
    Comment.aggregate([{ $match: { post: { $in: postIds } } }, { $group: { _id: '$post', count: { $sum: 1 } } }]),
  ]);

  const likeMap = new Map(likeAgg.map((entry) => [entry._id.toString(), entry]));
  const commentMap = new Map(commentAgg.map((entry) => [entry._id.toString(), entry.count as number]));

  const posts: PostDTO[] = pagePosts.map((post) => {
    const likeEntry = likeMap.get(post._id.toString());
    return {
      id: post._id.toString(),
      content: post.content,
      author: { id: post.author._id.toString(), username: post.author.username },
      createdAt: post.createdAt,
      likeCount: likeEntry?.count ?? 0,
      commentCount: commentMap.get(post._id.toString()) ?? 0,
      likedByMe: Boolean(likeEntry?.likedByMe),
    };
  });

  return { posts, page, limit, hasMore };
}
