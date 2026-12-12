import { randomBytes, scryptSync } from "node:crypto";

/**
 * Hashes a plain-text password using Node's scrypt with the exact
 * parameters and `salt:key` format expected by Better Auth (`better-auth/crypto`).
 */
export function hashBetterAuthPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = scryptSync(password.normalize("NFKC"), salt, 64, {
    N: 16384,
    r: 16,
    p: 1,
    maxmem: 128 * 16384 * 16 * 2,
  }).toString("hex");

  return `${salt}:${derivedKey}`;
}
