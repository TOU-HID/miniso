import { z } from 'zod';

export const createCommentSchema = z.object({
  content: z.string().trim().min(1, 'content is required').max(1000, 'content must be at most 1000 characters'),
});

export const listCommentsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export type CreateCommentInput = z.infer<typeof createCommentSchema>;
export type ListCommentsQuery = z.infer<typeof listCommentsQuerySchema>;
