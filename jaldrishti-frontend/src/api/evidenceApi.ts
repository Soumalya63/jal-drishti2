import { apiClient } from './client';
import { EvidenceResponse } from '../types';

export const evidenceApi = {
  uploadEvidence: async (formData: FormData): Promise<EvidenceResponse> => {
    const response = await apiClient.post<EvidenceResponse>('/evidence/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getProjectEvidence: async (projectId: number): Promise<EvidenceResponse[]> => {
    const response = await apiClient.get<EvidenceResponse[]>(`/evidence/project/${projectId}`);
    return response.data;
  },

  getEvidence: async (id: number): Promise<EvidenceResponse> => {
    const response = await apiClient.get<EvidenceResponse>(`/evidence/${id}`);
    return response.data;
  },
};
