import { Request, Response } from 'express';
import { sendSuccess } from '@/utils/response';
import * as commentsService from '@/modules/comments/service';
import { ListCommentsQuery } from '@/modules/comments/schema';

export async function addCommentHandler(req: Request, res: Response): Promise<void> {
  const comment = await commentsService.addComment(req.params.id, req.userId!, req.body);
  sendSuccess(res, comment, 201);
}

export async function listCommentsHandler(req: Request, res: Response): Promise<void> {
  const result = await commentsService.listComments(req.params.id, req.query as unknown as ListCommentsQuery);
  sendSuccess(res, result);
}
