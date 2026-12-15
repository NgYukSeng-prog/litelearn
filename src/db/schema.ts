import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  image: text('image'),
  passwordHash: text('password_hash'),
  provider: text('provider').notNull().default('credentials'),
  preferredLocale: text('preferred_locale').notNull().default('en'),
  avatarAnimation: text('avatar_animation').notNull().default('none'),
  planTier: text('plan_tier').notNull().default('free'),
  xpTotal: integer('xp_total').notNull().default(0),
  streakDays: integer('streak_days').notNull().default(0),
  lastActiveDate: text('last_active_date'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const unitProgress = pgTable(
  'unit_progress',
  {
    id: serial('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    unitCode: text('unit_code').notNull(),
    completedSteps: jsonb('completed_steps').$type<string[]>().notNull().default([]),
    completedMissions: jsonb('completed_missions').$type<string[]>().notNull().default([]),
    quizPassed: boolean('quiz_passed').notNull().default(false),
    xpAwarded: integer('xp_awarded').notNull().default(0),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('unit_progress_user_unit_idx').on(table.userId, table.unitCode),
  ]
);

export const tutorUsageDaily = pgTable(
  'tutor_usage_daily',
  {
    id: serial('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    usageDate: text('usage_date').notNull(),
    count: integer('count').notNull().default(0),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('tutor_usage_user_date_idx').on(table.userId, table.usageDate),
  ]
);

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  provider: text('provider').notNull(), // 'stripe' | 'lemon_squeezy'
  providerOrderId: text('provider_order_id').notNull().unique(),
  planTier: text('plan_tier').notNull(), // 'lifetime' | 'pro'
  amountCents: integer('amount_cents').notNull(),
  currency: text('currency').notNull().default('USD'),
  status: text('status').notNull().default('paid'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const certificates = pgTable('certificates', {
  id: serial('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: 'cascade' }),
  certificateCode: text('certificate_code').notNull().unique(),
  recipientName: text('recipient_name').notNull(),
  issuedAt: timestamp('issued_at', { withTimezone: true }).defaultNow().notNull(),
});