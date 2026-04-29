'use client';

import { useQuery } from '@tanstack/react-query';
import { getStats } from '@/lib/api';

interface Card {
  label: string;
  key: keyof ReturnType<typeof useStats>;
  color: string;
}

function useStats() {
  const { data } = useQuery({ queryKey: ['stats'], queryFn: getStats, refetchInterval: 10000 });
  return data ?? { total: 0, new: 0, contacted: 0, converted: 0, dead: 0, thisWeek: 0 };
}

const cards: Card[] = [
  { label: 'Total Leads',  key: 'total',     color: 'bg-blue-600' },
  { label: 'New',          key: 'new',        color: 'bg-indigo-500' },
  { label: 'Contacted',    key: 'contacted',  color: 'bg-yellow-500' },
  { label: 'Converted',    key: 'converted',  color: 'bg-green-500' },
  { label: 'This Week',    key: 'thisWeek',   color: 'bg-purple-500' },
];

export default function StatsBar() {
  const stats = useStats();

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
      {cards.map(({ label, key, color }) => (
        <div key={key} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex flex-col gap-1">
          <span className="text-xs text-gray-500 font-medium uppercase tracking-wide">{label}</span>
          <span className={`text-3xl font-bold ${color.replace('bg-', 'text-')}`}>
            {(stats as Record<string, number>)[key]}
          </span>
        </div>
      ))}
    </div>
  );
}
