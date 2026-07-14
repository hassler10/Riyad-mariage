import type { NextRequest } from "next/server";

export const MAX_JSON_BODY_BYTES = 6 * 1024 * 1024;
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

export class HttpSecurityError extends Error {
  constructor(
    message: string,
    public readonly status: 400 | 413 | 415 = 400,
  ) {
    super(message);
    this.name = "HttpSecurityError";
  }
}

export async function readJsonBody<T>(request: NextRequest, maxBytes = MAX_JSON_BODY_BYTES): Promise<T> {
  const contentType = request.headers.get("content-type")?.toLowerCase() || "";
  if (!contentType.startsWith("application/json")) {
    throw new HttpSecurityError("Le format de la requête doit être JSON", 415);
  }

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    throw new HttpSecurityError("La requête est trop volumineuse", 413);
  }

  const rawBody = await request.text();
  if (new TextEncoder().encode(rawBody).byteLength > maxBytes) {
    throw new HttpSecurityError("La requête est trop volumineuse", 413);
  }

  try {
    return JSON.parse(rawBody) as T;
  } catch {
    throw new HttpSecurityError("Le contenu JSON est invalide", 400);
  }
}

export function securityErrorResponse(error: unknown) {
  if (error instanceof HttpSecurityError) {
    return Response.json({ error: error.message }, { status: error.status });
  }
  return null;
}

export function isSafeImageDataUrl(value: unknown, maxBytes = MAX_IMAGE_BYTES): value is string {
  if (typeof value !== "string" || value.length === 0) return false;

  const match = value.match(/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/);
  if (!match) return false;

  const payload = match[2];
  const padding = payload.endsWith("==") ? 2 : payload.endsWith("=") ? 1 : 0;
  const decodedBytes = Math.floor((payload.length * 3) / 4) - padding;
  return decodedBytes > 0 && decodedBytes <= maxBytes;
}

export function isAllowedRequestOrigin(request: NextRequest): boolean {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite === "cross-site") return false;

  const expectedHost = (
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() || request.headers.get("host") || ""
  ).toLowerCase();

  const origin = request.headers.get("origin");
  if (origin) {
    try {
      return new URL(origin).host.toLowerCase() === expectedHost;
    } catch {
      return false;
    }
  }

  const referer = request.headers.get("referer");
  if (referer) {
    try {
      return new URL(referer).host.toLowerCase() === expectedHost;
    } catch {
      return false;
    }
  }

  // SameSite cookies remain the second CSRF protection layer for clients
  // that do not send Origin or Referer (native clients, health checks, etc.).
  return true;
}

export function getClientKey(request: NextRequest, scope: string) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const realIp = request.headers.get("x-real-ip")?.trim();
  const address = realIp || forwarded || "unknown-client";
  return `${scope}:${address}`.slice(0, 180);
}
