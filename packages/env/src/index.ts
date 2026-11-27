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

export const env = Object.freeze({
  NODE_ENV: getEnvOrDefault("NODE_ENV", "development"),
  DATABASE_URL: getEnvOrDefault("DATABASE_URL", ""),
  DIRECT_URL: getEnvOrDefault("DIRECT_URL", ""),
});
