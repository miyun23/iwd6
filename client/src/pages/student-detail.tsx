import { useQuery } from "@tanstack/react-query";
import { useParams } from "wouter";
import { ArrowLeft, User, BookOpen, TrendingUp, Calendar, Award, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { type StudentWithSubjects } from "@shared/schema";

export default function StudentDetail() {
  const { id } = useParams();

  const { data: student, isLoading } = useQuery<StudentWithSubjects>({
    queryKey: ["/api/students", id],
  });

  if (isLoading) {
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

  if (!student) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <User className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900">Student not found</h3>
          <p className="text-gray-500">The requested student profile could not be found.</p>
        </div>
      </div>
    );
  }

  // Calculate grade distribution for student's performance chart
  const gradePoints: Record<string, number> = {
    'A+': 4.0, 'A': 4.0, 'A-': 3.7,
    'B+': 3.3, 'B': 3.0, 'B-': 2.7,
    'C+': 2.3, 'C': 2.0, 'C-': 1.7,
    'D+': 1.3, 'D': 1.0, 'F': 0.0
  };

  const completedSubjects = student.subjects.filter(s => 
    s.grade && 
    gradePoints[s.grade] !== undefined &&
    s.status === 'completed'
  );

  const performanceData = completedSubjects.map((subject, index) => ({
    subject: subject.code,
    grade: subject.grade ? (gradePoints[subject.grade] || 0) : 0,
    index: index + 1
  }));

  const gradeDistribution = Object.keys(gradePoints).map(grade => ({
    grade,
    count: completedSubjects.filter(s => s.grade === grade).length
  })).filter(item => item.count > 0);

  const currentSemesterSubjects = student.subjects.filter(s => 
    s.status === 'current_semester' || s.status === 'retaking'
  );

  const nextSemesterSubjects = student.subjects.filter(s => 
    s.status === 'next_semester'
  );

  const academicStatus = () => {
    const cgpa = parseFloat(student.cgpa);
    if (cgpa >= 3.75 && student.credits >= 12) return { status: "Dean's List", color: "bg-green-100 text-green-800" };
    if (cgpa < 2.00) return { status: "Probation", color: "bg-red-100 text-red-800" };
    return { status: "Good Standing", color: "bg-blue-100 text-blue-800" };
  };

  const status = academicStatus();

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Button 
        variant="ghost" 
        onClick={() => window.history.back()}
        className="flex items-center space-x-2"
        data-testid="button-back"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Students</span>
      </Button>

      {/* Student Header */}
      <Card className="shadow-lg" data-testid="card-student-header">
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-blue-100 rounded-full">
                <User className="h-8 w-8 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900" data-testid="text-student-name">
                  {student.name}
                </h1>
                <p className="text-gray-600" data-testid="text-student-id">
                  Student ID: {student.id}
                </p>
                <p className="text-gray-600" data-testid="text-student-email">
                  Email: {student.email}
                </p>
              </div>
            </div>
            <div className="text-right">
              <Badge className={status.color} data-testid="badge-academic-status">
                {status.status}
              </Badge>
              <p className="text-sm text-gray-500 mt-2">
                Intake: {student.intake}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Academic Summary */}
      <div className="grid grid-cols-4 gap-6">
        <Card className="p-6" data-testid="card-cgpa">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg mr-3">
              <TrendingUp className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Current CGPA</p>
              <p className="text-2xl font-bold text-gray-900" data-testid="text-student-cgpa">
                {student.cgpa}
              </p>
            </div>
          </div>
        </Card>
        
        <Card className="p-6" data-testid="card-credits">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg mr-3">
              <BookOpen className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Credits Earned</p>
              <p className="text-2xl font-bold text-gray-900" data-testid="text-student-credits">
                {student.credits}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6" data-testid="card-completed-subjects">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg mr-3">
              <Award className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Subjects Completed</p>
              <p className="text-2xl font-bold text-gray-900" data-testid="text-completed-subjects-count">
                {completedSubjects.length}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6" data-testid="card-retaking-subjects">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-lg mr-3">
              <AlertTriangle className="h-6 w-6 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Subjects Retaking</p>
              <p className="text-2xl font-bold text-gray-900" data-testid="text-retaking-subjects-count">
                {student.subjects.filter(s => s.status === 'retaking').length}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Performance Charts */}
      <div className="grid grid-cols-2 gap-6">
        <Card className="shadow-lg" data-testid="card-performance-trend">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="text-primary h-5 w-5" />
              <span>Grade Performance Trend</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {performanceData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="subject" angle={-45} textAnchor="end" height={80} />
                  <YAxis domain={[0, 4]} />
                  <Tooltip 
                    formatter={(value) => [value, 'Grade Points']}
                    labelFormatter={(label) => `Subject: ${label}`}
                  />
                  <Line type="monotone" dataKey="grade" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center py-8 text-gray-500">
                No completed subjects with grades available
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-lg" data-testid="card-grade-distribution">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Award className="text-primary h-5 w-5" />
              <span>Grade Distribution</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {gradeDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={gradeDistribution}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="grade" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center py-8 text-gray-500">
                No grade distribution data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Course Progress */}
      <div className="grid grid-cols-2 gap-6">
        {/* Current Semester Subjects */}
        <Card className="shadow-lg" data-testid="card-current-subjects">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="text-primary h-5 w-5" />
              <span>Current Semester Subjects</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {currentSemesterSubjects.length > 0 ? (
              <div className="space-y-3">
                {currentSemesterSubjects.map((subject, index) => (
                  <div key={index} className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-medium text-gray-900">{subject.code}</h4>
                        <p className="text-sm text-gray-600">{subject.name}</p>
                      </div>
                      <Badge 
                        className={subject.status === 'retaking' 
                          ? "bg-orange-100 text-orange-800 hover:bg-orange-100"
                          : "bg-blue-100 text-blue-800 hover:bg-blue-100"
                        }
                      >
                        {subject.status === 'retaking' ? 'Retaking' : 'Current'}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">No current semester subjects</p>
            )}
          </CardContent>
        </Card>

        {/* Next Semester Subjects */}
        <Card className="shadow-lg" data-testid="card-next-subjects">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BookOpen className="text-primary h-5 w-5" />
              <span>Next Semester Subjects</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {nextSemesterSubjects.length > 0 ? (
              <div className="space-y-3">
                {nextSemesterSubjects.map((subject, index) => (
                  <div key={index} className="p-3 bg-green-50 rounded-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-medium text-gray-900">{subject.code}</h4>
                        <p className="text-sm text-gray-600">{subject.name}</p>
                      </div>
                      <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                        Registered
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">No subjects registered for next semester</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Academic History */}
      <Card className="shadow-lg" data-testid="card-academic-history">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BookOpen className="text-primary h-5 w-5" />
            <span>Complete Academic History</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Subject Code
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Subject Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Grade
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {student.subjects.map((subject, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {subject.code}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {subject.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <Badge 
                        className={
                          subject.grade === 'A+' || subject.grade === 'A' || subject.grade === 'A-'
                            ? "bg-green-100 text-green-800 hover:bg-green-100"
                            : subject.grade === 'B+' || subject.grade === 'B' || subject.grade === 'B-'
                            ? "bg-blue-100 text-blue-800 hover:bg-blue-100"
                            : subject.grade === 'C+' || subject.grade === 'C' || subject.grade === 'C-'
                            ? "bg-yellow-100 text-yellow-800 hover:bg-yellow-100"
                            : subject.grade === 'F'
                            ? "bg-red-100 text-red-800 hover:bg-red-100"
                            : "bg-gray-100 text-gray-800 hover:bg-gray-100"
                        }
                      >
                        {subject.grade || 'N/A'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge 
                        className={
                          subject.status === 'completed'
                            ? "bg-green-100 text-green-800 hover:bg-green-100"
                            : subject.status === 'retaking'
                            ? "bg-orange-100 text-orange-800 hover:bg-orange-100"
                            : subject.status === 'next_semester'
                            ? "bg-blue-100 text-blue-800 hover:bg-blue-100"
                            : "bg-gray-100 text-gray-800 hover:bg-gray-100"
                        }
                      >
                        {subject.status === 'completed' ? 'Completed' :
                         subject.status === 'retaking' ? 'Retaking' :
                         subject.status === 'next_semester' ? 'Next Semester' :
                         subject.status === 'credit_transferred' ? 'Credit Transfer' :
                         subject.status === 'exempted' ? 'Exempted' :
                         subject.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}