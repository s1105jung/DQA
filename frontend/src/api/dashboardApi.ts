import axios from 'axios';

export interface KPI {
  title: string;
  value: string;
  change: number;
  changeLabel: string;
}

export interface RequestTrend {
  day: string;
  requests: number;
  errors: number;
}

export interface ErrorByService {
  service: string;
  '4xx': number;
  '5xx': number;
}

export interface TrafficData {
  hour: string;
  inbound: number;
  outbound: number;
}

export interface LogLevel {
  level: string;
  count: number;
}

export interface RecentError {
  timestamp: string;
  service: string;
  level: string;
  message: string;
}

export const dashboardApi = {
  async fetchKPIs(): Promise<KPI[]> {
    const { data } = await axios.get<KPI[]>('/api/v1/dashboard/kpis/');
    return data;
  },

  async fetchRequestTrends(days: number = 7): Promise<RequestTrend[]> {
    const { data } = await axios.get<RequestTrend[]>('/api/v1/dashboard/request-trends/', {
      params: { days },
    });
    return data;
  },

  async fetchErrorsByService(): Promise<ErrorByService[]> {
    const { data } = await axios.get<ErrorByService[]>('/api/v1/dashboard/errors-by-service/');
    return data;
  },

  async fetchTrafficVolume(): Promise<TrafficData[]> {
    const { data } = await axios.get<TrafficData[]>('/api/v1/dashboard/traffic-volume/');
    return data;
  },

  async fetchLogLevelDistribution(): Promise<LogLevel[]> {
    const { data } = await axios.get<LogLevel[]>('/api/v1/dashboard/log-distribution/');
    return data;
  },

  async fetchRecentErrors(): Promise<RecentError[]> {
    const { data } = await axios.get<RecentError[]>('/api/v1/dashboard/recent-errors/');
    return data;
  },
};
