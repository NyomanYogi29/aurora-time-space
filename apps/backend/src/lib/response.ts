import type { Context } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import type {
  ApiErrorResponse,
  ApiSuccessResponse,
  Pagination,
} from "@aurora/types";

export function ok<T>(
  c: Context,
  data: T,
  message = "OK",
  status: ContentfulStatusCode = 200,
  pagination?: Pagination,
) {
  const body: ApiSuccessResponse<T> = {
    success: true,
    message,
    data,
    ...(pagination ? { pagination } : {}),
  };
  return c.json(body, status);
}

export function fail<T>(
  c: Context,
  message: string,
  status: ContentfulStatusCode = 400,
  options?: {
    code?: string;
    errors?: Record<string, string[]>;
  },
) {
  const body: ApiErrorResponse = {
    success: false,
    message,
    ...(options?.code ? { code: options.code } : {}),
    ...(options?.errors ? { errors: options.errors } : {}),
  };
  return c.json(body, status);
}
