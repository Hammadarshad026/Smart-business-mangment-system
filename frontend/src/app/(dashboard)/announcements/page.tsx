'use client';

import { DataTable } from '@/components/ui/data-table';
import { EmptyState } from '@/components/ui/empty-state';
import { LoadingState } from '@/components/ui/loading';
import { SectionCard } from '@/components/ui/section-card';
import { useApiList } from '@/hooks/useApiList';

type Announcement = {
  id: string;
  title: string;
  content: string;
  publishedAt: string;
  creator: { firstName: string; lastName: string };
};

export default function AnnouncementsPage() {
  const { data, loading, error } = useApiList<Announcement>('/announcements');

  if (loading) return <LoadingState label="Loading announcements..." />;
  if (error) return <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>;
  if (!data.length) {
    return <EmptyState title="No announcements" subtitle="Admin announcements will appear here." />;
  }

  return (
    <SectionCard title="Announcements">
      <DataTable
        data={data}
        columns={[
          { key: 'title', title: 'Title', render: (row) => row.title },
          { key: 'content', title: 'Message', render: (row) => row.content },
          {
            key: 'createdBy',
            title: 'Created By',
            render: (row) => `${row.creator.firstName} ${row.creator.lastName}`,
          },
          {
            key: 'publishedAt',
            title: 'Published',
            render: (row) => new Date(row.publishedAt).toLocaleString(),
          },
        ]}
      />
    </SectionCard>
  );
}
