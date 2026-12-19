// This packages is the single source of truth for env variables needs
import { loadRootEnvFiles } from "./utils";

// Fallback for node-based CLI
export const getRuntimeEnv = (): Record<string, string | undefined> =>
  typeof Bun !== "undefined" ? Bun.env : process.env;

// Load .env.* files from root dir
loadRootEnvFiles();

export const getEnvOrDefault = (key: string, defaultValue: string): string => {
  const value = getRuntimeEnv()[key];
  return value && value.trim() !== "" ? value.trim() : defaultValue;
};

export const getEnv = (key: string): string | undefined => {
  const value = getRuntimeEnv()[key];
  return value && value.trim() !== "" ? value.trim() : undefined;
};

export const requireEnv = (key: string): string => {
  const value = getEnv(key);
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

export const getEnvBoolean = (key: string, defaultValue = false): boolean => {
  const value = getEnv(key);
  if (!value) {
    return defaultValue;
  }
  const normalized = value.toLowerCase();
  if (["true", "1", "yes", "on"].includes(normalized)) {
    return true;
  }
  if (["false", "0", "no", "off"].includes(normalized)) {
    return false;
  }
  return defaultValue;
};

export const getEnvNumber = (
  key: string,
  defaultValue?: number,
): number | undefined => {
  const value = getEnv(key);
  if (!value) {
    return defaultValue;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : defaultValue;
};

export const isProduction = (): boolean =>
  getEnvOrDefault("NODE_ENV", "development") === "production";

export const env = Object.freeze({
  NODE_ENV: getEnvOrDefault("NODE_ENV", "development"),
  LOG_LEVEL: getEnvOrDefault("LOG_LEVEL", isProduction() ? "info" : "debug"),
  DATABASE_URL: getEnvOrDefault("DATABASE_URL", ""),
  DIRECT_URL: getEnvOrDefault("DIRECT_URL", ""),
  UPSTASH_REDIS_REST_URL: getEnvOrDefault("UPSTASH_REDIS_REST_URL", ""),
  UPSTASH_REDIS_REST_TOKEN: getEnvOrDefault("UPSTASH_REDIS_REST_TOKEN", ""),
  CORS_ORIGIN: getEnvOrDefault("CORS_ORIGIN", "http://localhost:3000"),
  NEXT_PUBLIC_API_URL: getEnvOrDefault(
    "NEXT_PUBLIC_API_URL",
    "http://localhost:3001",
  ),
  NEXT_PUBLIC_SITE_URL: getEnvOrDefault(
    "NEXT_PUBLIC_SITE_URL",
    "http://localhost:3000",
  ),
  OPENROUTER_API_KEY: getEnvOrDefault("OPENROUTER_API_KEY", ""),
  OPENROUTER_MODEL: getEnvOrDefault(
    "OPENROUTER_MODEL",
    "deepseek/deepseek-v4.1-flash-1017",
  ),
  OPENROUTER_SITE_URL: getEnvOrDefault(
    "OPENROUTER_SITE_URL",
    "http://localhost:3000",
  ),
  OPENROUTER_APP_NAME: getEnvOrDefault(
    "OPENROUTER_APP_NAME",
    "Aurora Time Space",
  ),
  MIDTRANS_SERVER_KEY: getEnvOrDefault("MIDTRANS_SERVER_KEY", ""),
  MIDTRANS_CLIENT_KEY: getEnvOrDefault("MIDTRANS_CLIENT_KEY", ""),
  MIDTRANS_IS_PRODUCTION: getEnvBoolean("MIDTRANS_IS_PRODUCTION", false),
  WHATSAPP_PROVIDER: getEnvOrDefault("WHATSAPP_PROVIDER", "fonnte"),
  WHATSAPP_API_URL: getEnvOrDefault(
    "WHATSAPP_API_URL",
    "https://api.fonnte.com/send",
  ),
  WHATSAPP_API_TOKEN: getEnvOrDefault("WHATSAPP_API_TOKEN", ""),
  WHATSAPP_WEBHOOK_SECRET: getEnvOrDefault("WHATSAPP_WEBHOOK_SECRET", ""),
  WHATSAPP_BOT_NUMBER: getEnvOrDefault("WHATSAPP_BOT_NUMBER", ""),
  RESEND_API_KEY: getEnvOrDefault("RESEND_API_KEY", ""),
  RESEND_FROM_EMAIL: getEnvOrDefault(
    "RESEND_FROM_EMAIL",
    "Aurora Time Space <noreply@auroratimespace.com>",
  ),
  AWS_ACCESS_KEY_ID: getEnvOrDefault("AWS_ACCESS_KEY_ID", ""),
  AWS_SECRET_ACCESS_KEY: getEnvOrDefault("AWS_SECRET_ACCESS_KEY", ""),
  AWS_ENDPOINT_URL_S3: getEnvOrDefault("AWS_ENDPOINT_URL_S3", ""),
  AWS_REGION: getEnvOrDefault("AWS_REGION", "us-east-1"),
  STORAGE_BUCKET: getEnvOrDefault("STORAGE_BUCKET", "uploads"),
  STORAGE_PUBLIC_URL: getEnvOrDefault("STORAGE_PUBLIC_URL", ""),
  MAX_SPACE_IMAGE_SIZE_MB: getEnvNumber("MAX_SPACE_IMAGE_SIZE_MB", 5) ?? 5,
});
