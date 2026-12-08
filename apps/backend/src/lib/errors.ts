import type { ContentfulStatusCode } from "hono/utils/http-status";

export class ApiError extends Error {
  constructor(
    public status: ContentfulStatusCode,
    message: string,
    public code?: string,
    public errors?: Record<string, string[]>,
  ) {
    super(message);
  }
}
