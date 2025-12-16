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
  TextField,
  MenuItem,
  InputAdornment,
  useTheme,
  alpha,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import SearchIcon from '@mui/icons-material/Search';
import AppLayout from '../../components/layout/AppLayout';
import { matriculasApi } from '../../api/endpoints/matriculas';
import { alunosApi } from '../../api/endpoints/alunos';
import { planosApi } from '../../api/endpoints/planos';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function MatriculasListPage() {
  const theme = useTheme();
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [alunoFilter, setAlunoFilter] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const { data: matriculas, isLoading } = useQuery({
    queryKey: ['matriculas'],
    queryFn: () => matriculasApi.listar(),
  });

  const { data: alunos } = useQuery({
    queryKey: ['alunos'],
    queryFn: () => alunosApi.listar(),
  });

  const { data: planos } = useQuery({
    queryKey: ['planos'],
    queryFn: () => planosApi.listar(),
  });

  const getAlunoNome = (alunoId: string) => {
    return alunos?.find((a) => a.id === alunoId)?.nome || '-';
  };

  const getPlanoNome = (planoId: string) => {
    const plano = planos?.find((p) => p.id === planoId);
    return plano ? `${plano.nome} (${plano.recorrência})` : '-';
  };

  const filteredMatriculas = matriculas?.filter((matricula) => {
    const matchStatus = !statusFilter || (statusFilter === 'ativa' && matricula.ativo) || (statusFilter === 'inativa' && !matricula.ativo);
    const matchAluno = !alunoFilter || matricula.alunoId === alunoFilter;
    const alunoNome = getAlunoNome(matricula.alunoId).toLowerCase();
    const matchSearch = !searchTerm || alunoNome.includes(searchTerm.toLowerCase());
    return matchStatus && matchAluno && matchSearch;
  });

  return (
    <AppLayout>
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
              Matrículas
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Gerencie as matrículas dos alunos
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/matriculas/novo')}
            sx={{ minWidth: { xs: '100%', sm: 'auto' } }}
          >
            Nova Matrícula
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
              placeholder="Buscar por aluno..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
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
              label="Filtrar por Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              sx={{ minWidth: { xs: '100%', sm: 180 } }}
              size="small"
            >
              <MenuItem value="">Todos</MenuItem>
              <MenuItem value="ativa">Ativas</MenuItem>
              <MenuItem value="inativa">Inativas</MenuItem>
            </TextField>
            <TextField
              select
              label="Filtrar por Aluno"
              value={alunoFilter}
              onChange={(e) => setAlunoFilter(e.target.value)}
              sx={{ minWidth: { xs: '100%', sm: 200 } }}
              size="small"
            >
              <MenuItem value="">Todos os alunos</MenuItem>
              {alunos?.map((aluno) => (
                <MenuItem key={aluno.id} value={aluno.id}>
                  {aluno.nome}
                </MenuItem>
              ))}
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
                <TableCell sx={{ fontWeight: 600 }}>Aluno</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Plano</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Valor Final</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Data Início</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Data Fim</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                <TableCell align="right" sx={{ fontWeight: 600 }}>Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredMatriculas && filteredMatriculas.length > 0 ? (
                filteredMatriculas.map((matricula) => (
                  <TableRow 
                    key={matricula.id}
                    sx={{
                      '&:hover': { bgcolor: 'action.hover' },
                      transition: 'background-color 0.2s',
                    }}
                  >
                    <TableCell>{getAlunoNome(matricula.alunoId)}</TableCell>
                    <TableCell>{getPlanoNome(matricula.planoId)}</TableCell>
                    <TableCell sx={{ fontWeight: 500 }}>
                      {formatCurrency(matricula.valorFinal)}
                    </TableCell>
                    <TableCell>{formatDate(matricula.dataInicio)}</TableCell>
                    <TableCell>{matricula.dataFim ? formatDate(matricula.dataFim) : '-'}</TableCell>
                    <TableCell>
                      <Chip
                        label={matricula.ativo ? 'Ativa' : 'Inativa'}
                        color={matricula.ativo ? 'success' : 'default'}
                        size="small"
                        sx={{ fontWeight: 500 }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <IconButton
                        size="small"
                        onClick={() => navigate(`/matriculas/${matricula.id}/editar`)}
                        sx={{ color: 'primary.main' }}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                    <Typography variant="body2" color="text.secondary">
                      Nenhuma matrícula encontrada
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </AppLayout>
  );
}
