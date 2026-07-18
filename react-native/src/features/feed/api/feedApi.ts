import { apiClient } from '../../../shared/api/client';
import { ApiSuccess } from '../../../shared/api/types';
import { PaginatedPosts } from '../types';

export interface GetPostsParams {
  page: number;
  limit?: number;
  username?: string;
}

export async function getPosts(params: GetPostsParams): Promise<PaginatedPosts> {
  const res = await apiClient.get<ApiSuccess<PaginatedPosts>>('/posts', { params });
  return res.data.data;
}
