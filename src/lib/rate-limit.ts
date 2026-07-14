import { sql } from "drizzle-orm";
import { db } from "@/db";

export async function consumeRateLimit(key: string, maxAttempts: number, windowMs: number) {
  const rows = await db.execute(sql`
    INSERT INTO "rate_limits" ("key", "window_started_at", "attempts", "blocked_until", "updated_at")
    VALUES (${key}, now(), 1, NULL, now())
    ON CONFLICT ("key") DO UPDATE SET
      "attempts" = CASE
        WHEN "rate_limits"."window_started_at" <= now() - (${windowMs} * interval '1 millisecond') THEN 1
        ELSE "rate_limits"."attempts" + 1
      END,
      "window_started_at" = CASE
        WHEN "rate_limits"."window_started_at" <= now() - (${windowMs} * interval '1 millisecond') THEN now()
        ELSE "rate_limits"."window_started_at"
      END,
      "blocked_until" = CASE
        WHEN "rate_limits"."window_started_at" <= now() - (${windowMs} * interval '1 millisecond') THEN NULL
        WHEN "rate_limits"."blocked_until" IS NULL AND "rate_limits"."attempts" + 1 > ${maxAttempts}
          THEN now() + (${windowMs} * interval '1 millisecond')
        ELSE "rate_limits"."blocked_until"
      END,
      "updated_at" = now()
    RETURNING "attempts", "blocked_until"
  `);

  const row = rows.rows[0] as { attempts: number; blocked_until: string | Date | null } | undefined;
  const blockedUntil = row?.blocked_until ? new Date(row.blocked_until) : null;
  const isBlocked = Boolean(blockedUntil && blockedUntil.getTime() > Date.now());

  return {
    allowed: !isBlocked,
    retryAfterSeconds: isBlocked && blockedUntil ? Math.max(1, Math.ceil((blockedUntil.getTime() - Date.now()) / 1000)) : 0,
  };
}

export async function resetRateLimit(key: string) {
  await db.execute(sql`DELETE FROM "rate_limits" WHERE "key" = ${key}`);
}
