import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Box,
  Button,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  CircularProgress,
  Chip,
  useTheme,
  alpha,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AppLayout from '../../components/layout/AppLayout';
import { planosApi } from '../../api/endpoints/planos';
import { formatCurrency } from '../../utils/formatters';
import ConfirmDialog from '../../components/common/ConfirmDialog';

export default function PlanosListPage() {
  const theme = useTheme();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; planoId: string | null; planoNome: string }>({
    open: false,
    planoId: null,
    planoNome: '',
  });

  const { data: planos, isLoading } = useQuery({
    queryKey: ['planos'],
    queryFn: () => planosApi.listar(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => planosApi.excluir(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['planos'] });
      setDeleteDialog({ open: false, planoId: null, planoNome: '' });
    },
  });

  return (
    <AppLayout>
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
              Planos
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Gerencie os planos disponíveis
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/planos/novo')}
            sx={{ minWidth: { xs: '100%', sm: 'auto' } }}
          >
            Novo Plano
          </Button>
        </Box>
      </Box>

      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer 
          component={Paper}
          elevation={1}
          sx={{ borderRadius: 2, overflow: 'hidden' }}
        >
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: alpha(theme.palette.primary.main, 0.08) }}>
                <TableCell sx={{ fontWeight: 600 }}>Nome</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Valor</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Desconto</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Recorrência</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                <TableCell align="right" sx={{ fontWeight: 600 }}>Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {planos && planos.length > 0 ? (
                planos.map((plano) => (
                  <TableRow 
                    key={plano.id}
                    sx={{
                      '&:hover': { bgcolor: 'action.hover' },
                      transition: 'background-color 0.2s',
                    }}
                  >
                    <TableCell sx={{ fontWeight: 500 }}>{plano.nome}</TableCell>
                    <TableCell sx={{ fontWeight: 500 }}>
                      {formatCurrency(plano.valor)}
                    </TableCell>
                    <TableCell>
                      {plano.desconto ? (
                        <Chip 
                          label={`${plano.desconto}%`} 
                          size="small" 
                          color="success"
                          sx={{ fontWeight: 500 }}
                        />
                      ) : (
                        '-'
                      )}
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={plano.recorrência} 
                        size="small" 
                        variant="outlined"
                        sx={{ fontWeight: 500 }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={plano.ativo ? 'Ativo' : 'Inativo'}
                        color={plano.ativo ? 'success' : 'default'}
                        size="small"
                        sx={{ fontWeight: 500 }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end' }}>
                        <IconButton
                          size="small"
                          onClick={() => navigate(`/planos/${plano.id}/editar`)}
                          sx={{ color: 'primary.main' }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() =>
                            setDeleteDialog({ open: true, planoId: plano.id, planoNome: plano.nome })
                          }
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                    <Typography variant="body2" color="text.secondary">
                      Nenhum plano encontrado
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <ConfirmDialog
        open={deleteDialog.open}
        title="Excluir Plano"
        message={`Tem certeza que deseja excluir o plano "${deleteDialog.planoNome}"? Esta ação não pode ser desfeita.`}
        onConfirm={() => {
          if (deleteDialog.planoId) {
            deleteMutation.mutate(deleteDialog.planoId);
          }
        }}
        onCancel={() => setDeleteDialog({ open: false, planoId: null, planoNome: '' })}
        confirmText="Excluir"
        cancelText="Cancelar"
      />
    </AppLayout>
  );
}
