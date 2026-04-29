'use client';

import { buildExportUrl } from '@/lib/api';
import type { LeadsFilter } from '@/types';

interface Props {
  filter: LeadsFilter;
}

export default function ExportButton({ filter }: Props) {
  const handleExport = () => {
    const url = buildExportUrl({ status: filter.status, source: filter.source, city: filter.city });
    const link = document.createElement('a');
    link.href = url;
    link.download = 'leads.csv';
    link.click();
  };

  return (
    <button
      onClick={handleExport}
      className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
    >
      <span>↓</span>
      Export CSV
    </button>
  );
}
