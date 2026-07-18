import { Request, Response } from 'express';
import { sendSuccess } from '@/utils/response';
import * as likesService from '@/modules/likes/service';

export async function toggleLikeHandler(req: Request, res: Response): Promise<void> {
  const result = await likesService.toggleLike(req.params.id, req.userId!);
  sendSuccess(res, result);
}
