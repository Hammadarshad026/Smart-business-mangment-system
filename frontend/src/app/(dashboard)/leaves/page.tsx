'use client';

import { DataTable } from '@/components/ui/data-table';
import { EmptyState } from '@/components/ui/empty-state';
import { LoadingState } from '@/components/ui/loading';
import { SectionCard } from '@/components/ui/section-card';
import { useApiList } from '@/hooks/useApiList';

type Leave = {
  id: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: string;
  user?: { firstName: string; lastName: string };
};

export default function LeavesPage() {
  const { data, loading, error } = useApiList<Leave>('/leaves');

  if (loading) return <LoadingState label="Loading leave requests..." />;
  if (error) return <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>;
  if (!data.length) {
    return <EmptyState title="No leave requests" subtitle="New requests will appear here." />;
  }

  return (
    <SectionCard title="Leave Management">
      <DataTable
        data={data}
        columns={[
          {
            key: 'employee',
            title: 'Employee',
            render: (row) => (row.user ? `${row.user.firstName} ${row.user.lastName}` : 'Me'),
          },
          {
            key: 'period',
            title: 'Period',
            render: (row) =>
              `${new Date(row.startDate).toLocaleDateString()} - ${new Date(
                row.endDate,
              ).toLocaleDateString()}`,
          },
          { key: 'reason', title: 'Reason', render: (row) => row.reason },
          { key: 'status', title: 'Status', render: (row) => row.status },
        ]}
      />
    </SectionCard>
  );
}
