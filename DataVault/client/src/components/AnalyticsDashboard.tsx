import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { TrendingUp, Shield, Lightbulb, Download, BarChart3, PieChart as PieChartIcon, Calendar } from "lucide-react";
import type { User } from "@shared/schema";

interface AnalyticsDashboardProps {
  usageStats: any;
  familyMembers: User[];
  user?: User;
}

export default function AnalyticsDashboard({ usageStats, familyMembers, user }: AnalyticsDashboardProps) {
  const { toast } = useToast();
  const [selectedPeriod, setSelectedPeriod] = useState("7");

  const { data: detailedStats } = useQuery({
    queryKey: ["/api/usage/stats", selectedPeriod],
    enabled: !!user,
  });

  const exportReportMutation = useMutation({
    mutationFn: async () => {
      // In a real implementation, this would generate and download a PDF/CSV report
      const response = await apiRequest("GET", `/api/usage/stats?days=${selectedPeriod}&format=export`, {});
      return response;
    },
    onSuccess: () => {
      toast({
        title: "Report Generated",
        description: "Your usage report has been prepared for download",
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
        title: "Export Failed",
        description: "Failed to generate usage report",
        variant: "destructive",
      });
    },
  });

  // Prepare chart data
  const studyVsEntertainmentData = [
    {
      name: 'Study Time',
      value: usageStats.totalStudyTime || 0,
      color: '#0066CC'
    },
    {
      name: 'Entertainment',
      value: usageStats.totalEntertainmentTime || 0,
      color: '#FF6B6B'
    }
  ];

  // Mock weekly progress data (in a real app, this would come from the API)
  const weeklyProgressData = [
    { day: 'Mon', studyTime: 45, entertainmentTime: 30, blocked: 5 },
    { day: 'Tue', studyTime: 60, entertainmentTime: 25, blocked: 8 },
    { day: 'Wed', studyTime: 38, entertainmentTime: 40, blocked: 12 },
    { day: 'Thu', studyTime: 55, entertainmentTime: 20, blocked: 3 },
    { day: 'Fri', studyTime: 70, entertainmentTime: 35, blocked: 7 },
    { day: 'Sat', studyTime: 30, entertainmentTime: 60, blocked: 15 },
    { day: 'Sun', studyTime: 25, entertainmentTime: 45, blocked: 10 }
  ];

  const COLORS = {
    primary: '#0066CC',
    secondary: '#00B04F',
    warning: '#FF9500',
    danger: '#FF3B30'
  };

  const handleExportReport = () => {
    if (user?.role !== "parent") {
      toast({
        title: "Access Denied",
        description: "Only parents can export family reports",
        variant: "destructive",
      });
      return;
    }
    exportReportMutation.mutate();
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'positive':
        return 'bg-chart-2';
      case 'warning':
        return 'bg-yellow-500';
      case 'info':
        return 'bg-primary';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Usage Analytics</CardTitle>
          <div className="flex items-center space-x-3">
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-[140px]" data-testid="select-time-period">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="90">Last 3 months</SelectItem>
              </SelectContent>
            </Select>
            <Button 
              className="bg-primary hover:bg-primary/90 text-white"
              onClick={handleExportReport}
              disabled={exportReportMutation.isPending}
              data-testid="button-export-report"
            >
              {exportReportMutation.isPending ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Exporting...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </>
              )}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        
        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          
          {/* Study vs Entertainment Time */}
          <div className="bg-gray-50 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-medium text-gray-900 flex items-center">
                <PieChartIcon className="h-4 w-4 mr-2 text-primary" />
                Study vs Entertainment Time
              </h4>
              <Badge variant="secondary" className="text-xs">
                {selectedPeriod} days
              </Badge>
            </div>
            <div className="h-48">
              {(usageStats.totalStudyTime || 0) + (usageStats.totalEntertainmentTime || 0) > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={studyVsEntertainmentData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={80}
                      dataKey="value"
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    >
                      {studyVsEntertainmentData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => [`${Math.floor(value / 60)}h ${value % 60}m`, 'Time']} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-gray-500">
                  <div className="text-center">
                    <PieChartIcon className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                    <p className="text-sm">No usage data yet</p>
                    <p className="text-xs">Data will appear as family members use devices</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Weekly Learning Progress */}
          <div className="bg-gray-50 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-medium text-gray-900 flex items-center">
                <BarChart3 className="h-4 w-4 mr-2 text-chart-2" />
                Weekly Learning Progress
              </h4>
              <Badge variant="secondary" className="text-xs">
                This Week
              </Badge>
            </div>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyProgressData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="day" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip 
                    formatter={(value: number, name: string) => [
                      `${value} min`, 
                      name === 'studyTime' ? 'Study' : name === 'entertainmentTime' ? 'Entertainment' : 'Blocked'
                    ]}
                  />
                  <Legend fontSize={12} />
                  <Bar dataKey="studyTime" fill={COLORS.primary} name="Study Time" />
                  <Bar dataKey="entertainmentTime" fill={COLORS.warning} name="Entertainment" />
                  <Bar dataKey="blocked" fill={COLORS.danger} name="Blocked Attempts" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Insights Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <div className={`w-8 h-8 ${getInsightColor('positive')} rounded-lg flex items-center justify-center`}>
                <TrendingUp className="text-white h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900" data-testid="text-study-trend">
                  {usageStats.totalStudyTime > usageStats.totalEntertainmentTime ? "Study Time Up" : "Focus Needed"}
                </p>
                <p className="text-xs text-gray-600">
                  {usageStats.totalStudyTime > usageStats.totalEntertainmentTime ? 
                    `+${Math.round(((usageStats.totalStudyTime - usageStats.totalEntertainmentTime) / Math.max(usageStats.totalEntertainmentTime, 1)) * 100)}% vs entertainment` :
                    "Entertainment time exceeds study time"}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <div className={`w-8 h-8 ${getInsightColor('positive')} rounded-lg flex items-center justify-center`}>
                <Shield className="text-white h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900" data-testid="text-blocking-status">
                  {(usageStats.blockedAttempts || 0) < 10 ? "Good Control" : "High Blocking"}
                </p>
                <p className="text-xs text-gray-600">
                  {usageStats.blockedAttempts || 0} blocked attempts
                </p>
              </div>
            </div>
          </div>

          <div className="bg-yellow-50 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <div className={`w-8 h-8 ${getInsightColor('info')} rounded-lg flex items-center justify-center`}>
                <Lightbulb className="text-white h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900" data-testid="text-ai-recommendations">
                  AI Recommendations
                </p>
                <p className="text-xs text-gray-600">
                  {familyMembers.filter(m => m.role === 'student').length} students monitored
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Family Overview */}
        {familyMembers.length > 1 && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
              <Calendar className="h-4 w-4 mr-2" />
              Family Activity Summary
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="text-lg font-semibold text-primary" data-testid="text-total-members">
                  {familyMembers.length}
                </p>
                <p className="text-xs text-gray-600">Family Members</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-semibold text-chart-2" data-testid="text-total-study-time">
                  {Math.floor((usageStats.totalStudyTime || 0) / 60)}h
                </p>
                <p className="text-xs text-gray-600">Total Study Time</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-semibold text-yellow-600" data-testid="text-avg-focus">
                  {usageStats.totalStudyTime && usageStats.totalEntertainmentTime ? 
                    Math.round((usageStats.totalStudyTime / (usageStats.totalStudyTime + usageStats.totalEntertainmentTime)) * 100) : 0}%
                </p>
                <p className="text-xs text-gray-600">Focus Score</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-semibold text-red-600" data-testid="text-total-blocked">
                  {usageStats.blockedAttempts || 0}
                </p>
                <p className="text-xs text-gray-600">Blocked Sites</p>
              </div>
            </div>
          </div>
        )}

      </CardContent>
    </Card>
  );
}
