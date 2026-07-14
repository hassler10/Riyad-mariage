import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { meetings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { isAllowedRequestOrigin, readJsonBody, securityErrorResponse } from "@/lib/security";
import { meetingInputSchema, validationMessage } from "@/lib/validation";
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
    const meeting = await db.select().from(meetings).where(eq(meetings.id, id));
    if (meeting.length === 0) return NextResponse.json({ error: "Rencontre non trouvée" }, { status: 404 });
    return NextResponse.json(meeting[0], { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Identifiant de rencontre invalide" }, { status: 400 });
    console.error("Error fetching meeting:", error);
    return NextResponse.json({ error: "Erreur lors de la récupération de la rencontre" }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isAllowedRequestOrigin(request)) {
    await logAuditEvent({ action: "origin_denied", severity: "warning", actorType: "system", route: routeFromRequest(request), message: "Modification de rencontre depuis une origine refusée" });
    return NextResponse.json({ error: "Origine de requête refusée" }, { status: 403 });
  }

  try {
    const id = await getValidId(params);
    const parsed = meetingInputSchema.safeParse(await readJsonBody<unknown>(request));
    if (!parsed.success) return NextResponse.json({ error: validationMessage(parsed.error) }, { status: 400 });
    const data = parsed.data;

    const updated = await db.update(meetings).set({
      person1Name: data.person1Name,
      person1Phone: data.person1Phone || null,
      person2Name: data.person2Name,
      person2Phone: data.person2Phone || null,
      meetingDate: data.meetingDate || null,
      observations: data.observations || null,
      updatedAt: new Date(),
    }).where(eq(meetings.id, id)).returning();

    if (updated.length === 0) return NextResponse.json({ error: "Rencontre non trouvée" }, { status: 404 });
    await logAuditEvent({ action: "meeting_updated", severity: "info", actorType: "admin", targetType: "meeting", targetId: id, route: routeFromRequest(request), message: "Rencontre modifiée depuis l’espace administrateur" });
    return NextResponse.json(updated[0]);
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Identifiant de rencontre invalide" }, { status: 400 });
    const securityResponse = securityErrorResponse(error);
    if (securityResponse) return securityResponse;
    console.error("Error updating meeting:", error);
    return NextResponse.json({ error: "Erreur lors de la mise à jour de la rencontre" }, { status: 503 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isAllowedRequestOrigin(request)) {
    await logAuditEvent({ action: "origin_denied", severity: "warning", actorType: "system", route: routeFromRequest(request), message: "Suppression de rencontre depuis une origine refusée" });
    return NextResponse.json({ error: "Origine de requête refusée" }, { status: 403 });
  }

  try {
    const id = await getValidId(params);
    const deleted = await db.delete(meetings).where(eq(meetings.id, id)).returning();
    if (deleted.length === 0) return NextResponse.json({ error: "Rencontre non trouvée" }, { status: 404 });
    await logAuditEvent({ action: "meeting_deleted", severity: "warning", actorType: "admin", targetType: "meeting", targetId: id, route: routeFromRequest(request), message: "Rencontre supprimée depuis l’espace administrateur" });
    return NextResponse.json({ message: "Rencontre supprimée avec succès" });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Identifiant de rencontre invalide" }, { status: 400 });
    console.error("Error deleting meeting:", error);
    return NextResponse.json({ error: "Erreur lors de la suppression de la rencontre" }, { status: 503 });
  }
}
