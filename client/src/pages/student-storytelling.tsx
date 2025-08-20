import { useQuery } from "@tanstack/react-query";
import { BookOpen, MessageCircle, TrendingUp, Award, AlertCircle, Calendar, Star, Target } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { type StudentWithSubjects } from "@shared/schema";
import { useState, useMemo } from "react";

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

// Generate narrative stories for students
function generateStudentStory(student: StudentWithSubjects): {
  narrative: string;
  highlights: string[];
  challenges: string[];
  predictions: string[];
  milestones: { semester: string; achievement: string; type: 'success' | 'challenge' | 'improvement' }[];
} {
  const cgpa = parseFloat(student.cgpa);
  const subjects = student.subjects.sort((a, b) => a.code.localeCompare(b.code));
  const completedSubjects = subjects.filter(s => s.status === 'completed');
  const failedSubjects = subjects.filter(s => s.grade && (s.grade === 'F' || s.grade === 'XF'));
  
  // Create narrative
  let narrative = `${student.name} is a ${student.programme} student who began their academic journey in ${student.intake}. `;
  
  if (cgpa >= 3.75 && student.credits >= 12) {
    narrative += `With an outstanding CGPA of ${cgpa}, ${student.name.split(' ')[0]} has consistently demonstrated academic excellence and is currently on the Dean's List. `;
  } else if (cgpa >= 3.0) {
    narrative += `Maintaining a solid CGPA of ${cgpa}, ${student.name.split(' ')[0]} shows steady academic progress and dedication to their studies. `;
  } else if (cgpa >= 2.0) {
    narrative += `With a CGPA of ${cgpa}, ${student.name.split(' ')[0]} has faced some academic challenges but continues to work toward improvement. `;
  } else {
    narrative += `Currently experiencing academic difficulties with a CGPA of ${cgpa}, ${student.name.split(' ')[0]} requires immediate academic support and intervention. `;
  }
  
  if (completedSubjects.length > 0) {
    const recentGrades = completedSubjects.slice(-3).map(s => s.grade).filter(Boolean);
    const excellentGrades = recentGrades.filter(g => g && ['A+', 'A', 'A-'].includes(g));
    const goodGrades = recentGrades.filter(g => g && ['B+', 'B', 'B-'].includes(g));
    
    if (excellentGrades.length >= 2) {
      narrative += `Recent performance shows exceptional results with multiple A grades, indicating strong mastery of course material. `;
    } else if (goodGrades.length >= 2) {
      narrative += `Recent academic performance demonstrates consistent B-level achievement, showing reliable study habits and understanding. `;
    }
  }
  
  if (failedSubjects.length > 0) {
    narrative += `However, ${student.name.split(' ')[0]} has encountered difficulties in ${failedSubjects.length} subject${failedSubjects.length > 1 ? 's' : ''}, which requires attention and targeted support. `;
  }
  
  narrative += `With ${student.credits} credits completed, ${student.name.split(' ')[0]} is making ${student.credits >= 60 ? 'excellent' : student.credits >= 30 ? 'good' : 'steady'} progress toward graduation.`;
  
  // Generate highlights
  const highlights = [];
  if (cgpa >= 3.75 && student.credits >= 12) highlights.push("Dean's List achievement - Top academic performer");
  if (completedSubjects.length >= 20) highlights.push("Strong academic progression with 20+ completed subjects");
  if (failedSubjects.length === 0 && completedSubjects.length > 10) highlights.push("Perfect completion record - No failed subjects");
  
  const excellentSubjects = completedSubjects.filter(s => s.grade && ['A+', 'A', 'A-'].includes(s.grade));
  if (excellentSubjects.length >= 5) highlights.push(`${excellentSubjects.length} A-grade achievements across multiple subjects`);
  
  // Generate challenges
  const challenges = [];
  if (cgpa < 2.0) challenges.push("CGPA below minimum requirements - Requires immediate intervention");
  if (failedSubjects.length > 0) challenges.push(`${failedSubjects.length} failed subject${failedSubjects.length > 1 ? 's' : ''} requiring remedial action`);
  if (student.credits < 30) challenges.push("Below expected credit progression for current semester");
  
  const recentPoorGrades = completedSubjects.slice(-5).filter(s => s.grade && ['D', 'F', 'XF'].includes(s.grade));
  if (recentPoorGrades.length >= 2) challenges.push("Recent declining performance pattern identified");
  
  // Generate predictions
  const predictions = [];
  if (cgpa >= 3.5 && failedSubjects.length === 0) {
    predictions.push("High probability of maintaining Dean's List status");
    predictions.push("Strong candidate for academic honors at graduation");
  } else if (cgpa >= 2.5 && failedSubjects.length <= 1) {
    predictions.push("On track for successful graduation within expected timeframe");
    predictions.push("Potential for CGPA improvement with continued effort");
  } else if (cgpa >= 2.0) {
    predictions.push("May require additional semester to complete degree requirements");
    predictions.push("Academic counseling recommended to improve performance");
  } else {
    predictions.push("At risk of academic probation or dismissal");
    predictions.push("Immediate intervention and support plan required");
  }
  
  // Create milestones based on subject performance
  const milestones: { semester: string; achievement: string; type: 'success' | 'challenge' | 'improvement' }[] = [];
  
  // Add general milestones based on overall performance
  if (cgpa >= 3.75 && student.credits >= 12) {
    milestones.push({
      semester: student.intake,
      achievement: `Achieved Dean's List status with CGPA of ${cgpa}`,
      type: 'success' as const
    });
  }
  
  if (completedSubjects.length >= 10) {
    milestones.push({
      semester: `Year 1-2`,
      achievement: `Successfully completed ${completedSubjects.length} subjects`,
      type: 'improvement' as const
    });
  }
  
  if (failedSubjects.length > 0) {
    milestones.push({
      semester: `Current`,
      achievement: `Academic challenges: ${failedSubjects.length} failed subjects require attention`,
      type: 'challenge' as const
    });
  }
  
  return { narrative, highlights, challenges, predictions, milestones };
}

