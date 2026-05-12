'use client';

import { DataTable } from '@/components/ui/data-table';
import { EmptyState } from '@/components/ui/empty-state';
import { LoadingState } from '@/components/ui/loading';
import { SectionCard } from '@/components/ui/section-card';
import { useApiList } from '@/hooks/useApiList';
import { Task } from '@/types';

export default function TasksPage() {
  const { data, loading, error } = useApiList<Task>('/tasks');

  if (loading) return <LoadingState label="Loading tasks..." />;
  if (error) return <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>;
  if (!data.length) {
    return <EmptyState title="No tasks yet" subtitle="Assigned tasks will be listed here." />;
  }

  return (
    <SectionCard title="Task Management">
      <DataTable
        data={data}
        columns={[
          { key: 'title', title: 'Task', render: (row) => row.title },
          { key: 'priority', title: 'Priority', render: (row) => row.priority },
          { key: 'status', title: 'Status', render: (row) => row.status },
          {
            key: 'assignee',
            title: 'Assignee',
            render: (row) =>
              row.assignee ? `${row.assignee.firstName} ${row.assignee.lastName}` : '-',
          },
          { key: 'dueDate', title: 'Deadline', render: (row) => new Date(row.dueDate).toLocaleDateString() },
        ]}
      />
    </SectionCard>
  );
}
