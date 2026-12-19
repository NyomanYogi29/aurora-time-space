import type { Context } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import type {
  ApiErrorResponse,
  ApiSuccessResponse,
  Meta,
  Pagination,
} from "@aurora/types";
import { resolveRequestId } from "../middleware/requestLoggerMiddleware";

function buildMeta(c: Context, pagination?: Pagination): Meta {
  const requestId = resolveRequestId(c);
  return {
    request_id: requestId,
    timestamp: new Date().toISOString(),
    ...(pagination ? { pagination } : {}),
  };
}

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
    meta: buildMeta(c, pagination),
  };
  return c.json(body, status);
}

export function fail(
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
    meta: buildMeta(c),
  };
  return c.json(body, status);
}
