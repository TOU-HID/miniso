import { Router } from 'express';
import { requireAuth } from '@/middleware/auth';
import { validate } from '@/middleware/validate';
import { postIdParamsSchema } from '@/utils/validators';
import { createPostHandler, deletePostHandler, getPostHandler, listPostsHandler, updatePostHandler } from '@/modules/posts/controller';
import { createPostSchema, listPostsQuerySchema } from '@/modules/posts/schema';

const router = Router();

router.use(requireAuth);
router.post('/', validate({ body: createPostSchema }), createPostHandler);
router.get('/', validate({ query: listPostsQuerySchema }), listPostsHandler);
router.get('/:id', validate({ params: postIdParamsSchema }), getPostHandler);
// Reuses createPostSchema for the body — same "content" shape/constraints as creating a post.
router.patch('/:id', validate({ params: postIdParamsSchema, body: createPostSchema }), updatePostHandler);
router.delete('/:id', validate({ params: postIdParamsSchema }), deletePostHandler);

export default router;
