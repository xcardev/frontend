import { useState } from 'react';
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
  CircularProgress,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import AddIcon from '@mui/icons-material/Add';
import AppLayout from '../../components/layout/AppLayout';
import { formasPagamentoApi, type CriarCategoriaRequest } from '../../api/endpoints/categorias';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSnackbar } from '../../components/common/SnackbarProvider';

const categoriaSchema = z.object({
  nome: z.string().min(3, { message: 'Nome deve ter pelo menos 3 caracteres' }),
  descricao: z.string().optional(),
  ativo: z.boolean().default(true),
});

export default function FormasPagamentoPage() {
  const queryClient = useQueryClient();
  const { showSnackbar } = useSnackbar();
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data: formasPagamento, isLoading } = useQuery({
    queryKey: ['formas-pagamento'],
    queryFn: () => formasPagamentoApi.listar(),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(categoriaSchema),
    defaultValues: {
      ativo: true,
    },
  });

  const mutation = useMutation({
    mutationFn: (data: CriarCategoriaRequest) => formasPagamentoApi.criar(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['formas-pagamento'] });
      showSnackbar('Forma de pagamento criada com sucesso!', 'success');
      setDialogOpen(false);
      reset();
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.message || 'Erro ao criar forma de pagamento';
      showSnackbar(errorMessage, 'error');
    },
  });

  const onSubmit = (data: any) => {
    mutation.mutate(data);
  };

  return (
    <AppLayout>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Formas de Pagamento</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setDialogOpen(true)}
        >
          Nova Forma de Pagamento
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
                <TableCell>Descrição</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {formasPagamento?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} align="center">
                    Nenhuma forma de pagamento encontrada
                  </TableCell>
                </TableRow>
              ) : (
                formasPagamento?.map((forma) => (
                  <TableRow key={forma.id}>
                    <TableCell>{forma.nome}</TableCell>
                    <TableCell>{forma.descricao || '-'}</TableCell>
                    <TableCell>
                      <Chip
                        label={forma.ativo ? 'Ativo' : 'Inativo'}
                        color={forma.ativo ? 'success' : 'default'}
                        size="small"
                      />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogTitle>Nova Forma de Pagamento</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  {...register('nome')}
                  label="Nome *"
                  fullWidth
                  error={!!errors.nome}
                  helperText={errors.nome?.message as string}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  {...register('descricao')}
                  label="Descrição"
                  fullWidth
                  multiline
                  rows={3}
                  error={!!errors.descricao}
                  helperText={errors.descricao?.message as string}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialogOpen(false)}>Cancelar</Button>
            <Button type="submit" variant="contained" disabled={mutation.isPending}>
              {mutation.isPending ? 'Salvando...' : 'Salvar'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </AppLayout>
  );
}
