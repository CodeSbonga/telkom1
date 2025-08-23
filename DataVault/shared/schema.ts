import { sql, relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  pgEnum,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const userRoleEnum = pgEnum('user_role', ['parent', 'student', 'elderly']);
export const contentStatusEnum = pgEnum('content_status', ['allowed', 'blocked', 'ai_flagged']);
export const deviceStatusEnum = pgEnum('device_status', ['online', 'offline']);

// Session storage table (mandatory for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (mandatory for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: userRoleEnum("role").default('parent'),
  familyId: varchar("family_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Family groups
export const families = pgTable("families", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  parentId: varchar("parent_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Study mode rules
export const studyModeRules = pgTable("study_mode_rules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  familyId: varchar("family_id").notNull(),
  isEnabled: boolean("is_enabled").default(false),
  startTime: varchar("start_time"),
  endTime: varchar("end_time"),
  activeDays: text("active_days").array(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Content filtering rules
export const contentRules = pgTable("content_rules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  familyId: varchar("family_id").notNull(),
  websiteUrl: varchar("website_url").notNull(),
  appName: varchar("app_name"),
  status: contentStatusEnum("status").notNull(),
  reason: text("reason"),
  aiRecommendation: boolean("ai_recommendation").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Device tracking
export const devices = pgTable("devices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  deviceName: varchar("device_name").notNull(),
  deviceType: varchar("device_type"),
  status: deviceStatusEnum("status").default('offline'),
  lastSeen: timestamp("last_seen"),
  studyModeActive: boolean("study_mode_active").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Usage analytics
export const usageRecords = pgTable("usage_records", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  websiteUrl: varchar("website_url"),
  appName: varchar("app_name"),
  duration: integer("duration").notNull(), // in minutes
  category: varchar("category"), // 'study', 'entertainment', 'social', etc.
  isBlocked: boolean("is_blocked").default(false),
  timestamp: timestamp("timestamp").defaultNow(),
});

// Quiz system
export const quizzes = pgTable("quizzes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  subject: varchar("subject").notNull(),
  difficulty: varchar("difficulty").default('medium'),
  questions: jsonb("questions").notNull(), // Array of questions with answers
  createdAt: timestamp("created_at").defaultNow(),
});

export const quizAttempts = pgTable("quiz_attempts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  quizId: varchar("quiz_id").notNull(),
  score: integer("score").notNull(),
  totalQuestions: integer("total_questions").notNull(),
  timeSpent: integer("time_spent"), // in seconds
  answers: jsonb("answers"), // User's answers
  completedAt: timestamp("completed_at").defaultNow(),
});

// AI recommendations
export const aiRecommendations = pgTable("ai_recommendations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  familyId: varchar("family_id").notNull(),
  type: varchar("type").notNull(), // 'block_site', 'study_time', 'quiz_suggestion'
  title: varchar("title").notNull(),
  description: text("description").notNull(),
  actionData: jsonb("action_data"), // Additional data for the recommendation
  isApplied: boolean("is_applied").default(false),
  isDismissed: boolean("is_dismissed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const familiesRelations = relations(families, ({ one, many }) => ({
  parent: one(users, { fields: [families.parentId], references: [users.id] }),
  members: many(users),
  studyRules: many(studyModeRules),
  contentRules: many(contentRules),
  recommendations: many(aiRecommendations),
}));

export const usersRelations = relations(users, ({ one, many }) => ({
  family: one(families, { fields: [users.familyId], references: [families.id] }),
  devices: many(devices),
  usageRecords: many(usageRecords),
  quizAttempts: many(quizAttempts),
}));

export const studyModeRulesRelations = relations(studyModeRules, ({ one }) => ({
  family: one(families, { fields: [studyModeRules.familyId], references: [families.id] }),
}));

export const contentRulesRelations = relations(contentRules, ({ one }) => ({
  family: one(families, { fields: [contentRules.familyId], references: [families.id] }),
}));

export const devicesRelations = relations(devices, ({ one }) => ({
  user: one(users, { fields: [devices.userId], references: [users.id] }),
}));

export const usageRecordsRelations = relations(usageRecords, ({ one }) => ({
  user: one(users, { fields: [usageRecords.userId], references: [users.id] }),
}));

export const quizAttemptsRelations = relations(quizAttempts, ({ one }) => ({
  user: one(users, { fields: [quizAttempts.userId], references: [users.id] }),
  quiz: one(quizzes, { fields: [quizAttempts.quizId], references: [quizzes.id] }),
}));

export const aiRecommendationsRelations = relations(aiRecommendations, ({ one }) => ({
  family: one(families, { fields: [aiRecommendations.familyId], references: [families.id] }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, updatedAt: true });
export const insertFamilySchema = createInsertSchema(families).omit({ id: true, createdAt: true });
export const insertStudyModeRuleSchema = createInsertSchema(studyModeRules).omit({ id: true, createdAt: true });
export const insertContentRuleSchema = createInsertSchema(contentRules).omit({ id: true, createdAt: true });
export const insertDeviceSchema = createInsertSchema(devices).omit({ id: true, createdAt: true });
export const insertUsageRecordSchema = createInsertSchema(usageRecords).omit({ id: true });
export const insertQuizSchema = createInsertSchema(quizzes).omit({ id: true, createdAt: true });
export const insertQuizAttemptSchema = createInsertSchema(quizAttempts).omit({ id: true, completedAt: true });
export const insertAIRecommendationSchema = createInsertSchema(aiRecommendations).omit({ id: true, createdAt: true });

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type Family = typeof families.$inferSelect;
export type StudyModeRule = typeof studyModeRules.$inferSelect;
export type ContentRule = typeof contentRules.$inferSelect;
export type Device = typeof devices.$inferSelect;
export type UsageRecord = typeof usageRecords.$inferSelect;
export type Quiz = typeof quizzes.$inferSelect;
export type QuizAttempt = typeof quizAttempts.$inferSelect;
export type AIRecommendation = typeof aiRecommendations.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertFamily = z.infer<typeof insertFamilySchema>;
export type InsertStudyModeRule = z.infer<typeof insertStudyModeRuleSchema>;
export type InsertContentRule = z.infer<typeof insertContentRuleSchema>;
export type InsertDevice = z.infer<typeof insertDeviceSchema>;
export type InsertUsageRecord = z.infer<typeof insertUsageRecordSchema>;
export type InsertQuiz = z.infer<typeof insertQuizSchema>;
export type InsertQuizAttempt = z.infer<typeof insertQuizAttemptSchema>;
export type InsertAIRecommendation = z.infer<typeof insertAIRecommendationSchema>;
