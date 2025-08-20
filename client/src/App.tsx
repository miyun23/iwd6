import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState } from "react";
import { AuthProvider, RequireAuth } from "@/lib/auth-context";
import Dashboard from "@/pages/dashboard";
import StudentProfiles from "@/pages/student-profiles";
import PerformanceAnalytics from "@/pages/performance-analytics";
import AcademicReports from "@/pages/academic-reports";
import CourseManagement from "@/pages/course-management";
import DataImport from "@/pages/data-import";
import Settings from "@/pages/settings";
import StudentDetail from "@/pages/student-detail";
import NotFound from "@/pages/not-found";
import AIInsights from "@/pages/ai-insights";
import StudentStorytelling from "@/pages/student-storytelling";
import CollaborativeIntervention from "@/pages/collaborative-intervention";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";

function Router({ selectedSemester }: { selectedSemester: string }) {
  return (
    <Switch>
      <Route path="/">
        <Dashboard selectedSemester={selectedSemester} />
      </Route>
      <Route path="/students">
        <StudentProfiles selectedSemester={selectedSemester} />
      </Route>
      <Route path="/student/:id" component={StudentDetail} />
      <Route path="/analytics">
        <PerformanceAnalytics selectedSemester={selectedSemester} />
      </Route>
      <Route path="/reports">
        <AcademicReports selectedSemester={selectedSemester} />
      </Route>
      <Route path="/courses">
        <CourseManagement selectedSemester={selectedSemester} />
      </Route>
      <Route path="/import" component={DataImport} />
      <Route path="/ai-insights">
        <AIInsights selectedSemester={selectedSemester} />
      </Route>
      <Route path="/storytelling">
        <StudentStorytelling selectedSemester={selectedSemester} />
      </Route>
      <Route path="/intervention">
        <CollaborativeIntervention selectedSemester={selectedSemester} />
      </Route>
      <Route path="/settings" component={Settings} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [selectedSemester, setSelectedSemester] = useState<string>("all");

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <RequireAuth>
            <div className="min-h-screen bg-gray-50">
              <Header 
                onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
                selectedSemester={selectedSemester}
                onSemesterChange={setSelectedSemester}
              />
              <Sidebar collapsed={sidebarCollapsed} />
              <main className={`pt-16 transition-all duration-300 ease-in-out ${
                sidebarCollapsed ? 'pl-16' : 'pl-64'
              }`}>
                <div className="p-6">
                  <Router selectedSemester={selectedSemester} />
                </div>
              </main>
            </div>
          </RequireAuth>
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
