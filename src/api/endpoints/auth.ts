import apiClient from '../client';
import type { LoginRequest, LoginResponse, VerificarDispositivoRequest, TokenResponse } from '../types';

export const authApi = {
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>('/auth/login', data);
    return response.data;
  },

  verificarDispositivo: async (data: VerificarDispositivoRequest): Promise<TokenResponse> => {
    const response = await apiClient.post<TokenResponse>('/auth/verificar-dispositivo', data);
    return response.data;
  },

  refreshToken: async (token: string): Promise<TokenResponse> => {
    const response = await apiClient.post<TokenResponse>('/auth/refresh', { token });
    return response.data;
  },
};

