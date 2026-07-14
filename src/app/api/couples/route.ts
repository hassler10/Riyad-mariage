import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { couples } from "@/db/schema";
import { desc } from "drizzle-orm";
import { isAllowedRequestOrigin, readJsonBody, securityErrorResponse } from "@/lib/security";
import { coupleInputSchema, validationMessage } from "@/lib/validation";
import { logAuditEvent, routeFromRequest } from "@/lib/audit";

export async function GET() {
  try {
    const allCouples = await db.select().from(couples).orderBy(desc(couples.createdAt));
    return NextResponse.json(allCouples, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Error fetching couples:", error);
    return NextResponse.json({ error: "Erreur lors de la récupération des couples" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!isAllowedRequestOrigin(request)) {
    await logAuditEvent({ action: "origin_denied", severity: "warning", actorType: "system", route: routeFromRequest(request), message: "Création de couple depuis une origine refusée" });
    return NextResponse.json({ error: "Origine de requête refusée" }, { status: 403 });
  }

  try {
    const parsed = coupleInputSchema.safeParse(await readJsonBody<unknown>(request));
    if (!parsed.success) return NextResponse.json({ error: validationMessage(parsed.error) }, { status: 400 });
    const data = parsed.data;

    const newCouple = await db.insert(couples).values({
      member1Id: data.member1Id || null,
      member1Name: data.member1Name || null,
      member1Phone: data.member1Phone || null,
      member2Id: data.member2Id || null,
      member2Name: data.member2Name || null,
      member2Phone: data.member2Phone || null,
      visitDate: data.visitDate || null,
      meetingDate: data.meetingDate || null,
      imamMeetingDate: data.imamMeetingDate || null,
      appreciation: data.appreciation || "in_progress",
      observations: data.observations || null,
    }).returning();

    await logAuditEvent({ action: "couple_created", severity: "info", actorType: "admin", targetType: "couple", targetId: newCouple[0]?.id, route: routeFromRequest(request), message: "Couple créé depuis l’espace administrateur" });
    return NextResponse.json(newCouple[0], { status: 201 });
  } catch (error) {
    const securityResponse = securityErrorResponse(error);
    if (securityResponse) return securityResponse;
    console.error("Error creating couple:", error);
    return NextResponse.json({ error: "Erreur lors de la création du couple" }, { status: 503 });
  }
}
