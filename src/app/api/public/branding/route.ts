import { NextResponse } from "next/server";
import { db } from "@/db";
import { settings } from "@/db/schema";

export async function GET() {
  try {
    const branding = await db
      .select({ agencyName: settings.agencyName, logo: settings.logo })
      .from(settings)
      .limit(1);

    return NextResponse.json({
      agencyName: branding[0]?.agencyName || "Agence Riyad Mariage",
      logo: branding[0]?.logo || null,
    });
  } catch {
    return NextResponse.json({
      agencyName: "Agence Riyad Mariage",
      logo: null,
    });
  }
}
