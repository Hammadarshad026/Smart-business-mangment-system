import { AuthUser, Role } from '@/types';

export function canAccess(user: AuthUser | null, roles?: readonly Role[]) {
  if (!roles?.length) {
    return true;
  }

  return Boolean(user?.role && roles.includes(user.role));
}

export function formatCurrency(amount: number | string) {
  const numeric = Number(amount);
  if (Number.isNaN(numeric)) {
    return '$0.00';
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(numeric);
}
