import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  Users, 
  TrendingUp, 
  FileText, 
  BookOpen, 
  Upload, 
  Settings,
  Brain,
  MessageCircle,
  UserCog
} from "lucide-react";

interface SidebarProps {
  collapsed: boolean;
}

const coreNavigation = [
  { name: "Dashboard Overview", href: "/", icon: LayoutDashboard, current: true },
  { name: "Student Profiles", href: "/students", icon: Users, current: false },
  { name: "Performance Analytics", href: "/analytics", icon: TrendingUp, current: false },
  { name: "Academic Reports", href: "/reports", icon: FileText, current: false },
  { name: "Course Management", href: "/courses", icon: BookOpen, current: false },
  { name: "Data Import", href: "/import", icon: Upload, current: false },
  { name: "Settings", href: "/settings", icon: Settings, current: false },
];

const innovativeFeatures = [
  { name: "AI Insights", href: "/ai-insights", icon: Brain, current: false },
  { name: "Student Stories", href: "/storytelling", icon: MessageCircle, current: false },
  { name: "Team Intervention", href: "/intervention", icon: UserCog, current: false },
];

export default function Sidebar({ collapsed }: SidebarProps) {
  const [location] = useLocation();

  return (
    <aside className={cn(
      "fixed left-0 top-16 h-[calc(100vh-4rem)] bg-white shadow-lg transition-all duration-300 ease-in-out z-40 overflow-hidden",
      collapsed ? "w-16" : "w-64"
    )}>
      <nav className="h-full overflow-y-auto p-4">
        {/* Core Features */}
        <div className="mb-6">
          {!collapsed && (
            <h3 className="mb-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Core Features
            </h3>
          )}
          <ul className="space-y-2">
            {coreNavigation.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.href;
              
              return (
                <li key={item.name}>
                  <div
                    onClick={() => window.location.href = item.href}
                    className={cn(
                      "flex items-center space-x-3 text-gray-700 hover:bg-gray-100 p-3 rounded-lg transition-colors cursor-pointer",
                      isActive && "bg-gray-100 border-l-4 border-primary text-primary",
                      collapsed && "justify-center"
                    )}
                    data-testid={`nav-link-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <Icon className={cn(
                      "h-5 w-5",
                      isActive ? "text-primary" : "text-gray-700"
                    )} />
                    {!collapsed && (
                      <span className={cn(
                        "font-medium",
                        isActive ? "text-primary" : "text-gray-700"
                      )}>
                        {item.name}
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Innovative Features */}
        <div>
          {!collapsed && (
            <h3 className="mb-3 text-xs font-semibold text-blue-600 uppercase tracking-wider">
              Advanced Analytics
            </h3>
          )}
          <ul className="space-y-2">
            {innovativeFeatures.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.href;
              
              return (
                <li key={item.name}>
                  <div
                    onClick={() => window.location.href = item.href}
                    className={cn(
                      "flex items-center space-x-3 text-gray-700 hover:bg-blue-50 hover:text-blue-700 p-3 rounded-lg transition-colors cursor-pointer border-l-2",
                      isActive 
                        ? "bg-blue-50 text-blue-700 border-blue-500" 
                        : "border-transparent hover:border-blue-300",
                      collapsed && "justify-center"
                    )}
                    data-testid={`nav-link-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <Icon className={cn(
                      "h-5 w-5",
                      isActive ? "text-blue-700" : "text-gray-700"
                    )} />
                    {!collapsed && (
                      <span className={cn(
                        "font-medium",
                        isActive ? "text-blue-700" : "text-gray-700"
                      )}>
                        {item.name}
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
    </aside>
  );
}
