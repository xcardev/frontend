import apiClient from '../client';
import type { Despesa } from '../types';

export const despesasApi = {
  listar: async (): Promise<Despesa[]> => {
    const response = await apiClient.get<Despesa[]>('/despesas');
    return response.data;
  },

  buscarPorId: async (id: string): Promise<Despesa> => {
    const response = await apiClient.get<Despesa>(`/despesas/${id}`);
    return response.data;
  },

  criar: async (data: Partial<Despesa>): Promise<Despesa> => {
    const response = await apiClient.post<Despesa>('/despesas', data);
    return response.data;
  },

  atualizar: async (id: string, data: Partial<Despesa>): Promise<Despesa> => {
    const response = await apiClient.put<Despesa>(`/despesas/${id}`, data);
    return response.data;
  },

  uploadComprovante: async (id: string, file: File): Promise<void> => {
    const formData = new FormData();
    formData.append('file', file);
    await apiClient.post(`/despesas/${id}/comprovante`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  downloadComprovante: async (filename: string): Promise<Blob> => {
    const response = await apiClient.get(`/despesas/comprovante/${filename}`, {
      responseType: 'blob',
    });
    return response.data;
  },
};

