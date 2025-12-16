import apiClient from '../client';
import type { Presenca, PageResponse } from '../types';

export interface ListarPresencasParamsPaginated {
  alunoId?: string;
  aulaId?: string;
  presente?: boolean;
  page?: number;
  size?: number;
  paginated?: boolean;
}

export const presencaApi = {
  listar: async (alunoId?: string, aulaId?: string): Promise<Presenca[]> => {
    const params: Record<string, string> = {};
    if (alunoId) params.alunoId = alunoId;
    if (aulaId) params.aulaId = aulaId;
    const response = await apiClient.get<Presenca[]>('/presencas', { params });
    return response.data;
  },

  listarPaginated: async (params?: ListarPresencasParamsPaginated): Promise<PageResponse<Presenca>> => {
    const queryParams: Record<string, string> = {
      paginated: 'true',
      page: String(params?.page ?? 0),
      size: String(params?.size ?? 20),
    };
    if (params?.alunoId) queryParams.alunoId = params.alunoId;
    if (params?.aulaId) queryParams.aulaId = params.aulaId;
    if (params?.presente !== undefined) queryParams.presente = String(params.presente);
    
    const response = await apiClient.get<PageResponse<Presenca>>('/presencas', { params: queryParams });
    return response.data;
  },

  buscarPorId: async (id: string): Promise<Presenca> => {
    const response = await apiClient.get<Presenca>(`/presencas/${id}`);
    return response.data;
  },

  criar: async (data: Partial<Presenca>): Promise<Presenca> => {
    const response = await apiClient.post<Presenca>('/presencas', data);
    return response.data;
  },

  atualizar: async (id: string, data: Partial<Presenca>): Promise<Presenca> => {
    const response = await apiClient.put<Presenca>(`/presencas/${id}`, data);
    return response.data;
  },

  deletar: async (id: string): Promise<void> => {
    await apiClient.delete(`/presencas/${id}`);
  },

  listarPorAluno: async (alunoId: string): Promise<Presenca[]> => {
    const response = await apiClient.get<Presenca[]>(`/presencas/aluno/${alunoId}`);
    return response.data;
  },

  listarPorAula: async (aulaId: string): Promise<Presenca[]> => {
    const response = await apiClient.get<Presenca[]>(`/presencas/aula/${aulaId}`);
    return response.data;
  },

  registrarLote: async (presencas: Array<{ alunoId: string; aulaId: string; presente: boolean }>): Promise<Presenca[]> => {
    const response = await apiClient.post<Presenca[]>('/presencas/lote', presencas);
    return response.data;
  },

  contarFaltas: async (alunoId: string): Promise<number> => {
    const response = await apiClient.get<{ faltas: number }>(`/presencas/faltas/${alunoId}`);
    return response.data.faltas;
  },
};
