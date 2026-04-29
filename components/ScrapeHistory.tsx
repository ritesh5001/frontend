'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getScrapeHistory } from '@/lib/api';

const STATUS_STYLES = {
  done:    'bg-green-100 text-green-700',
  failed:  'bg-red-100 text-red-700',
  running: 'bg-blue-100 text-blue-700',
  pending: 'bg-gray-100 text-gray-600',
};

export default function ScrapeHistory() {
  const [open, setOpen] = useState(false);
  const { data: jobs = [] } = useQuery({ queryKey: ['scrape-history'], queryFn: getScrapeHistory, refetchInterval: open ? 5000 : false });

  return (
    <div className="mb-6">
      <button
        onClick={() => setOpen(p => !p)}
        className="text-sm text-gray-500 hover:text-gray-800 flex items-center gap-1 font-medium"
      >
        <span>{open ? '▲' : '▼'}</span> Scrape History ({jobs.length})
      </button>

      {open && (
        <div className="mt-3 bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Keyword', 'City', 'Source', 'Max', 'Found', 'Saved', 'Status', 'Date'].map(h => (
                  <th key={h} className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {jobs.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-6 text-center text-gray-400 text-sm">No scrape jobs yet</td></tr>
              ) : jobs.map(job => (
                <tr key={job._id} className="hover:bg-gray-50">
                  <td className="px-4 py-2 font-medium text-gray-800">{job.keyword}</td>
                  <td className="px-4 py-2 text-gray-600">{job.city}</td>
                  <td className="px-4 py-2 text-gray-600 capitalize">{job.source}</td>
                  <td className="px-4 py-2 text-gray-600">{job.maxResults}</td>
                  <td className="px-4 py-2 text-gray-600">{job.found}</td>
                  <td className="px-4 py-2 text-green-600 font-medium">{job.saved}</td>
                  <td className="px-4 py-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_STYLES[job.status]}`}>
                      {job.status}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-gray-400 text-xs whitespace-nowrap">
                    {new Date(job.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
