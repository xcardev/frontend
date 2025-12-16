import apiClient from '../client';
import type { Turma, PageResponse } from '../types';

export interface ListarTurmasParamsPaginated {
  ativo?: boolean;
  modalidadeId?: string;
  nome?: string;
  page?: number;
  size?: number;
  paginated?: boolean;
}

export const turmasApi = {
  listar: async (apenasAtivas?: boolean): Promise<Turma[]> => {
    const params = apenasAtivas ? { apenasAtivas: 'true' } : {};
    const response = await apiClient.get<Turma[]>('/turmas', { params });
    return response.data;
  },

  listarPaginated: async (params?: ListarTurmasParamsPaginated): Promise<PageResponse<Turma>> => {
    const queryParams: Record<string, string> = {
      paginated: 'true',
      page: String(params?.page ?? 0),
      size: String(params?.size ?? 20),
    };
    if (params?.ativo !== undefined) queryParams.ativo = String(params.ativo);
    if (params?.modalidadeId) queryParams.modalidadeId = params.modalidadeId;
    if (params?.nome) queryParams.nome = params.nome;
    
    const response = await apiClient.get<PageResponse<Turma>>('/turmas', { params: queryParams });
    return response.data;
  },

  buscarPorId: async (id: string): Promise<Turma> => {
    const response = await apiClient.get<Turma>(`/turmas/${id}`);
    return response.data;
  },

  criar: async (data: Partial<Turma>): Promise<Turma> => {
    const response = await apiClient.post<Turma>('/turmas', data);
    return response.data;
  },

  atualizar: async (id: string, data: Partial<Turma>): Promise<Turma> => {
    const response = await apiClient.put<Turma>(`/turmas/${id}`, data);
    return response.data;
  },

  deletar: async (id: string): Promise<void> => {
    await apiClient.delete(`/turmas/${id}`);
  },
};

