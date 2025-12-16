import apiClient from '../client';

export const comunicacaoApi = {
  enviarResposta: async (telefone: string, mensagem: string): Promise<void> => {
    await apiClient.post('/comunicacao/enviar-resposta', null, {
      params: { telefone, mensagem },
    });
  },

  enviarTemplate: async (
    telefone: string,
    templateName: string,
    parametros?: Record<string, string>
  ): Promise<void> => {
    await apiClient.post('/comunicacao/enviar-template', parametros || {}, {
      params: { telefone, templateName },
    });
  },

  filtrarInadimplentes: async (): Promise<string[]> => {
    const response = await apiClient.get<string[]>('/comunicacao/filtrar/inadimplentes');
    return response.data;
  },

  filtrarAvaliacoesPendentes: async (): Promise<string[]> => {
    const response = await apiClient.get<string[]>('/comunicacao/filtrar/avaliacoes-pendentes');
    return response.data;
  },

  filtrarFaltasExcessivas: async (): Promise<string[]> => {
    const response = await apiClient.get<string[]>('/comunicacao/filtrar/faltas-excessivas');
    return response.data;
  },
};


