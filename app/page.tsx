'use client';

import { useState } from 'react';
import StatsBar from '@/components/StatsBar';
import ScrapePanel from '@/components/ScrapePanel';
import FilterBar from '@/components/FilterBar';
import LeadsTable from '@/components/LeadsTable';
import ExportButton from '@/components/ExportButton';
import ScrapeHistory from '@/components/ScrapeHistory';
import type { LeadsFilter } from '@/types';

export default function Dashboard() {
  const [filter, setFilter] = useState<LeadsFilter>({ page: 1, limit: 10, sort: 'createdAt', order: 'desc' });

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚡</span>
            <div>
              <h1 className="text-lg font-bold text-gray-900 leading-tight">Fusion Scrap</h1>
              <p className="text-xs text-gray-500">LeadScraper Pro — Indian Business Lead Generator</p>
            </div>
          </div>
          <ExportButton filter={filter} />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <StatsBar />
        <ScrapePanel />
        <ScrapeHistory />
        <FilterBar filter={filter} onChange={setFilter} />
        <LeadsTable filter={filter} onFilterChange={setFilter} />
      </main>
    </div>
  );
}
