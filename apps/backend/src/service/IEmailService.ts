export type BetterAuthOtpType =
  | "sign-in"
  | "email-verification"
  | "forget-password"
  | "change-email";

export interface SendVerificationOtpEmailInput {
  email: string;
  otp: string;
  type: BetterAuthOtpType;
}

/**
 * Contract for transactional email delivery.
 */
export interface IEmailService {
  sendVerificationOtpEmail(input: SendVerificationOtpEmailInput): Promise<void>;
}
