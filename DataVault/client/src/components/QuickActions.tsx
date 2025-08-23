import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { GraduationCap, Lightbulb, Check, X } from "lucide-react";
import type { StudyModeRule, AIRecommendation, User } from "@shared/schema";

interface QuickActionsProps {
  studyModeRule?: StudyModeRule;
  recommendations: AIRecommendation[];
  user?: User;
}

export default function QuickActions({ studyModeRule, recommendations, user }: QuickActionsProps) {
  const { toast } = useToast();
  const [isStudyModeEnabled, setIsStudyModeEnabled] = useState(studyModeRule?.isEnabled || false);

  const updateStudyModeMutation = useMutation({
    mutationFn: async (enabled: boolean) => {
      return await apiRequest("POST", "/api/study-mode", {
        isEnabled: enabled,
        startTime: "08:00",
        endTime: "18:00",
        activeDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      toast({
        title: "Study Mode Updated",
        description: `Study mode is now ${isStudyModeEnabled ? "enabled" : "disabled"}`,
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
      setIsStudyModeEnabled(!isStudyModeEnabled); // Revert on error
      toast({
        title: "Error",
        description: "Failed to update study mode",
        variant: "destructive",
      });
    },
  });

  const handleRecommendationMutation = useMutation({
    mutationFn: async ({ id, action }: { id: string; action: "apply" | "dismiss" }) => {
      return await apiRequest("PATCH", `/api/recommendations/${id}`, {
        isApplied: action === "apply",
        isDismissed: action === "dismiss",
      });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      toast({
        title: variables.action === "apply" ? "Recommendation Applied" : "Recommendation Dismissed",
        description: `The AI recommendation has been ${variables.action === "apply" ? "applied" : "dismissed"}.`,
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
        description: "Failed to update recommendation",
        variant: "destructive",
      });
    },
  });

  const handleStudyModeToggle = (enabled: boolean) => {
    if (user?.role !== "parent") {
      toast({
        title: "Access Denied",
        description: "Only parents can control study mode",
        variant: "destructive",
      });
      return;
    }
    setIsStudyModeEnabled(enabled);
    updateStudyModeMutation.mutate(enabled);
  };

  const handleRecommendationAction = (id: string, action: "apply" | "dismiss") => {
    if (user?.role !== "parent") {
      toast({
        title: "Access Denied", 
        description: "Only parents can manage recommendations",
        variant: "destructive",
      });
      return;
    }
    handleRecommendationMutation.mutate({ id, action });
  };

  const canControlStudyMode = user?.role === "parent";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        
        {/* Study Mode Toggle */}
        <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <GraduationCap className="text-white h-5 w-5" />
            </div>
            <div>
              <p className="font-medium text-gray-900">Study Mode</p>
              <p className="text-sm text-gray-500">
                {isStudyModeEnabled ? "Active" : "Inactive"}
              </p>
            </div>
          </div>
          <Switch
            checked={isStudyModeEnabled}
            onCheckedChange={handleStudyModeToggle}
            disabled={!canControlStudyMode || updateStudyModeMutation.isPending}
            data-testid="switch-study-mode"
          />
        </div>

        {!canControlStudyMode && (
          <Alert>
            <AlertDescription className="text-sm">
              Only parents can control study mode settings
            </AlertDescription>
          </Alert>
        )}

        {/* AI Recommendations */}
        {recommendations.length > 0 && (
          <div className="space-y-3">
            {recommendations.slice(0, 2).map((recommendation) => (
              <div 
                key={recommendation.id} 
                className="p-4 bg-green-50 rounded-lg border border-green-200"
                data-testid={`recommendation-${recommendation.id}`}
              >
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-chart-2 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Lightbulb className="text-white h-4 w-4" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 text-sm">
                      {recommendation.title}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      {recommendation.description}
                    </p>
                    {canControlStudyMode && (
                      <div className="flex space-x-2 mt-3">
                        <Button 
                          size="sm"
                          className="bg-chart-2 hover:bg-chart-2/90 text-white h-7 text-xs"
                          onClick={() => handleRecommendationAction(recommendation.id, "apply")}
                          disabled={handleRecommendationMutation.isPending}
                          data-testid={`button-apply-${recommendation.id}`}
                        >
                          <Check className="h-3 w-3 mr-1" />
                          Apply
                        </Button>
                        <Button 
                          size="sm"
                          variant="secondary"
                          className="h-7 text-xs"
                          onClick={() => handleRecommendationAction(recommendation.id, "dismiss")}
                          disabled={handleRecommendationMutation.isPending}
                          data-testid={`button-dismiss-${recommendation.id}`}
                        >
                          <X className="h-3 w-3 mr-1" />
                          Dismiss
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {recommendations.length === 0 && (
          <Alert>
            <AlertDescription className="text-sm">
              No AI recommendations available. Generate new recommendations from the analytics section.
            </AlertDescription>
          </Alert>
        )}

      </CardContent>
    </Card>
  );
}
