import apiClient from '../client';

export interface BackupFileInfo {
  filename: string;
  sizeBytes: number;
  lastModified: string;
}

export interface BackupStatus {
  enabled: boolean;
  schedule: string;
  directory: string;
  latestBackup: BackupFileInfo | null;
}

export interface BackupExecutionResult {
  success: boolean;
  filename: string | null;
  message: string;
}

export const backupsApi = {
  status: async (): Promise<BackupStatus> => {
    const response = await apiClient.get<BackupStatus>('/backups/status');
    return response.data;
  },

  listar: async (): Promise<BackupFileInfo[]> => {
    const response = await apiClient.get<BackupFileInfo[]>('/backups');
    return response.data;
  },

  executar: async (): Promise<BackupExecutionResult> => {
    const response = await apiClient.post<BackupExecutionResult>('/backups/executar');
    return response.data;
  },

  download: async (filename: string): Promise<Blob> => {
    const safe = encodeURIComponent(filename);
    const response = await apiClient.get(`/backups/${safe}`, { responseType: 'blob' });
    return response.data;
  },
};

