import apiClient from '../client';

export interface Aniversariante {
  id: string;
  nome: string;
  dataNascimento: string;
  idade: number;
  telefone?: string;
  diaAniversario: number;
}

export const relatoriosApi = {
  listarAniversariantes: async (mes?: number): Promise<Aniversariante[]> => {
    const params = mes !== undefined ? { mes } : {};
    const response = await apiClient.get<Aniversariante[]>('/relatorios/aniversariantes', { params });
    return response.data;
  },
};

