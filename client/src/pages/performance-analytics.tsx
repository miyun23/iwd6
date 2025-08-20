import { useQuery } from "@tanstack/react-query";
import { TrendingUp, PieChart, BarChart3, Target } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import PerformanceChart from "@/components/charts/performance-chart";
import CGPAChart from "@/components/charts/cgpa-chart";
import { type PerformanceData, type StudentWithSubjects } from "@shared/schema";

// Helper function for API calls with query params
async function fetchWithQueryParam<T>(url: string, params: Record<string, string>): Promise<T> {
  const query = new URLSearchParams(params).toString();
  const res = await fetch(`${url}?${query}`);
  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Failed to fetch ${url}: ${res.status} ${errorText}`);
  }
  return res.json();
}

export default function PerformanceAnalytics({ selectedSemester }: { selectedSemester: string }) {

  const { data: performanceData, isLoading: performanceLoading } = useQuery<PerformanceData>({
    queryKey: ["/api/dashboard/performance", selectedSemester],
  });

  const { data: allStudents = [], isLoading: studentsLoading } = useQuery<StudentWithSubjects[]>({
    queryKey: ["/api/students", selectedSemester],
    queryFn: () => fetchWithQueryParam('/api/students', { semester: selectedSemester }),
  });

  if (performanceLoading || studentsLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="grid grid-cols-2 gap-6">
            <div className="h-64 bg-gray-200 rounded"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  const chartData = performanceData ? [
    { name: "Dean's List", value: performanceData.deansListStudents.length, color: "#10B981" },
    { name: "Good Standing", value: performanceData.goodStandingStudents.length, color: "#3B82F6" },
    { name: "On Probation", value: performanceData.probationStudents.length, color: "#F59E0B" }
  ] : [];

  const cgpaData = allStudents ? getCGPADistribution(allStudents) : [];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center space-x-2" data-testid="text-analytics-header">
            <TrendingUp className="text-primary h-6 w-6" />
            <span>Performance Analytics</span>
          </h2>
          <p className="text-gray-600 mt-1" data-testid="text-analytics-subtitle">
            Detailed analysis of student academic performance
          </p>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-4 gap-6">
        <Card className="p-6" data-testid="card-excellence-rate">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg mr-3">
              <Target className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Excellence Rate</p>
              <p className="text-2xl font-bold text-gray-900" data-testid="text-excellence-rate">
                {allStudents.length > 0 
                  ? `${Math.round((performanceData?.deansListStudents.length || 0) / allStudents.length * 100)}%`
                  : "0%"
                }
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6" data-testid="card-success-rate">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg mr-3">
              <TrendingUp className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Success Rate</p>
              <p className="text-2xl font-bold text-gray-900" data-testid="text-success-rate">
                {allStudents.length > 0 
                  ? `${Math.round(((performanceData?.deansListStudents.length || 0) + (performanceData?.goodStandingStudents.length || 0)) / allStudents.length * 100)}%`
                  : "0%"
                }
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6" data-testid="card-risk-rate">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg mr-3">
              <Target className="h-6 w-6 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">At-Risk Rate</p>
              <p className="text-2xl font-bold text-gray-900" data-testid="text-risk-rate">
                {allStudents.length > 0 
                  ? `${Math.round((performanceData?.probationStudents.length || 0) / allStudents.length * 100)}%`
                  : "0%"
                }
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6" data-testid="card-average-cgpa">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg mr-3">
              <BarChart3 className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Average CGPA</p>
              <p className="text-2xl font-bold text-gray-900" data-testid="text-average-cgpa">
                {allStudents.length > 0
                  ? (allStudents.reduce((sum, s) => sum + parseFloat(s.cgpa), 0) / allStudents.length).toFixed(2)
                  : "0.00"
                }
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-2 gap-6">
        <Card className="shadow-lg" data-testid="card-performance-analytics-chart">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <PieChart className="text-primary h-5 w-5" />
              <span>Performance Distribution</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <PerformanceChart data={chartData} />
            <div className="mt-4 grid grid-cols-3 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600" data-testid="text-deans-list-count">
                  {performanceData?.deansListStudents.length || 0}
                </p>
                <p className="text-sm text-gray-600">Dean's List</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600" data-testid="text-good-standing-count">
                  {performanceData?.goodStandingStudents.length || 0}
                </p>
                <p className="text-sm text-gray-600">Good Standing</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-orange-600" data-testid="text-probation-count">
                  {performanceData?.probationStudents.length || 0}
                </p>
                <p className="text-sm text-gray-600">On Probation</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg" data-testid="card-cgpa-analytics-chart">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="text-primary h-5 w-5" />
              <span>CGPA Distribution Analysis</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CGPAChart data={cgpaData} />
            <div className="mt-4 space-y-2">
              {cgpaData.map((item) => (
                <div key={item.range} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-sm text-gray-600">{item.range}</span>
                  </div>
                  <span className="text-sm font-semibold" data-testid={`text-cgpa-count-${item.range}`}>
                    {item.count} students
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Trends Analysis */}
      <Card className="shadow-lg" data-testid="card-trends-analysis">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="text-primary h-5 w-5" />
            <span>Performance Trends & Insights</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-gray-900 mb-3" data-testid="text-top-performers-heading">
                Top Performing Intake
              </h4>
              <div className="space-y-2">
                {getTopPerformingIntakes(allStudents).map((intake, index) => (
                  <div key={intake.intake} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <span className="text-sm text-gray-700" data-testid={`text-intake-${index}`}>
                      {intake.intake}
                    </span>
                    <span className="text-sm font-semibold text-gray-900" data-testid={`text-intake-avg-${index}`}>
                      {intake.averageCGPA.toFixed(2)} CGPA
                    </span>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold text-gray-900 mb-3" data-testid="text-programme-performance-heading">
                Programme Performance
              </h4>
              <div className="space-y-2">
                {getTopPerformingProgrammes(allStudents).map((programme, index) => (
                  <div key={programme.programme} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <span className="text-sm text-gray-700" data-testid={`text-programme-${index}`}>
                      {programme.programme.split(' ')[0]} {programme.programme.includes('(Hons)') ? '(Hons)' : ''}
                    </span>
                    <span className="text-sm font-semibold text-gray-900" data-testid={`text-programme-avg-${index}`}>
                      {programme.averageCGPA.toFixed(2)} CGPA
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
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

function getTopPerformingIntakes(students: StudentWithSubjects[]) {
  const intakeMap = new Map<string, { total: number; count: number }>();
  
  students.forEach(student => {
    const intake = student.intake;
    const cgpa = parseFloat(student.cgpa);
    
    if (intakeMap.has(intake)) {
      const existing = intakeMap.get(intake)!;
      intakeMap.set(intake, { total: existing.total + cgpa, count: existing.count + 1 });
    } else {
      intakeMap.set(intake, { total: cgpa, count: 1 });
    }
  });
  
  return Array.from(intakeMap.entries())
    .map(([intake, data]) => ({
      intake,
      averageCGPA: data.total / data.count,
      studentCount: data.count
    }))
    .sort((a, b) => b.averageCGPA - a.averageCGPA)
    .slice(0, 3);
}

function getTopPerformingProgrammes(students: StudentWithSubjects[]) {
  const programmeMap = new Map<string, { total: number; count: number }>();
  
  students.forEach(student => {
    const programme = student.programme;
    const cgpa = parseFloat(student.cgpa);
    
    if (programmeMap.has(programme)) {
      const existing = programmeMap.get(programme)!;
      programmeMap.set(programme, { total: existing.total + cgpa, count: existing.count + 1 });
    } else {
      programmeMap.set(programme, { total: cgpa, count: 1 });
    }
  });
  
  return Array.from(programmeMap.entries())
    .map(([programme, data]) => ({
      programme,
      averageCGPA: data.total / data.count,
      studentCount: data.count
    }))
    .sort((a, b) => b.averageCGPA - a.averageCGPA)
    .slice(0, 3);
}
