import React, { useState, useMemo } from 'react';
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Users,
  DollarSign,
  FileBarChart2,
  Lightbulb,
  ShieldCheck,
  Settings,
  Bell,
  Plus,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Trash2,
  Download,
  UserPlus,
  Building2,
  Lock,
  Sparkles,
  X,
  Menu
} from 'lucide-react';

// --- TYPES & INTERFACES ---

type RoleType = 'Owner / Super Admin' | 'Administrator' | 'Manager' | 'Employee';

type ModuleKey =
  | 'overview'
  | 'projects'
  | 'tasks'
  | 'team'
  | 'financials'
  | 'reports'
  | 'insights'
  | 'access'
  | 'settings';

interface ModulePermission {
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
}

interface GranularPermissions {
  viewAllFinancials: boolean;
  viewAllProjects: boolean;
  manageAllEmployees: boolean;
  exportReports: boolean;
  inviteEmployees: boolean;
  approveExpenses: boolean;
}

interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: RoleType;
  department: string;
  manager: string;
  status: 'Active' | 'Invited' | 'Deactivated';
  responsibilities: string;
  workloadPct: number;
  permissions: Record<ModuleKey, ModulePermission>;
  granular: GranularPermissions;
}

interface Project {
  id: string;
  name: string;
  department: string;
  leadId: string;
  status: 'On Track' | 'Delayed' | 'At Risk' | 'Completed';
  deadline: string;
  progress: number;
  budget: number;
}

type TaskStatus = 'To Do' | 'In Progress' | 'Under Review' | 'Completed' | 'On Hold';

interface TaskItem {
  id: string;
  title: string;
  projectId: string;
  assigneeId: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  status: TaskStatus;
  dueDate: string;
  isOverdue?: boolean;
}

interface FinancialRecord {
  id: string;
  date: string;
  description: string;
  category: 'Sales Revenue' | 'Retainer Revenue' | 'Payroll' | 'Cloud & Software' | 'Marketing' | 'Operations';
  type: 'Revenue' | 'Expense';
  amount: number;
  status: 'Verified' | 'Estimated';
}

interface InsightItem {
  id: string;
  severity: 'Critical' | 'Warning' | 'Opportunity';
  title: string;
  issue: string;
  evidence: string;
  evidenceType: 'Measured Fact' | 'AI-Assisted Projection';
  whyItMatters: string;
  recommendedNextStep: string;
  targetModule: ModuleKey;
}

// --- INITIAL SEED DATA ---

const DEFAULT_ROLE_PERMISSIONS: Record<RoleType, Record<ModuleKey, ModulePermission>> = {
  'Owner / Super Admin': {
    overview: { view: true, create: true, edit: true, delete: true },
    projects: { view: true, create: true, edit: true, delete: true },
    tasks: { view: true, create: true, edit: true, delete: true },
    team: { view: true, create: true, edit: true, delete: true },
    financials: { view: true, create: true, edit: true, delete: true },
    reports: { view: true, create: true, edit: true, delete: true },
    insights: { view: true, create: true, edit: true, delete: true },
    access: { view: true, create: true, edit: true, delete: true },
    settings: { view: true, create: true, edit: true, delete: true }
  },
  Administrator: {
    overview: { view: true, create: false, edit: false, delete: false },
    projects: { view: true, create: true, edit: true, delete: true },
    tasks: { view: true, create: true, edit: true, delete: true },
    team: { view: true, create: true, edit: true, delete: false },
    financials: { view: false, create: false, edit: false, delete: false },
    reports: { view: true, create: true, edit: false, delete: false },
    insights: { view: true, create: false, edit: false, delete: false },
    access: { view: true, create: true, edit: true, delete: false },
    settings: { view: false, create: false, edit: false, delete: false }
  },
  Manager: {
    overview: { view: true, create: false, edit: false, delete: false },
    projects: { view: true, create: true, edit: true, delete: false },
    tasks: { view: true, create: true, edit: true, delete: true },
    team: { view: true, create: false, edit: false, delete: false },
    financials: { view: false, create: false, edit: false, delete: false },
    reports: { view: true, create: false, edit: false, delete: false },
    insights: { view: true, create: false, edit: false, delete: false },
    access: { view: false, create: false, edit: false, delete: false },
    settings: { view: false, create: false, edit: false, delete: false }
  },
  Employee: {
    overview: { view: true, create: false, edit: false, delete: false },
    projects: { view: true, create: false, edit: false, delete: false },
    tasks: { view: true, create: false, edit: true, delete: false },
    team: { view: true, create: false, edit: false, delete: false },
    financials: { view: false, create: false, edit: false, delete: false },
    reports: { view: false, create: false, edit: false, delete: false },
    insights: { view: false, create: false, edit: false, delete: false },
    access: { view: false, create: false, edit: false, delete: false },
    settings: { view: false, create: false, edit: false, delete: false }
  }
};

const INITIAL_USERS: UserAccount[] = [
  {
    id: 'u1',
    name: 'Aarav Mehta',
    email: 'aarav@northstarops.io',
    role: 'Owner / Super Admin',
    department: 'Executive',
    manager: '—',
    status: 'Active',
    responsibilities: 'Company strategy, capital allocation, final approvals',
    workloadPct: 72,
    permissions: DEFAULT_ROLE_PERMISSIONS['Owner / Super Admin'],
    granular: {
      viewAllFinancials: true,
      viewAllProjects: true,
      manageAllEmployees: true,
      exportReports: true,
      inviteEmployees: true,
      approveExpenses: true
    }
  },
  {
    id: 'u2',
    name: 'Priya Nair',
    email: 'priya@northstarops.io',
    role: 'Administrator',
    department: 'Operations',
    manager: 'Aarav Mehta',
    status: 'Active',
    responsibilities: 'Cross-team delivery, vendor contracts, SOP compliance',
    workloadPct: 84,
    permissions: DEFAULT_ROLE_PERMISSIONS['Administrator'],
    granular: {
      viewAllFinancials: false,
      viewAllProjects: true,
      manageAllEmployees: true,
      exportReports: true,
      inviteEmployees: true,
      approveExpenses: false
    }
  },
  {
    id: 'u3',
    name: 'Kabir Verma',
    email: 'kabir@northstarops.io',
    role: 'Manager',
    department: 'Product & Engineering',
    manager: 'Priya Nair',
    status: 'Active',
    responsibilities: 'Sprint execution, client onboarding builds, QA reviews',
    workloadPct: 94,
    permissions: DEFAULT_ROLE_PERMISSIONS['Manager'],
    granular: {
      viewAllFinancials: false,
      viewAllProjects: false,
      manageAllEmployees: false,
      exportReports: true,
      inviteEmployees: false,
      approveExpenses: false
    }
  },
  {
    id: 'u4',
    name: 'Ananya Sharma',
    email: 'ananya@northstarops.io',
    role: 'Employee',
    department: 'Product & Engineering',
    manager: 'Kabir Verma',
    status: 'Active',
    responsibilities: 'Frontend delivery, customer bug triage, documentation',
    workloadPct: 65,
    permissions: DEFAULT_ROLE_PERMISSIONS['Employee'],
    granular: {
      viewAllFinancials: false,
      viewAllProjects: false,
      manageAllEmployees: false,
      exportReports: false,
      inviteEmployees: false,
      approveExpenses: false
    }
  }
];

const INITIAL_PROJECTS: Project[] = [
  {
    id: 'p1',
    name: 'Q4 Enterprise Client Onboarding',
    department: 'Operations',
    leadId: 'u2',
    status: 'Delayed',
    deadline: '2026-11-18',
    progress: 62,
    budget: 450000
  },
  {
    id: 'p2',
    name: 'Customer Portal v2.4 Release',
    department: 'Product & Engineering',
    leadId: 'u3',
    status: 'At Risk',
    deadline: '2026-11-28',
    progress: 48,
    budget: 620000
  },
  {
    id: 'p3',
    name: 'Automated Billing Reconciliation',
    department: 'Operations',
    leadId: 'u2',
    status: 'On Track',
    deadline: '2026-12-10',
    progress: 78,
    budget: 280000
  },
  {
    id: 'p4',
    name: 'Annual Security & SOC2 Audit',
    department: 'Executive',
    leadId: 'u1',
    status: 'Completed',
    deadline: '2026-11-05',
    progress: 100,
    budget: 350000
  }
];

