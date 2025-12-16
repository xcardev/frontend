import apiClient from '../client';
import type { DashboardFinanceiro } from '../types';

export const dashboardApi = {
  obterDadosFinanceiros: async (inicio?: string, fim?: string): Promise<DashboardFinanceiro> => {
    const params: Record<string, string> = {};
    if (inicio) params.inicio = inicio;
    if (fim) params.fim = fim;
    const response = await apiClient.get<DashboardFinanceiro>('/dashboard/financeiro', { params });
    return response.data;
  },
};

