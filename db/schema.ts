/**
 * Drizzle schema for 1Fund. Mirrors the SQL in
 * `supabase/migrations/20260517120000_initial_schema.sql` exactly — when one
 * changes, the other must change.
 *
 * Drizzle is used as the **typed query layer**. Schema source-of-truth lives
 * in the SQL migrations so Postgres can enforce CHECK constraints, RLS, and
 * triggers that Drizzle cannot express directly.
 *
 * To verify the two are in sync after a schema change, run:
 *   yarn drizzle-kit pull
 * and diff the generated output against this file.
 */

import {
  bigint,
  bigserial,
  boolean,
  check,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

// ---------------------------------------------------------------------------
// Enums
// ---------------------------------------------------------------------------

export const userRole = pgEnum("user_role", ["founder", "investor", "admin"]);

export const kycStatus = pgEnum("kyc_status", [
  "pending",
  "approved",
  "rejected",
  "expired",
]);

export const projectStatus = pgEnum("project_status", [
  "draft",
  "under_review",
  "live",
  "funded",
  "closed",
  "rejected",
]);

export const projectFundingType = pgEnum("project_funding_type", [
  "equity",
  "debt",
  "reward",
  "donation",
]);

export const documentType = pgEnum("document_type", [
  "registration",
  "license",
  "tax",
  "charter",
  "other",
]);

export const documentStatus = pgEnum("document_status", [
  "pending",
  "approved",
  "rejected",
]);

export const mediaKind = pgEnum("media_kind", ["image", "video"]);

export const milestoneStatus = pgEnum("milestone_status", [
  "pending",
  "in_progress",
  "completed",
  "missed",
]);

export const investmentStatus = pgEnum("investment_status", [
  "pending",
  "escrowed",
  "released",
  "refunded",
  "failed",
]);

export const paymentProvider = pgEnum("payment_provider", ["click", "payme"]);

export const paymentStatus = pgEnum("payment_status", [
  "initiated",
  "authorized",
  "captured",
  "failed",
  "refunded",
]);

export const notificationType = pgEnum("notification_type", [
  "investment_confirmed",
  "project_update",
  "new_message",
  "project_approved",
  "project_rejected",
  "kyc_approved",
  "kyc_rejected",
  "funding_goal_reached",
  "funds_released",
]);

// ---------------------------------------------------------------------------
// profiles + role extensions
// ---------------------------------------------------------------------------

export const profiles = pgTable(
  "profiles",
  {
    id: uuid("id").primaryKey().notNull(),
    role: userRole("role").notNull(),
    fullName: text("full_name").notNull(),
    locale: text("locale").notNull().default("uz"),
    kycStatus: kycStatus("kyc_status").notNull().default("pending"),
    avatarPath: text("avatar_path"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("profiles_role_idx").on(t.role)],
);

export const founderProfiles = pgTable("founder_profiles", {
  profileId: uuid("profile_id")
    .primaryKey()
    .references(() => profiles.id, { onDelete: "cascade" }),
  companyName: text("company_name").notNull(),
  phone: text("phone"),
  country: text("country").notNull().default("UZ"),
  industry: text("industry"),
  website: text("website"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const investorProfiles = pgTable("investor_profiles", {
  profileId: uuid("profile_id")
    .primaryKey()
    .references(() => profiles.id, { onDelete: "cascade" }),
  investorType: text("investor_type"),
  accredited: boolean("accredited").notNull().default(false),
  investmentFocus: text("investment_focus"),
  investmentRangeUzsMin: bigint("investment_range_uzs_min", { mode: "bigint" }),
  investmentRangeUzsMax: bigint("investment_range_uzs_max", { mode: "bigint" }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// ---------------------------------------------------------------------------
// projects + sub-tables
// ---------------------------------------------------------------------------

export const projects = pgTable(
  "projects",
  {
    id: uuid("id").primaryKey().notNull().default(sql`gen_random_uuid()`),
    founderId: uuid("founder_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "restrict" }),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    shortDescription: text("short_description").notNull(),
    fullDescription: text("full_description"),
    fundingType: projectFundingType("funding_type").notNull(),
    fundingGoalUzs: bigint("funding_goal_uzs", { mode: "bigint" }).notNull(),
    fundsRaisedUzs: bigint("funds_raised_uzs", { mode: "bigint" })
      .notNull()
      .default(BigInt(0)),
    equityForSale: numeric("equity_for_sale", { precision: 5, scale: 2 }),
    equitySold: numeric("equity_sold", { precision: 5, scale: 2 })
      .notNull()
      .default("0"),
    status: projectStatus("status").notNull().default("draft"),
    campaignEndDate: timestamp("campaign_end_date", { withTimezone: true }),
    videoUrl: text("video_url"),
    thumbnailPath: text("thumbnail_path"),
    tags: text("tags").array().notNull().default(sql`'{}'::text[]`),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("projects_status_idx").on(t.status),
    index("projects_founder_idx").on(t.founderId),
  ],
);

export const projectDocuments = pgTable(
  "project_documents",
  {
    id: uuid("id").primaryKey().notNull().default(sql`gen_random_uuid()`),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    type: documentType("type").notNull(),
    storagePath: text("storage_path").notNull(),
    fileName: text("file_name").notNull(),
    fileSizeBytes: bigint("file_size_bytes", { mode: "bigint" }),
    verificationStatus: documentStatus("verification_status")
      .notNull()
      .default("pending"),
    reviewerId: uuid("reviewer_id").references(() => profiles.id),
    reviewNotes: text("review_notes"),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    uploadedAt: timestamp("uploaded_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("project_documents_project_idx").on(t.projectId),
    index("project_documents_status_idx").on(t.verificationStatus),
  ],
);

export const projectMedia = pgTable(
  "project_media",
  {
    id: uuid("id").primaryKey().notNull().default(sql`gen_random_uuid()`),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    kind: mediaKind("kind").notNull(),
    storagePath: text("storage_path"),
    externalUrl: text("external_url"),
    caption: text("caption"),
    orderIdx: integer("order_idx").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("project_media_project_idx").on(t.projectId, t.orderIdx)],
);

export const teamMembers = pgTable(
  "team_members",
  {
    id: uuid("id").primaryKey().notNull().default(sql`gen_random_uuid()`),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    role: text("role").notNull(),
    bio: text("bio"),
    imagePath: text("image_path"),
    twitter: text("twitter"),
    linkedin: text("linkedin"),
    orderIdx: integer("order_idx").notNull().default(0),
  },
  (t) => [index("team_members_project_idx").on(t.projectId, t.orderIdx)],
);

export const milestones = pgTable(
  "milestones",
  {
    id: uuid("id").primaryKey().notNull().default(sql`gen_random_uuid()`),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description"),
    deadline: date("deadline"),
    status: milestoneStatus("status").notNull().default("pending"),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("milestones_project_idx").on(t.projectId)],
);

// ---------------------------------------------------------------------------
// money: investments + payment_transactions
// ---------------------------------------------------------------------------

export const investments = pgTable(
  "investments",
  {
    id: uuid("id").primaryKey().notNull().default(sql`gen_random_uuid()`),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "restrict" }),
    investorId: uuid("investor_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "restrict" }),
    amountUzs: bigint("amount_uzs", { mode: "bigint" }).notNull(),
    status: investmentStatus("status").notNull().default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    settledAt: timestamp("settled_at", { withTimezone: true }),
  },
  (t) => [
    index("investments_project_idx").on(t.projectId),
    index("investments_investor_idx").on(t.investorId),
    index("investments_status_idx").on(t.status),
  ],
);

export const paymentTransactions = pgTable(
  "payment_transactions",
  {
    id: uuid("id").primaryKey().notNull().default(sql`gen_random_uuid()`),
    investmentId: uuid("investment_id")
      .notNull()
      .references(() => investments.id, { onDelete: "restrict" }),
    provider: paymentProvider("provider").notNull(),
    providerRef: text("provider_ref"),
    idempotencyKey: text("idempotency_key").notNull(),
    status: paymentStatus("status").notNull().default("initiated"),
    rawPayload: jsonb("raw_payload"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("payment_transactions_provider_idempotency_unique").on(
      t.provider,
      t.idempotencyKey,
    ),
    index("payment_transactions_investment_idx").on(t.investmentId),
  ],
);

// ---------------------------------------------------------------------------
// messaging
// ---------------------------------------------------------------------------

export const threads = pgTable(
  "threads",
  {
    id: uuid("id").primaryKey().notNull().default(sql`gen_random_uuid()`),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    founderId: uuid("founder_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "restrict" }),
    investorId: uuid("investor_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("threads_project_investor_unique").on(
      t.projectId,
      t.investorId,
    ),
    index("threads_founder_idx").on(t.founderId),
    index("threads_investor_idx").on(t.investorId),
  ],
);

export const messages = pgTable(
  "messages",
  {
    id: uuid("id").primaryKey().notNull().default(sql`gen_random_uuid()`),
    threadId: uuid("thread_id")
      .notNull()
      .references(() => threads.id, { onDelete: "cascade" }),
    senderId: uuid("sender_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "restrict" }),
    body: text("body").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    readAt: timestamp("read_at", { withTimezone: true }),
  },
  (t) => [index("messages_thread_idx").on(t.threadId, t.createdAt)],
);

// ---------------------------------------------------------------------------
// notifications + audit_log
// ---------------------------------------------------------------------------

export const notifications = pgTable(
  "notifications",
  {
    id: uuid("id").primaryKey().notNull().default(sql`gen_random_uuid()`),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    type: notificationType("type").notNull(),
    title: text("title").notNull(),
    body: text("body"),
    payload: jsonb("payload"),
    readAt: timestamp("read_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
);

export const auditLog = pgTable(
  "audit_log",
  {
    id: bigserial("id", { mode: "bigint" }).primaryKey(),
    actorId: uuid("actor_id").references(() => profiles.id),
    action: text("action").notNull(),
    targetTable: text("target_table").notNull(),
    targetId: text("target_id"),
    diff: jsonb("diff"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("audit_log_target_idx").on(t.targetTable, t.targetId),
    index("audit_log_actor_idx").on(t.actorId, t.createdAt),
  ],
);

// ---------------------------------------------------------------------------
// Inferred types — use these in app code instead of `any`
// ---------------------------------------------------------------------------

export type Profile = typeof profiles.$inferSelect;
export type NewProfile = typeof profiles.$inferInsert;
export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;
export type Investment = typeof investments.$inferSelect;
export type NewInvestment = typeof investments.$inferInsert;
export type PaymentTransaction = typeof paymentTransactions.$inferSelect;
export type Thread = typeof threads.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type Notification = typeof notifications.$inferSelect;
