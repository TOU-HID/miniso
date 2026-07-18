import { Request, Response } from 'express';
import { sendSuccess } from '@/utils/response';
import * as postsService from '@/modules/posts/service';
import { ListPostsQuery } from '@/modules/posts/schema';

export async function createPostHandler(req: Request, res: Response): Promise<void> {
  const post = await postsService.createPost(req.userId!, req.body);
  sendSuccess(res, post, 201);
}

export async function listPostsHandler(req: Request, res: Response): Promise<void> {
  const result = await postsService.listPosts(req.query as unknown as ListPostsQuery, req.userId!);
  sendSuccess(res, result);
}

export async function getPostHandler(req: Request, res: Response): Promise<void> {
  const post = await postsService.getPostById(req.params.id, req.userId!);
  sendSuccess(res, post);
}

export async function updatePostHandler(req: Request, res: Response): Promise<void> {
  const post = await postsService.updatePost(req.params.id, req.userId!, req.body.content);
  sendSuccess(res, post);
}

export async function deletePostHandler(req: Request, res: Response): Promise<void> {
  await postsService.deletePost(req.params.id, req.userId!);
  sendSuccess(res, { id: req.params.id });
}
