import { useState, useMemo } from 'react';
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
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import AppLayout from '../../components/layout/AppLayout';
import { professoresApi } from '../../api/endpoints/professores';
import { formatPhone, formatDate } from '../../utils/formatters';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { useSnackbar } from '../../components/common/SnackbarProvider';
import Pagination from '../../components/common/Pagination';

export default function ProfessoresListPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { showSnackbar } = useSnackbar();
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('todos');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; professorId: string | null; professorNome: string }>({
    open: false,
    professorId: null,
    professorNome: '',
  });

  const { data: professores, isLoading } = useQuery({
    queryKey: ['professores'],
    queryFn: () => professoresApi.listar(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => professoresApi.excluir(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['professores'] });
      showSnackbar('Professor excluído com sucesso!', 'success');
      setDeleteDialog({ open: false, professorId: null, professorNome: '' });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.message || 'Erro ao excluir professor';
      showSnackbar(errorMessage, 'error');
    },
  });

  const filteredProfessores = useMemo(() => {
    if (!professores) return [];
    
    return professores.filter((professor) => {
      const matchesSearch = 
        professor.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
        professor.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        professor.telefone?.includes(searchTerm);
      
      const matchesStatus = 
        statusFilter === 'todos' || 
        (statusFilter === 'ativo' && professor.ativo) ||
        (statusFilter === 'inativo' && !professor.ativo);
      
      return matchesSearch && matchesStatus;
    });
  }, [professores, searchTerm, statusFilter]);

  const paginatedProfessores = useMemo(() => {
    const start = page * rowsPerPage;
    const end = start + rowsPerPage;
    return filteredProfessores.slice(start, end);
  }, [filteredProfessores, page, rowsPerPage]);

  const handleClearFilters = () => {
    setSearchTerm('');
    setStatusFilter('todos');
    setPage(0);
  };

  return (
    <AppLayout>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Professores</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/professores/novo')}
        >
          Novo Professor
        </Button>
      </Box>

      <Box sx={{ mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              placeholder="Buscar por nome, email ou telefone..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(0); // Reset page when searching
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <FormControl sx={{ minWidth: 150 }}>
                <InputLabel>Status</InputLabel>
                <Select
                  value={statusFilter}
                  label="Status"
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(0);
                  }}
                >
                  <MenuItem value="todos">Todos</MenuItem>
                  <MenuItem value="ativo">Ativo</MenuItem>
                  <MenuItem value="inativo">Inativo</MenuItem>
                </Select>
              </FormControl>
              <Button
                variant="outlined"
                startIcon={<ClearIcon />}
                onClick={handleClearFilters}
                disabled={searchTerm === '' && statusFilter === 'todos'}
              >
                Limpar
              </Button>
            </Box>
          </Grid>
        </Grid>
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
                <TableCell>Nome</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Telefone</TableCell>
                <TableCell>Data Admissão</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedProfessores.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    {filteredProfessores.length === 0 
                      ? 'Nenhum professor encontrado' 
                      : 'Nenhum resultado nesta página'}
                  </TableCell>
                </TableRow>
              ) : (
                paginatedProfessores.map((professor) => (
                  <TableRow key={professor.id}>
                    <TableCell>{professor.nome}</TableCell>
                    <TableCell>{professor.email || '-'}</TableCell>
                    <TableCell>
                      {professor.telefone ? formatPhone(professor.telefone) : '-'}
                    </TableCell>
                    <TableCell>{formatDate(professor.dataAdmissao)}</TableCell>
                    <TableCell>
                      <Chip
                        label={professor.ativo ? 'Ativo' : 'Inativo'}
                        color={professor.ativo ? 'success' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="right">
                      <IconButton
                        size="small"
                        onClick={() => navigate(`/professores/${professor.id}/editar`)}
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() =>
                          setDeleteDialog({
                            open: true,
                            professorId: professor.id,
                            professorNome: professor.nome,
                          })
                        }
                      >
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          <Pagination
            page={page}
            rowsPerPage={rowsPerPage}
            totalRows={filteredProfessores.length}
            onPageChange={setPage}
            onRowsPerPageChange={(newRowsPerPage) => {
              setRowsPerPage(newRowsPerPage);
              setPage(0);
            }}
          />
        </TableContainer>
      )}

      {filteredProfessores.length > 0 && (
        <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            Mostrando {paginatedProfessores.length} de {filteredProfessores.length} professor(es)
          </Typography>
        </Box>
      )}

      <ConfirmDialog
        open={deleteDialog.open}
        title="Confirmar exclusão"
        message={`Tem certeza que deseja excluir o professor "${deleteDialog.professorNome}"?`}
        onConfirm={() => {
          if (deleteDialog.professorId) {
            deleteMutation.mutate(deleteDialog.professorId);
          }
        }}
        onCancel={() => setDeleteDialog({ open: false, professorId: null, professorNome: '' })}
      />
    </AppLayout>
  );
}
