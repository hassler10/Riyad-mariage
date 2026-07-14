import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createAdminSessionToken, SESSION_COOKIE, SESSION_TTL_SECONDS } from "@/lib/admin-auth";
import { getClientKey, isAllowedRequestOrigin, readJsonBody, securityErrorResponse } from "@/lib/security";
import { consumeRateLimit, resetRateLimit } from "@/lib/rate-limit";
import { hasAdminPasswordConfigured, hasStrongSessionSecret, verifyAdminPassword } from "@/lib/password";
import { z } from "zod";
import { logAuditEvent, routeFromRequest } from "@/lib/audit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const loginSchema = z.object({ password: z.string().min(1).max(256) }).strict();
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 5;

export async function POST(request: NextRequest) {
  const rateLimitKey = getClientKey(request, "admin-login");

  if (!isAllowedRequestOrigin(request)) {
    await logAuditEvent({ action: "origin_denied", severity: "warning", actorType: "system", route: routeFromRequest(request), message: "Requête de connexion provenant d’une origine refusée" });
    return NextResponse.json({ error: "Origine de requête refusée" }, { status: 403 });
  }

  try {
    const limit = await consumeRateLimit(rateLimitKey, LOGIN_MAX_ATTEMPTS, LOGIN_WINDOW_MS);
    if (!limit.allowed) {
      await logAuditEvent({ action: "rate_limit_blocked", severity: "critical", actorType: "system", route: routeFromRequest(request), message: "Tentatives de connexion bloquées par le limiteur anti-bruteforce" });
      return NextResponse.json(
        { error: "Trop de tentatives. Réessayez plus tard." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
      );
    }

    if (!hasAdminPasswordConfigured() || !hasStrongSessionSecret()) {
      return NextResponse.json(
        { error: "La sécurité administrateur doit être configurée sur le serveur" },
        { status: 503 },
      );
    }

    const body = await readJsonBody<unknown>(request, 16 * 1024);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      await logAuditEvent({ action: "invalid_payload", severity: "warning", actorType: "system", route: routeFromRequest(request), message: "Format de connexion administrateur invalide" });
      return NextResponse.json({ error: "Identifiants invalides" }, { status: 400 });
    }

    if (!(await verifyAdminPassword(parsed.data.password))) {
      await logAuditEvent({ action: "login_failed", severity: "warning", actorType: "system", route: routeFromRequest(request), message: "Échec de connexion administrateur" });
      return NextResponse.json({ error: "Mot de passe administrateur incorrect" }, { status: 401 });
    }

    const token = await createAdminSessionToken();
    if (!token) {
      return NextResponse.json({ error: "Impossible de créer la session administrateur" }, { status: 503 });
    }

    await resetRateLimit(rateLimitKey);
    await logAuditEvent({ action: "login_success", severity: "info", actorType: "admin", route: routeFromRequest(request), message: "Connexion administrateur réussie" });
    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
      priority: "high",
    });

    return NextResponse.json(
      { success: true },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    const securityResponse = securityErrorResponse(error);
    if (securityResponse) return securityResponse;
    console.error("Admin login error:", error);
    return NextResponse.json({ error: "Connexion impossible" }, { status: 503 });
  }
}
