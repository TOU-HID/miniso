import { apiClient } from '../../../shared/api/client';
import { ApiSuccess } from '../../../shared/api/types';

export interface ToggleLikeResult {
  liked: boolean;
  likeCount: number;
}

export async function toggleLike(postId: string): Promise<ToggleLikeResult> {
  const res = await apiClient.post<ApiSuccess<ToggleLikeResult>>(`/posts/${postId}/like`);
  return res.data.data;
}
