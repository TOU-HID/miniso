export interface Post {
  id: string;
  content: string;
  author: { id: string; username: string };
  createdAt: string;
  likeCount: number;
  commentCount: number;
  likedByMe: boolean;
}

export interface PaginatedPosts {
  posts: Post[];
  page: number;
  limit: number;
  hasMore: boolean;
}
