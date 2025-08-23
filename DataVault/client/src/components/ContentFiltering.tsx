import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Settings, CheckCircle, XCircle, AlertTriangle, Plus, Globe } from "lucide-react";
import type { ContentRule, User } from "@shared/schema";

interface ContentFilteringProps {
  contentRules: ContentRule[];
  user?: User;
}

export default function ContentFiltering({ contentRules, user }: ContentFilteringProps) {
  const { toast } = useToast();
  const [showAddForm, setShowAddForm] = useState(false);
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [appName, setAppName] = useState("");
  const [status, setStatus] = useState<"allowed" | "blocked" | "ai_flagged">("blocked");

  const createContentRuleMutation = useMutation({
    mutationFn: async (data: { websiteUrl?: string; appName?: string; status: string }) => {
      return await apiRequest("POST", "/api/content-rules", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      setShowAddForm(false);
      setWebsiteUrl("");
      setAppName("");
      setStatus("blocked");
      toast({
        title: "Content Rule Created",
        description: "The content filtering rule has been added successfully",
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
        description: "Failed to create content rule",
        variant: "destructive",
      });
    },
  });

  const updateContentRuleMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<ContentRule> }) => {
      return await apiRequest("PATCH", `/api/content-rules/${id}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      toast({
        title: "Content Rule Updated",
        description: "The content filtering rule has been updated",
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
        description: "Failed to update content rule",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    if (!websiteUrl.trim() && !appName.trim()) {
      toast({
        title: "Input Required",
        description: "Please enter either a website URL or app name",
        variant: "destructive",
      });
      return;
    }

    createContentRuleMutation.mutate({
      websiteUrl: websiteUrl.trim() || undefined,
      appName: appName.trim() || undefined,
      status,
    });
  };

  const handleRuleAction = (rule: ContentRule, newStatus: string) => {
    updateContentRuleMutation.mutate({
      id: rule.id,
      updates: { status: newStatus as any },
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "allowed":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "blocked":
        return <XCircle className="h-4 w-4 text-red-600" />;
      case "ai_flagged":
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      default:
        return <Globe className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusBadge = (status: string, aiRecommendation?: boolean) => {
    const variants = {
      allowed: "bg-green-100 text-green-800",
      blocked: "bg-red-100 text-red-800",
      ai_flagged: "bg-yellow-100 text-yellow-800",
    };

    const labels = {
      allowed: "Always Allow",
      blocked: "Blocked",
      ai_flagged: "AI Flagged",
    };

    return (
      <Badge className={`text-xs ${variants[status as keyof typeof variants] || "bg-gray-100 text-gray-800"}`}>
        {labels[status as keyof typeof labels] || status}
        {aiRecommendation && " (AI)"}
      </Badge>
    );
  };

  const allowedRules = contentRules.filter(rule => rule.status === "allowed");
  const blockedRules = contentRules.filter(rule => rule.status === "blocked");
  const flaggedRules = contentRules.filter(rule => rule.status === "ai_flagged");
  
  const canManageRules = user?.role === "parent" || user?.role === "elderly";

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Content Filtering</CardTitle>
          <Button 
            variant="outline" 
            size="sm"
            className="text-primary hover:text-primary/80"
            data-testid="button-manage-all"
          >
            <Settings className="h-4 w-4 mr-1" />
            Manage All
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        
        {/* Educational Sites (Whitelisted) */}
        {allowedRules.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
              <CheckCircle className="text-chart-2 h-4 w-4 mr-2" />
              Educational Sites
            </h4>
            <div className="space-y-2">
              {allowedRules.slice(0, 3).map((rule) => (
                <div 
                  key={rule.id} 
                  className="flex items-center justify-between p-3 bg-green-50 rounded-lg"
                  data-testid={`allowed-rule-${rule.id}`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-6 h-6 bg-green-100 rounded flex items-center justify-center">
                      <Globe className="h-3 w-3 text-green-600" />
                    </div>
                    <span className="text-sm text-gray-900">
                      {rule.websiteUrl || rule.appName}
                    </span>
                  </div>
                  {getStatusBadge(rule.status, rule.aiRecommendation || undefined)}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Blocked Sites */}
        {(blockedRules.length > 0 || flaggedRules.length > 0) && (
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
              <XCircle className="text-red-500 h-4 w-4 mr-2" />
              Blocked & Flagged Sites
            </h4>
            <div className="space-y-2">
              {[...blockedRules, ...flaggedRules].slice(0, 3).map((rule) => (
                <div 
                  key={rule.id} 
                  className={`flex items-center justify-between p-3 rounded-lg ${
                    rule.status === "blocked" ? "bg-red-50" : "bg-yellow-50"
                  }`}
                  data-testid={`blocked-rule-${rule.id}`}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-6 h-6 rounded flex items-center justify-center ${
                      rule.status === "blocked" ? "bg-red-100" : "bg-yellow-100"
                    }`}>
                      {getStatusIcon(rule.status)}
                    </div>
                    <span className="text-sm text-gray-900">
                      {rule.websiteUrl || rule.appName}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    {getStatusBadge(rule.status, rule.aiRecommendation || undefined)}
                    {canManageRules && rule.status === "ai_flagged" && (
                      <div className="flex space-x-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 px-2 text-xs text-green-600 hover:bg-green-50"
                          onClick={() => handleRuleAction(rule, "allowed")}
                          data-testid={`button-allow-${rule.id}`}
                        >
                          Allow
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 px-2 text-xs text-red-600 hover:bg-red-50"
                          onClick={() => handleRuleAction(rule, "blocked")}
                          data-testid={`button-block-${rule.id}`}
                        >
                          Block
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Add New Rule */}
        {canManageRules && (
          <div>
            {!showAddForm ? (
              <Button 
                className="w-full bg-primary hover:bg-primary/90 text-white"
                onClick={() => setShowAddForm(true)}
                data-testid="button-add-website"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Website or App
              </Button>
            ) : (
              <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
                <div className="grid grid-cols-1 gap-3">
                  <Input
                    placeholder="Website URL (e.g., youtube.com)"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    data-testid="input-website-url"
                  />
                  <Input
                    placeholder="App Name (e.g., TikTok)"
                    value={appName}
                    onChange={(e) => setAppName(e.target.value)}
                    data-testid="input-app-name"
                  />
                  <Select value={status} onValueChange={(value: any) => setStatus(value)}>
                    <SelectTrigger data-testid="select-rule-status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="allowed">Allow</SelectItem>
                      <SelectItem value="blocked">Block</SelectItem>
                      <SelectItem value="ai_flagged">AI Analysis</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex space-x-2">
                  <Button 
                    size="sm" 
                    onClick={handleSubmit}
                    disabled={createContentRuleMutation.isPending}
                    data-testid="button-save-rule"
                  >
                    {createContentRuleMutation.isPending ? "Saving..." : "Save Rule"}
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => setShowAddForm(false)}
                    data-testid="button-cancel-rule"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {!canManageRules && (
          <div className="text-center py-4 text-gray-500">
            <p className="text-sm">Only parents and elderly members can manage content rules</p>
          </div>
        )}

        {contentRules.length === 0 && (
          <div className="text-center py-6 text-gray-500">
            <Globe className="h-8 w-8 mx-auto mb-2 text-gray-300" />
            <p className="text-sm">No content rules configured yet</p>
            {canManageRules && (
              <p className="text-xs">Add your first website or app rule to get started</p>
            )}
          </div>
        )}

      </CardContent>
    </Card>
  );
}
