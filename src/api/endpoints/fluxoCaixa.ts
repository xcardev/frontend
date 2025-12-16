import apiClient from '../client';

export interface FluxoCaixaDiario {
  saldoPorDia: Array<{
    data: string;
    receitas: number;
    despesas: number;
    saldo: number;
  }>;
  saldoAcumuladoMensal: number;
  saldoAcumuladoAnual: number;
}

export const fluxoCaixaApi = {
  obterDiario: async (dataInicio?: string, dataFim?: string): Promise<FluxoCaixaDiario> => {
    const params: Record<string, string> = {};
    if (dataInicio) params.dataInicio = dataInicio;
    if (dataFim) params.dataFim = dataFim;
    const response = await apiClient.get<FluxoCaixaDiario>('/fluxo-caixa/diario', { params });
    return response.data;
  },
};

