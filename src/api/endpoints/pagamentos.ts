import apiClient from '../client';
import type { Pagamento } from '../types';

export const pagamentosApi = {
  listar: async (status?: string, alunoId?: string): Promise<Pagamento[]> => {
    const params: Record<string, string> = {};
    if (status) params.status = status;
    if (alunoId) params.alunoId = alunoId;
    const response = await apiClient.get<Pagamento[]>('/pagamentos', { params });
    return response.data;
  },

  buscarPorId: async (id: string): Promise<Pagamento> => {
    const response = await apiClient.get<Pagamento>(`/pagamentos/${id}`);
    return response.data;
  },

  buscarPorAluno: async (alunoId: string): Promise<Pagamento[]> => {
    const response = await apiClient.get<Pagamento[]>(`/pagamentos/aluno/${alunoId}`);
    return response.data;
  },

  criar: async (data: Partial<Pagamento>): Promise<Pagamento> => {
    const response = await apiClient.post<Pagamento>('/pagamentos', data);
    return response.data;
  },

  atualizar: async (id: string, data: Partial<Pagamento>): Promise<Pagamento> => {
    const response = await apiClient.put<Pagamento>(`/pagamentos/${id}`, data);
    return response.data;
  },

  uploadComprovante: async (id: string, file: File): Promise<void> => {
    const formData = new FormData();
    formData.append('file', file);
    await apiClient.post(`/pagamentos/${id}/comprovante`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  downloadComprovante: async (filename: string): Promise<Blob> => {
    const response = await apiClient.get(`/pagamentos/comprovante/${filename}`, {
      responseType: 'blob',
    });
    return response.data;
  },

  listarInadimplentes: async (): Promise<Pagamento[]> => {
    const response = await apiClient.get<Pagamento[]>('/pagamentos/inadimplentes');
    return response.data;
  },
};

