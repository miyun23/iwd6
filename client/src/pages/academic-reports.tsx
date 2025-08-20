import { useQuery } from "@tanstack/react-query";
import { FileText, Download, Filter, Calendar, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { type DashboardMetrics, type StudentWithSubjects } from "@shared/schema";
import { useState, useMemo } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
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

export default function AcademicReports({ selectedSemester }: { selectedSemester: string }) {
  const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false);
  const [reportFilters, setReportFilters] = useState({
    type: 'all',
    status: 'all',
    period: 'all'
  });
  const [reports, setReports] = useState([
    {
      title: "Semester Performance Report",
      description: "Comprehensive analysis of student performance for the selected semester",
      type: "PDF",
      lastGenerated: "2 hours ago",
      status: "Ready"
    },
    {
      title: "Dean's List Report", 
      description: "Detailed report of students who made the Dean's List",
      type: "Excel",
      lastGenerated: "1 day ago",
      status: "Ready"
    },
    {
      title: "At-Risk Students Report",
      description: "Analysis of students on academic probation with intervention recommendations",
      type: "PDF",
      lastGenerated: "3 hours ago", 
      status: "Ready"
    },
    {
      title: "Grade Distribution Analysis",
      description: "Statistical analysis of grade distributions across all courses",
      type: "Excel",
      lastGenerated: "1 week ago",
      status: "Pending"
    }
  ]);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Regenerate/Generate report function
  const regenerateReport = (reportIndex: number) => {
    const updatedReports = [...reports];
    updatedReports[reportIndex] = {
      ...updatedReports[reportIndex],
      status: "Processing",
      lastGenerated: "Generating..."
    };
    setReports(updatedReports);

    toast({
      title: "Report Generation Started",
      description: `Generating ${updatedReports[reportIndex].title}...`,
    });

    // Simulate report generation
    setTimeout(() => {
      const finalReports = [...updatedReports];
      finalReports[reportIndex] = {
        ...finalReports[reportIndex],
        status: "Ready",
        lastGenerated: "Just now"
      };
      setReports(finalReports);

      toast({
        title: "Report Generated Successfully",
        description: `${finalReports[reportIndex].title} is ready for download.`,
      });
    }, 2000);
  };

  const { data: metrics, isLoading: metricsLoading } = useQuery<DashboardMetrics>({
    queryKey: ["/api/dashboard/metrics", selectedSemester],
  });

  const { data: students = [], isLoading: studentsLoading } = useQuery<StudentWithSubjects[]>({
    queryKey: ["/api/students", selectedSemester],
    queryFn: () => fetchWithQueryParam('/api/students', { semester: selectedSemester }),
  });

  // Filter reports with useMemo
  const filteredReports = useMemo(() => {
    return reports.filter(report => {
      if (reportFilters.type !== 'all' && report.type !== reportFilters.type) {
        return false;
      }
      if (reportFilters.status !== 'all' && report.status !== reportFilters.status) {
        return false;
      }
      return true;
    });
  }, [reports, reportFilters]);

  if (metricsLoading || studentsLoading) {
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

  // Download report function with comprehensive data
  const downloadReport = (reportTitle: string, reportType: string) => {
    let content: string;
    let mimeType: string;
    let fileExtension: string;
    
    if (reportType === 'PDF') {
      // Enhanced PDF content with more comprehensive data
      const deansListStudents = students.filter(s => parseFloat(s.cgpa) >= 3.75 && s.credits >= 12);
      const probationStudents = students.filter(s => parseFloat(s.cgpa) < 2.00 && s.credits > 0);
      const totalSubjects = students.reduce((total, s) => total + s.subjects.length, 0);
      
      content = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>
endobj
4 0 obj
<< /Length 400 >>
stream
BT
/F1 16 Tf
50 750 Td
(${reportTitle}) Tj
/F1 12 Tf
0 -30 Td
(Generated: ${new Date().toLocaleString()}) Tj
0 -20 Td
(Semester: ${selectedSemester}) Tj
0 -30 Td
(PERFORMANCE SUMMARY) Tj
0 -20 Td
(Total Students: ${students.length}) Tj
0 -15 Td
(Dean's List: ${deansListStudents.length}) Tj
0 -15 Td
(On Probation: ${probationStudents.length}) Tj
0 -15 Td
(Average CGPA: ${metrics?.averageCGPA?.toFixed(2) || "0.00"}) Tj
0 -15 Td
(Total Subjects: ${totalSubjects}) Tj
ET
endstream
endobj
5 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
xref
0 6
0000000000 65535 f 
0000000010 00000 n 
0000000053 00000 n 
0000000110 00000 n 
0000000252 00000 n 
0000000674 00000 n 
trailer
<< /Size 6 /Root 1 0 R >>
startxref
741
%%EOF`;
      mimeType = 'application/pdf';
      fileExtension = '.pdf';
    } else {
      // Enhanced CSV/Excel content with all students and comprehensive data
      let content = '';
      
      if (reportTitle.includes("Dean's List")) {
        const deansListStudents = students.filter(s => parseFloat(s.cgpa) >= 3.75 && s.credits >= 12);
        content = 'Student ID,Name,Email,Programme,CGPA,Credits,Intake,Status\n';
        content += deansListStudents.map(student => 
          `"${student.id}","${student.name}","${student.email}","${student.programme}","${student.cgpa}","${student.credits}","${student.intake}","Dean's List"`
        ).join('\n');
      } else if (reportTitle.includes("At-Risk")) {
        const probationStudents = students.filter(s => parseFloat(s.cgpa) < 2.00 && s.credits > 0);
        content = 'Student ID,Name,Email,Programme,CGPA,Credits,Intake,Risk Level,Failed Subjects\n';
        content += probationStudents.map(student => {
          const failedSubjects = student.subjects.filter(sub => sub.grade === 'F' || sub.grade === 'XF').length;
          const riskLevel = parseFloat(student.cgpa) < 1.50 ? 'High Risk' : 'Medium Risk';
          return `"${student.id}","${student.name}","${student.email}","${student.programme}","${student.cgpa}","${student.credits}","${student.intake}","${riskLevel}","${failedSubjects}"`;
        }).join('\n');
      } else {
        // Full comprehensive report with all students
        content = 'Student ID,Name,Email,Programme,CGPA,Credits,Intake,Total Subjects,Completed Subjects,Academic Status\n';
        content += students.map(student => {
          const totalSubjects = student.subjects.length;
          const completedSubjects = student.subjects.filter(sub => sub.status === 'completed').length;
          const cgpa = parseFloat(student.cgpa);
          let academicStatus = 'Good Standing';
          if (cgpa >= 3.75 && student.credits >= 12) academicStatus = "Dean's List";
          else if (cgpa < 2.00 && student.credits > 0) academicStatus = 'Probation';
          
          return `"${student.id}","${student.name}","${student.email}","${student.programme}","${student.cgpa}","${student.credits}","${student.intake}","${totalSubjects}","${completedSubjects}","${academicStatus}"`;
        }).join('\n');
      }
      
      // Add report metadata
      content += `\n\n=== REPORT METADATA ===\n`;
      content += `Report Title:,${reportTitle}\n`;
      content += `Generated:,${new Date().toLocaleString()}\n`;
      content += `Semester:,${selectedSemester}\n`;
      content += `Total Students:,${students.length}\n`;
      content += `Dean's List:,${students.filter(s => parseFloat(s.cgpa) >= 3.75 && s.credits >= 12).length}\n`;
      content += `On Probation:,${students.filter(s => parseFloat(s.cgpa) < 2.00 && s.credits > 0).length}\n`;
      content += `Average CGPA:,${metrics?.averageCGPA?.toFixed(2) || "0.00"}\n`;
      
      mimeType = 'text/csv';
      fileExtension = '.csv';
    }
    
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${reportTitle.replace(/\s+/g, '_').toLowerCase()}_${selectedSemester}${fileExtension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Download Started",
      description: `${reportTitle} has been downloaded successfully.`,
    });
  };

  // Generate quick report function
  const generateQuickReport = () => {
    downloadReport("Quick Performance Summary", "Excel");
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center space-x-2" data-testid="text-reports-header">
            <FileText className="text-primary h-6 w-6" />
            <span>Academic Reports</span>
          </h2>
          <p className="text-gray-600 mt-1" data-testid="text-reports-subtitle">
            Generate and download detailed academic performance reports
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <Dialog open={isFilterDialogOpen} onOpenChange={setIsFilterDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="flex items-center space-x-2" data-testid="button-filter-reports">
                <Filter className="h-4 w-4" />
                <span>Filter Reports</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[400px]">
              <DialogHeader>
                <DialogTitle>Filter Reports</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Report Type</Label>
                  <Select
                    value={reportFilters.type}
                    onValueChange={(value) => setReportFilters({ ...reportFilters, type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="PDF">PDF Reports</SelectItem>
                      <SelectItem value="Excel">Excel Reports</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select
                    value={reportFilters.status}
                    onValueChange={(value) => setReportFilters({ ...reportFilters, status: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="Ready">Ready</SelectItem>
                      <SelectItem value="Processing">Processing</SelectItem>
                      <SelectItem value="Failed">Failed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setIsFilterDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="button" onClick={() => setIsFilterDialogOpen(false)}>
                    Apply Filters
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
          <Button className="flex items-center space-x-2" data-testid="button-schedule-report">
            <Calendar className="h-4 w-4" />
            <span>Schedule Report</span>
          </Button>
        </div>
      </div>

      {/* Summary Statistics */}
      <div className="grid grid-cols-4 gap-6">
        <Card className="p-6" data-testid="card-total-reports">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg mr-3">
              <FileText className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Reports</p>
              <p className="text-2xl font-bold text-gray-900" data-testid="text-total-reports-count">
                {reports.length}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6" data-testid="card-ready-reports">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg mr-3">
              <Download className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Ready to Download</p>
              <p className="text-2xl font-bold text-gray-900" data-testid="text-ready-reports-count">
                {reports.filter(r => r.status === "Ready").length}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6" data-testid="card-students-covered">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg mr-3">
              <TrendingUp className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Students Covered</p>
              <p className="text-2xl font-bold text-gray-900" data-testid="text-students-covered-count">
                {students.length}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6" data-testid="card-data-points">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-lg mr-3">
              <FileText className="h-6 w-6 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Data Points</p>
              <p className="text-2xl font-bold text-gray-900" data-testid="text-data-points-count">
                {students.reduce((total, s) => total + s.subjects.length, 0)}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Available Reports */}
      <Card className="shadow-lg" data-testid="card-available-reports">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileText className="text-primary h-5 w-5" />
            <span>Available Reports</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredReports.map((report, index) => (
              <div 
                key={index} 
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                data-testid={`report-item-${index}`}
              >
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900 mb-1" data-testid={`report-title-${index}`}>
                    {report.title}
                  </h4>
                  <p className="text-sm text-gray-600 mb-2" data-testid={`report-description-${index}`}>
                    {report.description}
                  </p>
                  <div className="flex items-center space-x-3">
                    <Badge 
                      variant="outline" 
                      className="text-xs"
                      data-testid={`report-type-${index}`}
                    >
                      {report.type}
                    </Badge>
                    <span className="text-xs text-gray-500" data-testid={`report-last-generated-${index}`}>
                      Last generated: {report.lastGenerated}
                    </span>
                    <Badge 
                      className={
                        report.status === "Ready" 
                          ? "bg-green-100 text-green-800 hover:bg-green-100"
                          : "bg-orange-100 text-orange-800 hover:bg-orange-100"
                      }
                      data-testid={`report-status-${index}`}
                    >
                      {report.status}
                    </Badge>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {report.status === "Ready" && (
                    <Button 
                      size="sm" 
                      className="flex items-center space-x-1"
                      onClick={() => downloadReport(report.title, report.type)}
                      data-testid={`button-download-report-${index}`}
                    >
                      <Download className="h-4 w-4" />
                      <span>Download</span>
                    </Button>
                  )}
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => regenerateReport(index)}
                    disabled={report.status === "Processing"}
                    data-testid={`button-generate-report-${index}`}
                  >
                    {report.status === "Processing" ? "Generating..." : report.status === "Ready" ? "Regenerate" : "Generate"}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Reports */}
      <Card className="shadow-lg" data-testid="card-quick-reports">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="text-primary h-5 w-5" />
            <span>Quick Report Generator</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-900" data-testid="text-performance-summary-heading">
                Current Performance Summary
              </h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Total Students:</span>
                  <span className="font-semibold" data-testid="text-summary-total-students">
                    {metrics?.totalStudents || 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Dean's List:</span>
                  <span className="font-semibold text-green-600" data-testid="text-summary-deans-list">
                    {metrics?.deansListCount || 0} ({metrics?.totalStudents ? Math.round((metrics.deansListCount / metrics.totalStudents) * 100) : 0}%)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">On Probation:</span>
                  <span className="font-semibold text-red-600" data-testid="text-summary-probation">
                    {metrics?.probationCount || 0} ({metrics?.totalStudents ? Math.round((metrics.probationCount / metrics.totalStudents) * 100) : 0}%)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Average CGPA:</span>
                  <span className="font-semibold" data-testid="text-summary-avg-cgpa">
                    {metrics?.averageCGPA?.toFixed(2) || "0.00"}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-900" data-testid="text-intake-breakdown-heading">
                Intake Breakdown
              </h4>
              <div className="space-y-2">
                {getIntakeBreakdown(students).map((intake, index) => (
                  <div key={intake.intake} className="flex justify-between">
                    <span className="text-sm text-gray-600" data-testid={`text-intake-name-${index}`}>
                      {intake.intake}:
                    </span>
                    <span className="font-semibold" data-testid={`text-intake-count-${index}`}>
                      {intake.count} students
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          <div className="flex justify-end mt-6">
            <Button 
              className="flex items-center space-x-2" 
              onClick={generateQuickReport}
              data-testid="button-generate-quick-report"
            >
              <FileText className="h-4 w-4" />
              <span>Generate Quick Report</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function getIntakeBreakdown(students: StudentWithSubjects[]) {
  const intakeMap = new Map<string, number>();
  
  students.forEach(student => {
    const intake = student.intake;
    intakeMap.set(intake, (intakeMap.get(intake) || 0) + 1);
  });
  
  return Array.from(intakeMap.entries())
    .map(([intake, count]) => ({ intake, count }))
    .sort((a, b) => b.count - a.count);
}
