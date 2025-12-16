import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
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
  TablePagination,
  TextField,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import AppLayout from '../../components/layout/AppLayout';
import { turmasApi } from '../../api/endpoints/turmas';
import { modalidadesApi } from '../../api/endpoints/modalidades';

export default function TurmasListPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [ativoFilter, setAtivoFilter] = useState<string>('');
  const [nomeFilter, setNomeFilter] = useState<string>('');

  const { data: turmasData, isLoading } = useQuery({
    queryKey: ['turmas', page, rowsPerPage, ativoFilter, nomeFilter],
    queryFn: () => turmasApi.listarPaginated({
      ativo: ativoFilter ? ativoFilter === 'true' : undefined,
      nome: nomeFilter || undefined,
      page,
      size: rowsPerPage,
      paginated: true,
    }),
  });

  const { data: modalidades } = useQuery({
    queryKey: ['modalidades'],
    queryFn: () => modalidadesApi.listar(),
  });

  const getModalidadeNome = (modalidadeId: string) => {
    return modalidades?.find((m) => m.id === modalidadeId)?.nome || '-';
  };

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const turmas = turmasData?.content || [];
  const totalElements = turmasData?.totalElements || 0;

  return (
    <AppLayout>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Turmas</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/turmas/novo')}
        >
          Nova Turma
        </Button>
      </Box>

      <Paper sx={{ p: 2, mb: 3 }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <TextField
            label="Buscar por nome"
            variant="outlined"
            value={nomeFilter}
            onChange={(e) => {
              setNomeFilter(e.target.value);
              setPage(0);
            }}
            sx={{ flexGrow: 1, minWidth: { xs: '100%', sm: 250 } }}
            size="small"
          />
          <TextField
            select
            label="Status"
            value={ativoFilter}
            onChange={(e) => {
              setAtivoFilter(e.target.value);
              setPage(0);
            }}
            SelectProps={{ native: true }}
            sx={{ minWidth: { xs: '100%', sm: 150 } }}
            size="small"
          >
            <option value="">Todos</option>
            <option value="true">Ativas</option>
            <option value="false">Inativas</option>
          </TextField>
        </Box>
      </Paper>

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
                <TableCell>Modalidade</TableCell>
                <TableCell>Capacidade</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {turmas.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    <Typography variant="body2" color="text.secondary">
                      Nenhuma turma encontrada
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                turmas.map((turma) => (
                  <TableRow key={turma.id}>
                    <TableCell>{turma.nome}</TableCell>
                    <TableCell>{getModalidadeNome(turma.modalidadeId)}</TableCell>
                    <TableCell>{turma.capacidadeMaxima || '-'}</TableCell>
                    <TableCell>
                      <Chip
                        label={turma.ativo ? 'Ativa' : 'Inativa'}
                        color={turma.ativo ? 'success' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="right">
                      <IconButton
                        size="small"
                        onClick={() => navigate(`/turmas/${turma.id}/editar`)}
                      >
                        <EditIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          {turmasData && (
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
    </AppLayout>
  );
}
