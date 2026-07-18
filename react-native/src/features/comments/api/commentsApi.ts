import { apiClient } from '@/shared/api/client';
import { ApiSuccess } from '@/shared/api/types';
import { Comment, PaginatedComments } from '@/features/comments/types';

export async function getComments(postId: string, page: number): Promise<PaginatedComments> {
  const res = await apiClient.get<ApiSuccess<PaginatedComments>>(`/posts/${postId}/comments`, {
    params: { page, limit: 20 },
  });
  return res.data.data;
}

export async function addComment(postId: string, content: string): Promise<Comment> {
  const res = await apiClient.post<ApiSuccess<Comment>>(`/posts/${postId}/comment`, { content });
  return res.data.data;
}
