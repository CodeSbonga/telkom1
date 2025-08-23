import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import Header from "@/components/Header";
import QuizComponent from "@/components/QuizComponent";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Play, BookOpen, Trophy, Clock } from "lucide-react";

export default function Quiz() {
  const { id } = useParams();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading, user } = useAuth();
  const [showQuizSelection, setShowQuizSelection] = useState(!id);
  const [selectedSubject, setSelectedSubject] = useState<string>("");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("medium");

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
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
  }, [isAuthenticated, authLoading, toast]);

  // Get available quizzes
  const { data: quizzes = [] } = useQuery({
    queryKey: ["/api/quizzes"],
    enabled: isAuthenticated,
  });

  // Get specific quiz if ID is provided
  const { data: currentQuiz, isLoading: quizLoading } = useQuery({
    queryKey: ["/api/quizzes", id],
    enabled: isAuthenticated && !!id,
  });

  // Get user's quiz attempts
  const { data: userAttempts = [] } = useQuery({
    queryKey: ["/api/quiz-attempts"],
    enabled: isAuthenticated,
  });

  // Generate new quiz mutation
  const generateQuizMutation = useMutation({
    mutationFn: async (data: { subject: string; difficulty: string; count: number }) => {
      return await apiRequest("POST", "/api/quizzes/generate", data);
    },
    onSuccess: (response) => {
      const quizData = response.json();
      navigate(`/quiz/${quizData.id}`);
      queryClient.invalidateQueries({ queryKey: ["/api/quizzes"] });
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
        description: "Failed to generate quiz. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleGenerateQuiz = () => {
    if (!selectedSubject) {
      toast({
        title: "Subject Required",
        description: "Please select a subject for the quiz.",
        variant: "destructive",
      });
      return;
    }

    generateQuizMutation.mutate({
      subject: selectedSubject,
      difficulty: selectedDifficulty,
      count: 5,
    });
  };

  const subjects = [
    "Mathematics",
    "Science", 
    "History",
    "Geography",
    "English",
    "Computer Science",
    "Biology",
    "Chemistry",
    "Physics",
    "Literature"
  ];

  const difficulties = [
    { value: "easy", label: "Easy" },
    { value: "medium", label: "Medium" },
    { value: "hard", label: "Hard" }
  ];

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mx-auto">
            <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Quiz Selection Screen
  if (showQuizSelection || !id) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header user={user} />
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="flex items-center space-x-4 mb-8">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => navigate("/")}
              data-testid="button-back-dashboard"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Quiz Center</h1>
              <p className="text-gray-600">Test your knowledge and track your progress</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Generate New Quiz */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Play className="h-5 w-5 mr-2 text-primary" />
                  Generate New Quiz
                </CardTitle>
                <CardDescription>
                  Create a personalized quiz with AI-generated questions
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Subject
                  </label>
                  <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                    <SelectTrigger data-testid="select-subject">
                      <SelectValue placeholder="Choose a subject" />
                    </SelectTrigger>
                    <SelectContent>
                      {subjects.map((subject) => (
                        <SelectItem key={subject} value={subject}>
                          {subject}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Difficulty
                  </label>
                  <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
                    <SelectTrigger data-testid="select-difficulty">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {difficulties.map((diff) => (
                        <SelectItem key={diff.value} value={diff.value}>
                          {diff.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button 
                  className="w-full bg-primary hover:bg-primary/90"
                  onClick={handleGenerateQuiz}
                  disabled={generateQuizMutation.isPending}
                  data-testid="button-generate-quiz"
                >
                  {generateQuizMutation.isPending ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <BookOpen className="h-4 w-4 mr-2" />
                      Generate Quiz
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Recent Quiz Attempts */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Trophy className="h-5 w-5 mr-2 text-chart-3" />
                  Your Progress
                </CardTitle>
                <CardDescription>
                  Review your recent quiz performance
                </CardDescription>
              </CardHeader>
              <CardContent>
                {userAttempts.length > 0 ? (
                  <div className="space-y-3">
                    {userAttempts.slice(0, 5).map((attempt, index) => (
                      <div 
                        key={attempt.id} 
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                        data-testid={`quiz-attempt-${index}`}
                      >
                        <div>
                          <p className="font-medium text-gray-900 text-sm">
                            Quiz Attempt
                          </p>
                          <p className="text-xs text-gray-500 flex items-center">
                            <Clock className="h-3 w-3 mr-1" />
                            {new Date(attempt.completedAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-primary">
                            {Math.round((attempt.score / attempt.totalQuestions) * 100)}%
                          </p>
                          <p className="text-xs text-gray-500">
                            {attempt.score}/{attempt.totalQuestions}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Trophy className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p>No quiz attempts yet</p>
                    <p className="text-sm">Generate your first quiz to get started!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Available Quizzes */}
          {quizzes.length > 0 && (
            <Card className="mt-8">
              <CardHeader>
                <CardTitle>Available Quizzes</CardTitle>
                <CardDescription>
                  Choose from previously generated quizzes
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {quizzes.map((quiz) => (
                    <div 
                      key={quiz.id}
                      className="p-4 border border-gray-200 rounded-lg hover:border-primary/30 transition-colors cursor-pointer"
                      onClick={() => navigate(`/quiz/${quiz.id}`)}
                      data-testid={`quiz-card-${quiz.id}`}
                    >
                      <h4 className="font-medium text-gray-900 mb-2">{quiz.title}</h4>
                      <div className="flex items-center justify-between text-sm text-gray-500">
                        <span>{quiz.subject}</span>
                        <span className="capitalize">{quiz.difficulty}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    );
  }

  // Quiz Taking Screen
  if (quizLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mx-auto">
            <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="text-gray-600">Loading quiz...</p>
        </div>
      </div>
    );
  }

  if (!currentQuiz) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header user={user} />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Quiz not found</h2>
            <Button onClick={() => navigate("/quiz")} data-testid="button-back-quiz-center">
              Back to Quiz Center
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header user={user} />
      <QuizComponent 
        quiz={currentQuiz}
        user={user}
        onComplete={() => {
          queryClient.invalidateQueries({ queryKey: ["/api/quiz-attempts"] });
          navigate("/quiz");
        }}
      />
    </div>
  );
}
