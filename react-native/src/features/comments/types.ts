export interface Comment {
  id: string;
  content: string;
  author: { id: string; username: string };
  createdAt: string;
}

export interface PaginatedComments {
  comments: Comment[];
  page: number;
  limit: number;
  hasMore: boolean;
}
