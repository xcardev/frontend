import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import BackupIcon from '@mui/icons-material/Backup';
import AppLayout from '../../components/layout/AppLayout';
import { backupsApi } from '../../api/endpoints/backups';
import { useSnackbar } from '../../components/common/SnackbarProvider';

function formatBytes(bytes: number) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, index);
  return `${value.toFixed(value >= 10 || index === 0 ? 0 : 1)} ${units[index]}`;
}

function formatDateTime(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('pt-BR');
}

export default function BackupsPage() {
  const { showSnackbar } = useSnackbar();
  const queryClient = useQueryClient();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const statusQuery = useQuery({
    queryKey: ['backups-status'],
    queryFn: backupsApi.status,
  });

  const listQuery = useQuery({
    queryKey: ['backups-list'],
    queryFn: backupsApi.listar,
  });

  const executarMutation = useMutation({
    mutationFn: backupsApi.executar,
    onSuccess: (result) => {
      if (result.success) {
        showSnackbar(result.message || 'Backup executado com sucesso', 'success');
      } else {
        showSnackbar(result.message || 'Falha ao executar backup', 'error');
      }
      queryClient.invalidateQueries({ queryKey: ['backups-status'] });
      queryClient.invalidateQueries({ queryKey: ['backups-list'] });
    },
    onError: () => showSnackbar('Falha ao executar backup', 'error'),
    onSettled: () => setConfirmOpen(false),
  });

  const backups = useMemo(() => listQuery.data ?? [], [listQuery.data]);

  const handleDownload = async (filename: string) => {
    try {
      const blob = await backupsApi.download(filename);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      showSnackbar('Download iniciado', 'success');
    } catch {
      showSnackbar('Erro ao baixar backup', 'error');
    }
  };

  return (
    <AppLayout>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
          Backups
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Gerencie backups do banco (executar, listar e baixar)
        </Typography>
      </Box>

      {(statusQuery.isLoading || listQuery.isLoading) && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      )}

      {(statusQuery.error || listQuery.error) && (
        <Alert severity="error" sx={{ mb: 3 }}>
          Erro ao carregar informações de backup
        </Alert>
      )}

      {statusQuery.data && (
        <Card variant="outlined" sx={{ mb: 3 }}>
          <CardContent>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ md: 'center' }}>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  Status
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {statusQuery.data.enabled ? 'Backup habilitado' : 'Backup desabilitado'}
                  {' • '}
                  Cron: {statusQuery.data.schedule}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Diretório: {statusQuery.data.directory}
                </Typography>
                {statusQuery.data.latestBackup ? (
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    Último backup: <b>{statusQuery.data.latestBackup.filename}</b> •{' '}
                    {formatDateTime(statusQuery.data.latestBackup.lastModified)} •{' '}
                    {formatBytes(statusQuery.data.latestBackup.sizeBytes)}
                  </Typography>
                ) : (
                  <Typography variant="body2" sx={{ mt: 1 }} color="text.secondary">
                    Nenhum backup encontrado ainda
                  </Typography>
                )}
              </Box>
              <Button
                variant="contained"
                startIcon={<BackupIcon />}
                onClick={() => setConfirmOpen(true)}
                disabled={executarMutation.isPending}
              >
                Executar backup agora
              </Button>
            </Stack>
          </CardContent>
        </Card>
      )}

      <Card variant="outlined">
        <CardContent>
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              Arquivos
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {backups.length} arquivo(s)
            </Typography>
          </Stack>
          <Divider sx={{ mb: 2 }} />

          {backups.length === 0 ? (
            <Alert severity="info">Nenhum arquivo de backup encontrado.</Alert>
          ) : (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Arquivo</TableCell>
                  <TableCell>Data</TableCell>
                  <TableCell align="right">Tamanho</TableCell>
                  <TableCell align="right">Ações</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {backups.map((b) => (
                  <TableRow key={b.filename} hover>
                    <TableCell sx={{ fontFamily: 'monospace' }}>{b.filename}</TableCell>
                    <TableCell>{formatDateTime(b.lastModified)}</TableCell>
                    <TableCell align="right">{formatBytes(b.sizeBytes)}</TableCell>
                    <TableCell align="right">
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<DownloadIcon />}
                        onClick={() => handleDownload(b.filename)}
                      >
                        Baixar
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Executar backup agora?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            A execução pode levar alguns segundos. Ao finalizar, um novo arquivo será criado no diretório de backups.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)} disabled={executarMutation.isPending}>
            Cancelar
          </Button>
          <Button
            variant="contained"
            onClick={() => executarMutation.mutate()}
            disabled={executarMutation.isPending}
          >
            {executarMutation.isPending ? 'Executando...' : 'Executar'}
          </Button>
        </DialogActions>
      </Dialog>
    </AppLayout>
  );
}

