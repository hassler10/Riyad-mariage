const SESSION_COOKIE = "riyad_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8;
const SESSION_MESSAGE = "riyad-mariage-admin-session-v2";

function encodeBase64Url(value: string | Uint8Array) {
  const bytes = typeof value === "string" ? new TextEncoder().encode(value) : value;
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function decodeBase64Url(value: string) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function getSigningKey() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32) return null;

  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

export async function createAdminSessionToken() {
  const key = await getSigningKey();
  if (!key) return null;

  const now = Math.floor(Date.now() / 1000);
  const expiresAt = now + SESSION_TTL_SECONDS;
  const nonce = encodeBase64Url(crypto.getRandomValues(new Uint8Array(18)));
  const payload = `${SESSION_MESSAGE}.${now}.${expiresAt}.${nonce}`;
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));

  return `${encodeBase64Url(payload)}.${encodeBase64Url(new Uint8Array(signature))}`;
}

export async function verifyAdminSessionToken(token: string | undefined) {
  if (!token) return false;

  try {
    const [encodedPayload, encodedSignature] = token.split(".");
    if (!encodedPayload || !encodedSignature) return false;

    const payload = new TextDecoder().decode(decodeBase64Url(encodedPayload));
    const parts = payload.split(".");
    if (parts.length !== 4 || parts[0] !== SESSION_MESSAGE) return false;

    const issuedAt = Number(parts[1]);
    const expiresAt = Number(parts[2]);
    const now = Math.floor(Date.now() / 1000);
    if (!Number.isSafeInteger(issuedAt) || !Number.isSafeInteger(expiresAt)) return false;
    if (issuedAt > now + 60 || expiresAt <= now || expiresAt - issuedAt > SESSION_TTL_SECONDS) return false;

    const key = await getSigningKey();
    if (!key) return false;

    return crypto.subtle.verify(
      "HMAC",
      key,
      decodeBase64Url(encodedSignature),
      new TextEncoder().encode(payload),
    );
  } catch {
    return false;
  }
}

export { SESSION_COOKIE, SESSION_TTL_SECONDS };
