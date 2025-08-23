import QuickActions from "./QuickActions";
import FamilyMembers from "./FamilyMembers";
import type { User, StudyModeRule, AIRecommendation, Device } from "@shared/schema";

interface SidebarProps {
  studyModeRule?: StudyModeRule;
  recommendations: AIRecommendation[];
  familyMembers: User[];
  devices: Device[];
  user?: User;
}

export default function Sidebar({ 
  studyModeRule, 
  recommendations, 
  familyMembers, 
  devices, 
  user 
}: SidebarProps) {
  return (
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
  );
}
