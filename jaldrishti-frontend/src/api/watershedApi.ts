import { apiClient } from './client';
import { Watershed, WatershedHealthResponse } from '../types';

export const watershedApi = {
  getWatersheds: async (skip = 0, limit = 100): Promise<Watershed[]> => {
    const response = await apiClient.get<Watershed[]>('/watersheds/', {
      params: { skip, limit },
    });
    return response.data;
  },

  getWatershed: async (id: number): Promise<Watershed> => {
    const response = await apiClient.get<Watershed>(`/watersheds/${id}`);
    return response.data;
  },

  getWatershedHealth: async (id: number): Promise<WatershedHealthResponse> => {
    const response = await apiClient.get<WatershedHealthResponse>(`/watersheds/${id}/health`);
    return response.data;
  },

  createWatershed: async (data: Partial<Watershed>): Promise<Watershed> => {
    const response = await apiClient.post<Watershed>('/watersheds/', data);
    return response.data;
  },
};
