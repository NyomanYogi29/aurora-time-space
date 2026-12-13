import {
  changeEmailWithOtpSchema,
  presignAvatarSchema,
  setInitialPasswordSchema,
  updateProfilePhoneSchema,
} from "@aurora/types";
import { Hono } from "hono";
import {
  changeEmailWithOtp,
  getMyProfile,
  presignProfileAvatar,
  sendChangeEmailOtp,
  setInitialPassword,
  updateProfilePhone,
} from "../handler/profile.handler";
import type { AuthVariables } from "../middleware/authMiddleware";
import { validate } from "../middleware/validateMiddleware";

export const profileRoute = new Hono<{ Variables: AuthVariables }>()
  .get("/", getMyProfile)
  .patch("/phone", validate("json", updateProfilePhoneSchema), updateProfilePhone)
  .post("/email/send-otp", sendChangeEmailOtp)
  .post(
    "/email/change",
    validate("json", changeEmailWithOtpSchema),
    changeEmailWithOtp,
  )
  .post(
    "/password/set",
    validate("json", setInitialPasswordSchema),
    setInitialPassword,
  )
  .post(
    "/avatar/presign",
    validate("json", presignAvatarSchema),
    presignProfileAvatar,
  );
