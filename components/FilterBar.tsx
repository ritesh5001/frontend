'use client';

import type { LeadsFilter } from '@/types';

interface Props {
  filter: LeadsFilter;
  onChange: (filter: LeadsFilter) => void;
}

const STATUS_OPTIONS = ['', 'New', 'Contacted', 'Converted', 'Dead'];
const SOURCE_OPTIONS = ['', 'Justdial', 'Indiamart', 'Sulekha'];

export default function FilterBar({ filter, onChange }: Props) {
  const set = (key: keyof LeadsFilter, value: string | number) =>
    onChange({ ...filter, [key]: value || undefined, page: 1 });

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-4 flex flex-wrap gap-3 items-center">
      <input
        type="search"
        placeholder="Search name, phone, city, email..."
        value={filter.search || ''}
        onChange={e => set('search', e.target.value)}
        className="flex-1 min-w-[200px] border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
      />

      <select
        value={filter.status || ''}
        onChange={e => set('status', e.target.value)}
        className="border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
      >
        <option value="">All Statuses</option>
        {STATUS_OPTIONS.filter(Boolean).map(s => <option key={s} value={s}>{s}</option>)}
      </select>

      <select
        value={filter.source || ''}
        onChange={e => set('source', e.target.value)}
        className="border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
      >
        <option value="">All Sources</option>
        {SOURCE_OPTIONS.filter(Boolean).map(s => <option key={s} value={s}>{s}</option>)}
      </select>

      <input
        type="text"
        placeholder="Filter by city..."
        value={filter.city || ''}
        onChange={e => set('city', e.target.value)}
        className="border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none w-36"
      />

      <button
        onClick={() => onChange({ page: 1, limit: 10 })}
        className="text-sm text-gray-500 hover:text-gray-800 border rounded-lg px-3 py-2 hover:bg-gray-50 transition-colors"
      >
        Clear Filters
      </button>
    </div>
  );
}
