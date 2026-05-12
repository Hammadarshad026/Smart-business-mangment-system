export type Role = 'ADMIN' | 'EMPLOYEE' | 'MANAGER';

export type AuthUser = {
  userId: string;
  email: string;
  role: Role;
  firstName?: string;
  lastName?: string;
};

export type ApiList<T> = {
  items: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export type DashboardSummary = {
  totalEmployees: number;
  presentEmployees: number;
  absentEmployees: number;
  pendingLeaves: number;
  activeTasks: number;
  taskStatusBreakdown: Array<{ status: string; _count: { status: number } }>;
};

export type Task = {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  dueDate: string;
  assignee?: { firstName: string; lastName: string };
};
