import { Router } from 'express';
import { requireAuth } from '@/middleware/auth';
import { validate } from '@/middleware/validate';
import { postIdParamsSchema } from '@/utils/validators';
import { toggleLikeHandler } from '@/modules/likes/controller';

const router = Router();

router.post('/:id/like', requireAuth, validate({ params: postIdParamsSchema }), toggleLikeHandler);

export default router;
