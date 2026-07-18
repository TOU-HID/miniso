import { Request, Response } from 'express';
import { sendSuccess } from '@/utils/response';
import * as authService from '@/modules/auth/service';

export async function signupHandler(req: Request, res: Response): Promise<void> {
  const result = await authService.signup(req.body);
  sendSuccess(res, result, 201);
}

export async function loginHandler(req: Request, res: Response): Promise<void> {
  const result = await authService.login(req.body);
  sendSuccess(res, result);
}

export async function refreshHandler(req: Request, res: Response): Promise<void> {
  const result = await authService.refresh(req.body.refreshToken);
  sendSuccess(res, result);
}

export async function logoutHandler(req: Request, res: Response): Promise<void> {
  await authService.logout(req.body.refreshToken);
  sendSuccess(res, { loggedOut: true });
}

export async function registerPushTokenHandler(req: Request, res: Response): Promise<void> {
  await authService.registerPushToken(req.userId!, req.body.fcmToken);
  sendSuccess(res, { registered: true });
}
