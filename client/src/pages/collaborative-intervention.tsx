import { useQuery } from "@tanstack/react-query";
import { Users, MessageSquare, Calendar, Target, CheckCircle, Clock, AlertTriangle, Plus, Send, Trash2, Edit } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { type StudentWithSubjects } from "@shared/schema";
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

interface InterventionPlan {
  id: string;
  studentId: string;
  studentName: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  status: 'draft' | 'active' | 'completed' | 'on-hold';
  createdBy: string;
  assignedTo: string[];
  dueDate: string;
  actions: InterventionAction[];
  comments: InterventionComment[];
  tags: string[];
}

interface InterventionAction {
  id: string;
  title: string;
  description: string;
  assignee: string;
  dueDate: string;
  status: 'pending' | 'in-progress' | 'completed';
  completedDate?: string;
}

interface InterventionComment {
  id: string;
  author: string;
  message: string;
  timestamp: string;
  type: 'comment' | 'update' | 'completion';
}

// Mock data for demonstration
const mockPlans: InterventionPlan[] = [
  {
    id: "plan-1",
    studentId: "A0003",
    studentName: "Emma Watson",
    title: "Academic Recovery Plan",
    description: "Comprehensive support plan to address declining CGPA and failed subjects",
    priority: "high",
    status: "active",
    createdBy: "Dr. Sarah Johnson",
    assignedTo: ["Academic Counselor", "Subject Lecturer", "Peer Mentor"],
    dueDate: "2025-09-15",
    tags: ["academic-support", "cgpa-improvement", "subject-retry"],
    actions: [
      {
        id: "action-1",
        title: "Schedule weekly counseling sessions",
        description: "Meet with academic counselor every Thursday at 2 PM",
        assignee: "Academic Counselor",
        dueDate: "2025-08-30",
        status: "in-progress"
      },
      {
        id: "action-2",
        title: "Arrange subject tutoring",
        description: "Connect with peer tutor for failed mathematics subject",
        assignee: "Subject Lecturer",
        dueDate: "2025-08-25",
        status: "completed",
        completedDate: "2025-08-20"
      }
    ],
    comments: [
      {
        id: "comment-1",
        author: "Dr. Sarah Johnson",
        message: "Initial assessment shows student is motivated to improve. Recommend intensive support.",
        timestamp: "2025-08-15 09:30",
        type: "comment"
      }
    ]
  },
  {
    id: "plan-2",
    studentId: "A0015",
    studentName: "Michael Chen",
    title: "Dean's List Maintenance Plan",
    description: "Strategy to maintain excellent performance and prepare for leadership roles",
    priority: "medium",
    status: "active",
    createdBy: "Prof. David Lee",
    assignedTo: ["Academic Advisor", "Career Counselor"],
    dueDate: "2025-12-31",
    tags: ["excellence-program", "leadership-development", "career-prep"],
    actions: [
      {
        id: "action-3",
        title: "Enroll in advanced research project",
        description: "Join faculty research team for extra credit and experience",
        assignee: "Academic Advisor",
        dueDate: "2025-09-01",
        status: "pending"
      }
    ],
    comments: []
  }
];

const mockTeamMembers = [
  { id: "1", name: "Dr. Sarah Johnson", role: "Programme Leader" },
  { id: "2", name: "Prof. David Lee", role: "Academic Advisor" },
  { id: "3", name: "Ms. Lisa Wong", role: "Academic Counselor" },
  { id: "4", name: "Mr. James Smith", role: "Subject Lecturer" },
  { id: "5", name: "Student Mentor", role: "Peer Support" }
];

