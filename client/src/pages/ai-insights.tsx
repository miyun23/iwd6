import { useQuery } from "@tanstack/react-query";
import { Brain, AlertTriangle, TrendingUp, Target, Lightbulb, Users, Clock, CheckCircle } from "lucide-react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { type StudentWithSubjects, type DashboardMetrics } from "@shared/schema";
import { useState, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";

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

// AI-powered risk calculation
function calculateAIRiskScore(student: StudentWithSubjects): number {
  const cgpa = parseFloat(student.cgpa);
  const totalSubjects = student.subjects.length;
  const failedSubjects = student.subjects.filter(s => s.grade === 'F' || s.grade === 'XF').length;
  const completedSubjects = student.subjects.filter(s => s.status === 'completed').length;
  
  // AI risk factors
  const cgpaRisk = cgpa < 2.0 ? 40 : cgpa < 2.5 ? 25 : cgpa < 3.0 ? 10 : 0;
  const failureRisk = (failedSubjects / Math.max(totalSubjects, 1)) * 30;
  const progressRisk = completedSubjects < 10 ? 20 : completedSubjects < 20 ? 10 : 0;
  const creditRisk = student.credits < 30 ? 15 : student.credits < 60 ? 8 : 0;
  
  return Math.min(100, cgpaRisk + failureRisk + progressRisk + creditRisk);
}

// Generate AI insights
function generateAIInsights(students: StudentWithSubjects[]) {
  const insights = [];
  
  // High-risk students
  const highRiskStudents = students.filter(s => calculateAIRiskScore(s) >= 60);
  if (highRiskStudents.length > 0) {
    insights.push({
      type: 'warning',
      title: 'Critical Intervention Needed',
      description: `${highRiskStudents.length} students are at high risk of academic failure. Immediate intervention recommended.`,
      students: highRiskStudents.slice(0, 3),
      action: 'Schedule academic counseling sessions',
      priority: 'high'
    });
  }
  
  // Performance trends
  const improvingStudents = students.filter(s => {
    const recentGrades = s.subjects.slice(-3);
    return recentGrades.every(g => g.grade && ['A+', 'A', 'A-', 'B+', 'B'].includes(g.grade));
  });
  
  if (improvingStudents.length > 0) {
    insights.push({
      type: 'success',
      title: 'Performance Improvement Detected',
      description: `${improvingStudents.length} students showing consistent improvement in recent subjects.`,
      students: improvingStudents.slice(0, 3),
      action: 'Consider for academic recognition',
      priority: 'medium'
    });
  }
  
  // Subject-specific patterns
  const subjectDifficulty = new Map();
  students.forEach(student => {
    student.subjects.forEach(subject => {
      if (subject.grade && (subject.grade === 'F' || subject.grade === 'XF')) {
        const count = subjectDifficulty.get(subject.name) || 0;
        subjectDifficulty.set(subject.name, count + 1);
      }
    });
  });
  
  const problematicSubjects = Array.from(subjectDifficulty.entries())
    .filter(([_, count]) => count >= 3)
    .sort((a, b) => b[1] - a[1]);
  
  if (problematicSubjects.length > 0) {
    insights.push({
      type: 'info',
      title: 'Subject Difficulty Pattern Identified',
      description: `${problematicSubjects[0][0]} has high failure rates (${problematicSubjects[0][1]} students). Consider curriculum review.`,
      action: 'Review teaching methods and materials',
      priority: 'medium'
    });
  }
  
  return insights;
}

export default function AIInsights({ selectedSemester }: { selectedSemester: string }) {
  const [selectedInsight, setSelectedInsight] = useState<number | null>(null);
  const { toast } = useToast();

  const { data: students = [], isLoading: studentsLoading } = useQuery<StudentWithSubjects[]>({
    queryKey: ["/api/students", selectedSemester],
    queryFn: () => fetchWithQueryParam('/api/students', { semester: selectedSemester }),
  });

  const { data: metrics, isLoading: metricsLoading } = useQuery<DashboardMetrics>({
    queryKey: ["/api/dashboard/metrics", selectedSemester || 'all'],
    queryFn: () => fetchWithQueryParam('/api/dashboard/metrics', { semester: selectedSemester || 'all' }),
  });

  const aiInsights = useMemo(() => generateAIInsights(students), [students]);
  const riskAnalysis = useMemo(() => {
    const analysis = students.map(student => ({
      ...student,
      riskScore: calculateAIRiskScore(student),
      riskLevel: calculateAIRiskScore(student) >= 60 ? 'high' : 
                calculateAIRiskScore(student) >= 30 ? 'medium' : 'low'
    }));
    return analysis.sort((a, b) => b.riskScore - a.riskScore);
  }, [students]);

  if (studentsLoading || metricsLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="grid grid-cols-3 gap-6">
            <div className="h-32 bg-gray-200 rounded"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  const handleImplementAction = (action: string) => {
    toast({
      title: "Action Initiated",
      description: `${action} has been added to your intervention plan.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center space-x-2" data-testid="text-ai-insights-header">
            <Brain className="text-primary h-6 w-6" />
            <span>AI-Powered Insights</span>
          </h2>
          <p className="text-gray-600 mt-1" data-testid="text-ai-insights-subtitle">
            Predictive analytics and intelligent recommendations for academic success
          </p>
        </div>
      </div>

      {/* AI Overview Cards */}
      <div className="grid grid-cols-4 gap-6">
        <Card className="p-6" data-testid="card-high-risk-students">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg mr-3">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">High Risk Students</p>
              <p className="text-2xl font-bold text-red-600" data-testid="text-high-risk-count">
                {riskAnalysis.filter(s => s.riskLevel === 'high').length}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6" data-testid="card-medium-risk-students">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-lg mr-3">
              <Clock className="h-6 w-6 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Medium Risk</p>
              <p className="text-2xl font-bold text-orange-600" data-testid="text-medium-risk-count">
                {riskAnalysis.filter(s => s.riskLevel === 'medium').length}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6" data-testid="card-ai-predictions">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg mr-3">
              <TrendingUp className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">AI Predictions</p>
              <p className="text-2xl font-bold text-blue-600" data-testid="text-predictions-count">
                {aiInsights.length}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6" data-testid="card-success-probability">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg mr-3">
              <Target className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Success Rate</p>
              <p className="text-2xl font-bold text-green-600" data-testid="text-success-rate">
                {Math.round(((students.length - riskAnalysis.filter(s => s.riskLevel === 'high').length) / students.length) * 100)}%
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* AI Insights Panel */}
      <Card className="shadow-lg" data-testid="card-ai-insights">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Lightbulb className="text-primary h-5 w-5" />
            <span>Intelligent Recommendations</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {aiInsights.map((insight, index) => (
              <Alert 
                key={index}
                className={`cursor-pointer transition-all hover:shadow-md ${
                  selectedInsight === index ? 'ring-2 ring-primary' : ''
                }`}
                onClick={() => setSelectedInsight(selectedInsight === index ? null : index)}
                data-testid={`alert-insight-${index}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      {insight.type === 'warning' && <AlertTriangle className="h-4 w-4 text-red-600" />}
                      {insight.type === 'success' && <CheckCircle className="h-4 w-4 text-green-600" />}
                      {insight.type === 'info' && <Lightbulb className="h-4 w-4 text-blue-600" />}
                      <h4 className="font-semibold" data-testid={`insight-title-${index}`}>
                        {insight.title}
                      </h4>
                      <Badge 
                        variant={insight.priority === 'high' ? 'destructive' : insight.priority === 'medium' ? 'default' : 'secondary'}
                        data-testid={`insight-priority-${index}`}
                      >
                        {insight.priority} priority
                      </Badge>
                    </div>
                    <AlertDescription className="mb-3" data-testid={`insight-description-${index}`}>
                      {insight.description}
                    </AlertDescription>
                    
                    {selectedInsight === index && insight.students && (
                      <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                        <h5 className="font-medium mb-2 text-sm text-gray-700">Affected Students:</h5>
                        <div className="grid grid-cols-1 gap-2">
                          {insight.students.map((student) => (
                            <Link key={student.id} to={`/student/${student.id}`}>
                              <div className="flex items-center justify-between text-sm p-2 rounded hover:bg-gray-100 cursor-pointer transition-colors">
                                <span className="font-medium text-blue-600 hover:text-blue-800" data-testid={`student-name-${student.id}`}>
                                  {student.name} ({student.id})
                                </span>
                                <div className="flex items-center space-x-2">
                                  <span className="text-gray-600">CGPA: {student.cgpa}</span>
                                  <div className="w-20">
                                    <Progress 
                                      value={100 - calculateAIRiskScore(student)} 
                                      className="h-2"
                                    />
                                  </div>
                                </div>
                              </div>
                            </Link>
                          ))}
                        </div>
                        <div className="mt-3 flex justify-end">
                          <Button 
                            size="sm" 
                            onClick={(e) => {
                              e.stopPropagation();
                              handleImplementAction(insight.action);
                            }}
                            data-testid={`button-implement-action-${index}`}
                          >
                            <Target className="h-4 w-4 mr-1" />
                            {insight.action}
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </Alert>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Risk Analysis Table */}
      <Card className="shadow-lg" data-testid="card-risk-analysis">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Users className="text-primary h-5 w-5" />
            <span>Student Risk Analysis</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <div className="space-y-3">
              {riskAnalysis.slice(0, 10).map((student) => (
                <Link key={student.id} to={`/student/${student.id}`}>
                  <div 
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors hover:border-blue-300"
                    data-testid={`risk-analysis-${student.id}`}
                  >
                    <div className="flex items-center space-x-4">
                      <div className="flex flex-col">
                        <span className="font-semibold text-blue-600 hover:text-blue-800" data-testid={`student-name-${student.id}`}>
                          {student.name}
                        </span>
                        <span className="text-sm text-gray-600" data-testid={`student-id-${student.id}`}>
                          {student.id} • {student.programme}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <div className="text-sm text-gray-600">CGPA</div>
                        <div className="font-semibold" data-testid={`student-cgpa-${student.id}`}>
                          {student.cgpa}
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className="text-sm text-gray-600">Risk Score</div>
                        <div className="font-semibold" data-testid={`student-risk-score-${student.id}`}>
                          {Math.round(student.riskScore)}%
                        </div>
                      </div>
                      
                      <div className="w-24">
                        <Progress 
                          value={student.riskScore} 
                          className={`h-3 ${
                            student.riskLevel === 'high' ? 'bg-red-100' : 
                            student.riskLevel === 'medium' ? 'bg-orange-100' : 'bg-green-100'
                          }`}
                        />
                      </div>
                      
                      <Badge 
                        variant={
                          student.riskLevel === 'high' ? 'destructive' : 
                          student.riskLevel === 'medium' ? 'default' : 'secondary'
                        }
                        data-testid={`student-risk-level-${student.id}`}
                      >
                        {student.riskLevel} risk
                      </Badge>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}