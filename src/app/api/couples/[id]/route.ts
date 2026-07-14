import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { couples } from "@/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { isAllowedRequestOrigin, readJsonBody, securityErrorResponse } from "@/lib/security";
import { coupleInputSchema, validationMessage } from "@/lib/validation";
import { logAuditEvent, routeFromRequest } from "@/lib/audit";

const idSchema = z.string().uuid();

async function getValidId(params: Promise<{ id: string }>) {
  const { id } = await params;
  return idSchema.parse(id);
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const id = await getValidId(params);
    const couple = await db.select().from(couples).where(eq(couples.id, id));
    if (couple.length === 0) return NextResponse.json({ error: "Couple non trouvé" }, { status: 404 });
    return NextResponse.json(couple[0], { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Identifiant de couple invalide" }, { status: 400 });
    console.error("Error fetching couple:", error);
    return NextResponse.json({ error: "Erreur lors de la récupération du couple" }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isAllowedRequestOrigin(request)) {
    await logAuditEvent({ action: "origin_denied", severity: "warning", actorType: "system", route: routeFromRequest(request), message: "Modification de couple depuis une origine refusée" });
    return NextResponse.json({ error: "Origine de requête refusée" }, { status: 403 });
  }

  try {
    const id = await getValidId(params);
    const parsed = coupleInputSchema.safeParse(await readJsonBody<unknown>(request));
    if (!parsed.success) return NextResponse.json({ error: validationMessage(parsed.error) }, { status: 400 });
    const data = parsed.data;

    const updated = await db.update(couples).set({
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
      updatedAt: new Date(),
    }).where(eq(couples.id, id)).returning();

    if (updated.length === 0) return NextResponse.json({ error: "Couple non trouvé" }, { status: 404 });
    await logAuditEvent({ action: "couple_updated", severity: "info", actorType: "admin", targetType: "couple", targetId: id, route: routeFromRequest(request), message: "Couple modifié depuis l’espace administrateur" });
    return NextResponse.json(updated[0]);
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Identifiant de couple invalide" }, { status: 400 });
    const securityResponse = securityErrorResponse(error);
    if (securityResponse) return securityResponse;
    console.error("Error updating couple:", error);
    return NextResponse.json({ error: "Erreur lors de la mise à jour du couple" }, { status: 503 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isAllowedRequestOrigin(request)) {
    await logAuditEvent({ action: "origin_denied", severity: "warning", actorType: "system", route: routeFromRequest(request), message: "Suppression de couple depuis une origine refusée" });
    return NextResponse.json({ error: "Origine de requête refusée" }, { status: 403 });
  }

  try {
    const id = await getValidId(params);
    const deleted = await db.delete(couples).where(eq(couples.id, id)).returning();
    if (deleted.length === 0) return NextResponse.json({ error: "Couple non trouvé" }, { status: 404 });
    await logAuditEvent({ action: "couple_deleted", severity: "warning", actorType: "admin", targetType: "couple", targetId: id, route: routeFromRequest(request), message: "Couple supprimé depuis l’espace administrateur" });
    return NextResponse.json({ message: "Couple supprimé avec succès" });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Identifiant de couple invalide" }, { status: 400 });
    console.error("Error deleting couple:", error);
    return NextResponse.json({ error: "Erreur lors de la suppression du couple" }, { status: 503 });
  }
}