const INITIAL_TASKS: TaskItem[] = [
  {
    id: 't1',
    title: 'Finalize SLA compliance checklist for Apex Corp',
    projectId: 'p1',
    assigneeId: 'u2',
    priority: 'Critical',
    status: 'In Progress',
    dueDate: '2026-11-15',
    isOverdue: true
  },
  {
    id: 't2',
    title: 'Resolve role-permission middleware edge cases',
    projectId: 'p2',
    assigneeId: 'u3',
    priority: 'High',
    status: 'Under Review',
    dueDate: '2026-11-19',
    isOverdue: true
  },
  {
    id: 't3',
    title: 'Build CSV export template for monthly operations report',
    projectId: 'p2',
    assigneeId: 'u4',
    priority: 'Medium',
    status: 'In Progress',
    dueDate: '2026-11-24'
  },
  {
    id: 't4',
    title: 'Audit third-party cloud vendor invoices for October',
    projectId: 'p3',
    assigneeId: 'u2',
    priority: 'High',
    status: 'To Do',
    dueDate: '2026-11-25'
  },
  {
    id: 't5',
    title: 'Update customer self-serve knowledge base articles',
    projectId: 'p1',
    assigneeId: 'u4',
    priority: 'Low',
    status: 'Completed',
    dueDate: '2026-11-10'
  },
  {
    id: 't6',
    title: 'Legacy API deprecation migration sign-off',
    projectId: 'p2',
    assigneeId: 'u3',
    priority: 'Medium',
    status: 'On Hold',
    dueDate: '2026-12-02'
  }
];

const INITIAL_FINANCIALS: FinancialRecord[] = [
  { id: 'f1', date: '2026-11-01', description: 'Enterprise SaaS Subscriptions (Nov)', category: 'Sales Revenue', type: 'Revenue', amount: 1480000, status: 'Verified' },
  { id: 'f2', date: '2026-11-05', description: 'Implementation Retainers', category: 'Retainer Revenue', type: 'Revenue', amount: 420000, status: 'Verified' },
  { id: 'f3', date: '2026-11-07', description: 'Core Team Payroll (14 Staff)', category: 'Payroll', type: 'Expense', amount: 890000, status: 'Verified' },
  { id: 'f4', date: '2026-11-10', description: 'AWS Production & Supabase Pro', category: 'Cloud & Software', type: 'Expense', amount: 165000, status: 'Verified' },
  { id: 'f5', date: '2026-11-14', description: 'B2B Search & LinkedIn Campaigns', category: 'Marketing', type: 'Expense', amount: 140000, status: 'Verified' },
  { id: 'f6', date: '2026-11-28', description: 'Projected End-of-Month Renewals', category: 'Sales Revenue', type: 'Revenue', amount: 310000, status: 'Estimated' }
];

const MONTHLY_TREND_DATA = [
  { month: 'Jun', revenue: 13.2, expenses: 9.8, onTimePct: 76 },
  { month: 'Jul', revenue: 14.5, expenses: 10.1, onTimePct: 79 },
  { month: 'Aug', revenue: 15.1, expenses: 10.4, onTimePct: 74 },
  { month: 'Sep', revenue: 16.8, expenses: 11.0, onTimePct: 82 },
  { month: 'Oct', revenue: 17.9, expenses: 10.6, onTimePct: 81 },
  { month: 'Nov', revenue: 19.0, expenses: 11.95, onTimePct: 68 }
];

