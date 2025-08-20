import { RefreshCw, Download, ChevronDown, User, Menu, GraduationCap, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";

interface HeaderProps {
  onToggleSidebar: () => void;
  selectedSemester: string;
  onSemesterChange: (semester: string) => void;
}

export default function Header({ onToggleSidebar, selectedSemester, onSemesterChange }: HeaderProps) {
  const { data: semesters = [] } = useQuery<string[]>({
    queryKey: ["/api/semesters"],
  });
  
  const { user, logout } = useAuth();
  
  const handleLogout = () => {
    logout();
  };

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-gradient-to-r from-blue-600 to-blue-800 shadow-lg z-50">
      <div className="flex items-center justify-between h-full px-6">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleSidebar}
            className="text-white hover:bg-white/10"
            data-testid="button-sidebar-toggle"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <div className="flex items-center space-x-2">
            <GraduationCap className="text-white h-6 w-6" />
            <h1 className="text-white text-xl font-bold drop-shadow-lg" data-testid="text-header-title">
              Student Performance Monitoring System
            </h1>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <label className="text-white text-sm font-medium" data-testid="text-semester-label">
              Semester:
            </label>
            <Select value={selectedSemester} onValueChange={onSemesterChange}>
              <SelectTrigger 
                className="bg-white/10 text-white border-white/20 w-[140px] focus:ring-white/30"
                data-testid="select-semester-filter"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Semesters</SelectItem>
                {semesters.map((semester: string) => (
                  <SelectItem key={semester} value={semester}>
                    {semester}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            className="text-white hover:bg-white/10 flex items-center space-x-1"
            data-testid="button-refresh"
          >
            <RefreshCw className="h-4 w-4" />
            <span className="text-sm">Refresh</span>
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            className="bg-white/10 text-white hover:bg-white/20 flex items-center space-x-1"
            data-testid="button-export-report"
          >
            <Download className="h-4 w-4" />
            <span className="text-sm">Export Report</span>
          </Button>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="text-white hover:bg-white/10 flex items-center space-x-2"
                data-testid="button-user-profile"
              >
                <User className="h-5 w-5" />
                <div className="flex flex-col items-start">
                  <span className="text-sm font-medium" data-testid="text-user-name">
                    {user?.name || 'User'}
                  </span>
                  <span className="text-xs text-white/70 capitalize" data-testid="text-user-role">
                    {user?.role || 'Staff'}
                  </span>
                </div>
                <ChevronDown className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <div className="px-2 py-1.5">
                <p className="text-sm font-medium">{user?.name}</p>
                <p className="text-xs text-muted-foreground">{user?.email}</p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem data-testid="menu-item-profile">
                <User className="h-4 w-4 mr-2" />
                View Profile
              </DropdownMenuItem>
              <DropdownMenuItem data-testid="menu-item-settings">
                Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                onClick={handleLogout}
                className="text-red-600 focus:text-red-600"
                data-testid="menu-item-logout"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
