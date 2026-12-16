import {
  changeEmailWithOtpSchema,
  presignAvatarSchema,
  setInitialPasswordSchema,
  updateProfilePhoneSchema,
} from "@aurora/types";
import { Hono } from "hono";
import { container } from "../container";
import type { IProfileHandler } from "../handler/IProfileHandler";
import type { AuthVariables } from "../middleware/authMiddleware";
import { validate } from "../middleware/validateMiddleware";

export function createProfileRoute(
  handler: IProfileHandler = container.handlers.profile,
) {
  return new Hono<{ Variables: AuthVariables }>()
    .get("/", handler.getMyProfile)
    .patch(
      "/phone",
      validate("json", updateProfilePhoneSchema),
      handler.updateProfilePhone,
    )
    .post("/email/send-otp", handler.sendChangeEmailOtp)
    .post(
      "/email/change",
      validate("json", changeEmailWithOtpSchema),
      handler.changeEmailWithOtp,
    )
    .post(
      "/password/set",
      validate("json", setInitialPasswordSchema),
      handler.setInitialPassword,
    )
    .post(
      "/avatar/presign",
      validate("json", presignAvatarSchema),
      handler.presignProfileAvatar,
    );
}

export const profileRoute = createProfileRoute();
