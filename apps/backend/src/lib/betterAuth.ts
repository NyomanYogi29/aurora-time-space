import { prisma } from "@aurora/database";
import { getEnv, getEnvOrDefault, requireEnv } from "@aurora/env";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { emailOTP, phoneNumber } from "better-auth/plugins";

const googleClientId = getEnv("GOOGLE_CLIENT_ID");
const googleClientSecret = getEnv("GOOGLE_CLIENT_SECRET");
const corsOrigin = getEnvOrDefault("CORS_ORIGIN", "http://localhost:3000");

export const auth = betterAuth({
  secret: requireEnv("BETTER_AUTH_SECRET"),
  baseURL: getEnvOrDefault("BETTER_AUTH_URL", "http://localhost:3001"),
  trustedOrigins: [corsOrigin],
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: false,
  },
  plugins: [
    emailOTP({
      overrideDefaultEmailVerification: true,
      async sendVerificationOTP({ email, otp, type }) {
        // Development transport: log OTP to backend console until SMTP/Resend is configured.
        console.info(
          `[Better Auth OTP] type=${type} email=${email} otp=${otp}`,
        );
      },
    }),
  ],
  ...(googleClientId && googleClientSecret
    ? {
        socialProviders: {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        },
      }
    : {}),
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "USER",
        input: false,
      },
      phoneNumber: {
        type: "string",
        required: false,
        input: false,
      },
      whatsappVerified: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },
});
