import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Box,
  Typography,
  Paper,
  CircularProgress,
  TextField,
  Button,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import AppLayout from '../../components/layout/AppLayout';
import { fluxoCaixaApi } from '../../api/endpoints/fluxoCaixa';
import { formatCurrency, formatDate } from '../../utils/formatters';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';

export default function FluxoCaixaDiarioPage() {
  const [dataInicio, setDataInicio] = useState<string>(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]
  );
  const [dataFim, setDataFim] = useState<string>(
    new Date().toISOString().split('T')[0]
  );

  const { data: fluxoCaixa, isLoading } = useQuery({
    queryKey: ['fluxoCaixa', dataInicio, dataFim],
    queryFn: () => fluxoCaixaApi.obterDiario(dataInicio, dataFim),
  });

  const handleFiltrar = () => {
    // A query será refeita automaticamente quando dataInicio ou dataFim mudarem
  };

  return (
    <AppLayout>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ mb: 2 }}>
          Fluxo de Caixa Diário
        </Typography>

        <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
          <TextField
            label="Data Início"
            type="date"
            value={dataInicio}
            onChange={(e) => setDataInicio(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            label="Data Fim"
            type="date"
            value={dataFim}
            onChange={(e) => setDataFim(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
          <Button variant="contained" onClick={handleFiltrar}>
            Filtrar
          </Button>
        </Box>
      </Box>

      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <TrendingUpIcon color="success" />
                    <Typography variant="h6">Saldo Mensal</Typography>
                  </Box>
                  <Typography
                    variant="h4"
                    sx={{ mt: 1, color: (fluxoCaixa?.saldoAcumuladoMensal || 0) >= 0 ? 'success.main' : 'error.main' }}
                  >
                    {formatCurrency(fluxoCaixa?.saldoAcumuladoMensal || 0)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={4}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <AccountBalanceIcon color="primary" />
                    <Typography variant="h6">Saldo Anual</Typography>
                  </Box>
                  <Typography
                    variant="h4"
                    sx={{ mt: 1, color: (fluxoCaixa?.saldoAcumuladoAnual || 0) >= 0 ? 'success.main' : 'error.main' }}
                  >
                    {formatCurrency(fluxoCaixa?.saldoAcumuladoAnual || 0)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Data</TableCell>
                  <TableCell align="right">Receitas</TableCell>
                  <TableCell align="right">Despesas</TableCell>
                  <TableCell align="right">Saldo do Dia</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {fluxoCaixa?.saldoPorDia?.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center">
                      Nenhum dado encontrado para o período selecionado
                    </TableCell>
                  </TableRow>
                ) : (
                  fluxoCaixa?.saldoPorDia?.map((dia, index) => (
                    <TableRow key={index}>
                      <TableCell>{formatDate(dia.data)}</TableCell>
                      <TableCell align="right" sx={{ color: 'success.main' }}>
                        {formatCurrency(dia.receitas)}
                      </TableCell>
                      <TableCell align="right" sx={{ color: 'error.main' }}>
                        {formatCurrency(dia.despesas)}
                      </TableCell>
                      <TableCell
                        align="right"
                        sx={{ color: dia.saldo >= 0 ? 'success.main' : 'error.main', fontWeight: 'bold' }}
                      >
                        {formatCurrency(dia.saldo)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )}
    </AppLayout>
  );
}
