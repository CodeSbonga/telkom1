import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { generateAIRecommendations, generateQuizQuestions, analyzeWebsiteContent } from "./aiService";
import { 
  insertStudyModeRuleSchema,
  insertContentRuleSchema,
  insertUsageRecordSchema,
  insertQuizAttemptSchema,
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Dashboard data
  app.get('/api/dashboard', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || !user.familyId) {
        return res.status(400).json({ message: "User not part of a family" });
      }

      // Get family data
      const familyMembers = await storage.getFamilyMembers(user.familyId);
      const studyModeRule = await storage.getStudyModeRule(user.familyId);
      const contentRules = await storage.getContentRules(user.familyId);
      const recommendations = await storage.getFamilyRecommendations(user.familyId);
      const usageStats = await storage.getFamilyUsageStats(user.familyId, 7);

      // Get user's devices
      const devices = await storage.getUserDevices(userId);
      
      // Get recent quiz attempts for students
      let recentQuizzes = [];
      if (user.role === 'student') {
        recentQuizzes = await storage.getUserQuizAttempts(userId, 5);
      }

      res.json({
        user,
        familyMembers,
        studyModeRule,
        contentRules,
        recommendations,
        usageStats,
        devices,
        recentQuizzes,
      });
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      res.status(500).json({ message: "Failed to fetch dashboard data" });
    }
  });

  // Study mode management
  app.post('/api/study-mode', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || !user.familyId || user.role !== 'parent') {
        return res.status(403).json({ message: "Only parents can manage study mode" });
      }

      const validatedData = insertStudyModeRuleSchema.parse({
        ...req.body,
        familyId: user.familyId,
      });

      const studyModeRule = await storage.upsertStudyModeRule(validatedData);
      res.json(studyModeRule);
    } catch (error) {
      console.error("Error updating study mode:", error);
      res.status(500).json({ message: "Failed to update study mode" });
    }
  });

  // Content filtering
  app.get('/api/content-rules', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || !user.familyId) {
        return res.status(400).json({ message: "User not part of a family" });
      }

      const contentRules = await storage.getContentRules(user.familyId);
      res.json(contentRules);
    } catch (error) {
      console.error("Error fetching content rules:", error);
      res.status(500).json({ message: "Failed to fetch content rules" });
    }
  });

  app.post('/api/content-rules', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || !user.familyId || (user.role !== 'parent' && user.role !== 'elderly')) {
        return res.status(403).json({ message: "Only parents and elderly users can manage content rules" });
      }

      // Analyze website content with AI
      let aiAnalysis = null;
      if (req.body.websiteUrl) {
        try {
          aiAnalysis = await analyzeWebsiteContent(req.body.websiteUrl);
        } catch (error) {
          console.error("AI analysis failed:", error);
        }
      }

      const validatedData = insertContentRuleSchema.parse({
        ...req.body,
        familyId: user.familyId,
        reason: aiAnalysis?.reason || req.body.reason,
        aiRecommendation: !!aiAnalysis,
      });

      const contentRule = await storage.createContentRule(validatedData);
      res.json(contentRule);
    } catch (error) {
      console.error("Error creating content rule:", error);
      res.status(500).json({ message: "Failed to create content rule" });
    }
  });

  app.patch('/api/content-rules/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || !user.familyId || (user.role !== 'parent' && user.role !== 'elderly')) {
        return res.status(403).json({ message: "Only parents and elderly users can manage content rules" });
      }

      const { id } = req.params;
      const updates = req.body;

      const updatedRule = await storage.updateContentRule(id, updates);
      res.json(updatedRule);
    } catch (error) {
      console.error("Error updating content rule:", error);
      res.status(500).json({ message: "Failed to update content rule" });
    }
  });

  // Usage tracking
  app.post('/api/usage', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const validatedData = insertUsageRecordSchema.parse({
        ...req.body,
        userId,
      });

      const usageRecord = await storage.createUsageRecord(validatedData);
      res.json(usageRecord);
    } catch (error) {
      console.error("Error creating usage record:", error);
      res.status(500).json({ message: "Failed to create usage record" });
    }
  });

  app.get('/api/usage/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      const days = parseInt(req.query.days as string) || 7;
      
      if (!user || !user.familyId) {
        return res.status(400).json({ message: "User not part of a family" });
      }

      const stats = await storage.getFamilyUsageStats(user.familyId, days);
      const userUsage = await storage.getUserUsageRecords(userId, days);
      
      res.json({
        familyStats: stats,
        userUsage,
      });
    } catch (error) {
      console.error("Error fetching usage stats:", error);
      res.status(500).json({ message: "Failed to fetch usage stats" });
    }
  });

  // Quiz system
  app.get('/api/quizzes', isAuthenticated, async (req: any, res) => {
    try {
      const quizzes = await storage.getAllQuizzes();
      res.json(quizzes);
    } catch (error) {
      console.error("Error fetching quizzes:", error);
      res.status(500).json({ message: "Failed to fetch quizzes" });
    }
  });

  app.get('/api/quizzes/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const quiz = await storage.getQuizById(id);
      
      if (!quiz) {
        return res.status(404).json({ message: "Quiz not found" });
      }

      res.json(quiz);
    } catch (error) {
      console.error("Error fetching quiz:", error);
      res.status(500).json({ message: "Failed to fetch quiz" });
    }
  });

  app.post('/api/quizzes/generate', isAuthenticated, async (req: any, res) => {
    try {
      const { subject, difficulty, count } = req.body;
      
      const questions = await generateQuizQuestions(subject, difficulty || 'medium', count || 5);
      
      const quiz = await storage.createQuiz({
        title: `${subject} Quiz - ${difficulty || 'Medium'}`,
        subject,
        difficulty: difficulty || 'medium',
        questions: questions,
      });

      res.json(quiz);
    } catch (error) {
      console.error("Error generating quiz:", error);
      res.status(500).json({ message: "Failed to generate quiz" });
    }
  });

  app.post('/api/quiz-attempts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const validatedData = insertQuizAttemptSchema.parse({
        ...req.body,
        userId,
      });

      const attempt = await storage.createQuizAttempt(validatedData);
      res.json(attempt);
    } catch (error) {
      console.error("Error creating quiz attempt:", error);
      res.status(500).json({ message: "Failed to create quiz attempt" });
    }
  });

  app.get('/api/quiz-attempts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const limit = parseInt(req.query.limit as string) || 10;
      
      const attempts = await storage.getUserQuizAttempts(userId, limit);
      res.json(attempts);
    } catch (error) {
      console.error("Error fetching quiz attempts:", error);
      res.status(500).json({ message: "Failed to fetch quiz attempts" });
    }
  });

  // AI recommendations
  app.get('/api/recommendations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || !user.familyId) {
        return res.status(400).json({ message: "User not part of a family" });
      }

      const recommendations = await storage.getFamilyRecommendations(user.familyId);
      res.json(recommendations);
    } catch (error) {
      console.error("Error fetching recommendations:", error);
      res.status(500).json({ message: "Failed to fetch recommendations" });
    }
  });

  app.post('/api/recommendations/generate', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || !user.familyId || user.role !== 'parent') {
        return res.status(403).json({ message: "Only parents can generate recommendations" });
      }

      const usageStats = await storage.getFamilyUsageStats(user.familyId, 7);
      const familyMembers = await storage.getFamilyMembers(user.familyId);

      const recommendations = await generateAIRecommendations(user.familyId, usageStats, familyMembers);
      
      // Save recommendations to database
      const savedRecommendations = [];
      for (const rec of recommendations) {
        const saved = await storage.createAIRecommendation(rec);
        savedRecommendations.push(saved);
      }

      res.json(savedRecommendations);
    } catch (error) {
      console.error("Error generating recommendations:", error);
      res.status(500).json({ message: "Failed to generate recommendations" });
    }
  });

  app.patch('/api/recommendations/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || !user.familyId || user.role !== 'parent') {
        return res.status(403).json({ message: "Only parents can manage recommendations" });
      }

      const { id } = req.params;
      const updates = req.body;

      const updatedRecommendation = await storage.updateAIRecommendation(id, updates);
      res.json(updatedRecommendation);
    } catch (error) {
      console.error("Error updating recommendation:", error);
      res.status(500).json({ message: "Failed to update recommendation" });
    }
  });

  // Family management
  app.post('/api/family', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || user.role !== 'parent') {
        return res.status(403).json({ message: "Only parents can create families" });
      }

      const family = await storage.createFamily({
        name: req.body.name || 'My Family',
        parentId: userId,
      });

      // Update user's familyId
      await storage.upsertUser({
        ...user,
        familyId: family.id,
      });

      res.json(family);
    } catch (error) {
      console.error("Error creating family:", error);
      res.status(500).json({ message: "Failed to create family" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