export default function App() {
  const [orgName, setOrgName] = useState('NorthStar Operations Pvt. Ltd.');
  const [users, setUsers] = useState<UserAccount[]>(INITIAL_USERS);
  const [activeUserId, setActiveUserId] = useState<string>('u1');
  const [activeNav, setActiveNav] = useState<ModuleKey>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS);
  const [financials, setFinancials] = useState<FinancialRecord[]>(INITIAL_FINANCIALS);
  const [activityLogs, setActivityLogs] = useState<{ id: string; actor: string; action: string; time: string }[]>([
    { id: 'l1', actor: 'Aarav Mehta', action: 'Verified November SaaS subscription ledger', time: '2 hours ago' },
    { id: 'l2', actor: 'Priya Nair', action: 'Updated Q4 Enterprise Onboarding milestone status', time: '5 hours ago' },
    { id: 'l3', actor: 'Kabir Verma', action: 'Moved "Role-permission middleware" to Under Review', time: 'Yesterday' }
  ]);

  const [toast, setToast] = useState<string | null>(null);
  const [taskFilterStatus, setTaskFilterStatus] = useState<string>('All');
  const [newTaskModal, setNewTaskModal] = useState(false);
  const [newProjectModal, setNewProjectModal] = useState(false);
  const [inviteModal, setInviteModal] = useState(false);
  const [newFinanceModal, setNewFinanceModal] = useState(false);
  const [selectedAccessUserId, setSelectedAccessUserId] = useState<string>('u3');

  const [taskForm, setTaskForm] = useState({ title: '', projectId: 'p1', assigneeId: 'u4', priority: 'Medium' as TaskItem['priority'], dueDate: '2026-11-30' });
  const [projectForm, setProjectForm] = useState({ name: '', department: 'Operations', leadId: 'u2', deadline: '2026-12-15', budget: 300000 });
  const [inviteForm, setInviteForm] = useState({ name: '', email: '', role: 'Employee' as RoleType, department: 'Operations' });
  const [financeForm, setFinanceForm] = useState({ description: '', category: 'Operations' as FinancialRecord['category'], type: 'Expense' as 'Revenue' | 'Expense', amount: 25000, status: 'Verified' as 'Verified' | 'Estimated' });

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const logAction = (actor: string, action: string) => {
    setActivityLogs(prev => [{ id: `l_${Date.now()}`, actor, action, time: 'Just now' }, ...prev]);
  };

  const currentUser = useMemo(() => users.find(u => u.id === activeUserId) || users[0], [users, activeUserId]);

  const can = (mod: ModuleKey, action: keyof ModulePermission = 'view') => {
    return Boolean(currentUser.permissions[mod]?.[action]);
  };

  const visibleProjects = useMemo(() => {
    if (currentUser.granular.viewAllProjects || currentUser.role === 'Owner / Super Admin') return projects;
    return projects.filter(p => p.department === currentUser.department || p.leadId === currentUser.id);
  }, [projects, currentUser]);

  const visibleTasks = useMemo(() => {
    if (currentUser.role === 'Owner / Super Admin' || currentUser.role === 'Administrator') return tasks;
    if (currentUser.role === 'Manager') {
      const deptUserIds = users.filter(u => u.department === currentUser.department).map(u => u.id);
      return tasks.filter(t => deptUserIds.includes(t.assigneeId));
    }
    return tasks.filter(t => t.assigneeId === currentUser.id);
  }, [tasks, currentUser, users]);

  const completedTasksCount = visibleTasks.filter(t => t.status === 'Completed').length;
  const pendingTasksCount = visibleTasks.filter(t => t.status !== 'Completed').length;
  const overdueTasksCount = visibleTasks.filter(t => t.isOverdue && t.status !== 'Completed').length;

  const verifiedRevenue = useMemo(
    () => financials.filter(f => f.type === 'Revenue' && f.status === 'Verified').reduce((s, f) => s + f.amount, 0),
    [financials]
  );
  const estimatedRevenue = useMemo(
    () => financials.filter(f => f.type === 'Revenue' && f.status === 'Estimated').reduce((s, f) => s + f.amount, 0),
    [financials]
  );
  const verifiedExpenses = useMemo(
    () => financials.filter(f => f.type === 'Expense' && f.status === 'Verified').reduce((s, f) => s + f.amount, 0),
    [financials]
  );
  const netProfit = verifiedRevenue - verifiedExpenses;

  const generatedInsights: InsightItem[] = useMemo(() => {
    const list: InsightItem[] = [];
    const overloadedUsers = users.filter(u => u.workloadPct >= 90 && u.status === 'Active');
    const delayedProjects = projects.filter(p => p.status === 'Delayed' || p.status === 'At Risk');

    if (delayedProjects.length > 0) {
      list.push({
        id: 'ins-1',
        severity: 'Critical',
        title: `${delayedProjects.length} active projects are behind schedule`,
        issue: `"${delayedProjects[0].name}" is currently marked ${delayedProjects[0].status} at ${delayedProjects[0].progress}% completion.`,
        evidence: `Measured Fact: ${overdueTasksCount} overdue critical/high-priority tasks are blocking milestone sign-off.`,
        evidenceType: 'Measured Fact',
        whyItMatters: 'Client onboarding and release delays directly postpone Q4 revenue recognition and strain account trust.',
        recommendedNextStep: `Reassign 1–2 non-critical tasks from overloaded leads and clear "${delayedProjects[0].name}" blockers today.`,
        targetModule: 'projects'
      });
    }

    if (overloadedUsers.length > 0) {
      list.push({
        id: 'ins-2',
        severity: 'Warning',
        title: `Uneven team workload detected in ${overloadedUsers[0].department}`,
        issue: `${overloadedUsers[0].name} is operating at ${overloadedUsers[0].workloadPct}% capacity while peers average 65–72%.`,
        evidence: `Measured Fact: ${overloadedUsers[0].name} owns ${tasks.filter(t => t.assigneeId === overloadedUsers[0].id && t.status !== 'Completed').length} open tasks including code reviews.`,
        evidenceType: 'Measured Fact',
        whyItMatters: 'Sustained >90% utilization creates a single-point-of-failure bottleneck and increases review turnaround times.',
        recommendedNextStep: 'Redistribute documentation and routine triage tasks to Ananya Sharma (65% workload).',
        targetModule: 'team'
      });
    }

    list.push({
      id: 'ins-3',
      severity: 'Opportunity',
      title: 'Cloud & software expenses rose 12.7% month-over-month',
      issue: 'Operational expenses reached ₹11.95L in November compared to ₹10.60L in October.',
      evidence: 'AI-Assisted Projection: Based on current trajectory, auditing unused staging environments can save ₹28,000/month.',
      evidenceType: 'AI-Assisted Projection',
      whyItMatters: 'Preserving gross margin extends cash runway without slowing product delivery.',
      recommendedNextStep: 'Review Cloud & Software line items in Financials and require approval for expenses above ₹20,000.',
      targetModule: 'financials'
    });

    return list;
  }, [users, projects, tasks, overdueTasksCount]);

  const navItems: { key: ModuleKey; label: string; icon: React.ReactNode }[] = [
    { key: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { key: 'projects', label: 'Projects', icon: <FolderKanban className="w-4 h-4" /> },
    { key: 'tasks', label: 'Tasks', icon: <CheckSquare className="w-4 h-4" /> },
    { key: 'team', label: 'Team', icon: <Users className="w-4 h-4" /> },
    { key: 'financials', label: 'Financials', icon: <DollarSign className="w-4 h-4" /> },
    { key: 'reports', label: 'Reports', icon: <FileBarChart2 className="w-4 h-4" /> },
    { key: 'insights', label: 'Insights', icon: <Lightbulb className="w-4 h-4" /> },
    { key: 'access', label: 'Employee Access', icon: <ShieldCheck className="w-4 h-4" /> },
    { key: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> }
  ];

  const allowedNavItems = navItems.filter(item => can(item.key, 'view'));

  const handleRoleSwitch = (userId: string) => {
    setActiveUserId(userId);
    const targetUser = users.find(u => u.id === userId);
    if (targetUser && !targetUser.permissions[activeNav]?.view) {
      setActiveNav('overview');
    }
    notify(`Switched session to ${targetUser?.name} (${targetUser?.role})`);
  };

  const handleTaskStatusChange = (taskId: string, newStatus: TaskStatus) => {
    if (!can('tasks', 'edit')) {
      notify('Permission denied: You cannot update task statuses.');
      return;
    }
    setTasks(prev =>
      prev.map(t =>
        t.id === taskId ? { ...t, status: newStatus, isOverdue: newStatus === 'Completed' ? false : t.isOverdue } : t
      )
    );
    const taskObj = tasks.find(t => t.id === taskId);
    logAction(currentUser.name, `Changed task "${taskObj?.title}" to ${newStatus}`);
    notify(`Task updated to ${newStatus}`);
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskForm.title.trim()) return;
    const created: TaskItem = {
      id: `t_${Date.now()}`,
      title: taskForm.title.trim(),
      projectId: taskForm.projectId,
      assigneeId: taskForm.assigneeId,
      priority: taskForm.priority,
      status: 'To Do',
      dueDate: taskForm.dueDate
    };
    setTasks(prev => [created, ...prev]);
    logAction(currentUser.name, `Assigned new task "${created.title}"`);
    setTaskForm({ title: '', projectId: 'p1', assigneeId: 'u4', priority: 'Medium', dueDate: '2026-11-30' });
    setNewTaskModal(false);
    notify('Task created and assigned');
  };

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectForm.name.trim()) return;
    const created: Project = {
      id: `p_${Date.now()}`,
      name: projectForm.name.trim(),
      department: projectForm.department,
      leadId: projectForm.leadId,
      status: 'On Track',
      deadline: projectForm.deadline,
      progress: 10,
      budget: Number(projectForm.budget) || 0
    };
    setProjects(prev => [created, ...prev]);
    logAction(currentUser.name, `Created project "${created.name}"`);
    setProjectForm({ name: '', department: 'Operations', leadId: 'u2', deadline: '2026-12-15', budget: 300000 });
    setNewProjectModal(false);
    notify('Project created');
  };

  const handleInviteEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteForm.name.trim() || !inviteForm.email.trim()) return;
    const newUser: UserAccount = {
      id: `u_${Date.now()}`,
      name: inviteForm.name.trim(),
      email: inviteForm.email.trim(),
      role: inviteForm.role,
      department: inviteForm.department,
      manager: currentUser.name,
      status: 'Invited',
      responsibilities: 'Newly invited workspace member',
      workloadPct: 20,
      permissions: JSON.parse(JSON.stringify(DEFAULT_ROLE_PERMISSIONS[inviteForm.role])),
      granular: {
        viewAllFinancials: inviteForm.role === 'Owner / Super Admin',
        viewAllProjects: inviteForm.role !== 'Employee',
        manageAllEmployees: inviteForm.role === 'Owner / Super Admin' || inviteForm.role === 'Administrator',
        exportReports: inviteForm.role !== 'Employee',
        inviteEmployees: inviteForm.role === 'Owner / Super Admin' || inviteForm.role === 'Administrator',
        approveExpenses: inviteForm.role === 'Owner / Super Admin'
      }
    };
    setUsers(prev => [...prev, newUser]);
    setSelectedAccessUserId(newUser.id);
    logAction(currentUser.name, `Invited ${newUser.name} (${newUser.role}) to workspace`);
    setInviteForm({ name: '', email: '', role: 'Employee', department: 'Operations' });
    setInviteModal(false);
    notify(`Invitation sent to ${newUser.email}`);
  };

  const handleTogglePermission = (userId: string, mod: ModuleKey, permKey: keyof ModulePermission) => {
    if (userId === currentUser.id) {
      notify('Security Policy: Users cannot modify their own permissions.');
      return;
    }
    setUsers(prev =>
      prev.map(u => {
        if (u.id !== userId) return u;
        const updatedMod = { ...u.permissions[mod], [permKey]: !u.permissions[mod][permKey] };
        if (permKey === 'view' && !updatedMod.view) {
          updatedMod.create = false;
          updatedMod.edit = false;
          updatedMod.delete = false;
        }
        return {
          ...u,
          permissions: { ...u.permissions, [mod]: updatedMod }
        };
      })
    );
    logAction(currentUser.name, `Modified ${mod}.${permKey} permission for user ID ${userId}`);
  };

  const handleToggleGranular = (userId: string, key: keyof GranularPermissions) => {
    if (userId === currentUser.id) {
      notify('Security Policy: Users cannot grant themselves additional permissions.');
      return;
    }
    setUsers(prev =>
      prev.map(u => (u.id === userId ? { ...u, granular: { ...u.granular, [key]: !u.granular[key] } } : u))
    );
  };

  const handleAddFinancialRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!financeForm.description.trim()) return;
    const rec: FinancialRecord = {
      id: `f_${Date.now()}`,
      date: '2026-11-21',
      description: financeForm.description.trim(),
      category: financeForm.category,
      type: financeForm.type,
      amount: Number(financeForm.amount) || 0,
      status: financeForm.status
    };
    setFinancials(prev => [rec, ...prev]);
    logAction(currentUser.name, `Recorded ${rec.status} ${rec.type}: ${rec.description} (₹${rec.amount.toLocaleString('en-IN')})`);
    setFinanceForm({ description: '', category: 'Operations', type: 'Expense', amount: 25000, status: 'Verified' });
    setNewFinanceModal(false);
    notify('Financial record saved');
  };

  const handleExportCSV = (reportTitle: string) => {
    if (!currentUser.granular.exportReports && currentUser.role !== 'Owner / Super Admin') {
      notify('Permission denied: Export Reports privilege required.');
      return;
    }
    const rows = [
      ['Project', 'Department', 'Status', 'Progress (%)', 'Deadline'],
      ...visibleProjects.map(p => [p.name, p.department, p.status, String(p.progress), p.deadline])
    ];
    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map(r => r.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${reportTitle.toLowerCase().replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify(`Exported ${reportTitle} as CSV`);
  };

  const selectedAccessUser = users.find(u => u.id === selectedAccessUserId) || users[0];

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-800 font-sans antialiased">
      {/* TOAST BANNER */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 bg-slate-900 text-white px-4 py-3 rounded-lg shadow-lg border border-slate-700 text-sm font-medium">
          <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* NAVY BLUE SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#0F1E36] text-slate-200 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800/80">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-500 flex items-center justify-center text-[#0F1E36] font-bold text-base shadow-sm">
              OP
            </div>
            <div>
              <div className="font-bold text-white tracking-tight text-base leading-none">OpsPilot</div>
              <div className="text-[11px] text-teal-300/90 mt-1 font-medium">Operations Manager</div>
            </div>
          </div>
          <button onClick={() => setMobileMenuOpen(false)} className="lg:hidden text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 py-3 border-b border-slate-800/80">
          <div className="bg-[#162947] rounded-lg px-3 py-2 border border-slate-700/60">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Building2 className="w-3.5 h-3.5 text-teal-400 shrink-0" />
              <span className="truncate font-medium text-slate-100">{orgName}</span>
            </div>
            <div className="text-[10px] text-slate-400 mt-1 flex items-center justify-between">
              <span>Isolated Tenant</span>
              <span className="text-teal-400 font-semibold">RLS Active</span>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <div className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Workspace Modules
          </div>
          {allowedNavItems.map(item => {
            const active = activeNav === item.key;
            return (
              <button
                key={item.key}
                onClick={() => {
                  setActiveNav(item.key);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-[#162947] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {item.key === 'tasks' && overdueTasksCount > 0 && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-red-500 text-white">
                    {overdueTasksCount}
                  </span>
                )}
                {item.key === 'insights' && (
                  <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-teal-950 text-teal-300 border border-teal-700/50">
                    {generatedInsights.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3.5 border-t border-slate-800 bg-[#0B172A] space-y-2">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Simulate Logged-In User:</span>
            <span className="text-teal-400 font-medium">RBAC Demo</span>
          </div>
          <select
            value={activeUserId}
            onChange={e => handleRoleSwitch(e.target.value)}
            className="w-full bg-[#162947] border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white font-medium focus:outline-none focus:border-teal-400"
          >
            {users.filter(u => u.status !== 'Deactivated').map(u => (
              <option key={u.id} value={u.id}>
                {u.name} — {u.role}
              </option>
            ))}
          </select>
          <div className="text-[11px] text-slate-400 flex items-center justify-between pt-0.5">
            <span>Dept: {currentUser.department}</span>
            <span className="text-slate-300 font-medium">{allowedNavItems.length}/9 Modules</span>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT SHELL */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-lg font-bold text-slate-900 capitalize">
                {navItems.find(n => n.key === activeNav)?.label}
              </h1>
              <p className="text-xs text-slate-500 hidden sm:block">
                Viewing as <span className="font-semibold text-slate-700">{currentUser.name}</span> ({currentUser.role})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {can('tasks', 'create') && (
              <button
                onClick={() => setNewTaskModal(true)}
                className="inline-flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold px-3.5 py-2 rounded-lg shadow-sm transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Task</span>
              </button>
            )}
            <div className="relative">
              <button
                onClick={() => notify(`${overdueTasksCount} overdue tasks and ${generatedInsights.length} operational insights active.`)}
                className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 relative"
              >
                <Bell className="w-4 h-4" />
                {overdueTasksCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500" />
                )}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 max-w-7xl w-full mx-auto space-y-6">
          {/* 1. BUSINESS OVERVIEW DASHBOARD */}
          {activeNav === 'overview' && (
            <div className="space-y-6">
              {generatedInsights.length > 0 && (
                <div className="bg-white border-l-4 border-l-teal-600 border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wide bg-teal-50 text-teal-700 border border-teal-200">
                        <Sparkles className="w-3 h-3" /> Recommended Next Step
                      </span>
                      <span className="text-xs text-slate-500">{generatedInsights[0].evidenceType}</span>
                    </div>
                    <h2 className="text-base font-bold text-slate-900">{generatedInsights[0].recommendedNextStep}</h2>
                    <p className="text-xs text-slate-600">{generatedInsights[0].evidence}</p>
                  </div>
                  <button
                    onClick={() => setActiveNav(generatedInsights[0].targetModule)}
                    className="shrink-0 inline-flex items-center gap-1.5 bg-[#0F1E36] hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2.5 rounded-lg transition-colors"
                  >
                    <span>Take Action</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                    <span>Active Projects</span>
                    <FolderKanban className="w-4 h-4 text-teal-600" />
                  </div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-slate-900">
                      {visibleProjects.filter(p => p.status !== 'Completed').length}
                    </span>
                    <span className="text-xs text-amber-600 font-medium">
                      {visibleProjects.filter(p => p.status === 'Delayed').length} delayed
                    </span>
                  </div>
                  <div className="mt-2 text-xs text-slate-500">
                    Total scope: {visibleProjects.length} projects
                  </div>
                </div>

                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                    <span>Task Execution</span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-slate-900">
                      {completedTasksCount}/{visibleTasks.length}
                    </span>
                    <span className="text-xs text-emerald-600 font-medium">
                      {visibleTasks.length ? Math.round((completedTasksCount / visibleTasks.length) * 100) : 0}% done
                    </span>
                  </div>
                  <div className="mt-2 text-xs text-slate-500">
                    {pendingTasksCount} pending tasks remaining
                  </div>
                </div>

                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                    <span>Overdue Alerts</span>
                    <AlertTriangle className="w-4 h-4 text-red-600" />
                  </div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-red-600">{overdueTasksCount}</span>
                    <span className="text-xs text-red-600 font-medium">Needs immediate review</span>
                  </div>
                  <div className="mt-2 text-xs text-slate-500">
                    Impacting Q4 client milestones
                  </div>
                </div>

                {can('financials', 'view') ? (
                  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                      <span>Verified Net Profit (Nov)</span>
                      <DollarSign className="w-4 h-4 text-teal-600" />
                    </div>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-2xl font-bold text-slate-900">
                        ₹{(netProfit / 100000).toFixed(2)}L
                      </span>
                      <span className="text-xs text-emerald-600 font-medium">+8.4% MoM</span>
                    </div>
                    <div className="mt-2 text-xs text-slate-500">
                      Rev: ₹{(verifiedRevenue / 100000).toFixed(2)}L • Exp: ₹{(verifiedExpenses / 100000).toFixed(2)}L
                    </div>
                  </div>
                ) : (
                  <div className="bg-slate-100/80 p-5 rounded-xl border border-slate-200 border-dashed flex flex-col justify-between">
                    <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                      <span>Financial KPIs</span>
                      <Lock className="w-4 h-4 text-slate-400" />
                    </div>
                    <div className="my-2 text-xs font-medium text-slate-600">
                      Restricted by Workspace Admin
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Your role ({currentUser.role}) views operational metrics only.
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        {can('financials', 'view') ? '6-Month Revenue vs. Operational Expenses (₹ Lakhs)' : '6-Month On-Time Delivery Rate (%)'}
                      </h3>
                      <p className="text-xs text-slate-500">Monthly operational performance trend</p>
                    </div>
                    {can('financials', 'view') && (
                      <div className="flex items-center gap-4 text-xs">
                        <span className="flex items-center gap-1.5 text-slate-600">
                          <span className="w-2.5 h-2.5 rounded-sm bg-teal-600" /> Revenue
                        </span>
                        <span className="flex items-center gap-1.5 text-slate-600">
                          <span className="w-2.5 h-2.5 rounded-sm bg-slate-300" /> Expenses
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="h-52 pt-4 flex items-end justify-between gap-4 border-b border-slate-100 px-2">
                    {MONTHLY_TREND_DATA.map(d => (
                      <div key={d.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                        {can('financials', 'view') ? (
                          <div className="w-full flex items-end justify-center gap-1.5 h-40">
                            <div
                              style={{ height: `${(d.revenue / 22) * 100}%` }}
                              className="w-5 bg-teal-600 rounded-t transition-all"
                              title={`Revenue: ₹${d.revenue}L`}
                            />
                            <div
                              style={{ height: `${(d.expenses / 22) * 100}%` }}
                              className="w-5 bg-slate-300 rounded-t transition-all"
                              title={`Expenses: ₹${d.expenses}L`}
                            />
                          </div>
                        ) : (
                          <div className="w-full flex items-end justify-center h-40">
                            <div
                              style={{ height: `${d.onTimePct}%` }}
                              className={`w-8 rounded-t transition-all ${d.onTimePct < 75 ? 'bg-amber-500' : 'bg-teal-600'}`}
                              title={`On-time delivery: ${d.onTimePct}%`}
                            />
                          </div>
                        )}
                        <span className="text-xs font-medium text-slate-500">{d.month}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Team Workload</h3>
                      <p className="text-xs text-slate-500">Capacity & responsibility load</p>
                    </div>
                    {can('team', 'view') && (
                      <button
                        onClick={() => setActiveNav('team')}
                        className="text-xs text-teal-600 font-semibold hover:underline"
                      >
                        Details
                      </button>
                    )}
                  </div>

                  <div className="space-y-3.5">
                    {users.filter(u => u.status === 'Active').map(member => (
                      <div key={member.id} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-800">{member.name}</span>
                          <span
                            className={`font-mono font-bold ${
                              member.workloadPct >= 90
                                ? 'text-red-600'
                                : member.workloadPct >= 80
                                ? 'text-amber-600'
                                : 'text-teal-600'
                            }`}
                          >
                            {member.workloadPct}%
                          </span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            style={{ width: `${member.workloadPct}%` }}
                            className={`h-full rounded-full ${
                              member.workloadPct >= 90
                                ? 'bg-red-500'
                                : member.workloadPct >= 80
                                ? 'bg-amber-500'
                                : 'bg-teal-600'
                            }`}
                          />
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">{member.department}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">
                    {currentUser.role === 'Employee' ? 'My Assigned Tasks' : 'Operational Priorities & Overdue Items'}
                  </h3>
                  <button
                    onClick={() => setActiveNav('tasks')}
                    className="text-xs font-semibold text-teal-600 hover:underline"
                  >
                    Open Task Board →
                  </button>
                </div>
                <div className="divide-y divide-slate-100">
                  {visibleTasks.slice(0, 4).map(t => {
                    const assignee = users.find(u => u.id === t.assigneeId);
                    return (
                      <div key={t.id} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-3">
                          {t.isOverdue && t.status !== 'Completed' ? (
                            <span className="px-2 py-0.5 rounded bg-red-50 text-red-700 font-bold border border-red-200">
                              OVERDUE
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                              {t.status}
                            </span>
                          )}
                          <span className="font-semibold text-slate-800">{t.title}</span>
                        </div>
                        <div className="flex items-center gap-4 text-slate-500">
                          <span>Assignee: <strong className="text-slate-700">{assignee?.name}</strong></span>
                          <span>Due: {t.dueDate}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 2. PROJECTS MODULE */}
          {activeNav === 'projects' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Active Initiatives & Delivery Health</h2>
                  <p className="text-xs text-slate-500">
                    Showing {visibleProjects.length} projects accessible to {currentUser.name}
                  </p>
                </div>
                {can('projects', 'create') && (
                  <button
                    onClick={() => setNewProjectModal(true)}
                    className="inline-flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold px-3.5 py-2 rounded-lg"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create Project</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {visibleProjects.map(proj => {
                  const lead = users.find(u => u.id === proj.leadId);
                  const projTasks = tasks.filter(t => t.projectId === proj.id);
                  return (
                    <div key={proj.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            {proj.department}
                          </span>
                          <h3 className="text-base font-bold text-slate-900 mt-0.5">{proj.name}</h3>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            proj.status === 'Delayed'
                              ? 'bg-red-50 text-red-700 border border-red-200'
                              : proj.status === 'At Risk'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : proj.status === 'Completed'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-teal-50 text-teal-700 border border-teal-200'
                          }`}
                        >
                          {proj.status}
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">Completion Progress</span>
                          <span className="font-bold text-slate-800">{proj.progress}%</span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            style={{ width: `${proj.progress}%` }}
                            className={`h-full rounded-full ${
                              proj.status === 'Delayed' ? 'bg-red-500' : 'bg-teal-600'
                            }`}
                          />
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                        <span>Lead: <strong className="text-slate-700">{lead?.name}</strong></span>
                        <span>{projTasks.length} linked tasks</span>
                        <span>Due {proj.deadline}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. TASKS MODULE */}
          {activeNav === 'tasks' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['All', 'To Do', 'In Progress', 'Under Review', 'Completed', 'On Hold'] as const).map(status => (
                    <button
                      key={status}
                      onClick={() => setTaskFilterStatus(status)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        taskFilterStatus === status
                          ? 'bg-[#0F1E36] text-white'
                          : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
                {can('tasks', 'create') && (
                  <button
                    onClick={() => setNewTaskModal(true)}
                    className="inline-flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold px-3.5 py-2 rounded-lg"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Assign Task</span>
                  </button>
                )}
              </div>

              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-3 px-4">Task & Project</th>
                      <th className="py-3 px-4">Assignee</th>
                      <th className="py-3 px-4">Priority</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Deadline</th>
                      {can('tasks', 'delete') && <th className="py-3 px-4 text-right">Actions</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {visibleTasks
                      .filter(t => taskFilterStatus === 'All' || t.status === taskFilterStatus)
                      .map(task => {
                        const project = projects.find(p => p.id === task.projectId);
                        const assignee = users.find(u => u.id === task.assigneeId);
                        return (
                          <tr key={task.id} className="hover:bg-slate-50/80">
                            <td className="py-3.5 px-4">
                              <div className="font-semibold text-slate-900 flex items-center gap-2">
                                <span>{task.title}</span>
                                {task.isOverdue && task.status !== 'Completed' && (
                                  <span className="px-1.5 py-0.5 rounded bg-red-100 text-red-700 text-[10px] font-bold">
                                    Overdue
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-slate-500 mt-0.5">{project?.name}</div>
                            </td>
                            <td className="py-3.5 px-4 font-medium text-slate-700">{assignee?.name}</td>
                            <td className="py-3.5 px-4">
                              <span
                                className={`px-2 py-0.5 rounded font-semibold ${
                                  task.priority === 'Critical'
                                    ? 'bg-red-50 text-red-700'
                                    : task.priority === 'High'
                                    ? 'bg-amber-50 text-amber-700'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {task.priority}
                              </span>
                            </td>
                            <td className="py-3.5 px-4">
                              <select
                                value={task.status}
                                disabled={!can('tasks', 'edit')}
                                onChange={e => handleTaskStatusChange(task.id, e.target.value as TaskStatus)}
                                className="bg-white border border-slate-200 rounded-md px-2 py-1 text-xs font-medium text-slate-800 focus:outline-none focus:border-teal-500"
                              >
                                <option value="To Do">To Do</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Under Review">Under Review</option>
                                <option value="Completed">Completed</option>
                                <option value="On Hold">On Hold</option>
                              </select>
                            </td>
                            <td className="py-3.5 px-4 text-slate-600 font-mono">{task.dueDate}</td>
                            {can('tasks', 'delete') && (
                              <td className="py-3.5 px-4 text-right">
                                <button
                                  onClick={() => {
                                    setTasks(prev => prev.filter(x => x.id !== task.id));
                                    notify('Task removed');
                                  }}
                                  className="text-slate-400 hover:text-red-600 p-1"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            )}
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 4. TEAM & EMPLOYEE MANAGEMENT */}
          {activeNav === 'team' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Team Directory, Responsibilities & Workload</h2>
                  <p className="text-xs text-slate-500">
                    Focuses on role scope, reporting lines, and active capacity rather than raw task counts
                  </p>
                </div>
                {(currentUser.granular.inviteEmployees || currentUser.role === 'Owner / Super Admin') && (
                  <button
                    onClick={() => setInviteModal(true)}
                    className="inline-flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold px-3.5 py-2 rounded-lg"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Invite Employee</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {users.map(emp => {
                  const assignedOpen = tasks.filter(t => t.assigneeId === emp.id && t.status !== 'Completed').length;
                  return (
                    <div key={emp.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-bold text-slate-900">{emp.name}</h3>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                emp.status === 'Active'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : emp.status === 'Invited'
                                  ? 'bg-blue-50 text-blue-700'
                                  : 'bg-slate-100 text-slate-500'
                              }`}
                            >
                              {emp.status}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {emp.role} • {emp.department}
                          </div>
                        </div>
                        <span className="text-xs font-mono text-slate-500">Reports to: {emp.manager}</span>
                      </div>

                      <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                        <strong className="text-slate-700">Core Responsibilities:</strong> {emp.responsibilities}
                      </p>

                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">Operational Capacity ({assignedOpen} open tasks)</span>
                          <span className={`font-bold ${emp.workloadPct >= 90 ? 'text-red-600' : 'text-slate-800'}`}>
                            {emp.workloadPct}%
                          </span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            style={{ width: `${emp.workloadPct}%` }}
                            className={`h-full rounded-full ${emp.workloadPct >= 90 ? 'bg-red-500' : 'bg-teal-600'}`}
                          />
                        </div>
                      </div>

                      {can('team', 'edit') && emp.id !== currentUser.id && (
                        <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-3 text-xs">
                          <button
                            onClick={() => {
                              setSelectedAccessUserId(emp.id);
                              setActiveNav('access');
                            }}
                            className="text-teal-600 font-semibold hover:underline"
                          >
                            Configure Permissions
                          </button>
                          <button
                            onClick={() => {
                              setUsers(prev =>
                                prev.map(u =>
                                  u.id === emp.id
                                    ? { ...u, status: u.status === 'Deactivated' ? 'Active' : 'Deactivated' }
                                    : u
                                )
                              );
                              notify(`Updated access status for ${emp.name}`);
                            }}
                            className="text-slate-500 hover:text-red-600 font-medium"
                          >
                            {emp.status === 'Deactivated' ? 'Reactivate' : 'Revoke Access'}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5. FINANCIAL PERFORMANCE DASHBOARD */}
          {activeNav === 'financials' && can('financials', 'view') && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Financial Performance & Cash Flow</h2>
                  <p className="text-xs text-slate-500">
                    Verified ledger entries are strictly separated from projected estimates
                  </p>
                </div>
                {can('financials', 'create') && (
                  <button
                    onClick={() => setNewFinanceModal(true)}
                    className="inline-flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold px-3.5 py-2 rounded-lg"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Record Entry</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <span className="text-xs text-slate-500">Verified Revenue (Nov)</span>
                  <div className="text-xl font-bold text-slate-900 mt-1">₹{verifiedRevenue.toLocaleString('en-IN')}</div>
                  <span className="text-[11px] text-emerald-600 font-medium">Confirmed bank receipts</span>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <span className="text-xs text-slate-500">Estimated Pipeline (Nov)</span>
                  <div className="text-xl font-bold text-slate-700 mt-1">₹{estimatedRevenue.toLocaleString('en-IN')}</div>
                  <span className="text-[11px] text-amber-600 font-medium">Unverified projection</span>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <span className="text-xs text-slate-500">Verified Expenses (Nov)</span>
                  <div className="text-xl font-bold text-slate-900 mt-1">₹{verifiedExpenses.toLocaleString('en-IN')}</div>
                  <span className="text-[11px] text-slate-500">Payroll, Cloud, Marketing</span>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <span className="text-xs text-slate-500">Verified Net Operating Cash</span>
                  <div className={`text-xl font-bold mt-1 ${netProfit >= 0 ? 'text-teal-600' : 'text-red-600'}`}>
                    ₹{netProfit.toLocaleString('en-IN')}
                  </div>
                  <span className="text-[11px] text-slate-500">Excludes unverified estimates</span>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Description</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Verification</th>
                      <th className="py-3 px-4 text-right">Amount (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {financials.map(rec => (
                      <tr key={rec.id} className="hover:bg-slate-50">
                        <td className="py-3 px-4 font-mono text-slate-500">{rec.date}</td>
                        <td className="py-3 px-4 font-semibold text-slate-800">{rec.description}</td>
                        <td className="py-3 px-4 text-slate-600">{rec.category}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded font-semibold ${
                              rec.status === 'Verified'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}
                          >
                            {rec.status}
                          </span>
                        </td>
                        <td
                          className={`py-3 px-4 text-right font-mono font-bold ${
                            rec.type === 'Revenue' ? 'text-emerald-700' : 'text-slate-800'
                          }`}
                        >
                          {rec.type === 'Revenue' ? '+' : '-'}₹{rec.amount.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 6. REPORTS & ANALYTICS */}
          {activeNav === 'reports' && can('reports', 'view') && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Operational & Executive Reports</h2>
                  <p className="text-xs text-slate-500">Export structured business performance summaries</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleExportCSV('OpsPilot_Operational_Report')}
                    className="inline-flex items-center gap-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-semibold px-3.5 py-2 rounded-lg"
                  >
                    <Download className="w-3.5 h-3.5 text-teal-600" />
                    <span>Export CSV</span>
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 bg-[#0F1E36] hover:bg-slate-800 text-white text-xs font-semibold px-3.5 py-2 rounded-lg"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Print / Save PDF</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  {
                    title: 'Weekly Operational Velocity',
                    metric: `${completedTasksCount} of ${visibleTasks.length} Tasks Closed`,
                    summary: 'Engineering review cycle averaged 1.8 days; 2 client onboarding tasks require escalation.',
                    recommendation: 'Clear overdue SLA checklist items before Friday standup.'
                  },
                  {
                    title: 'Project Completion & Delay Audit',
                    metric: `${Math.round(projects.reduce((a, b) => a + b.progress, 0) / projects.length)}% Avg Completion`,
                    summary: '1 project completed ahead of schedule; Q4 Client Onboarding delayed by 4 days.',
                    recommendation: 'Reallocate 6 hours of QA support to Customer Portal v2.4.'
                  },
                  {
                    title: 'Team Workload Distribution',
                    metric: '78.7% Average Utilization',
                    summary: 'Product & Engineering lead is at 94% capacity while Operations has 16% buffer.',
                    recommendation: 'Cap individual sprint allocation at 85% to prevent bottlenecking.'
                  }
                ].map((rep, i) => (
                  <div key={i} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <h3 className="text-sm font-bold text-slate-900">{rep.title}</h3>
                      <div className="text-lg font-bold text-teal-600">{rep.metric}</div>
                      <p className="text-xs text-slate-600 leading-relaxed">{rep.summary}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 text-xs">
                      <span className="font-bold text-slate-800 block mb-0.5">Recommended Next Step:</span>
                      <span className="text-slate-600">{rep.recommendation}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. BUSINESS INSIGHTS & RECOMMENDATIONS */}
          {activeNav === 'insights' && can('insights', 'view') && (
            <div className="space-y-5">
              <div>
                <h2 className="text-base font-bold text-slate-900">Operational Bottlenecks & Actionable Insights</h2>
                <p className="text-xs text-slate-500">
                  Every insight separates measured workspace facts from AI-assisted projections
                </p>
              </div>

              <div className="space-y-4">
                {generatedInsights.map(item => (
                  <div key={item.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            item.severity === 'Critical'
                              ? 'bg-red-50 text-red-700 border border-red-200'
                              : item.severity === 'Warning'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-teal-50 text-teal-700 border border-teal-200'
                          }`}
                        >
                          {item.severity}
                        </span>
                        <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded text-[11px] font-semibold ${
                          item.evidenceType === 'Measured Fact'
                            ? 'bg-slate-100 text-slate-700'
                            : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                        }`}
                      >
                        {item.evidenceType}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                      <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-100 space-y-1">
                        <span className="font-bold text-slate-800 block">1. What the Issue Is</span>
                        <p className="text-slate-600 leading-relaxed">{item.issue}</p>
                      </div>
                      <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-100 space-y-1">
                        <span className="font-bold text-slate-800 block">2. Supporting Evidence</span>
                        <p className="text-slate-600 leading-relaxed">{item.evidence}</p>
                      </div>
                      <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-100 space-y-1">
                        <span className="font-bold text-slate-800 block">3. Why It Matters</span>
                        <p className="text-slate-600 leading-relaxed">{item.whyItMatters}</p>
                      </div>
                    </div>

                    <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-100">
                      <div className="text-xs">
                        <span className="font-bold text-teal-700">4. Recommended Next Step: </span>
                        <span className="text-slate-800 font-medium">{item.recommendedNextStep}</span>
                      </div>
                      <button
                        onClick={() => setActiveNav(item.targetModule)}
                        className="shrink-0 inline-flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold px-3.5 py-2 rounded-lg"
                      >
                        <span>Resolve in {item.targetModule}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8. EMPLOYEE ACCESS & CUSTOM RBAC MATRIX */}
          {activeNav === 'access' && can('access', 'view') && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Role-Based Access Control (RBAC) & Custom Permissions</h2>
                  <p className="text-xs text-slate-500">
                    Configure per-employee module access and fine-grained operational privileges
                  </p>
                </div>
                <button
                  onClick={() => setInviteModal(true)}
                  className="inline-flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold px-3.5 py-2 rounded-lg"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Invite Employee</span>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-3 space-y-1.5 h-fit">
                  <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Workspace Members
                  </div>
                  {users.map(u => (
                    <button
                      key={u.id}
                      onClick={() => setSelectedAccessUserId(u.id)}
                      className={`w-full text-left px-3 py-2.5 rounded-lg text-xs transition-colors ${
                        selectedAccessUser.id === u.id
                          ? 'bg-[#0F1E36] text-white'
                          : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="font-bold">{u.name}</div>
                      <div className={`text-[11px] ${selectedAccessUser.id === u.id ? 'text-teal-300' : 'text-slate-500'}`}>
                        {u.role} • {u.department}
                      </div>
                    </button>
                  ))}
                </div>

                <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">{selectedAccessUser.name}</h3>
                      <p className="text-xs text-slate-500">{selectedAccessUser.email} • Base Role: {selectedAccessUser.role}</p>
                    </div>
                    {selectedAccessUser.id === currentUser.id ? (
                      <span className="px-2.5 py-1 rounded bg-amber-50 text-amber-700 border border-amber-200 text-xs font-semibold">
                        Self-elevation locked
                      </span>
                    ) : (
                      <button
                        onClick={() => notify(`Saved custom permissions for ${selectedAccessUser.name}`)}
                        className="bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold px-4 py-2 rounded-lg"
                      >
                        Save Access Policy
                      </button>
                    )}
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                          <th className="py-2.5 px-3">Module</th>
                          <th className="py-2.5 px-3 text-center">View</th>
                          <th className="py-2.5 px-3 text-center">Create</th>
                          <th className="py-2.5 px-3 text-center">Edit</th>
                          <th className="py-2.5 px-3 text-center">Delete</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {navItems.map(mod => {
                          const perm = selectedAccessUser.permissions[mod.key];
                          const disabled = selectedAccessUser.id === currentUser.id;
                          return (
                            <tr key={mod.key} className="hover:bg-slate-50">
                              <td className="py-2.5 px-3 font-semibold text-slate-800">{mod.label}</td>
                              {(['view', 'create', 'edit', 'delete'] as const).map(action => (
                                <td key={action} className="py-2.5 px-3 text-center">
                                  <input
                                    type="checkbox"
                                    checked={perm[action]}
                                    disabled={disabled}
                                    onChange={() => handleTogglePermission(selectedAccessUser.id, mod.key, action)}
                                    className="w-4 h-4 accent-teal-600 rounded cursor-pointer"
                                  />
                                </td>
                              ))}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="space-y-3 pt-2 border-t border-slate-200">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Fine-Grained Data Scope & Governance Flags
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      {[
                        { key: 'viewAllFinancials', label: 'View company-wide financial records (vs. none/dept)' },
                        { key: 'viewAllProjects', label: 'View all workspace projects (vs. assigned/dept only)' },
                        { key: 'manageAllEmployees', label: 'Manage all employees (vs. assigned team only)' },
                        { key: 'exportReports', label: 'Export operational & financial reports (CSV/PDF)' },
                        { key: 'inviteEmployees', label: 'Send workspace invitations to new employees' },
                        { key: 'approveExpenses', label: 'Approve operational expense entries' }
                      ].map(flag => (
                        <label
                          key={flag.key}
                          className="flex items-center gap-2.5 p-3 rounded-lg border border-slate-200 bg-slate-50/70 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={selectedAccessUser.granular[flag.key as keyof GranularPermissions]}
                            disabled={selectedAccessUser.id === currentUser.id}
                            onChange={() =>
                              handleToggleGranular(selectedAccessUser.id, flag.key as keyof GranularPermissions)
                            }
                            className="w-4 h-4 accent-teal-600 rounded"
                          />
                          <span className="text-slate-700 font-medium">{flag.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 9. SETTINGS & SECURITY AUDIT LOG */}
          {activeNav === 'settings' && can('settings', 'view') && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <h2 className="text-base font-bold text-slate-900">Organisation Workspace Settings</h2>
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Business / Organisation Name</label>
                    <input
                      type="text"
                      value={orgName}
                      onChange={e => setOrgName(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:border-teal-500"
                    />
                  </div>
                  <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                    <div className="font-bold text-slate-800">Multi-Tenant Isolation & PostgreSQL RLS</div>
                    <p className="text-slate-600">
                      Every record is scoped to <code className="font-mono text-teal-700">organisation_id</code>. Cross-tenant queries are blocked at the database policy layer.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      logAction(currentUser.name, 'Updated organisation workspace settings');
                      notify('Workspace settings saved');
                    }}
                    className="bg-[#0F1E36] text-white font-semibold px-4 py-2 rounded-lg"
                  >
                    Save Organisation Settings
                  </button>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <h2 className="text-base font-bold text-slate-900">Administrative Activity & Audit Log</h2>
                <div className="divide-y divide-slate-100 text-xs">
                  {activityLogs.map(log => (
                    <div key={log.id} className="py-3 flex items-start justify-between gap-2">
                      <div>
                        <span className="font-bold text-slate-800">{log.actor}</span>{' '}
                        <span className="text-slate-600">{log.action}</span>
                      </div>
                      <span className="text-slate-400 shrink-0 font-mono">{log.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* MODALS */}
      {newTaskModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleCreateTask} className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-md p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">Create & Assign Task</h3>
              <button type="button" onClick={() => setNewTaskModal(false)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Task Title</label>
              <input
                required
                type="text"
                placeholder="e.g., Complete Q4 vendor SLA review"
                value={taskForm.title}
                onChange={e => setTaskForm({ ...taskForm, title: e.target.value })}
                className="w-full border border-slate-200 rounded-lg px-3 py-2"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Project</label>
                <select
                  value={taskForm.projectId}
                  onChange={e => setTaskForm({ ...taskForm, projectId: e.target.value })}
                  className="w-full border border-slate-200 rounded-lg px-2.5 py-2"
                >
                  {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Assignee</label>
                <select
                  value={taskForm.assigneeId}
                  onChange={e => setTaskForm({ ...taskForm, assigneeId: e.target.value })}
                  className="w-full border border-slate-200 rounded-lg px-2.5 py-2"
                >
                  {users.filter(u => u.status !== 'Deactivated').map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Priority</label>
                <select
                  value={taskForm.priority}
                  onChange={e => setTaskForm({ ...taskForm, priority: e.target.value as TaskItem['priority'] })}
                  className="w-full border border-slate-200 rounded-lg px-2.5 py-2"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Deadline</label>
                <input
                  type="date"
                  value={taskForm.dueDate}
                  onChange={e => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                  className="w-full border border-slate-200 rounded-lg px-2.5 py-2"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setNewTaskModal(false)} className="px-3.5 py-2 rounded-lg border border-slate-200">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-teal-600 text-white font-semibold">Assign Task</button>
            </div>
          </form>
        </div>
      )}

      {newProjectModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleCreateProject} className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-md p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">Create New Project</h3>
              <button type="button" onClick={() => setNewProjectModal(false)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Project Name</label>
              <input
                required
                type="text"
                placeholder="e.g., ISO 27001 Compliance Rollout"
                value={projectForm.name}
                onChange={e => setProjectForm({ ...projectForm, name: e.target.value })}
                className="w-full border border-slate-200 rounded-lg px-3 py-2"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Department</label>
                <select
                  value={projectForm.department}
                  onChange={e => setProjectForm({ ...projectForm, department: e.target.value })}
                  className="w-full border border-slate-200 rounded-lg px-2.5 py-2"
                >
                  <option value="Operations">Operations</option>
                  <option value="Product & Engineering">Product & Engineering</option>
                  <option value="Executive">Executive</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Project Lead</label>
                <select
                  value={projectForm.leadId}
                  onChange={e => setProjectForm({ ...projectForm, leadId: e.target.value })}
                  className="w-full border border-slate-200 rounded-lg px-2.5 py-2"
                >
                  {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setNewProjectModal(false)} className="px-3.5 py-2 rounded-lg border border-slate-200">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-teal-600 text-white font-semibold">Create Project</button>
            </div>
          </form>
        </div>
      )}

      {inviteModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleInviteEmployee} className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-md p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">Invite Employee to Workspace</h3>
              <button type="button" onClick={() => setInviteModal(false)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
              <input
                required
                type="text"
                placeholder="e.g., Rohan Kulkarni"
                value={inviteForm.name}
                onChange={e => setInviteForm({ ...inviteForm, name: e.target.value })}
                className="w-full border border-slate-200 rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Work Email</label>
              <input
                required
                type="email"
                placeholder="rohan@northstarops.io"
                value={inviteForm.email}
                onChange={e => setInviteForm({ ...inviteForm, email: e.target.value })}
                className="w-full border border-slate-200 rounded-lg px-3 py-2"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Default Role</label>
                <select
                  value={inviteForm.role}
                  onChange={e => setInviteForm({ ...inviteForm, role: e.target.value as RoleType })}
                  className="w-full border border-slate-200 rounded-lg px-2.5 py-2"
                >
                  <option value="Employee">Employee</option>
                  <option value="Manager">Manager</option>
                  <option value="Administrator">Administrator</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Department</label>
                <select
                  value={inviteForm.department}
                  onChange={e => setInviteForm({ ...inviteForm, department: e.target.value })}
                  className="w-full border border-slate-200 rounded-lg px-2.5 py-2"
                >
                  <option value="Operations">Operations</option>
                  <option value="Product & Engineering">Product & Engineering</option>
                  <option value="Executive">Executive</option>
                </select>
              </div>
            </div>
            <p className="text-[11px] text-slate-500">
              After sending the invitation, you can customise individual module permissions in Employee Access.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setInviteModal(false)} className="px-3.5 py-2 rounded-lg border border-slate-200">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-teal-600 text-white font-semibold">Send Invitation</button>
            </div>
          </form>
        </div>
      )}

      {newFinanceModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleAddFinancialRecord} className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-md p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">Record Financial Entry</h3>
              <button type="button" onClick={() => setNewFinanceModal(false)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Description</label>
              <input
                required
                type="text"
                placeholder="e.g., Annual CRM Subscription Renewal"
                value={financeForm.description}
                onChange={e => setFinanceForm({ ...financeForm, description: e.target.value })}
                className="w-full border border-slate-200 rounded-lg px-3 py-2"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Type</label>
                <select
                  value={financeForm.type}
                  onChange={e => setFinanceForm({ ...financeForm, type: e.target.value as 'Revenue' | 'Expense' })}
                  className="w-full border border-slate-200 rounded-lg px-2.5 py-2"
                >
                  <option value="Expense">Expense</option>
                  <option value="Revenue">Revenue</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Amount (₹)</label>
                <input
                  required
                  type="number"
                  value={financeForm.amount}
                  onChange={e => setFinanceForm({ ...financeForm, amount: Number(e.target.value) })}
                  className="w-full border border-slate-200 rounded-lg px-2.5 py-2"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Category</label>
                <select
                  value={financeForm.category}
                  onChange={e => setFinanceForm({ ...financeForm, category: e.target.value as FinancialRecord['category'] })}
                  className="w-full border border-slate-200 rounded-lg px-2.5 py-2"
                >
                  <option value="Operations">Operations</option>
                  <option value="Payroll">Payroll</option>
                  <option value="Cloud & Software">Cloud & Software</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Sales Revenue">Sales Revenue</option>
                  <option value="Retainer Revenue">Retainer Revenue</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Verification Status</label>
                <select
                  value={financeForm.status}
                  onChange={e => setFinanceForm({ ...financeForm, status: e.target.value as 'Verified' | 'Estimated' })}
                  className="w-full border border-slate-200 rounded-lg px-2.5 py-2"
                >
                  <option value="Verified">Verified</option>
                  <option value="Estimated">Estimated</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setNewFinanceModal(false)} className="px-3.5 py-2 rounded-lg border border-slate-200">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-teal-600 text-white font-semibold">Save Record</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
