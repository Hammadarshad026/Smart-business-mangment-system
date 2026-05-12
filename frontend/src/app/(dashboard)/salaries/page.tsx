'use client';

import { DataTable } from '@/components/ui/data-table';
import { EmptyState } from '@/components/ui/empty-state';
import { LoadingState } from '@/components/ui/loading';
import { SectionCard } from '@/components/ui/section-card';
import { useApiList } from '@/hooks/useApiList';
import { formatCurrency } from '@/lib/utils';

type Salary = {
  id: string;
  month: number;
  year: number;
  baseAmount: string;
  bonus: string;
  deduction: string;
  netAmount: string;
  user?: { firstName: string; lastName: string };
};

export default function SalariesPage() {
  const { data, loading, error } = useApiList<Salary>('/salaries');

  if (loading) return <LoadingState label="Loading salary records..." />;
  if (error) return <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>;
  if (!data.length) {
    return <EmptyState title="No salary records" subtitle="Payroll records will appear once generated." />;
  }

  return (
    <SectionCard title="Salary & Payslips">
      <DataTable
        data={data}
        columns={[
          {
            key: 'employee',
            title: 'Employee',
            render: (row) => (row.user ? `${row.user.firstName} ${row.user.lastName}` : 'Me'),
          },
          { key: 'period', title: 'Period', render: (row) => `${row.month}/${row.year}` },
          { key: 'base', title: 'Base', render: (row) => formatCurrency(row.baseAmount) },
          { key: 'bonus', title: 'Bonus', render: (row) => formatCurrency(row.bonus) },
          { key: 'deduction', title: 'Deduction', render: (row) => formatCurrency(row.deduction) },
          { key: 'net', title: 'Net', render: (row) => formatCurrency(row.netAmount) },
        ]}
      />
    </SectionCard>
  );
}
