import { useState, useMemo } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, ArrowUpDown, Edit, Trash2 } from "lucide-react";
import { type StudentWithSubjects } from "@shared/schema";

interface StudentsTableProps {
  students: StudentWithSubjects[];
  title: string;
  variant?: "deans" | "probation" | "all";
  onEditStudent?: (student: StudentWithSubjects) => void;
  onDeleteStudent?: (student: StudentWithSubjects) => void;
}

export default function StudentsTable({ students, title, variant = "all", onEditStudent, onDeleteStudent }: StudentsTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState<string>("");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const filteredAndSortedStudents = useMemo(() => {
    let filtered = students.filter(student =>
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.programme.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (sortField) {
      filtered.sort((a, b) => {
        let aValue: string | number;
        let bValue: string | number;

        switch (sortField) {
          case "id":
            aValue = a.id;
            bValue = b.id;
            break;
          case "name":
            aValue = a.name;
            bValue = b.name;
            break;
          case "intake":
            aValue = a.intake;
            bValue = b.intake;
            break;
          case "cgpa":
            aValue = parseFloat(a.cgpa);
            bValue = parseFloat(b.cgpa);
            break;
          default:
            return 0;
        }

        if (sortDirection === "asc") {
          return aValue > bValue ? 1 : -1;
        } else {
          return aValue < bValue ? 1 : -1;
        }
      });
    }

    return filtered;
  }, [students, searchTerm, sortField, sortDirection]);

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const getStatusBadge = (student: StudentWithSubjects) => {
    const cgpa = parseFloat(student.cgpa);
    if (cgpa >= 3.75 && student.credits >= 12) {
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Dean's List</Badge>;
    } else if (cgpa < 2.00) {
      return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Probation</Badge>;
    }
    return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Good Standing</Badge>;
  };

  const getRiskLevel = (cgpa: number) => {
    if (cgpa < 1.5) return { level: "High", color: "bg-red-100 text-red-800" };
    if (cgpa < 1.8) return { level: "Medium", color: "bg-orange-100 text-orange-800" };
    return { level: "Low", color: "bg-yellow-100 text-yellow-800" };
  };

  const handleEditStudent = (student: StudentWithSubjects) => {
    if (onEditStudent) {
      onEditStudent(student);
    }
  };

  const handleDeleteStudent = (student: StudentWithSubjects) => {
    if (onDeleteStudent) {
      onDeleteStudent(student);
    }
  };

  const headerColorClass = {
    deans: "bg-gradient-to-r from-success-green to-green-600",
    probation: "bg-gradient-to-r from-warning-orange to-orange-600",
    all: "bg-gradient-to-r from-gray-600 to-gray-700"
  };

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden" data-testid={`table-${variant}-students`}>
      <div className={`${headerColorClass[variant]} px-6 py-4 flex items-center justify-between`}>
        <h3 className="text-lg font-semibold text-white flex items-center space-x-2" data-testid={`text-table-title-${variant}`}>
          <span>{title}</span>
        </h3>
        {variant === "all" && (
          <div className="flex items-center space-x-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                type="text"
                placeholder="Search students..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-white/90 text-gray-700 border-none focus:ring-2 focus:ring-white/50"
                data-testid="input-student-search"
              />
            </div>
          </div>
        )}
      </div>
      
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="px-6 py-3">
                <Button
                  variant="ghost"
                  onClick={() => handleSort("id")}
                  className="font-medium text-gray-500 uppercase tracking-wider hover:bg-gray-100 p-0 h-auto"
                  data-testid="button-sort-student-id"
                >
                  Student ID <ArrowUpDown className="ml-1 h-3 w-3" />
                </Button>
              </TableHead>
              <TableHead className="px-6 py-3">
                <Button
                  variant="ghost"
                  onClick={() => handleSort("name")}
                  className="font-medium text-gray-500 uppercase tracking-wider hover:bg-gray-100 p-0 h-auto"
                  data-testid="button-sort-name"
                >
                  Name <ArrowUpDown className="ml-1 h-3 w-3" />
                </Button>
              </TableHead>
              <TableHead className="px-6 py-3 text-gray-500 uppercase tracking-wider font-medium">
                Programme
              </TableHead>
              <TableHead className="px-6 py-3">
                <Button
                  variant="ghost"
                  onClick={() => handleSort("cgpa")}
                  className="font-medium text-gray-500 uppercase tracking-wider hover:bg-gray-100 p-0 h-auto"
                  data-testid="button-sort-cgpa"
                >
                  CGPA <ArrowUpDown className="ml-1 h-3 w-3" />
                </Button>
              </TableHead>
              <TableHead className="px-6 py-3 text-gray-500 uppercase tracking-wider font-medium">
                Credits
              </TableHead>
              <TableHead className="px-6 py-3">
                <Button
                  variant="ghost"
                  onClick={() => handleSort("intake")}
                  className="font-medium text-gray-500 uppercase tracking-wider hover:bg-gray-100 p-0 h-auto"
                  data-testid="button-sort-intake"
                >
                  Intake <ArrowUpDown className="ml-1 h-3 w-3" />
                </Button>
              </TableHead>
              {variant === "probation" && (
                <TableHead className="px-6 py-3 text-gray-500 uppercase tracking-wider font-medium">
                  Risk Level
                </TableHead>
              )}
              {variant === "all" && (
                <>
                  <TableHead className="px-6 py-3 text-gray-500 uppercase tracking-wider font-medium">
                    Status
                  </TableHead>
                  <TableHead className="px-6 py-3 text-gray-500 uppercase tracking-wider font-medium">
                    Actions
                  </TableHead>
                </>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAndSortedStudents.map((student) => (
              <TableRow 
                key={student.id} 
                className="hover:bg-gray-50"
                data-testid={`row-student-${student.id}`}
              >
                <TableCell className="px-6 py-4 font-medium text-gray-900" data-testid={`cell-student-id-${student.id}`}>
                  {student.id}
                </TableCell>
                <TableCell className="px-6 py-4" data-testid={`cell-student-name-${student.id}`}>
                  <button
                    onClick={() => window.location.href = `/student/${student.id}`}
                    className="text-blue-600 hover:text-blue-800 hover:underline transition-colors cursor-pointer font-medium text-left"
                    data-testid={`link-student-profile-${student.id}`}
                  >
                    {student.name}
                  </button>
                </TableCell>
                <TableCell className="px-6 py-4 text-gray-500" data-testid={`cell-student-programme-${student.id}`}>
                  {student.programme}
                </TableCell>
                <TableCell className="px-6 py-4" data-testid={`cell-student-cgpa-${student.id}`}>
                  <Badge 
                    className={
                      variant === "deans" 
                        ? "bg-green-100 text-green-800 hover:bg-green-100"
                        : variant === "probation"
                        ? "bg-red-100 text-red-800 hover:bg-red-100"
                        : "bg-gray-100 text-gray-800 hover:bg-gray-100"
                    }
                  >
                    {parseFloat(student.cgpa).toFixed(2)}
                  </Badge>
                </TableCell>
                <TableCell className="px-6 py-4 text-gray-500" data-testid={`cell-student-credits-${student.id}`}>
                  {student.credits}
                </TableCell>
                <TableCell className="px-6 py-4 text-gray-500" data-testid={`cell-student-intake-${student.id}`}>
                  {student.intake}
                </TableCell>
                {variant === "probation" && (
                  <TableCell className="px-6 py-4" data-testid={`cell-student-risk-${student.id}`}>
                    {(() => {
                      const risk = getRiskLevel(parseFloat(student.cgpa));
                      return (
                        <Badge className={`${risk.color} hover:${risk.color}`}>
                          {risk.level}
                        </Badge>
                      );
                    })()}
                  </TableCell>
                )}
                {variant === "all" && (
                  <>
                    <TableCell className="px-6 py-4" data-testid={`cell-student-status-${student.id}`}>
                      {getStatusBadge(student)}
                    </TableCell>
                    <TableCell className="px-6 py-4" data-testid={`cell-student-actions-${student.id}`}>
                      <div className="flex space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-gray-600 hover:text-gray-900 p-1 h-auto"
                          onClick={() => handleEditStudent(student)}
                          title="Edit student details"
                          data-testid={`button-edit-student-${student.id}`}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:text-red-900 p-1 h-auto"
                          onClick={() => handleDeleteStudent(student)}
                          title="Delete student"
                          data-testid={`button-delete-student-${student.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
        
        {filteredAndSortedStudents.length === 0 && (
          <div className="text-center py-8 text-gray-500" data-testid="text-no-students-found">
            No students found matching your criteria.
          </div>
        )}
      </div>
    </div>
  );
}
