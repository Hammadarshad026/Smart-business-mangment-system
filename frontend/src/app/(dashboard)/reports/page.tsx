'use client';

import { useEffect, useState } from 'react';
import { AxiosError } from 'axios';
import { api } from '@/lib/api';
import { StatCard } from '@/components/ui/stat-card';
import { SectionCard } from '@/components/ui/section-card';

type ReportSummary = {
  totalEmployees: number;
  presentEmployees: number;
  absentEmployees: number;
  pendingLeaves: number;
  activeTasks: number;
};

export default function ReportsPage() {
  const [summary, setSummary] = useState<ReportSummary | null>(null);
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
            : 'Unable to load reports';
        setError(Array.isArray(message) ? message.join(', ') : message);
      }
    };

    void run();
  }, []);

  if (error) return <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>;
  if (!summary) return <div className="animate-pulse text-sm text-slate-500">Loading reports...</div>;

  return (
    <SectionCard title="Performance Reports">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
        <StatCard title="Employees" value={summary.totalEmployees} />
        <StatCard title="Present" value={summary.presentEmployees} />
        <StatCard title="Absent" value={summary.absentEmployees} />
        <StatCard title="Pending Leaves" value={summary.pendingLeaves} />
        <StatCard title="Active Tasks" value={summary.activeTasks} />
      </div>
    </SectionCard>
  );
}
