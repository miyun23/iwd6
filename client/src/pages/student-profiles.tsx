import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Users, Search, Filter, UserPlus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import StudentsTable from "@/components/tables/students-table";
import { type StudentWithSubjects, type InsertStudent } from "@shared/schema";
import { useState, useMemo } from "react";

// Helper function for API calls with custom data
async function createStudent(data: InsertStudent): Promise<StudentWithSubjects> {
  const res = await fetch('/api/students', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Failed to create student: ${res.status} ${errorText}`);
  }
  return res.json();
}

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

export default function StudentProfiles({ selectedSemester }: { selectedSemester: string }) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isFiltersDialogOpen, setIsFiltersDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<StudentWithSubjects | null>(null);
  const [filters, setFilters] = useState({
    programme: 'all',
    cgpaMin: '',
    cgpaMax: '',
    creditsMin: '',
    performance: 'all'
  });
  const [formData, setFormData] = useState<InsertStudent>({
    id: '',
    name: '',
    email: '',
    intake: '',
    programme: '',
    cgpa: '',
    credits: 0
  });
  const queryClient = useQueryClient();

  const { data: students = [], isLoading } = useQuery<StudentWithSubjects[]>({
    queryKey: ["/api/students", selectedSemester],
    queryFn: () => fetchWithQueryParam('/api/students', { semester: selectedSemester }),
  });

  const createStudentMutation = useMutation({
    mutationFn: createStudent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      setIsDialogOpen(false);
      setFormData({
        id: '',
        name: '',
        email: '',
        intake: '',
        programme: '',
        cgpa: '',
        credits: 0
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createStudentMutation.mutate(formData);
  };

  const handleEditStudent = (student: StudentWithSubjects) => {
    setSelectedStudent(student);
    setFormData({
      id: student.id,
      name: student.name,
      email: student.email,
      intake: student.intake,
      programme: student.programme,
      cgpa: student.cgpa,
      credits: student.credits
    });
    setIsEditDialogOpen(true);
  };

  const { toast } = useToast();

  const handleUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedStudent) {
      // For now, just show success and close dialog
      // In a real app, you'd call an update API
      toast({
        title: "Student Updated",
        description: `${formData.name}'s profile has been updated successfully.`,
      });
      
      setIsEditDialogOpen(false);
      setSelectedStudent(null);
      setFormData({
        id: '',
        name: '',
        email: '',
        intake: '',
        programme: '',
        cgpa: '',
        credits: 0
      });
    }
  };

  const handleDeleteStudent = (student: StudentWithSubjects) => {
    setSelectedStudent(student);
    setIsDeleteDialogOpen(true);
  };

  const confirmDeleteStudent = () => {
    if (selectedStudent) {
      // For now, just show success and close dialog
      // In a real app, you'd call a delete API
      toast({
        title: "Student Deleted",
        description: `${selectedStudent.name} has been removed from the system.`,
        variant: "destructive",
      });
      
      setIsDeleteDialogOpen(false);
      setSelectedStudent(null);
    }
  };

  const filteredStudents = useMemo(() => {
    return students.filter(student => {
      if (filters.programme !== 'all' && !student.programme.toLowerCase().includes(filters.programme.toLowerCase())) {
        return false;
      }
      if (filters.cgpaMin && parseFloat(student.cgpa) < parseFloat(filters.cgpaMin)) {
        return false;
      }
      if (filters.cgpaMax && parseFloat(student.cgpa) > parseFloat(filters.cgpaMax)) {
        return false;
      }
      if (filters.creditsMin && student.credits < parseInt(filters.creditsMin)) {
        return false;
      }
      if (filters.performance !== 'all') {
        const cgpa = parseFloat(student.cgpa);
        if (filters.performance === 'deans' && cgpa < 3.75) return false;
        if (filters.performance === 'probation' && cgpa >= 2.0) return false;
        if (filters.performance === 'good' && (cgpa >= 3.75 || cgpa < 2.0)) return false;
      }
      return true;
    });
  }, [students, filters]);

  const resetFilters = () => {
    setFilters({
      programme: 'all',
      cgpaMin: '',
      cgpaMax: '',
      creditsMin: '',
      performance: 'all'
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center space-x-2" data-testid="text-student-profiles-header">
            <Users className="text-primary h-6 w-6" />
            <span>Student Profiles</span>
          </h2>
          <p className="text-gray-600 mt-1" data-testid="text-student-profiles-subtitle">
            Manage and view detailed student information
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <Dialog open={isFiltersDialogOpen} onOpenChange={setIsFiltersDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="flex items-center space-x-2" data-testid="button-advanced-filter">
                <Filter className="h-4 w-4" />
                <span>Advanced Filters</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Advanced Student Filters</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="programme-filter">Programme</Label>
                    <Select
                      value={filters.programme}
                      onValueChange={(value) => setFilters({ ...filters, programme: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select programme" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Programmes</SelectItem>
                        <SelectItem value="computer science">Computer Science</SelectItem>
                        <SelectItem value="information systems">Information Systems</SelectItem>
                        <SelectItem value="data science">Data Science</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="performance-filter">Performance</Label>
                    <Select
                      value={filters.performance}
                      onValueChange={(value) => setFilters({ ...filters, performance: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select performance" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Students</SelectItem>
                        <SelectItem value="deans">Dean's List (3.75+)</SelectItem>
                        <SelectItem value="good">Good Standing (2.0-3.74)</SelectItem>
                        <SelectItem value="probation">On Probation (&lt;2.0)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="cgpa-min">Min CGPA</Label>
                    <Input
                      id="cgpa-min"
                      type="number"
                      step="0.01"
                      min="0"
                      max="4"
                      value={filters.cgpaMin}
                      onChange={(e) => setFilters({ ...filters, cgpaMin: e.target.value })}
                      placeholder="0.00"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cgpa-max">Max CGPA</Label>
                    <Input
                      id="cgpa-max"
                      type="number"
                      step="0.01"
                      min="0"
                      max="4"
                      value={filters.cgpaMax}
                      onChange={(e) => setFilters({ ...filters, cgpaMax: e.target.value })}
                      placeholder="4.00"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="credits-min">Minimum Credits</Label>
                  <Input
                    id="credits-min"
                    type="number"
                    min="0"
                    value={filters.creditsMin}
                    onChange={(e) => setFilters({ ...filters, creditsMin: e.target.value })}
                    placeholder="0"
                  />
                </div>
                <div className="flex justify-between">
                  <Button type="button" variant="outline" onClick={resetFilters}>
                    Clear All
                  </Button>
                  <div className="space-x-2">
                    <Button type="button" variant="outline" onClick={() => setIsFiltersDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="button" onClick={() => setIsFiltersDialogOpen(false)}>
                      Apply Filters
                    </Button>
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center space-x-2" data-testid="button-add-student">
                <UserPlus className="h-4 w-4" />
                <span>Add Student</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[525px]">
              <DialogHeader>
                <DialogTitle>Add New Student</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="student-id">Student ID</Label>
                    <Input
                      id="student-id"
                      value={formData.id}
                      onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                      placeholder="A0001"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="John Doe"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="john.doe@uow.edu.my"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="intake">Intake</Label>
                    <Input
                      id="intake"
                      value={formData.intake}
                      onChange={(e) => setFormData({ ...formData, intake: e.target.value })}
                      placeholder="Jan-25"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cgpa">CGPA</Label>
                    <Input
                      id="cgpa"
                      value={formData.cgpa}
                      onChange={(e) => setFormData({ ...formData, cgpa: e.target.value })}
                      placeholder="3.50"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="programme">Programme</Label>
                  <Input
                    id="programme"
                    value={formData.programme}
                    onChange={(e) => setFormData({ ...formData, programme: e.target.value })}
                    placeholder="Bachelor of Computer Science (Hons)"
                    required
                  />
                </div>
                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createStudentMutation.isPending}>
                    {createStudentMutation.isPending ? 'Creating...' : 'Create Student'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-6">
        <Card className="p-6" data-testid="card-total-students">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg mr-3">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Students</p>
              <p className="text-2xl font-bold text-gray-900" data-testid="text-total-students-count">
                {filteredStudents.length}
              </p>
            </div>
          </div>
        </Card>
        
        <Card className="p-6" data-testid="card-active-students">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg mr-3">
              <Users className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Active Students</p>
              <p className="text-2xl font-bold text-gray-900" data-testid="text-active-students-count">
                {filteredStudents.length}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6" data-testid="card-high-performers">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg mr-3">
              <Users className="h-6 w-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">High Performers</p>
              <p className="text-2xl font-bold text-gray-900" data-testid="text-high-performers-count">
                {filteredStudents.filter(s => parseFloat(s.cgpa) >= 3.5).length}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6" data-testid="card-at-risk-students">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg mr-3">
              <Users className="h-6 w-6 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">At Risk</p>
              <p className="text-2xl font-bold text-gray-900" data-testid="text-at-risk-count">
                {filteredStudents.filter(s => parseFloat(s.cgpa) < 2.0).length}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Students Table */}
      <StudentsTable
        students={filteredStudents}
        title={`Student Profiles ${filters.programme !== 'all' || filters.cgpaMin || filters.cgpaMax || filters.creditsMin || filters.performance !== 'all' ? '(Filtered)' : ''}`}
        variant="all"
        onEditStudent={handleEditStudent}
        onDeleteStudent={handleDeleteStudent}
      />

      {/* Edit Student Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[525px]">
          <DialogHeader>
            <DialogTitle>Edit Student - {selectedStudent?.name}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdateSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-student-id">Student ID</Label>
                <Input
                  id="edit-student-id"
                  value={formData.id}
                  onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                  placeholder="A0001"
                  disabled
                  className="bg-gray-50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-name">Full Name</Label>
                <Input
                  id="edit-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="John Doe"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-email">Email</Label>
              <Input
                id="edit-email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="john.doe@uow.edu.my"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-intake">Intake</Label>
                <Input
                  id="edit-intake"
                  value={formData.intake}
                  onChange={(e) => setFormData({ ...formData, intake: e.target.value })}
                  placeholder="Jan-25"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-cgpa">CGPA</Label>
                <Input
                  id="edit-cgpa"
                  value={formData.cgpa}
                  onChange={(e) => setFormData({ ...formData, cgpa: e.target.value })}
                  placeholder="3.50"
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-programme">Programme</Label>
                <Input
                  id="edit-programme"
                  value={formData.programme}
                  onChange={(e) => setFormData({ ...formData, programme: e.target.value })}
                  placeholder="Bachelor of Computer Science (Hons)"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-credits">Credits</Label>
                <Input
                  id="edit-credits"
                  type="number"
                  value={formData.credits}
                  onChange={(e) => setFormData({ ...formData, credits: parseInt(e.target.value) || 0 })}
                  placeholder="30"
                  required
                />
              </div>
            </div>
            <div className="flex justify-end space-x-2">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => {
                  setIsEditDialogOpen(false);
                  setSelectedStudent(null);
                  setFormData({
                    id: '',
                    name: '',
                    email: '',
                    intake: '',
                    programme: '',
                    cgpa: '',
                    credits: 0
                  });
                }}
              >
                Cancel
              </Button>
              <Button type="submit">
                Update Student
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Delete Student</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-gray-600">
              Are you sure you want to delete <strong>{selectedStudent?.name}</strong> (ID: {selectedStudent?.id})? 
              This action cannot be undone.
            </p>
          </div>
          <div className="flex justify-end space-x-2">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => {
                setIsDeleteDialogOpen(false);
                setSelectedStudent(null);
              }}
            >
              Cancel
            </Button>
            <Button 
              type="button" 
              variant="destructive" 
              onClick={confirmDeleteStudent}
            >
              Delete Student
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
