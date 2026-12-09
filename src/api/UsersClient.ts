import { ApiClient, type ApiResponse } from './ApiClient';
import type { User } from './models';

export class UsersClient extends ApiClient {
  getById(id: number): Promise<ApiResponse<User>> {
    return this.get<User>(`/users/${id}`);
  }
}
