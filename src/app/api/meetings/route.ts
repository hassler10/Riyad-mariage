import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { meetings } from "@/db/schema";
import { desc } from "drizzle-orm";
import { isAllowedRequestOrigin, readJsonBody, securityErrorResponse } from "@/lib/security";
import { meetingInputSchema, validationMessage } from "@/lib/validation";
import { logAuditEvent, routeFromRequest } from "@/lib/audit";

export async function GET() {
  try {
    const allMeetings = await db.select().from(meetings).orderBy(desc(meetings.createdAt));
    return NextResponse.json(allMeetings, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Error fetching meetings:", error);
    return NextResponse.json({ error: "Erreur lors de la récupération des rencontres" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!isAllowedRequestOrigin(request)) {
    await logAuditEvent({ action: "origin_denied", severity: "warning", actorType: "system", route: routeFromRequest(request), message: "Création de rencontre depuis une origine refusée" });
    return NextResponse.json({ error: "Origine de requête refusée" }, { status: 403 });
  }

  try {
    const parsed = meetingInputSchema.safeParse(await readJsonBody<unknown>(request));
    if (!parsed.success) return NextResponse.json({ error: validationMessage(parsed.error) }, { status: 400 });
    const data = parsed.data;

    const newMeeting = await db.insert(meetings).values({
      person1Name: data.person1Name,
      person1Phone: data.person1Phone || null,
      person2Name: data.person2Name,
      person2Phone: data.person2Phone || null,
      meetingDate: data.meetingDate || null,
      observations: data.observations || null,
    }).returning();

    await logAuditEvent({ action: "meeting_created", severity: "info", actorType: "admin", targetType: "meeting", targetId: newMeeting[0]?.id, route: routeFromRequest(request), message: "Rencontre créée depuis l’espace administrateur" });
    return NextResponse.json(newMeeting[0], { status: 201 });
  } catch (error) {
    const securityResponse = securityErrorResponse(error);
    if (securityResponse) return securityResponse;
    console.error("Error creating meeting:", error);
    return NextResponse.json({ error: "Erreur lors de la création de la rencontre" }, { status: 503 });
  }
}
