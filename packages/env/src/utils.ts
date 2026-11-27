import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { getRuntimeEnv } from ".";

export const parseEnvLine = (rawLine: string): [string, string] | null => {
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

export const loadRootEnvFiles = (): void => {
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
