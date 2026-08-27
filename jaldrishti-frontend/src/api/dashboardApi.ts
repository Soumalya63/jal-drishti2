import { apiClient } from './client';
import { DashboardOverviewResponse } from '../types';

export const dashboardApi = {
  getOverview: async (): Promise<DashboardOverviewResponse> => {
    const response = await apiClient.get<DashboardOverviewResponse>('/dashboard/overview');
    return response.data;
  },
};
