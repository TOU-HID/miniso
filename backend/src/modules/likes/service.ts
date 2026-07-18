import { Like } from '../../models/Like';
import { Post } from '../../models/Post';
import { ApiError } from '../../utils/ApiError';
import { notifyPostActivity } from '../notifications/service';

export interface ToggleLikeResult {
  liked: boolean;
  likeCount: number;
}

export async function toggleLike(postId: string, userId: string): Promise<ToggleLikeResult> {
  const post = await Post.findById(postId);
  if (!post) {
    throw ApiError.notFound('Post not found', 'POST_NOT_FOUND');
  }

  const existing = await Like.findOne({ post: postId, user: userId });

  let liked: boolean;
  if (existing) {
    await existing.deleteOne();
    liked = false;
  } else {
    await Like.create({ post: postId, user: userId });
    liked = true;
  }

  const likeCount = await Like.countDocuments({ post: postId });

  if (liked) {
    void notifyPostActivity({
      postId,
      postAuthorId: post.author.toString(),
      actingUserId: userId,
      type: 'like',
    });
  }

  return { liked, likeCount };
}
