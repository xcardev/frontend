import apiClient from '../client';
import type { Modalidade } from '../types';

export const modalidadesApi = {
  listar: async (): Promise<Modalidade[]> => {
    const response = await apiClient.get<Modalidade[]>('/modalidades');
    return response.data;
  },

  buscarPorId: async (id: string): Promise<Modalidade> => {
    const response = await apiClient.get<Modalidade>(`/modalidades/${id}`);
    return response.data;
  },

  criar: async (data: Partial<Modalidade>): Promise<Modalidade> => {
    const response = await apiClient.post<Modalidade>('/modalidades', data);
    return response.data;
  },

  atualizar: async (id: string, data: Partial<Modalidade>): Promise<Modalidade> => {
    const response = await apiClient.put<Modalidade>(`/modalidades/${id}`, data);
    return response.data;
  },
};

