import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Box,
  Button,
  TextField,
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
  InputAdornment,
  useTheme,
  alpha,
  TablePagination,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DeleteIcon from '@mui/icons-material/Delete';
import SearchIcon from '@mui/icons-material/Search';
import AppLayout from '../../components/layout/AppLayout';
import { alunosApi } from '../../api/endpoints/alunos';
import { formatPhone, formatDate } from '../../utils/formatters';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { useSnackbar } from '../../components/common/SnackbarProvider';

export default function AlunosListPage() {
  const theme = useTheme();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { showSnackbar } = useSnackbar();
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; alunoId: string | null; alunoNome: string }>({
    open: false,
    alunoId: null,
    alunoNome: '',
  });

  const { data: alunosData, isLoading } = useQuery({
    queryKey: ['alunos', statusFilter, searchTerm, page, rowsPerPage],
    queryFn: () => alunosApi.listarPaginated({
      status: statusFilter || undefined,
      nome: searchTerm || undefined,
      page,
      size: rowsPerPage,
      paginated: true,
    }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => alunosApi.excluir(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alunos'] });
      showSnackbar('Aluno excluído com sucesso!', 'success');
      setDeleteDialog({ open: false, alunoId: null, alunoNome: '' });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.message || 'Erro ao excluir aluno';
      showSnackbar(errorMessage, 'error');
    },
  });

  const alunos = alunosData?.content || [];
  const totalElements = alunosData?.totalElements || 0;

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setPage(0); // Reset to first page when searching
  };

  return (
    <AppLayout>
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
              Alunos
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Gerencie os alunos do sistema
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/alunos/novo')}
            sx={{ minWidth: { xs: '100%', sm: 'auto' } }}
          >
            Novo Aluno
          </Button>
        </Box>

        <Paper 
          elevation={1}
          sx={{ 
            p: 2, 
            mb: 3,
            borderRadius: 2,
          }}
        >
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <TextField
              label="Buscar"
              variant="outlined"
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
              sx={{ flexGrow: 1, minWidth: { xs: '100%', sm: 250 } }}
              size="small"
            />
            <TextField
              select
              label="Status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(0); // Reset page when filtering
              }}
              SelectProps={{ native: true }}
              sx={{ minWidth: { xs: '100%', sm: 150 } }}
              size="small"
            >
              <option value="">Todos</option>
              <option value="ATIVO">Ativo</option>
              <option value="INATIVO">Inativo</option>
            </TextField>
          </Box>
        </Paper>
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
                <TableCell sx={{ fontWeight: 600 }}>Telefone</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Email</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Data de Criação</TableCell>
                <TableCell align="right" sx={{ fontWeight: 600 }}>Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {alunos.length > 0 ? (
                alunos.map((aluno) => (
                  <TableRow 
                    key={aluno.id}
                    sx={{
                      '&:hover': { bgcolor: 'action.hover' },
                      transition: 'background-color 0.2s',
                    }}
                  >
                    <TableCell>{aluno.nome}</TableCell>
                    <TableCell>{aluno.telefone ? formatPhone(aluno.telefone) : '-'}</TableCell>
                    <TableCell>{aluno.email || '-'}</TableCell>
                    <TableCell>
                      <Chip
                        label={aluno.status}
                        size="small"
                        color={aluno.status === 'ATIVO' ? 'success' : 'default'}
                        sx={{ fontWeight: 500 }}
                      />
                    </TableCell>
                    <TableCell>{formatDate(aluno.dataCriacao)}</TableCell>
                    <TableCell align="right">
                      <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end' }}>
                        <IconButton
                          size="small"
                          onClick={() => navigate(`/alunos/${aluno.id}`)}
                          sx={{ color: 'primary.main' }}
                        >
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => navigate(`/alunos/${aluno.id}/editar`)}
                          sx={{ color: 'primary.main' }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() =>
                            setDeleteDialog({ open: true, alunoId: aluno.id, alunoNome: aluno.nome })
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
                      Nenhum aluno encontrado
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          {alunosData && (
            <TablePagination
              component="div"
              count={totalElements}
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
        title="Excluir Aluno"
        message={`Tem certeza que deseja excluir o aluno "${deleteDialog.alunoNome}"? Esta ação não pode ser desfeita.`}
        onConfirm={() => {
          if (deleteDialog.alunoId) {
            deleteMutation.mutate(deleteDialog.alunoId);
          }
        }}
        onCancel={() => setDeleteDialog({ open: false, alunoId: null, alunoNome: '' })}
        confirmText="Excluir"
        cancelText="Cancelar"
      />
    </AppLayout>
  );
}