export default function StudentStorytelling({ selectedSemester }: { selectedSemester: string }) {
  const [selectedStudent, setSelectedStudent] = useState<string>('');

  const { data: students = [], isLoading: studentsLoading } = useQuery<StudentWithSubjects[]>({
    queryKey: ["/api/students", selectedSemester],
    queryFn: () => fetchWithQueryParam('/api/students', { semester: selectedSemester }),
  });

  const selectedStudentData = useMemo(() => {
    if (!selectedStudent || !students.length) return null;
    return students.find(s => s.id === selectedStudent) || null;
  }, [selectedStudent, students]);

  const studentStory = useMemo(() => {
    if (!selectedStudentData) return null;
    return generateStudentStory(selectedStudentData);
  }, [selectedStudentData]);

  if (studentsLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="grid grid-cols-2 gap-6">
            <div className="h-32 bg-gray-200 rounded"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center space-x-2" data-testid="text-storytelling-header">
            <MessageCircle className="text-primary h-6 w-6" />
            <span>Student Journey Storytelling</span>
          </h2>
          <p className="text-gray-600 mt-1" data-testid="text-storytelling-subtitle">
            AI-powered narrative insights and data-driven student stories
          </p>
        </div>
        
        <div className="w-80">
          <Select value={selectedStudent} onValueChange={setSelectedStudent}>
            <SelectTrigger data-testid="select-student">
              <SelectValue placeholder="Select a student to view their story" />
            </SelectTrigger>
            <SelectContent>
              {students.map((student) => (
                <SelectItem key={student.id} value={student.id}>
                  {student.name} ({student.id})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {selectedStudentData && studentStory ? (
        <div className="space-y-6">
          {/* Student Overview */}
          <Card className="shadow-lg" data-testid="card-student-overview">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <BookOpen className="text-primary h-5 w-5" />
                  <span>{selectedStudentData.name}'s Academic Journey</span>
                </div>
                <div className="flex items-center space-x-4">
                  <Badge variant="outline" className="text-sm">
                    {selectedStudentData.programme}
                  </Badge>
                  <Badge 
                    variant={parseFloat(selectedStudentData.cgpa) >= 3.75 ? "default" : 
                           parseFloat(selectedStudentData.cgpa) >= 2.0 ? "secondary" : "destructive"}
                  >
                    CGPA: {selectedStudentData.cgpa}
                  </Badge>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-6 mb-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600" data-testid="text-total-subjects">
                    {selectedStudentData.subjects.length}
                  </div>
                  <div className="text-sm text-gray-600">Total Subjects</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600" data-testid="text-completed-subjects">
                    {selectedStudentData.subjects.filter(s => s.status === 'completed').length}
                  </div>
                  <div className="text-sm text-gray-600">Completed</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600" data-testid="text-credits-earned">
                    {selectedStudentData.credits}
                  </div>
                  <div className="text-sm text-gray-600">Credits Earned</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600" data-testid="text-intake-year">
                    {selectedStudentData.intake}
                  </div>
                  <div className="text-sm text-gray-600">Intake</div>
                </div>
              </div>
              
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center space-x-2">
                  <MessageCircle className="h-4 w-4" />
                  <span>Academic Narrative</span>
                </h3>
                <p className="text-gray-700 leading-relaxed" data-testid="text-student-narrative">
                  {studentStory.narrative}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Achievements and Highlights */}
          <div className="grid grid-cols-2 gap-6">
            <Card className="shadow-lg" data-testid="card-highlights">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Star className="text-yellow-500 h-5 w-5" />
                  <span>Key Achievements</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {studentStory.highlights.length > 0 ? (
                    studentStory.highlights.map((highlight, index) => (
                      <div 
                        key={index} 
                        className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg border border-green-200"
                        data-testid={`highlight-${index}`}
                      >
                        <Award className="h-4 w-4 text-green-600 flex-shrink-0" />
                        <span className="text-green-800 text-sm">{highlight}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-center py-4">No significant achievements identified yet</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-lg" data-testid="card-challenges">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <AlertCircle className="text-red-500 h-5 w-5" />
                  <span>Areas for Improvement</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {studentStory.challenges.length > 0 ? (
                    studentStory.challenges.map((challenge, index) => (
                      <div 
                        key={index} 
                        className="flex items-center space-x-3 p-3 bg-red-50 rounded-lg border border-red-200"
                        data-testid={`challenge-${index}`}
                      >
                        <AlertCircle className="h-4 w-4 text-red-600 flex-shrink-0" />
                        <span className="text-red-800 text-sm">{challenge}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-center py-4">No significant challenges identified</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Academic Timeline */}
          <Card className="shadow-lg" data-testid="card-timeline">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calendar className="text-primary h-5 w-5" />
                <span>Academic Milestones</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {studentStory.milestones.map((milestone, index) => (
                  <div 
                    key={index} 
                    className="flex items-center space-x-4 p-4 border-l-4 border-gray-200 hover:bg-gray-50 transition-colors"
                    data-testid={`milestone-${index}`}
                    style={{
                      borderLeftColor: milestone.type === 'success' ? '#10b981' : 
                                     milestone.type === 'challenge' ? '#ef4444' : '#f59e0b'
                    }}
                  >
                    <div className="flex-shrink-0">
                      {milestone.type === 'success' && <Award className="h-5 w-5 text-green-500" />}
                      {milestone.type === 'challenge' && <AlertCircle className="h-5 w-5 text-red-500" />}
                      {milestone.type === 'improvement' && <TrendingUp className="h-5 w-5 text-yellow-500" />}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-gray-900" data-testid={`milestone-semester-${index}`}>
                        {milestone.semester}
                      </div>
                      <div className="text-sm text-gray-600" data-testid={`milestone-achievement-${index}`}>
                        {milestone.achievement}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Future Predictions */}
          <Card className="shadow-lg" data-testid="card-predictions">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="text-primary h-5 w-5" />
                <span>Academic Predictions & Recommendations</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {studentStory.predictions.map((prediction, index) => (
                  <div 
                    key={index} 
                    className="flex items-center space-x-3 p-4 bg-blue-50 rounded-lg border border-blue-200"
                    data-testid={`prediction-${index}`}
                  >
                    <Target className="h-4 w-4 text-blue-600 flex-shrink-0" />
                    <span className="text-blue-800">{prediction}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card className="shadow-lg">
          <CardContent className="text-center py-12">
            <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Student</h3>
            <p className="text-gray-600">Choose a student from the dropdown above to view their personalized academic journey and AI-generated insights.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}