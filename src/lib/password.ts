import { scrypt as scryptCallback, timingSafeEqual } from "node:crypto";

const KEY_LENGTH = 64;
const SCRYPT_OPTIONS = { N: 16384, r: 8, p: 1 } as const;

function deriveKey(password: string, salt: Buffer) {
  return new Promise<Buffer>((resolve, reject) => {
    scryptCallback(password, salt, KEY_LENGTH, SCRYPT_OPTIONS, (error, derived) => {
      if (error) reject(error);
      else resolve(derived as Buffer);
    });
  });
}

function decodeBase64Url(value: string) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  return Buffer.from(padded, "base64");
}

export async function verifyAdminPassword(password: string) {
  const configuredHash = process.env.ADMIN_PASSWORD_HASH;
  if (!configuredHash?.startsWith("scrypt$")) return false;

  const [, saltEncoded, expectedEncoded] = configuredHash.split("$");
  if (!saltEncoded || !expectedEncoded) return false;

  try {
    const derived = await deriveKey(password, decodeBase64Url(saltEncoded));
    const expected = decodeBase64Url(expectedEncoded);
    return expected.length === derived.length && timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function hasAdminPasswordConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD_HASH?.startsWith("scrypt$"));
}

export function hasStrongSessionSecret() {
  return Boolean(process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.length >= 32);
}
