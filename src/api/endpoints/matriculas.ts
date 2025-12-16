import apiClient from '../client';
import type { Matricula } from '../types';

export const matriculasApi = {
  listar: async (): Promise<Matricula[]> => {
    const response = await apiClient.get<Matricula[]>('/matriculas');
    return response.data;
  },

  buscarPorId: async (id: string): Promise<Matricula> => {
    const response = await apiClient.get<Matricula>(`/matriculas/${id}`);
    return response.data;
  },

  buscarPorAluno: async (alunoId: string): Promise<Matricula[]> => {
    const response = await apiClient.get<Matricula[]>(`/matriculas/aluno/${alunoId}`);
    return response.data;
  },

  criar: async (data: Partial<Matricula>): Promise<Matricula> => {
    const response = await apiClient.post<Matricula>('/matriculas', data);
    return response.data;
  },

  atualizar: async (id: string, data: Partial<Matricula>): Promise<Matricula> => {
    const response = await apiClient.put<Matricula>(`/matriculas/${id}`, data);
    return response.data;
  },
};

