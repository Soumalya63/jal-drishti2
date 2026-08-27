import { apiClient } from './client';
import { AlertResponse } from '../types';

export const alertApi = {
  getAlerts: async (unresolvedOnly = true): Promise<AlertResponse[]> => {
    const response = await apiClient.get<AlertResponse[]>('/alerts/', {
      params: { unresolved_only: unresolvedOnly },
    });
    return response.data;
  },

  resolveAlert: async (alertId: number): Promise<AlertResponse> => {
    const response = await apiClient.put<AlertResponse>(`/alerts/${alertId}/resolve`);
    return response.data;
  },
};
