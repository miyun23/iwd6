import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { BookOpen, Plus, Search, Filter, Edit, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { type StudentWithSubjects, type InsertSubject } from "@shared/schema";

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

// Helper function to create a course by adding it to a student
async function createCourse(data: InsertSubject): Promise<any> {
  const res = await fetch('/api/subjects', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Failed to create course: ${res.status} ${errorText}`);
  }
  return res.json();
}

export default function CourseManagement({ selectedSemester }: { selectedSemester: string }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<any>(null);
  const [filters, setFilters] = useState({
    courseType: 'all', // all, core, elective
    credits: 'all', // all, 1, 2, 3, 4, 6
    enrollmentStatus: 'all', // all, active, inactive
    completionRate: 'all', // all, high, medium, low
  });
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    status: 'in_progress',
    studentId: ''
  });
  const [editFormData, setEditFormData] = useState({
    code: '',
    name: '',
    credits: 3
  });
  const queryClient = useQueryClient();

  const { data: students = [], isLoading } = useQuery<StudentWithSubjects[]>({
    queryKey: ["/api/students", selectedSemester],
    queryFn: () => fetchWithQueryParam('/api/students', { semester: selectedSemester }),
  });

  const createCourseMutation = useMutation({
    mutationFn: createCourse,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      setIsDialogOpen(false);
      setFormData({
        code: '',
        name: '',
        status: 'in_progress',
        studentId: ''
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createCourseMutation.mutate(formData);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate updating the course
    console.log('Updating course:', editingCourse.code, editFormData);
    setIsEditDialogOpen(false);
    setEditingCourse(null);
  };

  const openEditDialog = (course: any) => {
    setEditingCourse(course);
    setEditFormData({
      code: course.code,
      name: course.name,
      credits: course.credits
    });
    setIsEditDialogOpen(true);
  };

  if (isLoading) {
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

  // Extract unique courses from all students' subjects
  const allSubjects = students.flatMap(student => student.subjects);
  const courseMap = new Map();
  
  allSubjects.forEach(subject => {
    if (!courseMap.has(subject.code)) {
      courseMap.set(subject.code, {
        code: subject.code,
        name: subject.name,
        enrolledStudents: 0,
        completedStudents: 0,
        averageGrade: 0,
        credits: subject.code.includes('4N') ? 4 : 3
      });
    }
    
    const course = courseMap.get(subject.code);
    course.enrolledStudents++;
    
    if (subject.status === 'completed' && subject.grade && !['e', 'ct', 'n', '1'].includes(subject.grade)) {
      course.completedStudents++;
    }
  });

  const courses = Array.from(courseMap.values()).filter(course => {
    // Search filter
    const matchesSearch = course.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Course type filter
    const matchesType = filters.courseType === 'all' || 
      (filters.courseType === 'core' && (course.code.startsWith('XBCS') || course.code.startsWith('XBIS'))) ||
      (filters.courseType === 'elective' && (!course.code.startsWith('XBCS') && !course.code.startsWith('XBIS')));
    
    // Credits filter
    const matchesCredits = filters.credits === 'all' || course.credits.toString() === filters.credits;
    
    // Enrollment status filter
    const matchesEnrollment = filters.enrollmentStatus === 'all' ||
      (filters.enrollmentStatus === 'active' && course.enrolledStudents > 0) ||
      (filters.enrollmentStatus === 'inactive' && course.enrolledStudents === 0);
    
    // Completion rate filter
    const completionRate = course.enrolledStudents > 0 ? (course.completedStudents / course.enrolledStudents) * 100 : 0;
    const matchesCompletion = filters.completionRate === 'all' ||
      (filters.completionRate === 'high' && completionRate >= 75) ||
      (filters.completionRate === 'medium' && completionRate >= 50 && completionRate < 75) ||
      (filters.completionRate === 'low' && completionRate < 50);
    
    return matchesSearch && matchesType && matchesCredits && matchesEnrollment && matchesCompletion;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center space-x-2" data-testid="text-course-management-header">
            <BookOpen className="text-primary h-6 w-6" />
            <span>Course Management</span>
          </h2>
          <p className="text-gray-600 mt-1" data-testid="text-course-management-subtitle">
            Manage courses, modules and academic curriculum
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <Dialog open={isFilterDialogOpen} onOpenChange={setIsFilterDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="flex items-center space-x-2" data-testid="button-filter-courses">
                <Filter className="h-4 w-4" />
                <span>Advanced Filters</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Advanced Course Filters</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="course-type-filter">Course Type</Label>
                  <Select
                    value={filters.courseType}
                    onValueChange={(value) => setFilters({ ...filters, courseType: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select course type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="core">Core Courses</SelectItem>
                      <SelectItem value="elective">Elective Courses</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="credits-filter">Credit Hours</Label>
                  <Select
                    value={filters.credits}
                    onValueChange={(value) => setFilters({ ...filters, credits: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select credit hours" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Credits</SelectItem>
                      <SelectItem value="1">1 Credit</SelectItem>
                      <SelectItem value="2">2 Credits</SelectItem>
                      <SelectItem value="3">3 Credits</SelectItem>
                      <SelectItem value="4">4 Credits</SelectItem>
                      <SelectItem value="6">6 Credits</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="enrollment-filter">Enrollment Status</Label>
                  <Select
                    value={filters.enrollmentStatus}
                    onValueChange={(value) => setFilters({ ...filters, enrollmentStatus: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select enrollment status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Courses</SelectItem>
                      <SelectItem value="active">Active (Has Students)</SelectItem>
                      <SelectItem value="inactive">Inactive (No Students)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="completion-filter">Completion Rate</Label>
                  <Select
                    value={filters.completionRate}
                    onValueChange={(value) => setFilters({ ...filters, completionRate: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select completion rate" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Rates</SelectItem>
                      <SelectItem value="high">High (75%+)</SelectItem>
                      <SelectItem value="medium">Medium (50-74%)</SelectItem>
                      <SelectItem value="low">Low (Under 50%)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="flex justify-between space-x-2">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => {
                      setFilters({
                        courseType: 'all',
                        credits: 'all',
                        enrollmentStatus: 'all',
                        completionRate: 'all',
                      });
                    }}
                  >
                    Clear Filters
                  </Button>
                  <Button 
                    type="button" 
                    onClick={() => setIsFilterDialogOpen(false)}
                  >
                    Apply Filters
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center space-x-2" data-testid="button-add-course">
                <Plus className="h-4 w-4" />
                <span>Add Course</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[525px]">
              <DialogHeader>
                <DialogTitle>Add New Course/Module</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="course-code">Course Code</Label>
                    <Input
                      id="course-code"
                      value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                      placeholder="XBCS3001"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select
                      value={formData.status}
                      onValueChange={(value) => setFormData({ ...formData, status: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="failed">Failed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="course-name">Course Name</Label>
                  <Input
                    id="course-name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Data Structures and Algorithms"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="student-id">Assign to Student</Label>
                  <Select
                    value={formData.studentId}
                    onValueChange={(value) => setFormData({ ...formData, studentId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a student" />
                    </SelectTrigger>
                    <SelectContent>
                      {students.map((student) => (
                        <SelectItem key={student.id} value={student.id}>
                          {student.id} - {student.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createCourseMutation.isPending || !formData.studentId}>
                    {createCourseMutation.isPending ? 'Creating...' : 'Create Course'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
          
          {/* Edit Course Dialog */}
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Edit Course: {editingCourse?.code}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleEditSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-course-code">Course Code</Label>
                  <Input
                    id="edit-course-code"
                    value={editFormData.code}
                    onChange={(e) => setEditFormData({ ...editFormData, code: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-course-name">Course Name</Label>
                  <Input
                    id="edit-course-name"
                    value={editFormData.name}
                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-credits">Credits</Label>
                  <Select
                    value={editFormData.credits.toString()}
                    onValueChange={(value) => setEditFormData({ ...editFormData, credits: parseInt(value) })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 Credit</SelectItem>
                      <SelectItem value="2">2 Credits</SelectItem>
                      <SelectItem value="3">3 Credits</SelectItem>
                      <SelectItem value="4">4 Credits</SelectItem>
                      <SelectItem value="6">6 Credits</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">
                    Save Changes
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-6">
        <Card className="p-6" data-testid="card-total-courses">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg mr-3">
              <BookOpen className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Courses</p>
              <p className="text-2xl font-bold text-gray-900" data-testid="text-total-courses-count">
                {courses.length}
              </p>
            </div>
          </div>
        </Card>
        
        <Card className="p-6" data-testid="card-active-courses">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg mr-3">
              <BookOpen className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Active Courses</p>
              <p className="text-2xl font-bold text-gray-900" data-testid="text-active-courses-count">
                {courses.filter(c => c.enrolledStudents > 0).length}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6" data-testid="card-core-courses">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg mr-3">
              <BookOpen className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Core Courses</p>
              <p className="text-2xl font-bold text-gray-900" data-testid="text-core-courses-count">
                {courses.filter(c => c.code.startsWith('XBCS') || c.code.startsWith('XBIS')).length}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6" data-testid="card-elective-courses">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-lg mr-3">
              <BookOpen className="h-6 w-6 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Elective Courses</p>
              <p className="text-2xl font-bold text-gray-900" data-testid="text-elective-courses-count">
                {courses.filter(c => c.code.startsWith('MPU') || c.code.startsWith('KB')).length}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Course Management Table */}
      <Card className="shadow-lg" data-testid="card-courses-table">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <BookOpen className="text-primary h-5 w-5" />
              <span>Course Catalog</span>
            </CardTitle>
            <div className="flex items-center space-x-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  type="text"
                  placeholder="Search courses..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-64"
                  data-testid="input-course-search"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead className="px-6 py-3 text-gray-500 uppercase tracking-wider font-medium">
                    Course Code
                  </TableHead>
                  <TableHead className="px-6 py-3 text-gray-500 uppercase tracking-wider font-medium">
                    Course Name
                  </TableHead>
                  <TableHead className="px-6 py-3 text-gray-500 uppercase tracking-wider font-medium">
                    Credits
                  </TableHead>
                  <TableHead className="px-6 py-3 text-gray-500 uppercase tracking-wider font-medium">
                    Type
                  </TableHead>
                  <TableHead className="px-6 py-3 text-gray-500 uppercase tracking-wider font-medium">
                    Enrolled Students
                  </TableHead>
                  <TableHead className="px-6 py-3 text-gray-500 uppercase tracking-wider font-medium">
                    Completion Rate
                  </TableHead>
                  <TableHead className="px-6 py-3 text-gray-500 uppercase tracking-wider font-medium">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {courses.map((course) => (
                  <TableRow 
                    key={course.code} 
                    className="hover:bg-gray-50"
                    data-testid={`row-course-${course.code}`}
                  >
                    <TableCell className="px-6 py-4 font-medium text-gray-900" data-testid={`cell-course-code-${course.code}`}>
                      {course.code}
                    </TableCell>
                    <TableCell className="px-6 py-4 text-gray-900" data-testid={`cell-course-name-${course.code}`}>
                      {course.name}
                    </TableCell>
                    <TableCell className="px-6 py-4" data-testid={`cell-course-credits-${course.code}`}>
                      <Badge variant="outline">{course.credits} Credits</Badge>
                    </TableCell>
                    <TableCell className="px-6 py-4" data-testid={`cell-course-type-${course.code}`}>
                      <Badge 
                        className={
                          course.code.startsWith('XBCS') || course.code.startsWith('XBIS')
                            ? "bg-blue-100 text-blue-800 hover:bg-blue-100"
                            : "bg-green-100 text-green-800 hover:bg-green-100"
                        }
                      >
                        {course.code.startsWith('XBCS') || course.code.startsWith('XBIS') ? 'Core' : 'Elective'}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-6 py-4 text-gray-500" data-testid={`cell-course-enrolled-${course.code}`}>
                      {course.enrolledStudents}
                    </TableCell>
                    <TableCell className="px-6 py-4" data-testid={`cell-course-completion-${course.code}`}>
                      <div className="flex items-center space-x-2">
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-green-600 h-2 rounded-full" 
                            style={{ 
                              width: `${course.enrolledStudents > 0 ? (course.completedStudents / course.enrolledStudents) * 100 : 0}%` 
                            }}
                          ></div>
                        </div>
                        <span className="text-sm text-gray-600">
                          {course.enrolledStudents > 0 ? Math.round((course.completedStudents / course.enrolledStudents) * 100) : 0}%
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="px-6 py-4" data-testid={`cell-course-actions-${course.code}`}>
                      <div className="flex space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-blue-600 hover:text-blue-900 p-1 h-auto"
                          onClick={() => openEditDialog(course)}
                          data-testid={`button-edit-course-${course.code}`}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:text-red-900 p-1 h-auto"
                          data-testid={`button-delete-course-${course.code}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            
            {courses.length === 0 && (
              <div className="text-center py-8 text-gray-500" data-testid="text-no-courses-found">
                No courses found matching your criteria.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}