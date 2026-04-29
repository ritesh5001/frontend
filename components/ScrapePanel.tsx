'use client';

import { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { useQueryClient } from '@tanstack/react-query';
import { startScrape, getScrapeStatus } from '@/lib/api';
import type { ScrapeFormData, ScrapeJob } from '@/types';

const SOURCES = ['justdial', 'indiamart', 'sulekha', 'all'];
const MAX_OPTIONS = [25, 50, 100, 200];

export default function ScrapePanel() {
  const { register, handleSubmit, formState: { errors } } = useForm<ScrapeFormData>({
    defaultValues: { source: 'justdial', maxResults: 50 },
  });

  const [job, setJob] = useState<ScrapeJob | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const qc = useQueryClient();

  const stopPolling = () => {
    if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; }
  };

  useEffect(() => {
    if (job && (job.status === 'done' || job.status === 'failed')) {
      stopPolling();
      qc.invalidateQueries({ queryKey: ['leads'] });
      qc.invalidateQueries({ queryKey: ['stats'] });
    }
    return stopPolling;
  }, [job?.status]);

  const onSubmit = async (data: ScrapeFormData) => {
    setLoading(true);
    setError('');
    setJob(null);
    try {
      const { jobId } = await startScrape(data);
      pollRef.current = setInterval(async () => {
        const status = await getScrapeStatus(jobId);
        setJob(status);
      }, 2000);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to start scrape');
    } finally {
      setLoading(false);
    }
  };

  const progressPct = job?.status === 'done' ? 100 : job?.status === 'running' ? 60 : job?.status === 'failed' ? 100 : 0;
  const progressColor = job?.status === 'failed' ? 'bg-red-500' : job?.status === 'done' ? 'bg-green-500' : 'bg-blue-500';

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-6">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Scrape New Leads</h2>

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-xs text-gray-500 font-medium">Keyword *</label>
          <input
            {...register('keyword', { required: 'Required' })}
            placeholder="e.g. restaurant"
            className="border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
          />
          {errors.keyword && <span className="text-red-500 text-xs">{errors.keyword.message}</span>}
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs text-gray-500 font-medium">City *</label>
          <input
            {...register('city', { required: 'Required' })}
            placeholder="e.g. Mumbai"
            className="border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
          />
          {errors.city && <span className="text-red-500 text-xs">{errors.city.message}</span>}
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs text-gray-500 font-medium">Source</label>
          <select {...register('source')} className="border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none capitalize">
            {SOURCES.map(s => <option key={s} value={s} className="capitalize">{s === 'all' ? 'All Sources' : s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs text-gray-500 font-medium">Max Results</label>
          <select {...register('maxResults', { valueAsNumber: true })} className="border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none">
            {MAX_OPTIONS.map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>

        <div className="flex flex-col justify-end">
          <button
            type="submit"
            disabled={loading || job?.status === 'running' || job?.status === 'pending'}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold rounded-lg px-4 py-2 text-sm transition-colors"
          >
            {loading || job?.status === 'running' ? 'Scraping...' : 'Scrape Now'}
          </button>
        </div>
      </form>

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      {job && (
        <div className="mt-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm text-gray-600 capitalize">
              {job.status === 'running' ? 'Scraping in progress...' :
               job.status === 'done'    ? `Done — ${job.saved} new leads saved (${job.found} found)` :
               job.status === 'failed'  ? `Failed: ${job.error}` : 'Starting...'}
            </span>
            <span className="text-xs text-gray-400">{progressPct}%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div className={`${progressColor} h-2 rounded-full transition-all duration-500`} style={{ width: `${progressPct}%` }} />
          </div>
        </div>
      )}
    </div>
  );
}
