import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { settings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { isAllowedRequestOrigin, readJsonBody, securityErrorResponse } from "@/lib/security";
import { settingsInputSchema, validationMessage } from "@/lib/validation";
import { logAuditEvent, routeFromRequest } from "@/lib/audit";

export async function GET() {
  try {
    const allSettings = await db.select().from(settings).limit(1);
    if (allSettings.length === 0) {
      const created = await db.insert(settings).values({ agencyName: "Agence Riyad Mariage" }).returning();
      return NextResponse.json(created[0], { headers: { "Cache-Control": "no-store" } });
    }
    return NextResponse.json(allSettings[0], { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Error fetching settings:", error);
    return NextResponse.json({ error: "Erreur lors de la récupération des paramètres" }, { status: 503 });
  }
}

export async function PUT(request: NextRequest) {
  if (!isAllowedRequestOrigin(request)) {
    await logAuditEvent({ action: "origin_denied", severity: "warning", actorType: "system", route: routeFromRequest(request), message: "Modification des paramètres depuis une origine refusée" });
    return NextResponse.json({ error: "Origine de requête refusée" }, { status: 403 });
  }

  try {
    const parsed = settingsInputSchema.safeParse(await readJsonBody<unknown>(request, 3 * 1024 * 1024));
    if (!parsed.success) return NextResponse.json({ error: validationMessage(parsed.error) }, { status: 400 });
    const data = parsed.data;
    const allSettings = await db.select().from(settings).limit(1);

    if (allSettings.length === 0) {
      const created = await db.insert(settings).values({
        logo: data.logo || null,
        agencyName: data.agencyName || "Agence Riyad Mariage",
      }).returning();
      await logAuditEvent({ action: "settings_updated", severity: "info", actorType: "admin", targetType: "settings", targetId: created[0]?.id, route: routeFromRequest(request), message: "Paramètres de l’agence configurés" });
      return NextResponse.json(created[0]);
    }

    const updated = await db.update(settings).set({
      logo: data.logo === undefined ? allSettings[0].logo : data.logo || null,
      agencyName: data.agencyName || allSettings[0].agencyName,
      updatedAt: new Date(),
    }).where(eq(settings.id, allSettings[0].id)).returning();

    await logAuditEvent({ action: "settings_updated", severity: "info", actorType: "admin", targetType: "settings", targetId: allSettings[0].id, route: routeFromRequest(request), message: "Paramètres de l’agence modifiés" });
    return NextResponse.json(updated[0]);
  } catch (error) {
    const securityResponse = securityErrorResponse(error);
    if (securityResponse) return securityResponse;
    console.error("Error updating settings:", error);
    return NextResponse.json({ error: "Erreur lors de la mise à jour des paramètres" }, { status: 503 });
  }
}
