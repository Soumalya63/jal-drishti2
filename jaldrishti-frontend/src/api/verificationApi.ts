import { apiClient } from './client';
import { VerificationResponse } from '../types';

export const verificationApi = {
  verifyProject: async (
    projectId: number,
    ndviChange?: number,
    waterChangePercent?: number
  ): Promise<VerificationResponse> => {
    const params: Record<string, number> = {};
    if (ndviChange !== undefined && ndviChange !== null) params.ndvi_change = ndviChange;
    if (waterChangePercent !== undefined && waterChangePercent !== null) params.water_change_percent = waterChangePercent;

    const response = await apiClient.post<VerificationResponse>(`/verification/project/${projectId}`, null, {
      params,
    });
    return response.data;
  },

  getVerificationHistory: async (projectId: number): Promise<VerificationResponse[]> => {
    const response = await apiClient.get<VerificationResponse[]>(`/verification/project/${projectId}/history`);
    return response.data;
  },
};
