import { apiClient } from '../../../shared/api/client';
import { ApiSuccess } from '../../../shared/api/types';
import { Post } from '../../feed/types';

export async function createPost(content: string): Promise<Post> {
  const res = await apiClient.post<ApiSuccess<Post>>('/posts', { content });
  return res.data.data;
}

export async function getPost(postId: string): Promise<Post> {
  const res = await apiClient.get<ApiSuccess<Post>>(`/posts/${postId}`);
  return res.data.data;
}

export async function updatePost(postId: string, content: string): Promise<Post> {
  const res = await apiClient.patch<ApiSuccess<Post>>(`/posts/${postId}`, { content });
  return res.data.data;
}

export async function deletePost(postId: string): Promise<void> {
  await apiClient.delete(`/posts/${postId}`);
}
