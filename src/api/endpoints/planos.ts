import apiClient from '../client';
import type { Plano } from '../types';

export const planosApi = {
  listar: async (apenasAtivos?: boolean): Promise<Plano[]> => {
    const params = apenasAtivos ? { apenasAtivos: 'true' } : {};
    const response = await apiClient.get<Plano[]>('/planos', { params });
    return response.data;
  },

  buscarPorId: async (id: string): Promise<Plano> => {
    const response = await apiClient.get<Plano>(`/planos/${id}`);
    return response.data;
  },

  criar: async (data: Partial<Plano>): Promise<Plano> => {
    const response = await apiClient.post<Plano>('/planos', data);
    return response.data;
  },

  atualizar: async (id: string, data: Partial<Plano>): Promise<Plano> => {
    const response = await apiClient.put<Plano>(`/planos/${id}`, data);
    return response.data;
  },

  excluir: async (id: string): Promise<void> => {
    await apiClient.delete(`/planos/${id}`);
  },
};

