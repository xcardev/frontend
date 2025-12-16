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
import WarningIcon from '@mui/icons-material/Warning';
import AppLayout from '../../components/layout/AppLayout';
import { pagamentosApi } from '../../api/endpoints/pagamentos';
import { alunosApi } from '../../api/endpoints/alunos';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { STATUS_PAGAMENTO } from '../../utils/constants';
import { isAfter, parseISO } from 'date-fns';

export default function PagamentosListPage() {
  const theme = useTheme();
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [alunoFilter, setAlunoFilter] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const { data: pagamentos, isLoading } = useQuery({
    queryKey: ['pagamentos', statusFilter],
    queryFn: () => pagamentosApi.listar(statusFilter || undefined),
  });

  const { data: alunos } = useQuery({
    queryKey: ['alunos'],
    queryFn: () => alunosApi.listar(),
  });

  const getAlunoNome = (alunoId: string) => {
    return alunos?.find((a) => a.id === alunoId)?.nome || '-';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PAGO':
        return 'success';
      case 'PENDENTE':
        return 'warning';
      case 'CANCELADO':
        return 'error';
      default:
        return 'default';
    }
  };

  const isVencido = (dataVencimento: string, status: string) => {
    if (status === 'PAGO' || status === 'CANCELADO') return false;
    return isAfter(new Date(), parseISO(dataVencimento));
  };

  const filteredPagamentos = pagamentos?.filter((pagamento) => {
    const matchAluno = !alunoFilter || pagamento.alunoId === alunoFilter;
    const alunoNome = getAlunoNome(pagamento.alunoId).toLowerCase();
    const matchSearch = !searchTerm || alunoNome.includes(searchTerm.toLowerCase());
    return matchAluno && matchSearch;
  });

  return (
    <AppLayout>
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
              Pagamentos
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Gerencie os pagamentos dos alunos
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/pagamentos/novo')}
            sx={{ minWidth: { xs: '100%', sm: 'auto' } }}
          >
            Novo Pagamento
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
              {Object.values(STATUS_PAGAMENTO).map((status) => (
                <MenuItem key={status} value={status}>
                  {status}
                </MenuItem>
              ))}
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
                <TableCell sx={{ fontWeight: 600 }}>Valor</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Vencimento</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Pagamento</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Método</TableCell>
                <TableCell align="right" sx={{ fontWeight: 600 }}>Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredPagamentos && filteredPagamentos.length > 0 ? (
                filteredPagamentos.map((pagamento) => {
                  const vencido = isVencido(pagamento.dataVencimento, pagamento.status);
                  return (
                    <TableRow
                      key={pagamento.id}
                      sx={{
                        bgcolor: vencido ? alpha(theme.palette.error.main, 0.08) : 'transparent',
                        '&:hover': { 
                          bgcolor: vencido 
                            ? alpha(theme.palette.error.main, 0.12) 
                            : 'action.hover' 
                        },
                        transition: 'background-color 0.2s',
                      }}
                    >
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {vencido && <WarningIcon color="error" fontSize="small" />}
                          {getAlunoNome(pagamento.alunoId)}
                        </Box>
                      </TableCell>
                      <TableCell sx={{ fontWeight: 500 }}>
                        {formatCurrency(pagamento.valor)}
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                          {formatDate(pagamento.dataVencimento)}
                          {vencido && (
                            <Chip label="Vencido" color="error" size="small" sx={{ fontSize: '0.7rem' }} />
                          )}
                        </Box>
                      </TableCell>
                      <TableCell>
                        {pagamento.dataPagamento ? formatDate(pagamento.dataPagamento) : '-'}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={pagamento.status}
                          color={getStatusColor(pagamento.status) as any}
                          size="small"
                          sx={{ fontWeight: 500 }}
                        />
                      </TableCell>
                      <TableCell>{pagamento.metodo.replace('_', ' ')}</TableCell>
                      <TableCell align="right">
                        <IconButton
                          size="small"
                          onClick={() => navigate(`/pagamentos/${pagamento.id}/editar`)}
                          sx={{ color: 'primary.main' }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                    <Typography variant="body2" color="text.secondary">
                      Nenhum pagamento encontrado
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
