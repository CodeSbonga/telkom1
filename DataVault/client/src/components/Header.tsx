import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Users, Bell, Bot } from "lucide-react";
import type { User } from "@shared/schema";

interface HeaderProps {
  user?: User;
}

export default function Header({ user }: HeaderProps) {
  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const getUserInitials = (user?: User) => {
    if (!user) return "U";
    const firstName = user.firstName || "";
    const lastName = user.lastName || "";
    return (firstName[0] || "") + (lastName[0] || "");
  };

  const getRoleColor = (role?: string) => {
    switch (role) {
      case "parent":
        return "bg-primary text-white";
      case "student":
        return "bg-chart-2 text-white";
      case "elderly":
        return "bg-chart-5 text-white";
      default:
        return "bg-gray-500 text-white";
    }
  };

  const getRoleLabel = (role?: string) => {
    switch (role) {
      case "parent":
        return "Parent Admin";
      case "student":
        return "Student";
      case "elderly":
        return "Family Member";
      default:
        return "User";
    }
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Brand */}
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Users className="text-white h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">myFamily</h1>
              <p className="text-xs text-primary font-medium">by Telkom</p>
            </div>
          </div>

          {/* User Profile and Actions */}
          <div className="flex items-center space-x-4">
            {/* AI Assistant Toggle */}
            <Button
              variant="ghost"
              size="sm"
              className="p-2 text-gray-400 hover:text-primary"
              data-testid="button-ai-toggle"
            >
              <Bot className="h-5 w-5" />
            </Button>
            
            {/* Notifications */}
            <Button
              variant="ghost"
              size="sm"
              className="relative p-2 text-gray-400 hover:text-primary"
              data-testid="button-notifications"
            >
              <Bell className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
            </Button>

            {/* User Menu */}
            <div className="flex items-center space-x-3">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900" data-testid="text-user-name">
                  {user ? `${user.firstName || ""} ${user.lastName || ""}`.trim() || "User" : "User"}
                </p>
                <Badge className={`text-xs ${getRoleColor(user?.role || undefined)} h-5`} data-testid="badge-user-role">
                  {getRoleLabel(user?.role || undefined)}
                </Badge>
              </div>
              <Avatar className="h-8 w-8">
                <AvatarImage src={user?.profileImageUrl || ""} alt="User" />
                <AvatarFallback className="bg-chart-2 text-white text-sm">
                  {getUserInitials(user)}
                </AvatarFallback>
              </Avatar>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleLogout}
                data-testid="button-logout"
                className="text-gray-600 hover:text-gray-900"
              >
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
