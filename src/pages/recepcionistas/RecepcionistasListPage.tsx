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
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import AppLayout from '../../components/layout/AppLayout';
import { recepcionistasApi } from '../../api/endpoints/recepcionistas';
import { formatPhone, formatPercent } from '../../utils/formatters';

export default function RecepcionistasListPage() {
  const navigate = useNavigate();

  const { data: recepcionistas, isLoading } = useQuery({
    queryKey: ['recepcionistas'],
    queryFn: () => recepcionistasApi.listar(),
  });

  return (
    <AppLayout>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Recepcionistas</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/recepcionistas/novo')}
        >
          Novo Recepcionista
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
                <TableCell>Nome</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Telefone</TableCell>
                <TableCell>Comissão</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {recepcionistas?.map((recepcionista) => (
                <TableRow key={recepcionista.id}>
                  <TableCell>{recepcionista.nome}</TableCell>
                  <TableCell>{recepcionista.email || '-'}</TableCell>
                  <TableCell>
                    {recepcionista.telefone ? formatPhone(recepcionista.telefone) : '-'}
                  </TableCell>
                  <TableCell>{formatPercent(recepcionista.percentualComissao)}</TableCell>
                  <TableCell>
                    <Chip
                      label={recepcionista.ativo ? 'Ativo' : 'Inativo'}
                      color={recepcionista.ativo ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <IconButton
                      size="small"
                      onClick={() => navigate(`/recepcionistas/${recepcionista.id}/editar`)}
                    >
                      <EditIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </AppLayout>
  );
}
