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
  Chip,
  TextField,
  MenuItem,
  TablePagination,
  CircularProgress,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import AppLayout from '../../components/layout/AppLayout';
import { presencaApi } from '../../api/endpoints/presenca';
import { alunosApi } from '../../api/endpoints/alunos';
import { aulasApi } from '../../api/endpoints/aulas';
import { formatDate, formatDateTime } from '../../utils/formatters';

export default function PresencaListPage() {
  const navigate = useNavigate();
  const [aulaId, setAulaId] = useState<string>('');
  const [alunoId, setAlunoId] = useState<string>('');
  const [presenteFilter, setPresenteFilter] = useState<string>('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [showAll, setShowAll] = useState(false);

  const { data: aulas } = useQuery({
    queryKey: ['aulas'],
    queryFn: () => aulasApi.listar(),
  });

  const { data: presencasData, isLoading } = useQuery({
    queryKey: ['presenca', aulaId, alunoId, presenteFilter, page, rowsPerPage, showAll],
    queryFn: () => {
      if (showAll) {
        return presencaApi.listarPaginated({
          aulaId: aulaId || undefined,
          alunoId: alunoId || undefined,
          presente: presenteFilter ? presenteFilter === 'true' : undefined,
          page,
          size: rowsPerPage,
          paginated: true,
        });
      } else if (aulaId) {
        return presencaApi.listarPaginated({
          aulaId,
          page,
          size: rowsPerPage,
          paginated: true,
        });
      }
      return Promise.resolve({ content: [], totalElements: 0, totalPages: 0, page: 0, size: 20, first: true, last: true });
    },
    enabled: showAll || !!aulaId,
  });

  const { data: presencasLegacy } = useQuery({
    queryKey: ['presenca-legacy', aulaId],
    queryFn: () => presencaApi.listarPorAula(aulaId),
    enabled: !!aulaId && !showAll,
  });

  const { data: alunos } = useQuery({
    queryKey: ['alunos'],
    queryFn: () => alunosApi.listar(),
  });

  const getAlunoNome = (alunoId: string) => {
    return alunos?.find((a) => a.id === alunoId)?.nome || '-';
  };

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const presencas = showAll ? (presencasData?.content || []) : (presencasLegacy || []);
  const totalElements = presencasData?.totalElements || presencas.length;

  return (
    <AppLayout>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Presença</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/presenca/registrar')}
        >
          Registrar Presença
        </Button>
      </Box>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}>
          <TextField
            select
            label="Selecionar Aula"
            value={aulaId}
            onChange={(e) => {
              setAulaId(e.target.value);
              setPage(0);
            }}
            sx={{ flexGrow: 1, minWidth: { xs: '100%', sm: 250 } }}
            size="small"
          >
            <MenuItem value="">Todas as aulas</MenuItem>
            {aulas?.map((aula) => (
              <MenuItem key={aula.id} value={aula.id}>
                {formatDate(aula.data)} - {aula.horaInicio || 'N/A'} às {aula.horaFim || 'N/A'}
              </MenuItem>
            ))}
          </TextField>
          {showAll && (
            <>
              <TextField
                select
                label="Aluno"
                value={alunoId}
                onChange={(e) => {
                  setAlunoId(e.target.value);
                  setPage(0);
                }}
                sx={{ flexGrow: 1, minWidth: { xs: '100%', sm: 200 } }}
                size="small"
              >
                <MenuItem value="">Todos os alunos</MenuItem>
                {alunos?.map((aluno) => (
                  <MenuItem key={aluno.id} value={aluno.id}>
                    {aluno.nome}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Status"
                value={presenteFilter}
                onChange={(e) => {
                  setPresenteFilter(e.target.value);
                  setPage(0);
                }}
                sx={{ minWidth: { xs: '100%', sm: 150 } }}
                size="small"
              >
                <MenuItem value="">Todos</MenuItem>
                <MenuItem value="true">Presente</MenuItem>
                <MenuItem value="false">Falta</MenuItem>
              </TextField>
            </>
          )}
        </Box>
        <Button
          variant="outlined"
          size="small"
          onClick={() => {
            setShowAll(!showAll);
            setPage(0);
          }}
        >
          {showAll ? 'Mostrar apenas por aula' : 'Mostrar todas as presenças'}
        </Button>
      </Paper>

      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      ) : (aulaId || showAll) && presencas ? (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Aluno</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Data Registro</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {presencas.map((presenca) => (
                <TableRow key={presenca.id}>
                  <TableCell>{getAlunoNome(presenca.alunoId)}</TableCell>
                  <TableCell>
                    <Chip
                      label={presenca.presente ? 'Presente' : 'Falta'}
                      color={presenca.presente ? 'success' : 'error'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>{formatDateTime(presenca.dataRegistro)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {showAll && presencasData && (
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
      ) : (
        <Paper sx={{ p: 3 }}>
          <Typography variant="body1" color="text.secondary" align="center">
            Selecione uma aula para visualizar as presenças
          </Typography>
        </Paper>
      )}
    </AppLayout>
  );
}
