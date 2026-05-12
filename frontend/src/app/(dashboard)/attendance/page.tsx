'use client';

import { useMemo } from 'react';
import { DataTable } from '@/components/ui/data-table';
import { EmptyState } from '@/components/ui/empty-state';
import { LoadingState } from '@/components/ui/loading';
import { SectionCard } from '@/components/ui/section-card';
import { useApiList } from '@/hooks/useApiList';

type Attendance = {
  id: string;
  date: string;
  status: string;
  checkIn?: string;
  checkOut?: string;
  user?: { firstName: string; lastName: string };
};

export default function AttendancePage() {
  const { data, loading, error } = useApiList<Attendance>('/attendance');
  const sorted = useMemo(
    () => [...data].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [data],
  );

  if (loading) return <LoadingState label="Loading attendance..." />;
  if (error) return <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>;
  if (!sorted.length) {
    return <EmptyState title="No attendance records" subtitle="Mark check-in/check-out to appear here." />;
  }

  return (
    <SectionCard title="Attendance Tracking">
      <DataTable
        data={sorted}
        columns={[
          {
            key: 'employee',
            title: 'Employee',
            render: (row) => (row.user ? `${row.user.firstName} ${row.user.lastName}` : 'Me'),
          },
          { key: 'date', title: 'Date', render: (row) => new Date(row.date).toLocaleDateString() },
          { key: 'status', title: 'Status', render: (row) => row.status },
          {
            key: 'time',
            title: 'Timing',
            render: (row) =>
              `${row.checkIn ? new Date(row.checkIn).toLocaleTimeString() : '-'} / ${
                row.checkOut ? new Date(row.checkOut).toLocaleTimeString() : '-'
              }`,
          },
        ]}
      />
    </SectionCard>
  );
}
