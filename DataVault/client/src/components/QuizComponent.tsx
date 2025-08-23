import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle, XCircle, Clock, Trophy, ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import type { Quiz, User } from "@shared/schema";

interface QuizComponentProps {
  quiz: Quiz;
  user?: User;
  onComplete: () => void;
}

interface Question {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

export default function QuizComponent({ quiz, user, onComplete }: QuizComponentProps) {
  const { toast } = useToast();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [isCompleted, setIsCompleted] = useState(false);
  const [score, setScore] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [timeSpent, setTimeSpent] = useState(0);
  const [startTime] = useState(Date.now());

  const questions: Question[] = Array.isArray(quiz.questions) ? quiz.questions : [];

  // Timer effect
  useEffect(() => {
    if (!isCompleted) {
      const timer = setInterval(() => {
        setTimeSpent(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [isCompleted, startTime]);

  const submitQuizMutation = useMutation({
    mutationFn: async (data: { quizId: string; score: number; totalQuestions: number; timeSpent: number; answers: number[] }) => {
      return await apiRequest("POST", "/api/quiz-attempts", data);
    },
    onSuccess: () => {
      toast({
        title: "Quiz Completed!",
        description: `You scored ${score}/${questions.length} (${Math.round((score / questions.length) * 100)}%)`,
      });
      setTimeout(() => {
        onComplete();
      }, 3000);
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
        description: "Failed to save quiz results",
        variant: "destructive",
      });
    },
  });

  const handleAnswerSelect = (answerIndex: number) => {
    const newAnswers = [...selectedAnswers];
    newAnswers[currentQuestionIndex] = answerIndex;
    setSelectedAnswers(newAnswers);
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      completeQuiz();
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const completeQuiz = () => {
    const finalScore = selectedAnswers.reduce((acc, answer, index) => {
      const question = questions[index];
      return acc + (answer === question.correctAnswer ? 1 : 0);
    }, 0);

    setScore(finalScore);
    setIsCompleted(true);
    setShowResults(true);

    // Submit quiz results
    submitQuizMutation.mutate({
      quizId: quiz.id,
      score: finalScore,
      totalQuestions: questions.length,
      timeSpent,
      answers: selectedAnswers,
    });
  };

  const resetQuiz = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswers([]);
    setIsCompleted(false);
    setScore(0);
    setShowResults(false);
    setTimeSpent(0);
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return "text-chart-2";
    if (percentage >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBadgeVariant = (percentage: number) => {
    if (percentage >= 80) return "bg-chart-2 text-white";
    if (percentage >= 60) return "bg-yellow-500 text-white";
    return "bg-red-500 text-white";
  };

  if (questions.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Alert>
          <AlertDescription>
            This quiz has no questions available. Please try generating a new quiz.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // Results Screen
  if (showResults) {
    const percentage = Math.round((score / questions.length) * 100);
    
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trophy className={`h-8 w-8 ${getScoreColor(percentage)}`} />
            </div>
            <CardTitle className="text-2xl">Quiz Completed!</CardTitle>
            <div className="flex items-center justify-center space-x-4 mt-4">
              <Badge className={`text-lg px-4 py-2 ${getScoreBadgeVariant(percentage)}`} data-testid="badge-final-score">
                {score}/{questions.length} ({percentage}%)
              </Badge>
              <div className="flex items-center text-gray-500">
                <Clock className="h-4 w-4 mr-1" />
                <span className="text-sm" data-testid="text-time-spent">{formatTime(timeSpent)}</span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            
            {/* Performance Feedback */}
            <div className="text-center">
              <p className="text-lg text-gray-700 mb-2">
                {percentage >= 90 ? "Excellent work! Outstanding performance!" :
                 percentage >= 80 ? "Great job! You have a strong understanding." :
                 percentage >= 70 ? "Good effort! Keep practicing to improve." :
                 percentage >= 60 ? "Fair attempt. Focus on areas you missed." :
                 "Keep studying and try again. Practice makes perfect!"}
              </p>
              <p className="text-sm text-gray-500">
                Subject: {quiz.subject} | Difficulty: {quiz.difficulty}
              </p>
            </div>

            {/* Question Review */}
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-gray-900">Question Review</h4>
              {questions.map((question, index) => {
                const userAnswer = selectedAnswers[index];
                const isCorrect = userAnswer === question.correctAnswer;
                
                return (
                  <div 
                    key={index} 
                    className={`p-4 rounded-lg border-2 ${isCorrect ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}
                    data-testid={`question-review-${index}`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
                        isCorrect ? 'bg-green-500' : 'bg-red-500'
                      }`}>
                        {isCorrect ? 
                          <CheckCircle className="h-4 w-4 text-white" /> : 
                          <XCircle className="h-4 w-4 text-white" />
                        }
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 mb-2">
                          Question {index + 1}: {question.question}
                        </p>
                        <div className="space-y-1">
                          <p className="text-sm">
                            <span className="font-medium">Your answer:</span>{" "}
                            <span className={isCorrect ? "text-green-700" : "text-red-700"}>
                              {question.options[userAnswer] || "No answer selected"}
                            </span>
                          </p>
                          {!isCorrect && (
                            <p className="text-sm">
                              <span className="font-medium">Correct answer:</span>{" "}
                              <span className="text-green-700">
                                {question.options[question.correctAnswer]}
                              </span>
                            </p>
                          )}
                          {question.explanation && (
                            <p className="text-sm text-gray-600 mt-2">
                              <span className="font-medium">Explanation:</span> {question.explanation}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Action Buttons */}
            <div className="flex justify-center space-x-4 pt-6">
              <Button 
                variant="outline"
                onClick={resetQuiz}
                data-testid="button-retake-quiz"
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Retake Quiz
              </Button>
              <Button 
                onClick={onComplete}
                className="bg-primary hover:bg-primary/90"
                data-testid="button-back-to-quizzes"
              >
                Back to Quizzes
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Quiz Taking Screen
  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
  const selectedAnswer = selectedAnswers[currentQuestionIndex];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between mb-4">
            <div>
              <CardTitle className="text-xl">{quiz.title}</CardTitle>
              <div className="flex items-center space-x-4 mt-2">
                <Badge variant="secondary">{quiz.subject}</Badge>
                <Badge variant="outline" className="capitalize">{quiz.difficulty}</Badge>
                <div className="flex items-center text-gray-500">
                  <Clock className="h-4 w-4 mr-1" />
                  <span className="text-sm" data-testid="text-timer">{formatTime(timeSpent)}</span>
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Question</p>
              <p className="text-lg font-semibold text-primary" data-testid="text-question-progress">
                {currentQuestionIndex + 1} of {questions.length}
              </p>
            </div>
          </div>
          <Progress value={progress} className="h-2" />
        </CardHeader>
        
        <CardContent className="space-y-6">
          
          {/* Current Question */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4" data-testid="text-current-question">
              {currentQuestion.question}
            </h3>
            
            {/* Answer Options */}
            <div className="space-y-3">
              {currentQuestion.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(index)}
                  className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                    selectedAnswer === index
                      ? 'border-primary bg-primary/5 text-primary'
                      : 'border-gray-200 hover:border-gray-300 text-gray-700'
                  }`}
                  data-testid={`answer-option-${index}`}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      selectedAnswer === index
                        ? 'border-primary bg-primary text-white'
                        : 'border-gray-300'
                    }`}>
                      <span className="text-sm font-medium">
                        {String.fromCharCode(65 + index)}
                      </span>
                    </div>
                    <span>{option}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between pt-6">
            <Button
              variant="outline"
              onClick={handlePreviousQuestion}
              disabled={currentQuestionIndex === 0}
              data-testid="button-previous"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Previous
            </Button>
            
            <div className="flex items-center space-x-2">
              {questions.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentQuestionIndex(index)}
                  className={`w-8 h-8 rounded-full text-xs font-medium transition-colors ${
                    index === currentQuestionIndex
                      ? 'bg-primary text-white'
                      : selectedAnswers[index] !== undefined
                      ? 'bg-chart-2 text-white'
                      : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                  }`}
                  data-testid={`question-nav-${index}`}
                >
                  {index + 1}
                </button>
              ))}
            </div>

            <Button
              onClick={handleNextQuestion}
              disabled={selectedAnswer === undefined}
              className="bg-primary hover:bg-primary/90"
              data-testid="button-next"
            >
              {currentQuestionIndex === questions.length - 1 ? (
                <>
                  <Trophy className="h-4 w-4 mr-2" />
                  Complete Quiz
                </>
              ) : (
                <>
                  Next
                  <ArrowRight className="h-4 w-4 ml-2" />
                </>
              )}
            </Button>
          </div>

          {/* Quiz Progress Summary */}
          <div className="pt-4 border-t border-gray-200">
            <div className="flex items-center justify-between text-sm text-gray-500">
              <span>
                Answered: {selectedAnswers.filter(answer => answer !== undefined).length} of {questions.length}
              </span>
              <span>
                Progress: {Math.round(progress)}%
              </span>
            </div>
          </div>

        </CardContent>
      </Card>
    </div>
  );
}
