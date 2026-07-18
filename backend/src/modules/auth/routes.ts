import { Router } from 'express';
import { requireAuth } from '@/middleware/auth';
import { authRateLimiter } from '@/middleware/rateLimiter';
import { validate } from '@/middleware/validate';
import {
  loginHandler,
  logoutHandler,
  refreshHandler,
  registerPushTokenHandler,
  signupHandler,
} from '@/modules/auth/controller';
import { loginSchema, logoutSchema, pushTokenSchema, refreshSchema, signupSchema } from '@/modules/auth/schema';

const router = Router();

router.post('/signup', authRateLimiter, validate({ body: signupSchema }), signupHandler);
router.post('/login', authRateLimiter, validate({ body: loginSchema }), loginHandler);
router.post('/refresh', authRateLimiter, validate({ body: refreshSchema }), refreshHandler);
router.post('/logout', requireAuth, validate({ body: logoutSchema }), logoutHandler);
router.post('/push-token', requireAuth, validate({ body: pushTokenSchema }), registerPushTokenHandler);

export default router;
