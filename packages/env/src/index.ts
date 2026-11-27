import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const getRuntimeEnv = (): Record<string, string | undefined> =>
  typeof Bun !== "undefined" ? Bun.env : process.env;

const parseEnvLine = (rawLine: string): [string, string] | null => {
  const trimmed = rawLine.trim();
  if (!trimmed || trimmed.startsWith("#")) {
    return null;
  }

  const withoutExport = trimmed.startsWith("export ")
    ? trimmed.slice(7).trim()
    : trimmed;

  const eqIndex = withoutExport.indexOf("=");
  if (eqIndex <= 0) {
    return null;
  }

  const key = withoutExport.slice(0, eqIndex).trim();
  let value = withoutExport.slice(eqIndex + 1).trim();

  if (
    value.length >= 2 &&
    ((value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'")))
  ) {
    value = value.slice(1, -1);
  }

  return [key, value];
};

const loadRootEnvFiles = (): void => {
  const packageDir = dirname(fileURLToPath(import.meta.url));
  const rootDir = resolve(packageDir, "../../..");
  const targetEnv = getRuntimeEnv();

  for (const filename of [".env", ".env.local"]) {
    const filePath = resolve(rootDir, filename);
    if (!existsSync(filePath)) {
      continue;
    }

    const content = readFileSync(filePath, "utf8");
    for (const line of content.split(/\r?\n/)) {
      const parsed = parseEnvLine(line);
      if (!parsed) {
        continue;
      }
      const [key, value] = parsed;
      if (targetEnv[key] === undefined) {
        targetEnv[key] = value;
      }
    }
  }
};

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
