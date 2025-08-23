import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import QuickActions from "@/components/QuickActions";
import FamilyMembers from "@/components/FamilyMembers";
import ContentFiltering from "@/components/ContentFiltering";
import AILearningAssistant from "@/components/AILearningAssistant";
import AnalyticsDashboard from "@/components/AnalyticsDashboard";
import { Clock, Shield, Trophy, Bot } from "lucide-react";

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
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
  }, [isAuthenticated, isLoading, toast]);

  const { data: dashboardData, isLoading: isDashboardLoading, error } = useQuery({
    queryKey: ["/api/dashboard"],
    enabled: isAuthenticated,
    retry: false,
  });

  useEffect(() => {
    if (error && isUnauthorizedError(error as Error)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [error, toast]);

  if (isLoading || isDashboardLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mx-auto">
            <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mx-auto">
            <span className="text-red-600 text-xl">⚠</span>
          </div>
          <p className="text-gray-600">Failed to load dashboard data</p>
        </div>
      </div>
    );
  }

  const {
    user,
    familyMembers = [],
    studyModeRule,
    contentRules = [],
    recommendations = [],
    usageStats = {},
    devices = [],
    recentQuizzes = [],
  } = dashboardData || {
    user: undefined,
    familyMembers: [],
    studyModeRule: undefined,
    contentRules: [],
    recommendations: [],
    usageStats: {},
    devices: [],
    recentQuizzes: []
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header user={user} />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Sidebar */}
          <aside className="lg:w-80 space-y-6">
            <QuickActions 
              studyModeRule={studyModeRule}
              recommendations={recommendations}
              user={user}
            />
            <FamilyMembers 
              familyMembers={familyMembers}
              devices={devices}
            />
          </aside>

          {/* Main Content */}
          <main className="flex-1 space-y-8">
            
            {/* Overview Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Study Time Today</p>
                    <p className="text-2xl font-semibold text-gray-900 mt-1" data-testid="text-study-time">
                      {Math.floor((usageStats.totalStudyTime || 0) / 60)}h {(usageStats.totalStudyTime || 0) % 60}m
                    </p>
                    <p className="text-sm text-chart-2 font-medium mt-1">Last 7 days</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <Clock className="h-5 w-5 text-chart-2" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Blocked Attempts</p>
                    <p className="text-2xl font-semibold text-gray-900 mt-1" data-testid="text-blocked-attempts">
                      {usageStats.blockedAttempts || 0}
                    </p>
                    <p className="text-sm text-red-500 font-medium mt-1">Last 7 days</p>
                  </div>
                  <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                    <Shield className="h-5 w-5 text-red-500" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Quiz Average</p>
                    <p className="text-2xl font-semibold text-gray-900 mt-1" data-testid="text-quiz-average">
                      {recentQuizzes.length > 0 
                        ? Math.round(recentQuizzes.reduce((acc: number, quiz: any) => acc + (quiz.score / quiz.totalQuestions * 100), 0) / recentQuizzes.length)
                        : 0}%
                    </p>
                    <p className="text-sm text-primary font-medium mt-1">Recent attempts</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Trophy className="h-5 w-5 text-primary" />
                  </div>
                </div>
              </div>
            </div>

            {/* Content Management Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <ContentFiltering 
                contentRules={contentRules}
                user={user}
              />
              <AILearningAssistant 
                recentQuizzes={recentQuizzes}
                user={user}
              />
            </div>

            {/* Analytics Dashboard */}
            <AnalyticsDashboard 
              usageStats={usageStats}
              familyMembers={familyMembers}
              user={user}
            />

          </main>
        </div>
      </div>

      {/* Floating AI Assistant */}
      <div className="fixed bottom-6 right-6 z-50">
        <button 
          className="w-14 h-14 bg-chart-2 hover:bg-chart-2/90 text-white rounded-full shadow-lg transition-all duration-300 transform hover:scale-105"
          data-testid="button-ai-assistant"
          onClick={() => {
            toast({
              title: "AI Assistant",
              description: "Chat interface coming soon!",
            });
          }}
        >
          <Bot className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
