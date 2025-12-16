import apiClient from '../client';

export interface CategoriaReceita {
  id: string;
  nome: string;
  descricao?: string;
  ativo: boolean;
  dataCriacao?: string;
  dataAtualizacao?: string;
}

export interface CategoriaDespesa {
  id: string;
  nome: string;
  descricao?: string;
  ativo: boolean;
  dataCriacao?: string;
  dataAtualizacao?: string;
}

export interface FormaPagamento {
  id: string;
  nome: string;
  descricao?: string;
  ativo: boolean;
  dataCriacao?: string;
  dataAtualizacao?: string;
}

export interface CriarCategoriaRequest {
  nome: string;
  descricao?: string;
  ativo?: boolean;
}

export const categoriasReceitaApi = {
  listar: async (ativo?: boolean): Promise<CategoriaReceita[]> => {
    const params = ativo !== undefined ? { ativo } : {};
    const response = await apiClient.get<CategoriaReceita[]>('/categorias-receita', { params });
    return response.data;
  },

  criar: async (data: CriarCategoriaRequest): Promise<CategoriaReceita> => {
    const response = await apiClient.post<CategoriaReceita>('/categorias-receita', data);
    return response.data;
  },
};

export const categoriasDespesaApi = {
  listar: async (ativo?: boolean): Promise<CategoriaDespesa[]> => {
    const params = ativo !== undefined ? { ativo } : {};
    const response = await apiClient.get<CategoriaDespesa[]>('/categorias-despesa', { params });
    return response.data;
  },

  criar: async (data: CriarCategoriaRequest): Promise<CategoriaDespesa> => {
    const response = await apiClient.post<CategoriaDespesa>('/categorias-despesa', data);
    return response.data;
  },
};

export const formasPagamentoApi = {
  listar: async (ativo?: boolean): Promise<FormaPagamento[]> => {
    const params = ativo !== undefined ? { ativo } : {};
    const response = await apiClient.get<FormaPagamento[]>('/formas-pagamento', { params });
    return response.data;
  },

  criar: async (data: CriarCategoriaRequest): Promise<FormaPagamento> => {
    const response = await apiClient.post<FormaPagamento>('/formas-pagamento', data);
    return response.data;
  },
};

