import { useQuery } from "@tanstack/react-query";
import { Users, Trophy, AlertTriangle, TrendingUp, LayoutDashboard, PieChart, BarChart3 } from "lucide-react";
import MetricCard from "@/components/ui/metric-card";
import PerformanceChart from "@/components/charts/performance-chart";
import CGPAChart from "@/components/charts/cgpa-chart";
import StudentsTable from "@/components/tables/students-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { type DashboardMetrics, type PerformanceData, type StudentWithSubjects } from "@shared/schema";

// Helper function for endpoints that use query parameters
async function fetchWithQueryParam<T>(url: string, params: Record<string, string>): Promise<T> {
  const query = new URLSearchParams(params).toString();
  const res = await fetch(`${url}?${query}`);
  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Failed to fetch ${url}: ${res.status} ${errorText}`);
  }
  return res.json();
}

export default function Dashboard({ selectedSemester }: { selectedSemester: string }) {

  // This query will now correctly call /api/dashboard/metrics/all
  const { data: metrics, isLoading: metricsLoading } = useQuery<DashboardMetrics>({
    queryKey: ["/api/dashboard/metrics", selectedSemester],
  });

  // This query will now correctly call /api/dashboard/performance/all
  const { data: performanceData, isLoading: performanceLoading } = useQuery<PerformanceData>({
    queryKey: ["/api/dashboard/performance", selectedSemester],
  });

  // This query needs a custom function because it uses a query parameter
  const { data: allStudents = [], isLoading: studentsLoading } = useQuery<StudentWithSubjects[]>({
    queryKey: ["/api/students", selectedSemester],
    queryFn: () => fetchWithQueryParam('/api/students', { semester: selectedSemester }),
  });

  if (metricsLoading || performanceLoading || studentsLoading) {
    return <DashboardSkeleton />;
  }

  const chartData = performanceData ? [
    { name: "Dean's List", value: performanceData.deansListStudents.length, color: "#10B981" },
    { name: "Good Standing", value: performanceData.goodStandingStudents.length, color: "#3B82F6" },
    { name: "On Probation", value: performanceData.probationStudents.length, color: "#F59E0B" }
  ] : [];

  const cgpaData = allStudents ? getCGPADistribution(allStudents) : [];

  return (
    <div className="space-y-6">
      {/* Dashboard Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center space-x-2" data-testid="text-dashboard-header">
            <LayoutDashboard className="text-primary h-6 w-6" />
            <span>Programme Leader Dashboard</span>
          </h2>
          <p className="text-gray-600 mt-1" data-testid="text-dashboard-subtitle">
            Monitor student performance and academic progress
          </p>
        </div>
        <div className="text-sm text-gray-500" data-testid="text-last-updated">
          Last updated: {new Date().toLocaleTimeString()}
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-4 gap-6">
        <MetricCard
          title="Total Active Students"
          value={metrics?.totalStudents || 0}
          icon={<Users className="h-6 w-6" />}
          variant="primary"
        />
        <MetricCard
          title="Dean's List"
          value={metrics?.deansListCount || 0}
          icon={<Trophy className="h-6 w-6" />}
          variant="success"
        />
        <MetricCard
          title="On Probation"
          value={metrics?.probationCount || 0}
          icon={<AlertTriangle className="h-6 w-6" />}
          variant="destructive"
        />
        <MetricCard
          title="Average CGPA"
          value={metrics?.averageCGPA?.toFixed(2) || "0.00"}
          icon={<TrendingUp className="h-6 w-6" />}
          variant="muted"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-2 gap-6">
        <Card className="shadow-lg" data-testid="card-performance-chart">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <PieChart className="text-primary h-5 w-5" />
              <span>Performance Distribution</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <PerformanceChart data={chartData} />
          </CardContent>
        </Card>

        <Card className="shadow-lg" data-testid="card-cgpa-chart">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="text-primary h-5 w-5" />
              <span>CGPA Distribution</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CGPAChart data={cgpaData} />
          </CardContent>
        </Card>
      </div>

      {/* Tables Section */}
      <div className="space-y-6">
        {/* Dean's List Table */}
        <StudentsTable
          students={performanceData?.deansListStudents || []}
          title="🏆 Dean's List (CGPA ≥ 3.75, Credits ≥ 12)"
          variant="deans"
        />

        {/* Probation List Table */}
        <StudentsTable
          students={performanceData?.probationStudents || []}
          title="⚠️ Probation List (CGPA < 2.00)"
          variant="probation"
        />

        {/* All Students Overview */}
        <StudentsTable
          students={allStudents}
          title="👥 All Students Overview"
          variant="all"
        />
      </div>
    </div>
  );
}

function getCGPADistribution(students: StudentWithSubjects[]) {
  const ranges = {
    "4.00-3.75": { count: 0, color: "#10B981" },
    "3.74-3.00": { count: 0, color: "#3B82F6" },
    "2.99-2.50": { count: 0, color: "#F59E0B" },
    "2.49-2.00": { count: 0, color: "#EF4444" },
    "<2.00": { count: 0, color: "#7C3AED" }
  };

  students.forEach(student => {
    const cgpa = parseFloat(student.cgpa);
    if (cgpa >= 3.75) ranges["4.00-3.75"].count++;
    else if (cgpa >= 3.00) ranges["3.74-3.00"].count++;
    else if (cgpa >= 2.50) ranges["2.99-2.50"].count++;
    else if (cgpa >= 2.00) ranges["2.49-2.00"].count++;
    else ranges["<2.00"].count++;
  });

  return Object.entries(ranges).map(([range, data]) => ({
    range,
    count: data.count,
    color: data.color
  }));
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Skeleton className="h-8 w-96" />
          <Skeleton className="h-4 w-64 mt-2" />
        </div>
        <Skeleton className="h-4 w-32" />
      </div>

      <div className="grid grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="p-6">
            <Skeleton className="h-4 w-24 mb-2" />
            <Skeleton className="h-8 w-16" />
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        {Array.from({ length: 2 }).map((_, i) => (
          <Card key={i} className="p-6">
            <Skeleton className="h-64 w-full" />
          </Card>
        ))}
      </div>
    </div>
  );
}
