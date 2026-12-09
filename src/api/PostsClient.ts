import { ApiClient, type ApiResponse } from './ApiClient';
import type { NewPost, Post } from './models';

export class PostsClient extends ApiClient {
  create(payload: NewPost): Promise<ApiResponse<Post>> {
    return this.post<Post>('/posts', payload);
  }

  getById(id: number): Promise<ApiResponse<Post>> {
    return this.get<Post>(`/posts/${id}`);
  }
}
