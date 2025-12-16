import apiClient from '../client';
import type { AgendaEvento } from '../types';

export const agendaApi = {
  obterEventos: async (inicio?: string, fim?: string): Promise<AgendaEvento[]> => {
    const params: Record<string, string> = {};
    if (inicio) params.inicio = inicio;
    if (fim) params.fim = fim;
    const response = await apiClient.get<AgendaEvento[]>('/agenda/eventos', { params });
    return response.data;
  },
};

