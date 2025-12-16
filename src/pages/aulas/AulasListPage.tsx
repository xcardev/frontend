import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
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
  CircularProgress,
  IconButton,
  TablePagination,
} from '@mui/material';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { useSnackbar } from '../../components/common/SnackbarProvider';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AppLayout from '../../components/layout/AppLayout';
import { aulasApi } from '../../api/endpoints/aulas';
import { turmasApi } from '../../api/endpoints/turmas';
import { formatDate } from '../../utils/formatters';

export default function AulasListPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { showSnackbar } = useSnackbar();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; aulaId: string | null }>({
    open: false,
    aulaId: null,
  });

  const { data: aulasData, isLoading } = useQuery({
    queryKey: ['aulas', page, rowsPerPage],
    queryFn: () => aulasApi.listarPaginated({ page, size: rowsPerPage, paginated: true }),
  });

  const { data: turmas } = useQuery({
    queryKey: ['turmas'],
    queryFn: () => turmasApi.listar(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => aulasApi.deletar(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['aulas'] });
      showSnackbar('Aula excluída com sucesso!', 'success');
      setDeleteDialog({ open: false, aulaId: null });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.message || 'Erro ao excluir aula';
      showSnackbar(errorMessage, 'error');
    },
  });

  const getTurmaNome = (turmaId: string) => {
    return turmas?.find((t) => t.id === turmaId)?.nome || '-';
  };

  const formatHorario = (aula: any) => {
    if (aula.horaInicio && aula.horaFim) {
      return `${aula.horaInicio} - ${aula.horaFim}`;
    }
    return '-';
  };

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const aulas = aulasData?.content || [];

  return (
    <AppLayout>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Aulas</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/aulas/novo')}
        >
          Nova Aula
        </Button>
      </Box>

      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Turma</TableCell>
                <TableCell>Data</TableCell>
                <TableCell>Horário</TableCell>
                <TableCell>Conteúdo</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {aulas.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    <Typography variant="body2" color="text.secondary">
                      Nenhuma aula encontrada
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                aulas.map((aula) => (
                  <TableRow key={aula.id}>
                    <TableCell>{getTurmaNome(aula.turmaId)}</TableCell>
                    <TableCell>{formatDate(aula.data)}</TableCell>
                    <TableCell>{formatHorario(aula)}</TableCell>
                    <TableCell>{aula.conteudo || '-'}</TableCell>
                    <TableCell>{aula.status || 'AGENDADA'}</TableCell>
                    <TableCell align="right">
                      <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end' }}>
                        <IconButton
                          size="small"
                          onClick={() => navigate(`/aulas/${aula.id}/editar`)}
                          sx={{ color: 'primary.main' }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => setDeleteDialog({ open: true, aulaId: aula.id })}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          {aulasData && (
            <TablePagination
              component="div"
              count={aulasData.totalElements}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              rowsPerPageOptions={[10, 20, 50, 100]}
              labelRowsPerPage="Linhas por página:"
              labelDisplayedRows={({ from, to, count }) =>
                `${from}-${to} de ${count !== -1 ? count : `mais de ${to}`}`
              }
            />
          )}
        </TableContainer>
      )}

      <ConfirmDialog
        open={deleteDialog.open}
        title="Excluir Aula"
        message="Tem certeza que deseja excluir esta aula? Esta ação não pode ser desfeita."
        onConfirm={() => {
          if (deleteDialog.aulaId) {
            deleteMutation.mutate(deleteDialog.aulaId);
          }
        }}
        onCancel={() => setDeleteDialog({ open: false, aulaId: null })}
        confirmText="Excluir"
        cancelText="Cancelar"
      />
    </AppLayout>
  );
}

