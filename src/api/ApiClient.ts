import type { APIRequestContext, APIResponse } from '@playwright/test';

export interface ApiResponse<T> {
  readonly status: number;
  /**
   * Parsed JSON body. Typed as the success shape; error responses (e.g. 404 -> {}) are not that shape,
   * and a body is only trusted after a schema check.
   */
  readonly body: T;
}

/** Thin typed wrapper over Playwright's APIRequestContext. Paths are relative to the project's baseURL. */
export abstract class ApiClient {
  constructor(private readonly request: APIRequestContext) {}

  protected async get<T>(path: string): Promise<ApiResponse<T>> {
    return this.toApiResponse<T>(await this.request.get(path));
  }

  protected async post<T>(path: string, data: unknown): Promise<ApiResponse<T>> {
    return this.toApiResponse<T>(await this.request.post(path, { data }));
  }

  private async toApiResponse<T>(response: APIResponse): Promise<ApiResponse<T>> {
    const text = await response.text();
    return { status: response.status(), body: (text ? JSON.parse(text) : undefined) as T };
  }
}
