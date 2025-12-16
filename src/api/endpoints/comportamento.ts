import apiClient from '../client';
import type { AvaliacaoComportamental, PageResponse } from '../types';

export interface ListarComportamentoParamsPaginated {
  alunoId?: string;
  modalidadeId?: string;
  mes?: number;
  ano?: number;
  page?: number;
  size?: number;
  paginated?: boolean;
}

export const comportamentoApi = {
  listar: async (modalidadeId?: string): Promise<AvaliacaoComportamental[]> => {
    const params = modalidadeId ? { modalidadeId } : {};
    const response = await apiClient.get<AvaliacaoComportamental[]>('/comportamento', { params });
    return response.data;
  },

  listarPaginated: async (params?: ListarComportamentoParamsPaginated): Promise<PageResponse<AvaliacaoComportamental>> => {
    const queryParams: Record<string, string> = {
      paginated: 'true',
      page: String(params?.page ?? 0),
      size: String(params?.size ?? 20),
    };
    if (params?.alunoId) queryParams.alunoId = params.alunoId;
    if (params?.modalidadeId) queryParams.modalidadeId = params.modalidadeId;
    if (params?.mes) queryParams.mes = String(params.mes);
    if (params?.ano) queryParams.ano = String(params.ano);
    
    const response = await apiClient.get<PageResponse<AvaliacaoComportamental>>('/comportamento', { params: queryParams });
    return response.data;
  },

  avaliar: async (data: Partial<AvaliacaoComportamental>): Promise<AvaliacaoComportamental> => {
    const response = await apiClient.post<AvaliacaoComportamental>('/comportamento/avaliar', data);
    return response.data;
  },

  buscarHistorico: async (alunoId: string): Promise<AvaliacaoComportamental[]> => {
    const response = await apiClient.get<AvaliacaoComportamental[]>(`/comportamento/historico/${alunoId}`);
    return response.data;
  },

  buscarPorId: async (id: string): Promise<AvaliacaoComportamental> => {
    const response = await apiClient.get<AvaliacaoComportamental>(`/comportamento/${id}`);
    return response.data;
  },

  atualizar: async (id: string, data: Partial<AvaliacaoComportamental>): Promise<AvaliacaoComportamental> => {
    const response = await apiClient.put<AvaliacaoComportamental>(`/comportamento/${id}`, data);
    return response.data;
  },

  deletar: async (id: string): Promise<void> => {
    await apiClient.delete(`/comportamento/${id}`);
  },
};

