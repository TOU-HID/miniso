import { z } from 'zod';

export const createPostSchema = z.object({
  content: z.string().trim().min(1, 'content is required').max(2000, 'content must be at most 2000 characters'),
});

export const listPostsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  username: z.string().trim().min(1).optional(),
});

export type CreatePostInput = z.infer<typeof createPostSchema>;
export type ListPostsQuery = z.infer<typeof listPostsQuerySchema>;
