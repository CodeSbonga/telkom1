import {
  users,
  families,
  studyModeRules,
  contentRules,
  devices,
  usageRecords,
  quizzes,
  quizAttempts,
  aiRecommendations,
  type User,
  type UpsertUser,
  type Family,
  type StudyModeRule,
  type ContentRule,
  type Device,
  type UsageRecord,
  type Quiz,
  type QuizAttempt,
  type AIRecommendation,
  type InsertFamily,
  type InsertStudyModeRule,
  type InsertContentRule,
  type InsertDevice,
  type InsertUsageRecord,
  type InsertQuiz,
  type InsertQuizAttempt,
  type InsertAIRecommendation,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql, count } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Family operations
  createFamily(family: InsertFamily): Promise<Family>;
  getFamilyById(id: string): Promise<Family | undefined>;
  getFamilyMembers(familyId: string): Promise<User[]>;
  
  // Study mode operations
  getStudyModeRule(familyId: string): Promise<StudyModeRule | undefined>;
  upsertStudyModeRule(rule: InsertStudyModeRule): Promise<StudyModeRule>;
  
  // Content filtering operations
  getContentRules(familyId: string): Promise<ContentRule[]>;
  createContentRule(rule: InsertContentRule): Promise<ContentRule>;
  updateContentRule(id: string, updates: Partial<ContentRule>): Promise<ContentRule>;
  
  // Device operations
  getUserDevices(userId: string): Promise<Device[]>;
  upsertDevice(device: InsertDevice): Promise<Device>;
  
  // Usage analytics operations
  createUsageRecord(record: InsertUsageRecord): Promise<UsageRecord>;
  getUserUsageRecords(userId: string, days: number): Promise<UsageRecord[]>;
  getFamilyUsageStats(familyId: string, days: number): Promise<any>;
  
  // Quiz operations
  getAllQuizzes(): Promise<Quiz[]>;
  getQuizById(id: string): Promise<Quiz | undefined>;
  createQuiz(quiz: InsertQuiz): Promise<Quiz>;
  createQuizAttempt(attempt: InsertQuizAttempt): Promise<QuizAttempt>;
  getUserQuizAttempts(userId: string, limit?: number): Promise<QuizAttempt[]>;
  
  // AI recommendations operations
  getFamilyRecommendations(familyId: string): Promise<AIRecommendation[]>;
  createAIRecommendation(recommendation: InsertAIRecommendation): Promise<AIRecommendation>;
  updateAIRecommendation(id: string, updates: Partial<AIRecommendation>): Promise<AIRecommendation>;
}

export class DatabaseStorage implements IStorage {
  // User operations (mandatory for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Family operations
  async createFamily(family: InsertFamily): Promise<Family> {
    const [newFamily] = await db.insert(families).values(family).returning();
    return newFamily;
  }

  async getFamilyById(id: string): Promise<Family | undefined> {
    const [family] = await db.select().from(families).where(eq(families.id, id));
    return family;
  }

  async getFamilyMembers(familyId: string): Promise<User[]> {
    return await db.select().from(users).where(eq(users.familyId, familyId));
  }

  // Study mode operations
  async getStudyModeRule(familyId: string): Promise<StudyModeRule | undefined> {
    const [rule] = await db
      .select()
      .from(studyModeRules)
      .where(eq(studyModeRules.familyId, familyId));
    return rule;
  }

