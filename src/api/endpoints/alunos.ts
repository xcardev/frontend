import apiClient from '../client';
import type { Aluno, CriarAlunoRequest, PageResponse } from '../types';

export interface ListarAlunosParamsPaginated {
  status?: string;
  nome?: string;
  modalidadeId?: string;
  page?: number;
  size?: number;
  paginated?: boolean;
}

export const alunosApi = {
  listar: async (status?: string): Promise<Aluno[]> => {
    const params = status ? { status } : {};
    const response = await apiClient.get<Aluno[]>('/alunos', { params });
    return response.data;
  },

  listarPaginated: async (params?: ListarAlunosParamsPaginated): Promise<PageResponse<Aluno>> => {
    const queryParams: Record<string, string> = {
      paginated: 'true',
      page: String(params?.page ?? 0),
      size: String(params?.size ?? 20),
    };
    if (params?.status) queryParams.status = params.status;
    if (params?.nome) queryParams.nome = params.nome;
    if (params?.modalidadeId) queryParams.modalidadeId = params.modalidadeId;
    
    const response = await apiClient.get<PageResponse<Aluno>>('/alunos', { params: queryParams });
    return response.data;
  },

  buscarPorId: async (id: string): Promise<Aluno> => {
    const response = await apiClient.get<Aluno>(`/alunos/${id}`);
    return response.data;
  },

  criar: async (data: CriarAlunoRequest): Promise<Aluno> => {
    const response = await apiClient.post<Aluno>('/alunos', data);
    return response.data;
  },

  atualizar: async (id: string, data: CriarAlunoRequest): Promise<Aluno> => {
    const response = await apiClient.put<Aluno>(`/alunos/${id}`, data);
    return response.data;
  },

  excluir: async (id: string): Promise<void> => {
    await apiClient.delete(`/alunos/${id}`);
  },
};

