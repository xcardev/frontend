import apiClient from '../client';
import type { Aula } from '../types';

export interface ListarAulasParams {
  turmaId?: string;
  inicio?: string; // formato YYYY-MM-DD
  fim?: string; // formato YYYY-MM-DD
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface ListarAulasParamsPaginated extends ListarAulasParams {
  page?: number;
  size?: number;
  paginated?: boolean;
  status?: string;
}

export const aulasApi = {
  listar: async (params?: ListarAulasParams): Promise<Aula[]> => {
    const queryParams: Record<string, string> = {};
    if (params?.turmaId) queryParams.turmaId = params.turmaId;
    if (params?.inicio) queryParams.inicio = params.inicio;
    if (params?.fim) queryParams.fim = params.fim;
    
    const response = await apiClient.get<Aula[]>('/aulas', { params: queryParams });
    return response.data;
  },

  listarPaginated: async (params?: ListarAulasParamsPaginated): Promise<PageResponse<Aula>> => {
    const queryParams: Record<string, string> = {
      paginated: 'true',
      page: String(params?.page ?? 0),
      size: String(params?.size ?? 20),
    };
    if (params?.turmaId) queryParams.turmaId = params.turmaId;
    if (params?.inicio) queryParams.inicio = params.inicio;
    if (params?.fim) queryParams.fim = params.fim;
    if (params?.status) queryParams.status = params.status;
    
    const response = await apiClient.get<PageResponse<Aula>>('/aulas', { params: queryParams });
    return response.data;
  },

  buscarPorId: async (id: string): Promise<Aula> => {
    const response = await apiClient.get<Aula>(`/aulas/${id}`);
    return response.data;
  },

  criar: async (data: Partial<Aula>): Promise<Aula> => {
    const response = await apiClient.post<Aula>('/aulas', data);
    return response.data;
  },

  atualizar: async (id: string, data: Partial<Aula>): Promise<Aula> => {
    const response = await apiClient.put<Aula>(`/aulas/${id}`, data);
    return response.data;
  },

  deletar: async (id: string): Promise<void> => {
    await apiClient.delete(`/aulas/${id}`);
  },
};