  async upsertStudyModeRule(rule: InsertStudyModeRule): Promise<StudyModeRule> {
    const existing = await this.getStudyModeRule(rule.familyId);
    
    if (existing) {
      const [updated] = await db
        .update(studyModeRules)
        .set(rule)
        .where(eq(studyModeRules.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(studyModeRules).values(rule).returning();
      return created;
    }
  }

  // Content filtering operations
  async getContentRules(familyId: string): Promise<ContentRule[]> {
    return await db
      .select()
      .from(contentRules)
      .where(eq(contentRules.familyId, familyId))
      .orderBy(desc(contentRules.createdAt));
  }

  async createContentRule(rule: InsertContentRule): Promise<ContentRule> {
    const [created] = await db.insert(contentRules).values(rule).returning();
    return created;
  }

  async updateContentRule(id: string, updates: Partial<ContentRule>): Promise<ContentRule> {
    const [updated] = await db
      .update(contentRules)
      .set(updates)
      .where(eq(contentRules.id, id))
      .returning();
    return updated;
  }

  // Device operations
  async getUserDevices(userId: string): Promise<Device[]> {
    return await db.select().from(devices).where(eq(devices.userId, userId));
  }

  async upsertDevice(device: InsertDevice): Promise<Device> {
    const existing = await db
      .select()
      .from(devices)
      .where(and(eq(devices.userId, device.userId), eq(devices.deviceName, device.deviceName)))
      .limit(1);

    if (existing.length > 0) {
      const [updated] = await db
        .update(devices)
        .set({ ...device, lastSeen: new Date() })
        .where(eq(devices.id, existing[0].id))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(devices).values(device).returning();
      return created;
    }
  }

  // Usage analytics operations
  async createUsageRecord(record: InsertUsageRecord): Promise<UsageRecord> {
    const [created] = await db.insert(usageRecords).values(record).returning();
    return created;
  }

  async getUserUsageRecords(userId: string, days: number): Promise<UsageRecord[]> {
    return await db
      .select()
      .from(usageRecords)
      .where(
        and(
          eq(usageRecords.userId, userId),
          sql`${usageRecords.timestamp} >= NOW() - INTERVAL '${days} days'`
        )
      )
      .orderBy(desc(usageRecords.timestamp));
  }

  async getFamilyUsageStats(familyId: string, days: number): Promise<any> {
    const familyMembers = await this.getFamilyMembers(familyId);
    const userIds = familyMembers.map(member => member.id);

    if (userIds.length === 0) return { totalStudyTime: 0, totalEntertainmentTime: 0, blockedAttempts: 0 };

    const stats = await db
      .select({
        category: usageRecords.category,
        totalDuration: sql<number>`SUM(${usageRecords.duration})`,
        blockedCount: sql<number>`SUM(CASE WHEN ${usageRecords.isBlocked} THEN 1 ELSE 0 END)`,
      })
      .from(usageRecords)
      .where(
        and(
          sql`${usageRecords.userId} = ANY(${userIds})`,
          sql`${usageRecords.timestamp} >= NOW() - INTERVAL '${days} days'`
        )
      )
      .groupBy(usageRecords.category);

    const result = {
      totalStudyTime: 0,
      totalEntertainmentTime: 0,
      blockedAttempts: 0,
    };

    stats.forEach(stat => {
      if (stat.category === 'study') {
        result.totalStudyTime = stat.totalDuration || 0;
      } else if (stat.category === 'entertainment') {
        result.totalEntertainmentTime = stat.totalDuration || 0;
      }
      result.blockedAttempts += stat.blockedCount || 0;
    });

    return result;
  }

  // Quiz operations
  async getAllQuizzes(): Promise<Quiz[]> {
    return await db.select().from(quizzes).orderBy(desc(quizzes.createdAt));
  }

  async getQuizById(id: string): Promise<Quiz | undefined> {
    const [quiz] = await db.select().from(quizzes).where(eq(quizzes.id, id));
    return quiz;
  }

  async createQuiz(quiz: InsertQuiz): Promise<Quiz> {
    const [created] = await db.insert(quizzes).values(quiz).returning();
    return created;
  }

  async createQuizAttempt(attempt: InsertQuizAttempt): Promise<QuizAttempt> {
    const [created] = await db.insert(quizAttempts).values(attempt).returning();
    return created;
  }

  async getUserQuizAttempts(userId: string, limit = 10): Promise<QuizAttempt[]> {
    return await db
      .select()
      .from(quizAttempts)
      .where(eq(quizAttempts.userId, userId))
      .orderBy(desc(quizAttempts.completedAt))
      .limit(limit);
  }

  // AI recommendations operations
  async getFamilyRecommendations(familyId: string): Promise<AIRecommendation[]> {
    return await db
      .select()
      .from(aiRecommendations)
      .where(
        and(
          eq(aiRecommendations.familyId, familyId),
          eq(aiRecommendations.isApplied, false),
          eq(aiRecommendations.isDismissed, false)
        )
      )
      .orderBy(desc(aiRecommendations.createdAt));
  }

  async createAIRecommendation(recommendation: InsertAIRecommendation): Promise<AIRecommendation> {
    const [created] = await db.insert(aiRecommendations).values(recommendation).returning();
    return created;
  }

  async updateAIRecommendation(id: string, updates: Partial<AIRecommendation>): Promise<AIRecommendation> {
    const [updated] = await db
      .update(aiRecommendations)
      .set(updates)
      .where(eq(aiRecommendations.id, id))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
