import { Types } from 'mongoose';
import { Comment } from '@/models/Comment';
import { Post } from '@/models/Post';
import { User } from '@/models/User';
import { ApiError } from '@/utils/ApiError';
import { notifyPostActivity } from '@/modules/notifications/service';
import { CreateCommentInput, ListCommentsQuery } from '@/modules/comments/schema';

export interface CommentDTO {
  id: string;
  content: string;
  author: { id: string; username: string };
  createdAt: Date;
}

export async function addComment(
  postId: string,
  authorId: string,
  input: CreateCommentInput
): Promise<CommentDTO> {
  const post = await Post.findById(postId);
  if (!post) {
    throw ApiError.notFound('Post not found', 'POST_NOT_FOUND');
  }

  const [comment, author] = await Promise.all([
    Comment.create({ post: postId, author: authorId, content: input.content }),
    User.findById(authorId),
  ]);

  if (!author) {
    throw ApiError.notFound('Author not found', 'USER_NOT_FOUND');
  }

  void notifyPostActivity({
    postId,
    postAuthorId: post.author.toString(),
    actingUserId: authorId,
    type: 'comment',
  });

  return {
    id: comment.id,
    content: comment.content,
    author: { id: author.id, username: author.username },
    createdAt: comment.createdAt,
  };
}

export async function listComments(
  postId: string,
  query: ListCommentsQuery
): Promise<{ comments: CommentDTO[]; page: number; limit: number; hasMore: boolean }> {
  const post = await Post.findById(postId);
  if (!post) {
    throw ApiError.notFound('Post not found', 'POST_NOT_FOUND');
  }

  const { page, limit } = query;

  const rawComments = await Comment.find({ post: postId })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit + 1)
    .populate<{ author: { _id: Types.ObjectId; username: string } }>('author', 'username')
    .lean();

  const hasMore = rawComments.length > limit;
  const pageComments = rawComments.slice(0, limit);

  const comments: CommentDTO[] = pageComments.map((comment) => ({
    id: comment._id.toString(),
    content: comment.content,
    author: { id: comment.author._id.toString(), username: comment.author.username },
    createdAt: comment.createdAt,
  }));

  return { comments, page, limit, hasMore };
}
