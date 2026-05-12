import { Role } from '@/types';

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

export const ROLE_HOME_MAP: Record<Role, string> = {
  ADMIN: '/dashboard',
  MANAGER: '/dashboard',
  EMPLOYEE: '/dashboard',
};

export const NAV_ITEMS: Array<{ href: string; label: string; roles?: Role[] }> = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/employees', label: 'Employees', roles: ['ADMIN', 'MANAGER'] },
  { href: '/attendance', label: 'Attendance' },
  { href: '/tasks', label: 'Tasks' },
  { href: '/leaves', label: 'Leaves' },
  { href: '/salaries', label: 'Salaries' },
  { href: '/reports', label: 'Reports', roles: ['ADMIN', 'MANAGER'] },
  { href: '/announcements', label: 'Announcements' },
  { href: '/settings', label: 'Settings' },
  { href: '/profile', label: 'Profile' },
];