export default function CollaborativeIntervention({ selectedSemester }: { selectedSemester: string }) {
  const [plans, setPlans] = useState<InterventionPlan[]>(mockPlans);
  const [selectedPlan, setSelectedPlan] = useState<string>('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<InterventionPlan | null>(null);
  const [newComment, setNewComment] = useState('');
  const [newPlanForm, setNewPlanForm] = useState({
    studentId: '',
    title: '',
    description: '',
    priority: 'medium' as 'high' | 'medium' | 'low',
    assignedTo: [] as string[],
    dueDate: '',
  });
  const { toast } = useToast();

  const { data: students = [], isLoading: studentsLoading } = useQuery<StudentWithSubjects[]>({
    queryKey: ["/api/students", selectedSemester],
    queryFn: () => fetchWithQueryParam('/api/students', { semester: selectedSemester }),
  });

  // Identify at-risk students for intervention
  const atRiskStudents = useMemo(() => {
    return students.filter(student => {
      const cgpa = parseFloat(student.cgpa);
      const failedSubjects = student.subjects.filter(s => s.grade === 'F' || s.grade === 'XF').length;
      return cgpa < 2.5 || failedSubjects >= 2 || student.credits < 30;
    });
  }, [students]);

  const selectedPlanData = useMemo(() => {
    return plans.find(p => p.id === selectedPlan) || null;
  }, [selectedPlan, plans]);

  const createNewPlan = (studentId: string) => {
    const student = students.find(s => s.id === studentId);
    if (!student) return;

    // Generate automatic plan details based on student's risk factors
    const cgpa = parseFloat(student.cgpa);
    const failedSubjects = student.subjects.filter(s => s.grade === 'F' || s.grade === 'XF').length;
    const lowCredits = student.credits < 30;

    let priority: 'high' | 'medium' | 'low' = 'medium';
    let description = `Comprehensive intervention plan for ${student.name}. `;
    let assignedTeam: string[] = ["Academic Counselor"];

    if (cgpa < 2.0) {
      priority = 'high';
      description += "Critical CGPA intervention required - student is at risk of academic probation. ";
      assignedTeam.push("Programme Leader", "Subject Lecturer");
    } else if (cgpa < 2.5) {
      priority = 'medium';
      description += "CGPA improvement needed to maintain good academic standing. ";
      assignedTeam.push("Subject Lecturer");
    }

    if (failedSubjects > 0) {
      description += `Focus on subject retry and remedial support (${failedSubjects} failed subjects). `;
      assignedTeam.push("Peer Support");
    }

    if (lowCredits) {
      description += "Credit accumulation strategy needed to meet graduation requirements. ";
    }

    description += "Regular monitoring and support sessions scheduled.";

    // Generate action items based on student's specific needs
    const actionItems: InterventionAction[] = [];
    
    // Always include initial assessment
    actionItems.push({
      id: `action-${Date.now()}-1`,
      title: "Conduct initial academic assessment",
      description: `Meet with ${student.name} to assess current academic status and challenges`,
      assignee: "Academic Counselor",
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 3 days
      status: "pending"
    });

    // CGPA-specific actions
    if (cgpa < 2.0) {
      actionItems.push({
        id: `action-${Date.now()}-2`,
        title: "Emergency academic probation intervention",
        description: "Immediate intervention plan to prevent academic dismissal",
        assignee: "Programme Leader",
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 2 days
        status: "pending"
      });
    }

    if (cgpa < 2.5) {
      actionItems.push({
        id: `action-${Date.now()}-3`,
        title: "Weekly study skills sessions",
        description: "Schedule weekly sessions to improve study techniques and time management",
        assignee: "Academic Counselor",
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 1 week
        status: "pending"
      });
    }

    // Failed subjects actions
    if (failedSubjects > 0) {
      actionItems.push({
        id: `action-${Date.now()}-4`,
        title: "Subject retry planning",
        description: `Plan retake strategy for ${failedSubjects} failed subject(s)`,
        assignee: "Subject Lecturer",
        dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 5 days
        status: "pending"
      });

      actionItems.push({
        id: `action-${Date.now()}-5`,
        title: "Peer tutoring arrangement",
        description: "Connect with peer tutors for failed subjects",
        assignee: "Peer Support",
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 1 week
        status: "pending"
      });
    }

    // Low credits action
    if (lowCredits) {
      actionItems.push({
        id: `action-${Date.now()}-6`,
        title: "Credit accumulation strategy",
        description: "Develop plan to meet minimum credit requirements for graduation",
        assignee: "Academic Counselor",
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 1 week
        status: "pending"
      });
    }

    // Always include follow-up
    actionItems.push({
      id: `action-${Date.now()}-7`,
      title: "First progress review",
      description: "Review initial progress and adjust intervention strategies",
      assignee: "Academic Counselor",
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 2 weeks
      status: "pending"
    });

    const newPlan: InterventionPlan = {
      id: `plan-${Date.now()}`,
      studentId: student.id,
      studentName: student.name,
      title: `${priority === 'high' ? 'Critical ' : ''}Academic Support Plan - ${student.name}`,
      description: description,
      priority: priority,
      status: "active",
      createdBy: "Programme Leader",
      assignedTo: Array.from(new Set(assignedTeam)), // Remove duplicates
      dueDate: new Date(Date.now() + (priority === 'high' ? 14 : 30) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      actions: actionItems,
      comments: [{
        id: `comment-${Date.now()}`,
        author: "Programme Leader",
        message: "Intervention plan automatically generated based on academic risk assessment. Initial consultation scheduled.",
        timestamp: new Date().toLocaleString(),
        type: "comment"
      }],
      tags: ["academic-support", "auto-generated", cgpa < 2.0 ? "high-risk" : "at-risk"]
    };

    setPlans([...plans, newPlan]);
    setSelectedPlan(newPlan.id);
    setIsCreateDialogOpen(false);

    toast({
      title: "Intervention Plan Created",
      description: `Auto-generated ${priority} priority plan for ${student.name} with ${actionItems.length} action items`,
    });
  };

  const deletePlan = (planId: string) => {
    if (confirm('Are you sure you want to delete this intervention plan? This action cannot be undone.')) {
      setPlans(plans.filter(plan => plan.id !== planId));
      if (selectedPlan === planId) {
        setSelectedPlan('');
      }
      toast({
        title: "Plan Deleted",
        description: "Intervention plan has been removed successfully",
      });
    }
  };

  const openEditDialog = (plan: InterventionPlan) => {
    setEditingPlan(plan);
    setNewPlanForm({
      studentId: plan.studentId,
      title: plan.title,
      description: plan.description,
      priority: plan.priority,
      assignedTo: plan.assignedTo,
      dueDate: plan.dueDate,
    });
    setIsEditDialogOpen(true);
  };

  const updatePlan = () => {
    if (!editingPlan || !newPlanForm.title.trim() || !newPlanForm.description.trim()) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    const updatedPlans = plans.map(plan => 
      plan.id === editingPlan.id 
        ? {
            ...plan,
            title: newPlanForm.title,
            description: newPlanForm.description,
            priority: newPlanForm.priority,
            assignedTo: newPlanForm.assignedTo,
            dueDate: newPlanForm.dueDate,
          }
        : plan
    );

    setPlans(updatedPlans);
    setIsEditDialogOpen(false);
    setEditingPlan(null);
    
    // Reset form
    setNewPlanForm({
      studentId: '',
      title: '',
      description: '',
      priority: 'medium',
      assignedTo: [],
      dueDate: '',
    });

    toast({
      title: "Plan Updated",
      description: "Intervention plan has been updated successfully",
    });
  };

  const addComment = () => {
    if (!selectedPlanData || !newComment.trim()) return;

    const comment: InterventionComment = {
      id: `comment-${Date.now()}`,
      author: "Programme Leader",
      message: newComment,
      timestamp: new Date().toLocaleString(),
      type: "comment"
    };

    const updatedPlans = plans.map(plan => 
      plan.id === selectedPlan 
        ? { ...plan, comments: [...plan.comments, comment] }
        : plan
    );

    setPlans(updatedPlans);
    setNewComment('');

    toast({
      title: "Comment Added",
      description: "Your comment has been added to the intervention plan",
    });
  };

  const updateActionStatus = (planId: string, actionId: string, status: InterventionAction['status']) => {
    const updatedPlans = plans.map(plan => {
      if (plan.id === planId) {
        const updatedActions = plan.actions.map(action => {
          if (action.id === actionId) {
            return {
              ...action,
              status,
              completedDate: status === 'completed' ? new Date().toISOString() : undefined
            };
          }
          return action;
        });
        return { ...plan, actions: updatedActions };
      }
      return plan;
    });

    setPlans(updatedPlans);

    toast({
      title: "Action Updated",
      description: `Action status changed to ${status}`,
    });
  };

  if (studentsLoading) {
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

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center space-x-2" data-testid="text-intervention-header">
            <Users className="text-primary h-6 w-6" />
            <span>Collaborative Intervention Planning</span>
          </h2>
          <p className="text-gray-600 mt-1" data-testid="text-intervention-subtitle">
            Real-time collaborative support planning for student success
          </p>
        </div>
        
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center space-x-2" data-testid="button-create-plan">
              <Plus className="h-4 w-4" />
              <span>Create Plan</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[400px]">
            <DialogHeader>
              <DialogTitle>Create Intervention Plan</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="student-select">Select Student</Label>
                <Select onValueChange={createNewPlan}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a student to create plan for" />
                  </SelectTrigger>
                  <SelectContent>
                    {atRiskStudents.map((student) => (
                      <SelectItem key={student.id} value={student.id}>
                        {student.name} ({student.id}) - CGPA: {student.cgpa}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <p className="text-sm text-gray-600">
                Plan details and action items will be automatically generated based on the student's academic risk factors.
              </p>
            </div>
          </DialogContent>
        </Dialog>

        {/* Edit Plan Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Edit Intervention Plan</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="edit-plan-title">Plan Title *</Label>
                <Input
                  id="edit-plan-title"
                  value={newPlanForm.title}
                  onChange={(e) => setNewPlanForm({...newPlanForm, title: e.target.value})}
                  placeholder="Enter plan title"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-plan-description">Description *</Label>
                <Textarea
                  id="edit-plan-description"
                  value={newPlanForm.description}
                  onChange={(e) => setNewPlanForm({...newPlanForm, description: e.target.value})}
                  placeholder="Describe the intervention plan and objectives"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-plan-priority">Priority</Label>
                  <Select 
                    value={newPlanForm.priority} 
                    onValueChange={(value: 'high' | 'medium' | 'low') => 
                      setNewPlanForm({...newPlanForm, priority: value})
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="high">High Priority</SelectItem>
                      <SelectItem value="medium">Medium Priority</SelectItem>
                      <SelectItem value="low">Low Priority</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-plan-due-date">Due Date</Label>
                  <Input
                    id="edit-plan-due-date"
                    type="date"
                    value={newPlanForm.dueDate}
                    onChange={(e) => setNewPlanForm({...newPlanForm, dueDate: e.target.value})}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-assigned-members">Assign Team Members</Label>
                <Select 
                  onValueChange={(value) => {
                    if (!newPlanForm.assignedTo.includes(value)) {
                      setNewPlanForm({
                        ...newPlanForm, 
                        assignedTo: [...newPlanForm.assignedTo, value]
                      });
                    }
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Add team members" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockTeamMembers.map((member) => (
                      <SelectItem key={member.id} value={member.role}>
                        {member.name} - {member.role}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {newPlanForm.assignedTo.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {newPlanForm.assignedTo.map((role, index) => (
                      <Badge 
                        key={index} 
                        variant="secondary" 
                        className="text-xs cursor-pointer"
                        onClick={() => {
                          setNewPlanForm({
                            ...newPlanForm,
                            assignedTo: newPlanForm.assignedTo.filter((_, i) => i !== index)
                          });
                        }}
                      >
                        {role} ×
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button 
                  variant="outline" 
                  onClick={() => setIsEditDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button 
                  onClick={updatePlan}
                  disabled={!newPlanForm.title.trim() || !newPlanForm.description.trim()}
                >
                  Update Plan
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-4 gap-6">
        <Card className="p-6" data-testid="card-total-plans">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg mr-3">
              <Target className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Plans</p>
              <p className="text-2xl font-bold text-gray-900" data-testid="text-total-plans-count">
                {plans.length}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6" data-testid="card-active-plans">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg mr-3">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Active Plans</p>
              <p className="text-2xl font-bold text-green-600" data-testid="text-active-plans-count">
                {plans.filter(p => p.status === 'active').length}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6" data-testid="card-at-risk-students">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg mr-3">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">At-Risk Students</p>
              <p className="text-2xl font-bold text-red-600" data-testid="text-at-risk-count">
                {atRiskStudents.length}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6" data-testid="card-team-members">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg mr-3">
              <Users className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Team Members</p>
              <p className="text-2xl font-bold text-purple-600" data-testid="text-team-members-count">
                {mockTeamMembers.length}
              </p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Intervention Plans List */}
        <div className="col-span-1">
          <Card className="shadow-lg" data-testid="card-plans-list">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="text-primary h-5 w-5" />
                <span>Intervention Plans</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {plans.map((plan) => (
                  <div 
                    key={plan.id}
                    className={`p-4 border rounded-lg transition-colors ${
                      selectedPlan === plan.id ? 'border-primary bg-primary/5' : ''
                    }`}
                    data-testid={`plan-item-${plan.id}`}
                  >
                    <div 
                      className="cursor-pointer"
                      onClick={() => setSelectedPlan(plan.id)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold text-sm" data-testid={`plan-title-${plan.id}`}>
                          {plan.studentName}
                        </h4>
                        <Badge 
                          variant={
                            plan.priority === 'high' ? 'destructive' : 
                            plan.priority === 'medium' ? 'default' : 'secondary'
                          }
                          className="text-xs"
                          data-testid={`plan-priority-${plan.id}`}
                        >
                          {plan.priority}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-600 mb-2" data-testid={`plan-description-${plan.id}`}>
                        {plan.title}
                      </p>
                      <div className="flex items-center justify-between mb-2">
                        <Badge 
                          variant={plan.status === 'active' ? 'default' : 'secondary'}
                          className="text-xs"
                          data-testid={`plan-status-${plan.id}`}
                        >
                          {plan.status}
                        </Badge>
                        <span className="text-xs text-gray-500" data-testid={`plan-actions-count-${plan.id}`}>
                          {plan.actions.length} actions
                        </span>
                      </div>
                    </div>
                    
                    {/* Action Buttons */}
                    <div className="flex items-center justify-end space-x-2 pt-2 border-t">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditDialog(plan);
                        }}
                        className="h-8 w-8 p-0"
                        data-testid={`button-edit-plan-${plan.id}`}
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          deletePlan(plan.id);
                        }}
                        className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                        data-testid={`button-delete-plan-${plan.id}`}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Plan Details */}
        <div className="col-span-2">
          {selectedPlanData ? (
            <div className="space-y-6">
              {/* Plan Overview */}
              <Card className="shadow-lg" data-testid="card-plan-details">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span>{selectedPlanData.title}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={
                        selectedPlanData.priority === 'high' ? 'destructive' : 
                        selectedPlanData.priority === 'medium' ? 'default' : 'secondary'
                      }>
                        {selectedPlanData.priority} priority
                      </Badge>
                      <Badge variant={selectedPlanData.status === 'active' ? 'default' : 'secondary'}>
                        {selectedPlanData.status}
                      </Badge>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 mb-4" data-testid="selected-plan-description">
                    {selectedPlanData.description}
                  </p>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Student:</span>
                      <span className="ml-2 font-medium" data-testid="selected-plan-student">
                        {selectedPlanData.studentName} ({selectedPlanData.studentId})
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">Due Date:</span>
                      <span className="ml-2 font-medium" data-testid="selected-plan-due-date">
                        {selectedPlanData.dueDate}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">Created by:</span>
                      <span className="ml-2 font-medium" data-testid="selected-plan-creator">
                        {selectedPlanData.createdBy}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">Assigned to:</span>
                      <span className="ml-2 font-medium" data-testid="selected-plan-assignees">
                        {selectedPlanData.assignedTo.join(', ')}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Actions */}
              <Card className="shadow-lg" data-testid="card-plan-actions">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <CheckCircle className="text-primary h-5 w-5" />
                    <span>Action Items</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {selectedPlanData.actions.map((action) => (
                      <div 
                        key={action.id} 
                        className="p-4 border rounded-lg"
                        data-testid={`action-item-${action.id}`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <h5 className="font-medium" data-testid={`action-title-${action.id}`}>
                            {action.title}
                          </h5>
                          <Select
                            value={action.status}
                            onValueChange={(status: InterventionAction['status']) => 
                              updateActionStatus(selectedPlanData.id, action.id, status)
                            }
                          >
                            <SelectTrigger className="w-32">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="in-progress">In Progress</SelectItem>
                              <SelectItem value="completed">Completed</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <p className="text-sm text-gray-600 mb-2" data-testid={`action-description-${action.id}`}>
                          {action.description}
                        </p>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">
                            Assigned to: <span className="font-medium">{action.assignee}</span>
                          </span>
                          <span className="text-gray-600">
                            Due: <span className="font-medium" data-testid={`action-due-date-${action.id}`}>
                              {action.dueDate}
                            </span>
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Comments */}
              <Card className="shadow-lg" data-testid="card-plan-comments">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <MessageSquare className="text-primary h-5 w-5" />
                    <span>Team Discussion</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4 mb-4">
                    {selectedPlanData.comments.map((comment) => (
                      <div 
                        key={comment.id} 
                        className="p-3 bg-gray-50 rounded-lg"
                        data-testid={`comment-${comment.id}`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-sm" data-testid={`comment-author-${comment.id}`}>
                            {comment.author}
                          </span>
                          <span className="text-xs text-gray-500" data-testid={`comment-timestamp-${comment.id}`}>
                            {comment.timestamp}
                          </span>
                        </div>
                        <p className="text-sm text-gray-700" data-testid={`comment-message-${comment.id}`}>
                          {comment.message}
                        </p>
                      </div>
                    ))}
                  </div>
                  
                  <div className="flex space-x-2">
                    <Textarea
                      placeholder="Add a comment..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      className="flex-1"
                      rows={2}
                      data-testid="textarea-new-comment"
                    />
                    <Button 
                      onClick={addComment} 
                      disabled={!newComment.trim()}
                      data-testid="button-add-comment"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card className="shadow-lg">
              <CardContent className="text-center py-12">
                <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Select an Intervention Plan</h3>
                <p className="text-gray-600">Choose a plan from the list to view details and collaborate with your team.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}