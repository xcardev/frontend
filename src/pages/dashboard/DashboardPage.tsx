import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  CircularProgress,
  Paper,
  Alert,
  useTheme,
  Divider,
} from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import WarningIcon from '@mui/icons-material/Warning';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import Grid from '@mui/material/GridLegacy';
import AppLayout from '../../components/layout/AppLayout';
import { dashboardApi } from '../../api/endpoints/dashboard';
import { pagamentosApi } from '../../api/endpoints/pagamentos';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import LineChart from '../../components/charts/LineChart';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import StatCard from '../../components/dashboard/StatCard';
import QuickActions from '../../components/navigation/QuickActions';
import AlertCard from '../../components/dashboard/AlertCard';

export default function DashboardPage() {
  const theme = useTheme();
  const [inicio, setInicio] = useState<string>(format(startOfMonth(new Date()), 'yyyy-MM-dd'));
  const [fim, setFim] = useState<string>(format(endOfMonth(new Date()), 'yyyy-MM-dd'));

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['dashboard', inicio, fim],
    queryFn: () => dashboardApi.obterDadosFinanceiros(inicio, fim),
  });

  const { data: inadimplentes } = useQuery({
    queryKey: ['pagamentos-inadimplentes'],
    queryFn: () => pagamentosApi.listarInadimplentes(),
  });

  const handleFiltrar = () => {
    refetch();
  };

  const dadosInadimplencia = inadimplentes?.map((pag) => ({
    aluno: pag.alunoId.substring(0, 8),
    valor: pag.valor,
    vencimento: formatDate(pag.dataVencimento),
  })) || [];

  const totalInadimplencia = inadimplentes?.length || 0;

  return (
    <AppLayout>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 700, mb: 1 }}>
          Dashboard
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Visão geral financeira e operacional do sistema
        </Typography>
      </Box>

      {/* Ações Rápidas */}
      <Box sx={{ mb: 4 }}>
        <QuickActions />
      </Box>

      <Divider sx={{ my: 4 }} />

      {/* Alertas */}
      {totalInadimplencia > 0 && (
        <Box sx={{ mb: 3 }}>
          <AlertCard
            severity="warning"
            title="Inadimplência Detectada"
            message={`Existem ${totalInadimplencia} pagamento(s) em atraso. Total: ${formatCurrency(data?.inadimplencia?.valor || 0)}`}
            actionLabel="Ver Pagamentos"
            actionPath="/pagamentos?status=ATRASADO"
            icon={<WarningIcon />}
          />
        </Box>
      )}

      {/* Filtros de Período */}
      <Paper 
        elevation={1}
        sx={{ 
          p: 3, 
          mb: 4,
          bgcolor: 'background.paper',
          borderRadius: 2,
        }}
      >
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
          <TextField
            label="Data Início"
            type="date"
            value={inicio}
            onChange={(e) => setInicio(e.target.value)}
            InputLabelProps={{ shrink: true }}
            size="small"
            sx={{ minWidth: { xs: '100%', sm: 180 } }}
          />
          <TextField
            label="Data Fim"
            type="date"
            value={fim}
            onChange={(e) => setFim(e.target.value)}
            InputLabelProps={{ shrink: true }}
            size="small"
            sx={{ minWidth: { xs: '100%', sm: 180 } }}
          />
          <Button 
            variant="contained" 
            onClick={handleFiltrar}
            sx={{ minWidth: { xs: '100%', sm: 'auto' } }}
          >
            Filtrar
          </Button>
        </Box>
      </Paper>

      {isLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          Erro ao carregar dados do dashboard
        </Alert>
      )}

      {data && (
        <>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
            Resumo Financeiro
          </Typography>
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={6} md={4} lg={2}>
              <StatCard
                title="Receitas"
                value={formatCurrency(data.receitas)}
                icon={<TrendingUpIcon sx={{ fontSize: 28, color: theme.palette.success.main }} />}
                color={theme.palette.success.main}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={4} lg={2}>
              <StatCard
                title="Despesas"
                value={formatCurrency(data.despesas)}
                icon={<TrendingDownIcon sx={{ fontSize: 28, color: theme.palette.error.main }} />}
                color={theme.palette.error.main}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={4} lg={2}>
              <StatCard
                title="Fluxo de Caixa"
                value={formatCurrency(data.fluxoCaixa)}
                icon={<AccountBalanceIcon sx={{ fontSize: 28, color: data.fluxoCaixa >= 0 ? theme.palette.success.main : theme.palette.error.main }} />}
                color={data.fluxoCaixa >= 0 ? theme.palette.success.main : theme.palette.error.main}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={4} lg={2}>
              <StatCard
                title="Inadimplência"
                value={data.inadimplencia.quantidade.toString()}
                subtitle={formatCurrency(data.inadimplencia.valor)}
                icon={<WarningIcon sx={{ fontSize: 28, color: theme.palette.warning.main }} />}
                color={theme.palette.warning.main}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={4} lg={2}>
              <StatCard
                title="Comissões"
                value={formatCurrency(data.comissoes)}
                icon={<AttachMoneyIcon sx={{ fontSize: 28, color: theme.palette.primary.main }} />}
                color={theme.palette.primary.main}
              />
            </Grid>
          </Grid>

          {data.linhaTempo && data.linhaTempo.length > 0 && (
            <Grid item xs={12} sx={{ mb: 3 }}>
              <Paper 
                elevation={2}
                sx={{ 
                  p: 3,
                  borderRadius: 2,
                }}
              >
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
                  Linha do Tempo - Receitas e Despesas
                </Typography>
                <LineChart
                  data={data.linhaTempo.map((item) => ({
                    periodo: `${item.mes}/${item.ano}`,
                    receitas: item.receitas,
                    despesas: item.despesas,
                  }))}
                  dataKey="periodo"
                  lines={[
                    { key: 'receitas', name: 'Receitas', color: theme.palette.success.main },
                    { key: 'despesas', name: 'Despesas', color: theme.palette.error.main },
                  ]}
                  height={400}
                />
              </Paper>
            </Grid>
          )}

          {dadosInadimplencia.length > 0 && (
            <Grid item xs={12}>
              <Paper 
                elevation={2}
                sx={{ 
                  p: 3,
                  borderRadius: 2,
                }}
              >
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
                  Gráfico de Inadimplência
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={dadosInadimplencia}>
                    <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
                    <XAxis 
                      dataKey="vencimento" 
                      tick={{ fill: theme.palette.text.secondary }}
                      stroke={theme.palette.divider}
                    />
                    <YAxis 
                      tick={{ fill: theme.palette.text.secondary }}
                      stroke={theme.palette.divider}
                    />
                    <Tooltip 
                      formatter={(value: number) => formatCurrency(value)}
                      contentStyle={{
                        backgroundColor: theme.palette.background.paper,
                        border: `1px solid ${theme.palette.divider}`,
                        borderRadius: theme.shape.borderRadius,
                      }}
                    />
                    <Legend />
                    <Bar 
                      dataKey="valor" 
                      fill={theme.palette.warning.main} 
                      name="Valor Vencido"
                      radius={[8, 8, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </Paper>
            </Grid>
          )}
        </>
      )}
    </AppLayout>
  );
}
