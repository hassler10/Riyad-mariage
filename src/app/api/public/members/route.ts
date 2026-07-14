import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { members } from "@/db/schema";
import { consumeRateLimit } from "@/lib/rate-limit";
import { getClientKey, isAllowedRequestOrigin, readJsonBody, securityErrorResponse } from "@/lib/security";
import { publicMemberInputSchema, validationMessage } from "@/lib/validation";
import { logAuditEvent, routeFromRequest } from "@/lib/audit";

const REGISTRATION_WINDOW_MS = 60 * 60 * 1000;
const REGISTRATION_MAX_ATTEMPTS = 8;

export async function POST(request: NextRequest) {
  if (!isAllowedRequestOrigin(request)) {
    await logAuditEvent({ action: "origin_denied", severity: "warning", actorType: "system", route: routeFromRequest(request), message: "Inscription publique provenant d’une origine refusée" });
    return NextResponse.json({ error: "Origine de requête refusée" }, { status: 403 });
  }

  const rateLimitKey = getClientKey(request, "public-registration");

  try {
    const limit = await consumeRateLimit(rateLimitKey, REGISTRATION_MAX_ATTEMPTS, REGISTRATION_WINDOW_MS);
    if (!limit.allowed) {
      await logAuditEvent({ action: "rate_limit_blocked", severity: "critical", actorType: "system", route: routeFromRequest(request), message: "Inscriptions publiques bloquées par le limiteur anti-spam" });
      return NextResponse.json(
        { error: "Trop de demandes depuis cette connexion. Réessayez plus tard." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
      );
    }

    const parsed = publicMemberInputSchema.safeParse(await readJsonBody<unknown>(request));
    if (!parsed.success) {
      await logAuditEvent({ action: "invalid_payload", severity: "warning", actorType: "public", route: routeFromRequest(request), message: "Données d’inscription publique invalides" });
      return NextResponse.json({ error: validationMessage(parsed.error) }, { status: 400 });
    }

    const data = parsed.data;
    const created = await db.insert(members).values({
      firstName: data.firstName,
      lastName: data.lastName,
      residence: data.residence,
      phone: data.phone,
      profession: data.profession,
      status: data.status,
      receptionStatus: "pending",
      observations: data.observations || null,
      idPhoto: data.idPhoto || null,
      fullPhoto: data.fullPhoto || null,
    }).returning({ id: members.id });

    await logAuditEvent({ action: "public_registration_created", severity: "info", actorType: "public", targetType: "member", targetId: created[0]?.id, route: routeFromRequest(request), message: "Nouvelle inscription publique reçue" });
    return NextResponse.json({ success: true, message: "Inscription réussie" }, { status: 201 });
  } catch (error) {
    const securityResponse = securityErrorResponse(error);
    if (securityResponse) return securityResponse;
    console.error("Error creating public member:", error);
    return NextResponse.json({ error: "Erreur lors de l'inscription. Veuillez réessayer." }, { status: 503 });
  }
}
