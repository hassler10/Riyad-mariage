import { db } from "@/db";
import { auditLogs, type AuditLog } from "@/db/schema";
import type { NextRequest } from "next/server";

export type AuditSeverity = AuditLog["severity"];

export type AuditEvent = {
  action: string;
  severity?: AuditSeverity;
  actorType: "admin" | "public" | "system";
  targetType?: string;
  targetId?: string | null;
  route?: string;
  message: string;
  metadata?: Record<string, string | number | boolean | null>;
};

export async function logAuditEvent(event: AuditEvent) {
  try {
    await db.insert(auditLogs).values({
      action: event.action.slice(0, 80),
      severity: event.severity || "info",
      actorType: event.actorType,
      targetType: event.targetType?.slice(0, 50) || null,
      targetId: event.targetId || null,
      route: event.route?.slice(0, 160) || null,
      message: event.message.slice(0, 300),
      metadata: event.metadata || null,
    });
  } catch (error) {
    // Audit failures must not expose internals or break the primary operation.
    console.error("Audit log write failed:", error);
  }
}

export function routeFromRequest(request: NextRequest) {
  return request.nextUrl.pathname;
}
