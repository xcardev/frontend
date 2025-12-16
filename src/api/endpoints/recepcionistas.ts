import apiClient from '../client';
import type { Recepcionista } from '../types';

export const recepcionistasApi = {
  listar: async (apenasAtivos?: boolean): Promise<Recepcionista[]> => {
    const params = apenasAtivos ? { apenasAtivos: 'true' } : {};
    const response = await apiClient.get<Recepcionista[]>('/recepcionistas', { params });
    return response.data;
  },

  buscarPorId: async (id: string): Promise<Recepcionista> => {
    const response = await apiClient.get<Recepcionista>(`/recepcionistas/${id}`);
    return response.data;
  },

  criar: async (data: Partial<Recepcionista>): Promise<Recepcionista> => {
    const response = await apiClient.post<Recepcionista>('/recepcionistas', data);
    return response.data;
  },

  atualizar: async (id: string, data: Partial<Recepcionista>): Promise<Recepcionista> => {
    const response = await apiClient.put<Recepcionista>(`/recepcionistas/${id}`, data);
    return response.data;
  },

  excluir: async (id: string): Promise<void> => {
    await apiClient.delete(`/recepcionistas/${id}`);
  },
};

