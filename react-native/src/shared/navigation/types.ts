export type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
};

export type AppStackParamList = {
  Feed: undefined;
  // Undefined for a new post; passing postId + initialContent switches the screen into
  // edit mode for that post.
  CreatePost: { postId: string; initialContent: string } | undefined;
  PostDetail: { postId: string };
};
