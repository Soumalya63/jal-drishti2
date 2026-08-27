import { apiClient } from './client';
import { SatelliteAnalysisCreate, SatelliteAnalysisResponse } from '../types';

export const satelliteApi = {
  analyzeProject: async (projectId: number, data: SatelliteAnalysisCreate): Promise<SatelliteAnalysisResponse> => {
    const response = await apiClient.post<SatelliteAnalysisResponse>(`/satellite/projects/${projectId}/analyze`, data);
    return response.data;
  },

  getProjectSatelliteHistory: async (projectId: number): Promise<SatelliteAnalysisResponse[]> => {
    const response = await apiClient.get<SatelliteAnalysisResponse[]>(`/satellite/projects/${projectId}`);
    return response.data;
  },
};
