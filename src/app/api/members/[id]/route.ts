import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { members } from "@/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { isAllowedRequestOrigin, readJsonBody, securityErrorResponse } from "@/lib/security";
import { memberInputSchema, validationMessage } from "@/lib/validation";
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
    const member = await db.select().from(members).where(eq(members.id, id));
    if (member.length === 0) return NextResponse.json({ error: "Membre non trouvé" }, { status: 404 });
    return NextResponse.json(member[0], { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Identifiant de membre invalide" }, { status: 400 });
    console.error("Error fetching member:", error);
    return NextResponse.json({ error: "Erreur lors de la récupération du membre" }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isAllowedRequestOrigin(request)) {
    await logAuditEvent({ action: "origin_denied", severity: "warning", actorType: "system", route: routeFromRequest(request), message: "Modification de membre depuis une origine refusée" });
    return NextResponse.json({ error: "Origine de requête refusée" }, { status: 403 });
  }

  try {
    const id = await getValidId(params);
    const parsed = memberInputSchema.safeParse(await readJsonBody<unknown>(request));
    if (!parsed.success) return NextResponse.json({ error: validationMessage(parsed.error) }, { status: 400 });

    const data = parsed.data;
    const updated = await db.update(members).set({
      firstName: data.firstName,
      lastName: data.lastName,
      residence: data.residence || null,
      phone: data.phone || null,
      profession: data.profession || null,
      status: data.status || "single",
      receptionStatus: data.receptionStatus || "pending",
      observations: data.observations || null,
      idPhoto: data.idPhoto || null,
      fullPhoto: data.fullPhoto || null,
      updatedAt: new Date(),
    }).where(eq(members.id, id)).returning();

    if (updated.length === 0) return NextResponse.json({ error: "Membre non trouvé" }, { status: 404 });
    await logAuditEvent({ action: "member_updated", severity: "info", actorType: "admin", targetType: "member", targetId: id, route: routeFromRequest(request), message: "Membre modifié depuis l’espace administrateur" });
    return NextResponse.json(updated[0]);
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Identifiant de membre invalide" }, { status: 400 });
    const securityResponse = securityErrorResponse(error);
    if (securityResponse) return securityResponse;
    console.error("Error updating member:", error);
    return NextResponse.json({ error: "Erreur lors de la mise à jour du membre" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isAllowedRequestOrigin(request)) {
    await logAuditEvent({ action: "origin_denied", severity: "warning", actorType: "system", route: routeFromRequest(request), message: "Suppression de membre depuis une origine refusée" });
    return NextResponse.json({ error: "Origine de requête refusée" }, { status: 403 });
  }

  try {
    const id = await getValidId(params);
    const deleted = await db.delete(members).where(eq(members.id, id)).returning();
    if (deleted.length === 0) return NextResponse.json({ error: "Membre non trouvé" }, { status: 404 });
    await logAuditEvent({ action: "member_deleted", severity: "warning", actorType: "admin", targetType: "member", targetId: id, route: routeFromRequest(request), message: "Membre supprimé depuis l’espace administrateur" });
    return NextResponse.json({ message: "Membre supprimé avec succès" });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Identifiant de membre invalide" }, { status: 400 });
    console.error("Error deleting member:", error);
    return NextResponse.json({ error: "Erreur lors de la suppression du membre" }, { status: 500 });
  }
}
