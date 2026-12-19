import type { ErrorHandler, NotFoundHandler } from "hono";
import { ApiError } from "../lib/errors";
import { logger } from "../lib/logger";
import { fail } from "../lib/response";

export const errorHandler: ErrorHandler = (err, c) => {
  if (err instanceof ApiError) {
    return fail(c, err.message, err.status, {
      code: err.code,
      errors: err.errors,
    });
  }

  logger.error(
    {
      err,
      method: c.req.method,
      path: c.req.path,
    },
    "Unhandled server error",
  );
  return fail(c, "Internal server error", 500, { code: "INTERNAL_ERROR" });
};

export const notFoundHandler: NotFoundHandler = (c) => {
  return fail(c, "Route not found", 404, { code: "NOT_FOUND" });
};
