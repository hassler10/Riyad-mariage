import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/lib/admin-auth";
import { logAuditEvent } from "@/lib/audit";

export async function POST() {
  await logAuditEvent({ action: "logout", severity: "info", actorType: "admin", route: "/api/auth/logout", message: "Déconnexion administrateur" });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/",
    maxAge: 0,
    priority: "high",
  });

  return NextResponse.json({ success: true }, { headers: { "Cache-Control": "no-store" } });
}
