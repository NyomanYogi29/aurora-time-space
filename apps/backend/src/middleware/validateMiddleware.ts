import { zValidator } from "@hono/zod-validator";
import type { Context, ValidationTargets } from "hono";
import type { ZodError, ZodType } from "zod";
import { ApiError } from "../lib/errors";

export function formatZodError(error: ZodError): Record<string, string[]> {
  const fieldErrors: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const path = issue.path.length > 0 ? issue.path.join(".") : "_root";
    if (!fieldErrors[path]) {
      fieldErrors[path] = [];
    }
    fieldErrors[path].push(issue.message);
  }

  return fieldErrors;
}

export function validate<
  Target extends keyof ValidationTargets,
  T extends ZodType,
>(target: Target, schema: T) {
  return zValidator(target, schema, (result) => {
    if (!result.success) {
      throw new ApiError(
        400,
        "Validation error",
        "VALIDATION_ERROR",
        formatZodError(result.error as unknown as ZodError),
      );
    }
  });
}

/**
 * Reads request data already validated by the `validate()` middleware.
 * Avoids re-running Zod `.parse()` inside handlers when using shared `AuthContext` signatures.
 */
export function getValidated<T>(
  c: Context,
  target: keyof ValidationTargets,
): T {
  return (c.req as unknown as { valid: (t: keyof ValidationTargets) => T }).valid(
    target,
  );
}
