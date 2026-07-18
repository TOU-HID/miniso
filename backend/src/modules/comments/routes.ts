import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { postIdParamsSchema } from '../../utils/validators';
import { addCommentHandler, listCommentsHandler } from './controller';
import { createCommentSchema, listCommentsQuerySchema } from './schema';

const router = Router();

router.use(requireAuth);
router.post('/:id/comment', validate({ params: postIdParamsSchema, body: createCommentSchema }), addCommentHandler);
router.get(
  '/:id/comments',
  validate({ params: postIdParamsSchema, query: listCommentsQuerySchema }),
  listCommentsHandler
);

export default router;
