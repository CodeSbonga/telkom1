import OpenAI from "openai";
import type { User, InsertAIRecommendation } from "@shared/schema";

const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export async function generateQuizQuestions(subject: string, difficulty: string, count: number) {
  try {
    const prompt = `Generate ${count} multiple choice quiz questions for ${subject} at ${difficulty} level. 
    Each question should have 4 options with only one correct answer.
    Return the response as a JSON array with this format:
    [
      {
        "question": "Question text",
        "options": ["Option A", "Option B", "Option C", "Option D"],
        "correctAnswer": 0,
        "explanation": "Brief explanation of the correct answer"
      }
    ]`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "system",
          content: "You are an educational quiz generator. Create engaging, accurate questions appropriate for the specified subject and difficulty level."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || '[]');
    return result.questions || result; // Handle different response formats
  } catch (error) {
    console.error("Error generating quiz questions:", error);
    throw new Error("Failed to generate quiz questions");
  }
}

export async function analyzeWebsiteContent(websiteUrl: string) {
  try {
    const prompt = `Analyze the website "${websiteUrl}" and determine if it should be allowed, blocked, or flagged for family content filtering.
    Consider factors like:
    - Educational value
    - Age-appropriate content
    - Potential distractions during study time
    - Social media and entertainment content
    
    Return your analysis as JSON:
    {
      "recommendation": "allowed" | "blocked" | "flagged",
      "reason": "Brief explanation for the recommendation",
      "category": "education" | "entertainment" | "social" | "news" | "other",
      "riskLevel": 1-5,
      "studyModeRecommendation": "allow" | "block" | "time_limit"
    }`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "system",
          content: "You are a content analysis AI specializing in family-safe internet filtering and educational content assessment."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
    });

    return JSON.parse(response.choices[0].message.content || '{}');
  } catch (error) {
    console.error("Error analyzing website content:", error);
    throw new Error("Failed to analyze website content");
  }
}

export async function generateAIRecommendations(
  familyId: string, 
  usageStats: any, 
  familyMembers: User[]
): Promise<InsertAIRecommendation[]> {
  try {
    const studentsData = familyMembers
      .filter(member => member.role === 'student')
      .map(student => ({
        name: `${student.firstName} ${student.lastName}`,
        age: "N/A", // We don't have age in our schema
        role: student.role
      }));

    const prompt = `Based on the following family usage data, generate personalized recommendations for improving study habits and digital wellness:

    Usage Stats (last 7 days):
    - Total study time: ${usageStats.totalStudyTime || 0} minutes
    - Total entertainment time: ${usageStats.totalEntertainmentTime || 0} minutes  
    - Blocked attempts: ${usageStats.blockedAttempts || 0}
    
    Family members: ${JSON.stringify(studentsData)}
    
    Generate 2-4 actionable recommendations. Return as JSON array:
    [
      {
        "type": "block_site" | "study_time" | "quiz_suggestion" | "schedule_adjustment",
        "title": "Short recommendation title",
        "description": "Detailed explanation and benefits",
        "actionData": {
          "websiteUrl": "if blocking a site",
          "timeLimit": "if setting time limits",
          "subject": "if suggesting quiz topics",
          "priority": "high" | "medium" | "low"
        }
      }
    ]`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "system",
          content: "You are an AI family digital wellness advisor. Provide practical, actionable recommendations based on usage patterns."
        },
        {
          role: "user", 
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || '[]');
    const recommendations = result.recommendations || result;

    return recommendations.map((rec: any): InsertAIRecommendation => ({
      familyId,
      type: rec.type,
      title: rec.title,
      description: rec.description,
      actionData: rec.actionData,
    }));
  } catch (error) {
    console.error("Error generating AI recommendations:", error);
    throw new Error("Failed to generate AI recommendations");
  }
}

export async function generatePersonalizedLearningPath(
  userId: string,
  subject: string,
  currentLevel: string,
  strengths: string[],
  weaknesses: string[]
) {
  try {
    const prompt = `Create a personalized learning path for a student studying ${subject} at ${currentLevel} level.
    
    Student Profile:
    - Current strengths: ${strengths.join(', ')}
    - Areas for improvement: ${weaknesses.join(', ')}
    
    Generate a structured learning plan with:
    - 5-7 learning objectives
    - Recommended study sequence
    - Practice activities
    - Assessment milestones
    
    Return as JSON:
    {
      "learningPath": {
        "objectives": ["objective 1", "objective 2", ...],
        "sequence": [
          {
            "week": 1,
            "focus": "topic area",
            "activities": ["activity 1", "activity 2"],
            "assessments": ["quiz topic", "practice problems"]
          }
        ],
        "resources": ["recommended resources"],
        "milestones": ["milestone 1", "milestone 2"]
      }
    }`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "system",
          content: "You are an AI educational consultant specializing in personalized learning plans for students."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
    });

    return JSON.parse(response.choices[0].message.content || '{}');
  } catch (error) {
    console.error("Error generating learning path:", error);
    throw new Error("Failed to generate learning path");
  }
}
