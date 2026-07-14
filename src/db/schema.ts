import { pgTable, uuid, varchar, text, timestamp, date, pgEnum, integer, jsonb, index } from 'drizzle-orm/pg-core';

// Enum for member status
export const memberStatusEnum = pgEnum('member_status', ['single', 'couple', 'married', 'divorced', 'widowed']);

// Enum for reception status
export const receptionStatusEnum = pgEnum('reception_status', ['received', 'not_received', 'pending']);

// Enum for couple appreciation
export const appreciationEnum = pgEnum('appreciation', ['in_progress', 'separated', 'successful']);
export const auditSeverityEnum = pgEnum('audit_severity', ['info', 'warning', 'critical']);

// Members table
export const members = pgTable('members', {
  id: uuid('id').primaryKey().defaultRandom(),
  firstName: varchar('first_name', { length: 100 }).notNull(),
  lastName: varchar('last_name', { length: 100 }).notNull(),
  residence: varchar('residence', { length: 200 }),
  phone: varchar('phone', { length: 20 }),
  profession: varchar('profession', { length: 150 }),
  status: memberStatusEnum('status').default('single'),
  receptionStatus: receptionStatusEnum('reception_status').default('pending'),
  observations: text('observations'),
  idPhoto: text('id_photo'),
  fullPhoto: text('full_photo'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Couples table
export const couples = pgTable('couples', {
  id: uuid('id').primaryKey().defaultRandom(),
  member1Id: uuid('member1_id').references(() => members.id),
  member1Name: varchar('member1_name', { length: 200 }),
  member1Phone: varchar('member1_phone', { length: 20 }),
  member2Id: uuid('member2_id').references(() => members.id),
  member2Name: varchar('member2_name', { length: 200 }),
  member2Phone: varchar('member2_phone', { length: 20 }),
  visitDate: date('visit_date'),
  meetingDate: date('meeting_date'),
  imamMeetingDate: date('imam_meeting_date'),
  appreciation: appreciationEnum('appreciation').default('in_progress'),
  observations: text('observations'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Meetings table
export const meetings = pgTable('meetings', {
  id: uuid('id').primaryKey().defaultRandom(),
  person1Name: varchar('person1_name', { length: 200 }).notNull(),
  person1Phone: varchar('person1_phone', { length: 20 }),
  person2Name: varchar('person2_name', { length: 200 }).notNull(),
  person2Phone: varchar('person2_phone', { length: 20 }),
  meetingDate: date('meeting_date'),
  observations: text('observations'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Settings table
export const settings = pgTable('settings', {
  id: uuid('id').primaryKey().defaultRandom(),
  logo: text('logo'),
  agencyName: varchar('agency_name', { length: 200 }).default('Agence Riyad Mariage'),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Persistent request throttling keys. Values contain no personal profile data.
export const rateLimits = pgTable('rate_limits', {
  key: varchar('key', { length: 180 }).primaryKey(),
  windowStartedAt: timestamp('window_started_at').defaultNow().notNull(),
  attempts: integer('attempts').default(0).notNull(),
  blockedUntil: timestamp('blocked_until'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const auditLogs = pgTable('audit_logs', {
  id: uuid('id').primaryKey().defaultRandom(),
  action: varchar('action', { length: 80 }).notNull(),
  severity: auditSeverityEnum('severity').default('info').notNull(),
  actorType: varchar('actor_type', { length: 30 }).default('system').notNull(),
  targetType: varchar('target_type', { length: 50 }),
  targetId: uuid('target_id'),
  route: varchar('route', { length: 160 }),
  message: varchar('message', { length: 300 }).notNull(),
  metadata: jsonb('metadata'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
  createdAtIdx: index('audit_logs_created_at_idx').on(table.createdAt),
  actionIdx: index('audit_logs_action_idx').on(table.action),
  severityIdx: index('audit_logs_severity_idx').on(table.severity),
}));

// Types
export type Member = typeof members.$inferSelect;
export type NewMember = typeof members.$inferInsert;
export type Couple = typeof couples.$inferSelect;
export type NewCouple = typeof couples.$inferInsert;
export type Meeting = typeof meetings.$inferSelect;
export type NewMeeting = typeof meetings.$inferInsert;
export type Setting = typeof settings.$inferSelect;
export type AuditLog = typeof auditLogs.$inferSelect;
