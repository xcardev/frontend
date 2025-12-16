import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  Switch,
  FormControlLabel,
} from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import AppLayout from '../../components/layout/AppLayout';
import { recepcionistasApi } from '../../api/endpoints/recepcionistas';
import type { Recepcionista } from '../../api/types';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import MaskedTextField from '../../components/common/MaskedTextField';
import { useSnackbar } from '../../components/common/SnackbarProvider';

const recepcionistaSchema = z.object({
  nome: z.string().min(3, { message: 'Nome deve ter pelo menos 3 caracteres' }),
  email: z.string().email().optional().or(z.literal('')),
  telefone: z.string().optional(),
  percentualComissao: z.number().min(0).max(100),
  ativo: z.boolean().default(true),
});

export default function RecepcionistaFormPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { showSnackbar } = useSnackbar();
  const isEdit = !!id;

  const { data: recepcionista } = useQuery({
    queryKey: ['recepcionista', id],
    queryFn: () => recepcionistasApi.buscarPorId(id!),
    enabled: isEdit,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm({
    resolver: zodResolver(recepcionistaSchema),
    defaultValues: {
      ativo: true,
      percentualComissao: 0,
    },
  });

  const ativo = watch('ativo');

  useEffect(() => {
    if (recepcionista) {
      reset({
        nome: recepcionista.nome,
        email: recepcionista.email,
        telefone: recepcionista.telefone,
        percentualComissao: recepcionista.percentualComissao,
        ativo: recepcionista.ativo,
      });
    }
  }, [recepcionista, reset]);

  const mutation = useMutation({
    mutationFn: (data: Partial<Recepcionista>) =>
      isEdit ? recepcionistasApi.atualizar(id!, data) : recepcionistasApi.criar(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recepcionistas'] });
      showSnackbar(
        isEdit ? 'Recepcionista atualizado com sucesso!' : 'Recepcionista criado com sucesso!',
        'success'
      );
      navigate('/recepcionistas');
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.message || 'Erro ao salvar recepcionista';
      showSnackbar(errorMessage, 'error');
    },
  });

  const onSubmit = (data: any) => {
    mutation.mutate(data);
  };

  return (
    <AppLayout>
      <Typography variant="h4" gutterBottom>
        {isEdit ? 'Editar Recepcionista' : 'Novo Recepcionista'}
      </Typography>

      <Paper sx={{ p: 3 }}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                {...register('nome')}
                label="Nome *"
                fullWidth
                error={!!errors.nome}
                helperText={errors.nome?.message}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                {...register('email')}
                label="Email"
                type="email"
                fullWidth
                error={!!errors.email}
                helperText={errors.email?.message}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <MaskedTextField
                {...register('telefone')}
                mask="phone"
                label="Telefone"
                fullWidth
                placeholder="(00) 00000-0000"
                error={!!errors.telefone}
                helperText={errors.telefone?.message || 'Formato: (00) 00000-0000'}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                {...register('percentualComissao', { valueAsNumber: true })}
                label="Percentual de Comissão (%)"
                type="number"
                fullWidth
                inputProps={{ step: '0.01', min: 0, max: 100 }}
                InputLabelProps={{ shrink: true }}
                error={!!errors.percentualComissao}
                helperText={errors.percentualComissao?.message}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={<Switch {...register('ativo')} checked={ativo} />}
                label="Ativo"
              />
            </Grid>
          </Grid>

          <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            <Button variant="outlined" onClick={() => navigate('/recepcionistas')}>
              Cancelar
            </Button>
            <Button type="submit" variant="contained" disabled={mutation.isPending}>
              {mutation.isPending ? 'Salvando...' : isEdit ? 'Atualizar' : 'Criar'}
            </Button>
          </Box>
        </form>
      </Paper>
    </AppLayout>
  );
}

