import { z } from 'zod';

export const objectIdSchema = z.string().regex(/^[a-f0-9]{24}$/i, 'invalid id');

export const postIdParamsSchema = z.object({
  id: objectIdSchema,
});
