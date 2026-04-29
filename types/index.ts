export type LeadStatus = 'New' | 'Contacted' | 'Converted' | 'Dead';
export type LeadSource = 'Justdial' | 'Indiamart' | 'Sulekha';

export interface Lead {
  _id: string;
  name: string;
  category: string;
  city: string;
  phone: string;
  email: string;
  address: string;
  website: string;
  rating: string;
  source: LeadSource;
  status: LeadStatus;
  keyword: string;
  notes: string;
  priority: boolean;
  scrapedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface LeadsResponse {
  leads: Lead[];
  total: number;
  page: number;
  pages: number;
}

export interface StatsData {
  total: number;
  new: number;
  contacted: number;
  converted: number;
  dead: number;
  thisWeek: number;
}

export interface ScrapeJob {
  _id: string;
  keyword: string;
  city: string;
  source: string;
  maxResults: number;
  found: number;
  saved: number;
  status: 'pending' | 'running' | 'done' | 'failed';
  startedAt?: string;
  completedAt?: string;
  error?: string;
  createdAt: string;
}

export interface ScrapeFormData {
  keyword: string;
  city: string;
  source: string;
  maxResults: number;
}

export interface LeadsFilter {
  status?: string;
  source?: string;
  city?: string;
  search?: string;
  page?: number;
  limit?: number;
  sort?: string;
  order?: 'asc' | 'desc';
}
