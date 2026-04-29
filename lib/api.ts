import axios from 'axios';
import type { Lead, LeadsResponse, StatsData, ScrapeJob, ScrapeFormData, LeadsFilter } from '@/types';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000',
});

// Leads
export const getLeads = (filter: LeadsFilter = {}): Promise<LeadsResponse> =>
  api.get('/api/leads', { params: filter }).then(r => r.data);

export const getStats = (): Promise<StatsData> =>
  api.get('/api/leads/stats').then(r => r.data);

export const getLead = (id: string): Promise<Lead> =>
  api.get(`/api/leads/${id}`).then(r => r.data);

export const updateLead = (id: string, data: Partial<Pick<Lead, 'status' | 'notes' | 'priority'>>): Promise<Lead> =>
  api.patch(`/api/leads/${id}`, data).then(r => r.data);

export const deleteLead = (id: string): Promise<void> =>
  api.delete(`/api/leads/${id}`).then(r => r.data);

export const bulkDeleteLeads = (ids: string[]): Promise<{ deleted: number }> =>
  api.delete('/api/leads/bulk', { data: { ids } }).then(r => r.data);

// Scrape
export const startScrape = (data: ScrapeFormData): Promise<{ jobId: string; bullJobId: string }> =>
  api.post('/api/scrape/start', data).then(r => r.data);

export const getScrapeStatus = (jobId: string): Promise<ScrapeJob> =>
  api.get(`/api/scrape/status/${jobId}`).then(r => r.data);

export const getScrapeHistory = (): Promise<ScrapeJob[]> =>
  api.get('/api/scrape/history').then(r => r.data);

export const cancelScrapeJob = (jobId: string): Promise<void> =>
  api.delete(`/api/scrape/${jobId}`).then(r => r.data);

// Export
export const buildExportUrl = (filter: Omit<LeadsFilter, 'page' | 'limit' | 'sort' | 'order'> = {}): string => {
  const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
  const params = new URLSearchParams();
  if (filter.status) params.set('status', filter.status);
  if (filter.source) params.set('source', filter.source);
  if (filter.city)   params.set('city', filter.city);
  return `${base}/api/export/csv?${params.toString()}`;
};
