import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Plus, Circle } from "lucide-react";
import type { User, Device } from "@shared/schema";

interface FamilyMembersProps {
  familyMembers: User[];
  devices: Device[];
}

export default function FamilyMembers({ familyMembers, devices }: FamilyMembersProps) {
  const getUserInitials = (user: User) => {
    const firstName = user.firstName || "";
    const lastName = user.lastName || "";
    return (firstName[0] || "") + (lastName[0] || "");
  };

  const getAvatarColor = (role: string) => {
    switch (role) {
      case "parent":
        return "bg-primary";
      case "student":
        return "bg-purple-500";
      case "elderly":
        return "bg-orange-500";
      default:
        return "bg-gray-500";
    }
  };

  const getUserDevice = (userId: string) => {
    return devices.find(device => device.userId === userId);
  };

  const getStatusColor = (device?: Device) => {
    return device?.status === "online" ? "text-green-500" : "text-gray-400";
  };

  const getStatusText = (user: User, device?: Device) => {
    const baseStatus = device?.status || "offline";
    const studyMode = device?.studyModeActive ? "Study Mode • " : "";
    const roleLabel = user.role === "elderly" ? "Self-Managed • " : "";
    
    return `${studyMode}${roleLabel}${baseStatus === "online" ? "Online" : "Offline"}`;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Family Members</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {familyMembers.map((member) => {
          const device = getUserDevice(member.id);
          return (
            <div 
              key={member.id} 
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              data-testid={`family-member-${member.id}`}
            >
              <div className="flex items-center space-x-3">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={member.profileImageUrl || ""} alt={member.firstName} />
                  <AvatarFallback className={`${getAvatarColor(member.role)} text-white text-sm`}>
                    {getUserInitials(member)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium text-gray-900 text-sm" data-testid={`text-member-name-${member.id}`}>
                    {`${member.firstName || ""} ${member.lastName || ""}`.trim() || "User"}
                  </p>
                  <div className="flex items-center space-x-1">
                    <p className="text-xs text-gray-500" data-testid={`text-member-status-${member.id}`}>
                      {getStatusText(member, device)}
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {member.role && (
                  <Badge variant="secondary" className="text-xs">
                    {member.role}
                  </Badge>
                )}
                <Circle 
                  className={`w-3 h-3 ${getStatusColor(device)} fill-current`}
                  data-testid={`status-indicator-${member.id}`}
                />
              </div>
            </div>
          );
        })}

        {familyMembers.length === 0 && (
          <div className="text-center py-6 text-gray-500">
            <p className="text-sm">No family members yet</p>
          </div>
        )}

        <Button 
          variant="ghost" 
          className="w-full mt-4 text-primary hover:bg-primary/5"
          data-testid="button-add-family-member"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Family Member
        </Button>
      </CardContent>
    </Card>
  );
}
