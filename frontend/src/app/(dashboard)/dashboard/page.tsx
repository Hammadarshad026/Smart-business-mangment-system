'use client';

import { useEffect, useState } from 'react';
import { AxiosError } from 'axios';
import { api } from '@/lib/api';
import { DashboardSummary } from '@/types';
import { StatCard } from '@/components/ui/stat-card';
import { SectionCard } from '@/components/ui/section-card';
import { LoadingState } from '@/components/ui/loading';
import { TaskStatusChart } from '@/components/charts/task-status-chart';

export default function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const run = async () => {
      try {
        const { data } = await api.get('/reports/dashboard');
        setSummary(data);
      } catch (err) {
        const message =
          err instanceof AxiosError
            ? err.response?.data?.message ?? err.message
            : 'Unable to load dashboard';
        setError(Array.isArray(message) ? message.join(', ') : message);
      }
    };

    void run();
  }, []);

  if (error) {
    return <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>;
  }

  if (!summary) {
    return <LoadingState label="Loading dashboard analytics..." />;
  }

  const chartData = summary.taskStatusBreakdown.map((item) => ({
    name: item.status,
    value: item._count.status,
  }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard title="Total Employees" value={summary.totalEmployees} />
        <StatCard title="Present" value={summary.presentEmployees} />
        <StatCard title="Absent" value={summary.absentEmployees} />
        <StatCard title="Pending Leaves" value={summary.pendingLeaves} />
        <StatCard title="Active Tasks" value={summary.activeTasks} />
      </div>

      <SectionCard title="Task Status Overview">
        <TaskStatusChart data={chartData} />
      </SectionCard>
    </div>
  );
}
