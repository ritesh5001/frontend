'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getLeads, updateLead, deleteLead, bulkDeleteLeads } from '@/lib/api';
import type { Lead, LeadsFilter, LeadStatus } from '@/types';

const STATUS_COLORS: Record<LeadStatus, string> = {
  New:       'bg-blue-100 text-blue-700',
  Contacted: 'bg-yellow-100 text-yellow-700',
  Converted: 'bg-green-100 text-green-700',
  Dead:      'bg-red-100 text-red-700',
};

const STATUSES: LeadStatus[] = ['New', 'Contacted', 'Converted', 'Dead'];

interface Props {
  filter: LeadsFilter;
  onFilterChange: (f: LeadsFilter) => void;
}

export default function LeadsTable({ filter, onFilterChange }: Props) {
  const qc = useQueryClient();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [editNotes, setEditNotes] = useState<{ id: string; value: string } | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['leads', filter],
    queryFn: () => getLeads(filter),
    placeholderData: prev => prev,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Lead> }) => updateLead(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['leads'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteLead,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['leads'] }); qc.invalidateQueries({ queryKey: ['stats'] }); },
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: bulkDeleteLeads,
    onSuccess: () => {
      setSelected(new Set());
      qc.invalidateQueries({ queryKey: ['leads'] });
      qc.invalidateQueries({ queryKey: ['stats'] });
    },
  });

  const toggleSelect = (id: string) => {
    setSelected(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s; });
  };

  const toggleSelectAll = () => {
    if (!data) return;
    if (selected.size === data.leads.length) setSelected(new Set());
    else setSelected(new Set(data.leads.map(l => l._id)));
  };

  const copyPhone = (phone: string, id: string) => {
    navigator.clipboard.writeText(phone);
    setCopied(id);
    setTimeout(() => setCopied(null), 1500);
  };

  const sortBy = (col: string) => {
    const isSame = filter.sort === col;
    onFilterChange({ ...filter, sort: col, order: isSame && filter.order === 'asc' ? 'desc' : 'asc', page: 1 });
  };

  const SortIcon = ({ col }: { col: string }) => {
    if (filter.sort !== col) return <span className="text-gray-300 ml-1">↕</span>;
    return <span className="text-blue-500 ml-1">{filter.order === 'asc' ? '↑' : '↓'}</span>;
  };

  const leads = data?.leads ?? [];
  const total = data?.total ?? 0;
  const pages = data?.pages ?? 1;
  const page  = filter.page ?? 1;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100">
      {/* Bulk actions bar */}
      {selected.size > 0 && (
        <div className="flex items-center gap-3 px-4 py-2 bg-blue-50 border-b border-blue-100 rounded-t-xl">
          <span className="text-sm text-blue-700 font-medium">{selected.size} selected</span>
          <button
            onClick={() => bulkDeleteMutation.mutate(Array.from(selected))}
            className="text-sm text-red-600 hover:text-red-700 font-medium"
          >
            Delete Selected
          </button>
          <button onClick={() => setSelected(new Set())} className="text-sm text-gray-500 hover:text-gray-700">
            Clear
          </button>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-4 py-3 w-8">
                <input type="checkbox" checked={selected.size === leads.length && leads.length > 0} onChange={toggleSelectAll} className="rounded" />
              </th>
              {[
                { label: 'Business', col: 'name' },
                { label: 'Phone',    col: 'phone' },
                { label: 'City',     col: 'city' },
                { label: 'Category', col: 'category' },
                { label: 'Source',   col: 'source' },
                { label: 'Status',   col: 'status' },
                { label: 'Scraped',  col: 'scrapedAt' },
                { label: 'Actions',  col: '' },
              ].map(({ label, col }) => (
                <th
                  key={label}
                  onClick={() => col && sortBy(col)}
                  className={`px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap ${col ? 'cursor-pointer hover:text-gray-800' : ''}`}
                >
                  {label}{col && <SortIcon col={col} />}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-50">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  {Array.from({ length: 9 }).map((_, j) => (
                    <td key={j} className="px-4 py-3"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>
                  ))}
                </tr>
              ))
            ) : leads.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-12 text-center text-gray-400">
                  No leads found. Start a scrape to collect leads.
                </td>
              </tr>
            ) : leads.map(lead => (
              <tr key={lead._id} className={`hover:bg-gray-50 transition-colors ${selected.has(lead._id) ? 'bg-blue-50' : ''}`}>
                <td className="px-4 py-3">
                  <input type="checkbox" checked={selected.has(lead._id)} onChange={() => toggleSelect(lead._id)} className="rounded" />
                </td>

                <td className="px-4 py-3">
                  <div className="font-medium text-gray-900 max-w-[200px] truncate" title={lead.name}>{lead.name}</div>
                  {lead.email && <div className="text-xs text-gray-400 truncate max-w-[200px]">{lead.email}</div>}
                </td>

                <td className="px-4 py-3 whitespace-nowrap">
                  {lead.phone ? (
                    <div className="flex items-center gap-1">
                      <span className="font-mono text-gray-700">{lead.phone}</span>
                      <button
                        onClick={() => copyPhone(lead.phone, lead._id)}
                        className="text-gray-400 hover:text-blue-500 transition-colors text-xs"
                        title="Copy phone"
                      >
                        {copied === lead._id ? '✓' : '⎘'}
                      </button>
                    </div>
                  ) : <span className="text-gray-300">—</span>}
                </td>

                <td className="px-4 py-3 text-gray-600 max-w-[120px] truncate">{lead.city}</td>
                <td className="px-4 py-3 text-gray-500 max-w-[120px] truncate">{lead.category || '—'}</td>

                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    lead.source === 'Justdial' ? 'bg-orange-100 text-orange-700' :
                    lead.source === 'Indiamart' ? 'bg-blue-100 text-blue-700' :
                    'bg-green-100 text-green-700'
                  }`}>
                    {lead.source}
                  </span>
                </td>

                <td className="px-4 py-3">
                  <select
                    value={lead.status}
                    onChange={e => updateMutation.mutate({ id: lead._id, data: { status: e.target.value as LeadStatus } })}
                    className={`text-xs px-2 py-1 rounded-full font-medium border-0 cursor-pointer focus:ring-2 focus:ring-blue-300 outline-none ${STATUS_COLORS[lead.status]}`}
                  >
                    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>

                <td className="px-4 py-3 text-gray-400 text-xs whitespace-nowrap">
                  {new Date(lead.scrapedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' })}
                </td>

                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setEditNotes({ id: lead._id, value: lead.notes || '' })}
                      className="text-gray-400 hover:text-blue-500 text-xs" title="Add note"
                    >
                      ✎
                    </button>
                    <button
                      onClick={() => { if (confirm(`Delete "${lead.name}"?`)) deleteMutation.mutate(lead._id); }}
                      className="text-gray-400 hover:text-red-500 text-xs" title="Delete lead"
                    >
                      ✕
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 text-sm text-gray-500">
        <span>{total} total leads</span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onFilterChange({ ...filter, page: Math.max(1, page - 1) })}
            disabled={page <= 1}
            className="px-3 py-1 border rounded-lg disabled:opacity-40 hover:bg-gray-50 transition-colors"
          >
            Prev
          </button>
          <span>Page {page} of {pages}</span>
          <button
            onClick={() => onFilterChange({ ...filter, page: Math.min(pages, page + 1) })}
            disabled={page >= pages}
            className="px-3 py-1 border rounded-lg disabled:opacity-40 hover:bg-gray-50 transition-colors"
          >
            Next
          </button>
        </div>
      </div>

      {/* Notes modal */}
      {editNotes && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setEditNotes(null)}>
          <div className="bg-white rounded-xl p-5 w-full max-w-md shadow-xl" onClick={e => e.stopPropagation()}>
            <h3 className="font-semibold text-gray-800 mb-3">Lead Notes</h3>
            <textarea
              value={editNotes.value}
              onChange={e => setEditNotes({ ...editNotes, value: e.target.value })}
              rows={5}
              placeholder="Add notes about this lead..."
              className="w-full border rounded-lg p-3 text-sm resize-none focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <div className="flex justify-end gap-2 mt-3">
              <button onClick={() => setEditNotes(null)} className="px-4 py-2 text-sm text-gray-600 border rounded-lg hover:bg-gray-50">Cancel</button>
              <button
                onClick={() => {
                  updateMutation.mutate({ id: editNotes.id, data: { notes: editNotes.value } });
                  setEditNotes(null);
                }}
                className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
