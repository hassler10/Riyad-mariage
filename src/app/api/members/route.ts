import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { members } from "@/db/schema";
import { desc } from "drizzle-orm";
import { isAllowedRequestOrigin, readJsonBody, securityErrorResponse } from "@/lib/security";
import { memberInputSchema, validationMessage } from "@/lib/validation";
import { logAuditEvent, routeFromRequest } from "@/lib/audit";

export async function GET() {
  try {
    const allMembers = await db.select().from(members).orderBy(desc(members.createdAt));
    return NextResponse.json(allMembers, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Error fetching members:", error);
    return NextResponse.json({ error: "Erreur lors de la récupération des membres" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!isAllowedRequestOrigin(request)) {
    await logAuditEvent({ action: "origin_denied", severity: "warning", actorType: "system", route: routeFromRequest(request), message: "Création de membre depuis une origine refusée" });
    return NextResponse.json({ error: "Origine de requête refusée" }, { status: 403 });
  }

  try {
    const body = await readJsonBody<unknown>(request);
    const parsed = memberInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: validationMessage(parsed.error) }, { status: 400 });
    }

    const data = parsed.data;
    const newMember = await db.insert(members).values({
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
    }).returning();

    await logAuditEvent({ action: "member_created", severity: "info", actorType: "admin", targetType: "member", targetId: newMember[0]?.id, route: routeFromRequest(request), message: "Membre créé depuis l’espace administrateur" });
    return NextResponse.json(newMember[0], { status: 201 });
  } catch (error) {
    const securityResponse = securityErrorResponse(error);
    if (securityResponse) return securityResponse;
    console.error("Error creating member:", error);
    return NextResponse.json({ error: "Erreur lors de la création du membre" }, { status: 500 });
  }
}
