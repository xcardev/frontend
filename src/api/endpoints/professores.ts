import apiClient from '../client';

export interface Professor {
  id: string;
  nome: string;
  dataNascimento: string;
  telefone?: string;
  email?: string;
  dataAdmissao: string;
  numeroMatricula?: string;
  instagram?: string;
  observacoes?: string;
  ativo: boolean;
  dataCriacao?: string;
  dataAtualizacao?: string;
}

export interface CriarProfessorRequest {
  nome: string;
  dataNascimento: string;
  telefone?: string;
  email?: string;
  dataAdmissao: string;
  numeroMatricula?: string;
  instagram?: string;
  observacoes?: string;
  ativo?: boolean;
}

export const professoresApi = {
  listar: async (ativo?: boolean): Promise<Professor[]> => {
    const params = ativo !== undefined ? { ativo } : {};
    const response = await apiClient.get<Professor[]>('/professores', { params });
    return response.data;
  },

  buscarPorId: async (id: string): Promise<Professor> => {
    const response = await apiClient.get<Professor>(`/professores/${id}`);
    return response.data;
  },

  criar: async (data: CriarProfessorRequest): Promise<Professor> => {
    const response = await apiClient.post<Professor>('/professores', data);
    return response.data;
  },

  atualizar: async (id: string, data: CriarProfessorRequest): Promise<Professor> => {
    const response = await apiClient.put<Professor>(`/professores/${id}`, data);
    return response.data;
  },

  excluir: async (id: string): Promise<void> => {
    await apiClient.delete(`/professores/${id}`);
  },
};

