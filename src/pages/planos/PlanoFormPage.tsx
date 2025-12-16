import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  Switch,
  FormControlLabel,
  MenuItem,
} from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import AppLayout from '../../components/layout/AppLayout';
import { planosApi } from '../../api/endpoints/planos';
import type { Plano } from '../../api/types';
import { planoSchema } from '../../utils/validators';
import { RECORRENCIA_PLANO } from '../../utils/constants';

export default function PlanoFormPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const isEdit = !!id;

  const { data: plano } = useQuery({
    queryKey: ['plano', id],
    queryFn: () => planosApi.buscarPorId(id!),
    enabled: isEdit,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm({
    resolver: zodResolver(planoSchema),
    defaultValues: {
      ativo: true,
      recorrência: 'MENSAL' as const,
    },
  });

  const ativo = watch('ativo');

  useEffect(() => {
    if (plano) {
      reset({
        nome: plano.nome,
        descricao: plano.descricao,
        valor: plano.valor,
        desconto: plano.desconto,
        recorrência: plano.recorrência as 'MENSAL' | 'TRIMESTRAL' | 'SEMESTRAL' | 'ANUAL',
        ativo: plano.ativo,
      });
    }
  }, [plano, reset]);

  const mutation = useMutation({
    mutationFn: (data: Partial<Plano>) =>
      isEdit ? planosApi.atualizar(id!, data) : planosApi.criar(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['planos'] });
      navigate('/planos');
    },
  });

  const onSubmit = (data: any) => {
    mutation.mutate(data);
  };

  return (
    <AppLayout>
      <Typography variant="h4" gutterBottom>
        {isEdit ? 'Editar Plano' : 'Novo Plano'}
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
            <Grid item xs={12}>
              <TextField
                {...register('descricao')}
                label="Descrição"
                fullWidth
                multiline
                rows={3}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                {...register('valor', { valueAsNumber: true })}
                label="Valor *"
                type="number"
                fullWidth
                inputProps={{ step: '0.01', min: 0 }}
                InputLabelProps={{ shrink: true }}
                error={!!errors.valor}
                helperText={errors.valor?.message}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                {...register('desconto', { valueAsNumber: true })}
                label="Desconto (%)"
                type="number"
                fullWidth
                inputProps={{ step: '0.01', min: 0, max: 100 }}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                {...register('recorrência')}
                label="Recorrência *"
                select
                fullWidth
                error={!!errors.recorrência}
                helperText={errors.recorrência?.message}
              >
                {Object.values(RECORRENCIA_PLANO).map((rec) => (
                  <MenuItem key={rec} value={rec}>
                    {rec}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={<Switch {...register('ativo')} checked={ativo} />}
                label="Ativo"
              />
            </Grid>
          </Grid>

          <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            <Button variant="outlined" onClick={() => navigate('/planos')}>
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

