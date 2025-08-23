import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Brain, Play, TrendingUp, Star, Clock, BookOpen } from "lucide-react";
import { Link } from "wouter";
import type { QuizAttempt, User } from "@shared/schema";

interface AILearningAssistantProps {
  recentQuizzes: QuizAttempt[];
  user?: User;
}

export default function AILearningAssistant({ recentQuizzes, user }: AILearningAssistantProps) {
  const { toast } = useToast();

  const generateRecommendationsMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/recommendations/generate", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      toast({
        title: "AI Recommendations Generated",
        description: "New learning recommendations have been created based on recent activity",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to generate AI recommendations",
        variant: "destructive",
      });
    },
  });

  const calculateProgress = () => {
    if (recentQuizzes.length === 0) return 0;
    
    const totalScore = recentQuizzes.reduce((acc, quiz) => {
      return acc + (quiz.score / quiz.totalQuestions * 100);
    }, 0);
    
    return Math.round(totalScore / recentQuizzes.length);
  };

  const getStarRating = (score: number) => {
    const percentage = score;
    if (percentage >= 90) return 5;
    if (percentage >= 80) return 4;
    if (percentage >= 70) return 3;
    if (percentage >= 60) return 2;
    return 1;
  };

  const renderStars = (count: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star 
        key={i} 
        className={`h-3 w-3 ${i < count ? "text-yellow-400 fill-current" : "text-gray-300"}`} 
      />
    ));
  };

  const getCurrentLearningSubject = () => {
    if (recentQuizzes.length === 0) return "Start your learning journey";
    
    // For now, we'll just use a default since we don't have quiz subject in attempts
    return "General Knowledge";
  };

  const progress = calculateProgress();

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center">
            <Brain className="h-5 w-5 mr-2 text-primary" />
            AI Learning Assistant
          </CardTitle>
          <div className="w-3 h-3 bg-chart-2 rounded-full" data-testid="ai-status-indicator"></div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">

        {/* Current Learning Session */}
        <div className="p-4 bg-gradient-to-r from-blue-50 to-green-50 rounded-lg">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Brain className="text-white h-4 w-4" />
            </div>
            <div>
              <p className="font-medium text-gray-900 text-sm" data-testid="text-learning-path">
                {user?.firstName ? `${user.firstName}'s Learning Path` : "Your Learning Path"}
              </p>
              <p className="text-xs text-gray-500" data-testid="text-current-subject">
                {getCurrentLearningSubject()}
              </p>
            </div>
          </div>
          <div className="bg-white bg-opacity-50 rounded-lg p-3">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-700">Progress</span>
              <span className="text-sm font-medium text-primary" data-testid="text-progress-percentage">
                {progress}%
              </span>
            </div>
            <Progress value={progress} className="h-2" />
            {recentQuizzes.length === 0 && (
              <p className="text-xs text-gray-600 mt-2">
                Complete your first quiz to start tracking progress
              </p>
            )}
          </div>
        </div>

        {/* Quiz Performance */}
        <div>
          <h4 className="text-sm font-medium text-gray-900 mb-3">Recent Quiz Performance</h4>
          <div className="space-y-3">
            {recentQuizzes.length > 0 ? (
              recentQuizzes.slice(0, 2).map((attempt, index) => {
                const percentage = Math.round((attempt.score / attempt.totalQuestions) * 100);
                const stars = getStarRating(percentage);
                
                return (
                  <div 
                    key={attempt.id} 
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    data-testid={`quiz-performance-${index}`}
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        Quiz Attempt #{recentQuizzes.length - index}
                      </p>
                      <div className="flex items-center space-x-2">
                        <Clock className="h-3 w-3 text-gray-400" />
                        <p className="text-xs text-gray-500">
                          {attempt.completedAt ? new Date(attempt.completedAt).toLocaleDateString() : 'Unknown date'}
                        </p>
                        <span className="text-xs text-gray-400">•</span>
                        <p className="text-xs text-gray-500">
                          {attempt.score}/{attempt.totalQuestions} questions
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-semibold ${
                        percentage >= 80 ? "text-chart-2" : 
                        percentage >= 60 ? "text-yellow-600" : 
                        "text-red-600"
                      }`} data-testid={`quiz-score-${index}`}>
                        {percentage}%
                      </p>
                      <div className="flex items-center">
                        {renderStars(stars)}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-6 text-gray-500">
                <BookOpen className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                <p className="text-sm">No quiz attempts yet</p>
                <p className="text-xs">Start your first quiz to see performance data</p>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-3">
          <Link href="/quiz" className="flex-1">
            <Button 
              className="w-full bg-chart-2 hover:bg-chart-2/90 text-white"
              data-testid="button-start-quiz"
            >
              <Play className="h-4 w-4 mr-2" />
              Start Quiz
            </Button>
          </Link>
          <Button 
            variant="outline"
            className="flex-1 border-gray-300 text-gray-700 hover:bg-gray-50"
            onClick={() => {
              if (user?.role === "parent") {
                generateRecommendationsMutation.mutate();
              } else {
                toast({
                  title: "Feature Available",
                  description: "Ask a parent to generate AI learning recommendations",
                });
              }
            }}
            disabled={generateRecommendationsMutation.isPending}
            data-testid="button-view-progress"
          >
            {generateRecommendationsMutation.isPending ? (
              <>
                <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin mr-2" />
                Generating...
              </>
            ) : (
              <>
                <TrendingUp className="h-4 w-4 mr-2" />
                {user?.role === "parent" ? "Generate AI Tips" : "View Progress"}
              </>
            )}
          </Button>
        </div>

        {/* Learning Insights */}
        {recentQuizzes.length > 0 && (
          <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-start space-x-2">
              <Brain className="h-4 w-4 text-primary mt-0.5" />
              <div>
                <p className="text-sm font-medium text-gray-900">AI Insight</p>
                <p className="text-xs text-gray-600 mt-1">
                  {progress >= 80 ? 
                    "Excellent performance! Consider trying harder difficulty levels." :
                    progress >= 60 ?
                    "Good progress! Focus on areas where you scored lower." :
                    "Keep practicing! Regular quizzes will help improve your scores."}
                </p>
              </div>
            </div>
          </div>
        )}

      </CardContent>
    </Card>
  );
}
