import { env, isProduction } from "@aurora/env";
import { Resend } from "resend";
import { logger } from "../lib/logger";
import type {
  BetterAuthOtpType,
  IEmailService,
  SendVerificationOtpEmailInput,
} from "./IEmailService";

export type { BetterAuthOtpType, SendVerificationOtpEmailInput };

let resendClient: Resend | null = null;

function getResendClient(apiKey: string): Resend {
  if (!resendClient) {
    resendClient = new Resend(apiKey);
  }
  return resendClient;
}

function getOtpCopy(type: BetterAuthOtpType) {
  switch (type) {
    case "email-verification":
      return {
        subject: "Kode Verifikasi Email — Aurora Time Space",
        heading: "Verifikasi Alamat Email Anda",
        intro:
          "Gunakan kode OTP berikut untuk memverifikasi alamat email akun Aurora Time Space Anda:",
      };
    case "forget-password":
      return {
        subject: "Kode Reset Password — Aurora Time Space",
        heading: "Reset Password Akun Anda",
        intro:
          "Kami menerima permintaan reset password. Gunakan kode OTP berikut untuk melanjutkan:",
      };
    case "change-email":
      return {
        subject: "Kode Konfirmasi Ubah Email — Aurora Time Space",
        heading: "Konfirmasi Perubahan Alamat Email",
        intro:
          "Gunakan kode OTP berikut untuk mengonfirmasi perubahan alamat email akun Aurora Time Space Anda:",
      };
    case "sign-in":
    default:
      return {
        subject: "Kode Masuk (OTP) — Aurora Time Space",
        heading: "Masuk ke Aurora Time Space",
        intro:
          "Gunakan kode OTP berikut untuk masuk ke akun Aurora Time Space Anda:",
      };
  }
}

function buildOtpEmailContent({
  otp,
  type,
}: Pick<SendVerificationOtpEmailInput, "otp" | "type">) {
  const copy = getOtpCopy(type);

  const text = [
    copy.heading,
    "",
    copy.intro,
    "",
    `Kode OTP: ${otp}`,
    "",
    "Kode ini berlaku selama 5 menit. Jangan bagikan kode ini kepada siapa pun.",
    "Jika Anda tidak merasa melakukan permintaan ini, silakan abaikan email ini.",
    "",
    "— Aurora Time Space",
  ].join("\n");

  const html = `
<!DOCTYPE html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${copy.subject}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#FAFAFA;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1F2328;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:480px;background-color:#FFFFFF;border:1px solid #EAECEF;border-radius:12px;overflow:hidden;">
            <tr>
              <td style="padding:24px 28px;border-bottom:1px solid #EAECEF;">
                <div style="font-size:16px;font-weight:700;color:#1F2328;letter-spacing:-0.01em;">
                  Aurora Time Space
                </div>
              </td>
            </tr>
            <tr>
              <td style="padding:28px;">
                <h1 style="margin:0 0 12px;font-size:20px;font-weight:700;color:#1F2328;">
                  ${copy.heading}
                </h1>
                <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#57606A;">
                  ${copy.intro}
                </p>
                <div style="margin:0 0 20px;padding:16px;background-color:#FFF7F4;border:1px solid #F28B66;border-radius:8px;text-align:center;">
                  <span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:28px;font-weight:700;letter-spacing:0.25em;color:#D95D39;">
                    ${otp}
                  </span>
                </div>
                <p style="margin:0 0 8px;font-size:13px;line-height:1.5;color:#57606A;">
                  Kode ini berlaku selama <strong>5 menit</strong>. Demi keamanan akun Anda, jangan bagikan kode ini kepada siapa pun.
                </p>
                <p style="margin:0;font-size:12px;line-height:1.5;color:#8C959F;">
                  Jika Anda tidak merasa melakukan permintaan ini, abaikan saja email ini.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`.trim();

  return {
    subject: copy.subject,
    html,
    text,
  };
}

/**
 * Transactional email service backed by Resend.
 */
export class EmailService implements IEmailService {
  async sendVerificationOtpEmail({
    email,
    otp,
    type,
  }: SendVerificationOtpEmailInput): Promise<void> {
    const production = isProduction();

    if (production && (!env.RESEND_API_KEY || !env.RESEND_FROM_EMAIL)) {
      const message =
        "Konfigurasi Resend tidak lengkap: RESEND_API_KEY dan RESEND_FROM_EMAIL wajib diisi pada production.";
      logger.error({ service: "email" }, message);
      throw new Error(message);
    }

    if (!env.RESEND_API_KEY) {
      logger.info(
        { type, email, otp },
        "Better Auth OTP generated (console fallback)",
      );
      return;
    }

    const resend = getResendClient(env.RESEND_API_KEY);
    const { subject, html, text } = buildOtpEmailContent({ otp, type });

    const { error } = await resend.emails.send({
      from: env.RESEND_FROM_EMAIL,
      to: email,
      subject,
      html,
      text,
    });

    if (error) {
      logger.error({ err: error, type }, "Resend email send failed");
      throw new Error(error.message || "Gagal mengirim email OTP via Resend.");
    }
  }
}

export const emailService: IEmailService = new EmailService();
