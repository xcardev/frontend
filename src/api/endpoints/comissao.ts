import apiClient from '../client';
import type { Comissao } from '../types';

export const comissaoApi = {
  listarMensal: async (mes: number, ano: number): Promise<Comissao[]> => {
    const response = await apiClient.get<Comissao[]>('/comissoes/mensal', {
      params: { mes, ano },
    });
    return response.data;
  },

  listarPorRecepcionista: async (
    recepcionistaId: string,
    mes: number,
    ano: number
  ): Promise<Comissao[]> => {
    const response = await apiClient.get<Comissao[]>(
      `/comissoes/recepcionista/${recepcionistaId}`,
      {
        params: { mes, ano },
      }
    );
    return response.data;
  },

  marcarComoPaga: async (id: string): Promise<Comissao> => {
    const response = await apiClient.put<Comissao>(`/comissoes/${id}/pagar`);
    return response.data;
  },
};

