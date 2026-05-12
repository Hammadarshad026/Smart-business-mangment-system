'use client';

import { DataTable } from '@/components/ui/data-table';
import { EmptyState } from '@/components/ui/empty-state';
import { LoadingState } from '@/components/ui/loading';
import { SectionCard } from '@/components/ui/section-card';
import { useApiList } from '@/hooks/useApiList';

type Employee = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  employeeProfile?: { department?: { name: string } };
};

export default function EmployeesPage() {
  const { data, loading, error } = useApiList<Employee>('/users');

  if (loading) return <LoadingState label="Loading employees..." />;
  if (error) return <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>;
  if (!data.length) {
    return <EmptyState title="No employees found" subtitle="Create employees from admin panel." />;
  }

  return (
    <SectionCard title="Employee Management">
      <DataTable
        data={data}
        columns={[
          { key: 'name', title: 'Name', render: (row) => `${row.firstName} ${row.lastName}` },
          { key: 'email', title: 'Email', render: (row) => row.email },
          { key: 'role', title: 'Role', render: (row) => row.role },
          {
            key: 'department',
            title: 'Department',
            render: (row) => row.employeeProfile?.department?.name ?? '-',
          },
        ]}
      />
    </SectionCard>
  );
}
