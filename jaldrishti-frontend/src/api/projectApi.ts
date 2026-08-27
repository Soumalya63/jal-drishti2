import { apiClient } from './client';
import { Project, ProjectIntelligenceResponse } from '../types';

export const projectApi = {
  getProjects: async (params?: { watershed_id?: number; status_filter?: string; skip?: number; limit?: number }): Promise<Project[]> => {
    const response = await apiClient.get<Project[]>('/projects/', { params });
    return response.data;
  },

  getProject: async (id: number): Promise<Project> => {
    const response = await apiClient.get<Project>(`/projects/${id}`);
    return response.data;
  },

  getProjectIntelligence: async (id: number): Promise<ProjectIntelligenceResponse> => {
    const response = await apiClient.get<ProjectIntelligenceResponse>(`/projects/${id}/intelligence`);
    return response.data;
  },

  createProject: async (data: Partial<Project>): Promise<Project> => {
    const response = await apiClient.post<Project>('/projects/', data);
    return response.data;
  },
};
