import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Card,
  CardContent,
} from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import AppLayout from '../../components/layout/AppLayout';
import { relatoriosApi } from '../../api/endpoints/relatorios';
import { formatPhone, formatDate } from '../../utils/formatters';
import CakeIcon from '@mui/icons-material/Cake';

export default function AniversariantesPage() {
  const [mes, setMes] = useState<number | undefined>(new Date().getMonth() + 1);

  const { data: aniversariantes, isLoading } = useQuery({
    queryKey: ['aniversariantes', mes],
    queryFn: () => relatoriosApi.listarAniversariantes(mes),
  });

  const meses = [
    { value: 1, label: 'Janeiro' },
    { value: 2, label: 'Fevereiro' },
    { value: 3, label: 'Março' },
    { value: 4, label: 'Abril' },
    { value: 5, label: 'Maio' },
    { value: 6, label: 'Junho' },
    { value: 7, label: 'Julho' },
    { value: 8, label: 'Agosto' },
    { value: 9, label: 'Setembro' },
    { value: 10, label: 'Outubro' },
    { value: 11, label: 'Novembro' },
    { value: 12, label: 'Dezembro' },
  ];

  return (
    <AppLayout>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ mb: 2 }}>
          Aniversariantes
        </Typography>

        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel>Mês</InputLabel>
          <Select
            value={mes || ''}
            label="Mês"
            onChange={(e) => setMes(e.target.value as number)}
          >
            {meses.map((m) => (
              <MenuItem key={m.value} value={m.value}>
                {m.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CakeIcon color="primary" />
                <Typography variant="h6">Total de Aniversariantes</Typography>
              </Box>
              <Typography variant="h4" sx={{ mt: 1 }}>
                {aniversariantes?.length || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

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
                <TableCell>Data de Nascimento</TableCell>
                <TableCell>Idade</TableCell>
                <TableCell>Telefone</TableCell>
                <TableCell>Dia do Aniversário</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {aniversariantes?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    Nenhum aniversariante encontrado para este mês
                  </TableCell>
                </TableRow>
              ) : (
                aniversariantes?.map((aniversariante) => (
                  <TableRow key={aniversariante.id}>
                    <TableCell>{aniversariante.nome}</TableCell>
                    <TableCell>{formatDate(aniversariante.dataNascimento)}</TableCell>
                    <TableCell>{aniversariante.idade} anos</TableCell>
                    <TableCell>
                      {aniversariante.telefone ? formatPhone(aniversariante.telefone) : '-'}
                    </TableCell>
                    <TableCell>{aniversariante.diaAniversario}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </AppLayout>
  );
}
