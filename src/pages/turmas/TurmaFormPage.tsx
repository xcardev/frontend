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
  CircularProgress,
  MenuItem,
} from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import AppLayout from '../../components/layout/AppLayout';
import { turmasApi } from '../../api/endpoints/turmas';
import { modalidadesApi } from '../../api/endpoints/modalidades';
import type { Turma } from '../../api/types';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const turmaSchema = z.object({
  nome: z.string().min(3, { message: 'Nome deve ter pelo menos 3 caracteres' }),
  modalidadeId: z.string().uuid({ message: 'Modalidade é obrigatória' }),
  descricao: z.string().optional(),
  capacidadeMaxima: z.number().min(1).optional(),
  ativo: z.boolean().default(true),
});

export default function TurmaFormPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const isEdit = !!id;

  const { data: turma } = useQuery({
    queryKey: ['turma', id],
    queryFn: () => turmasApi.buscarPorId(id!),
    enabled: isEdit,
  });

  const { data: modalidades } = useQuery({
    queryKey: ['modalidades'],
    queryFn: () => modalidadesApi.listar(),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm({
    resolver: zodResolver(turmaSchema),
    defaultValues: {
      ativo: true,
    },
  });

  const ativo = watch('ativo');

  useEffect(() => {
    if (turma) {
      reset({
        nome: turma.nome,
        modalidadeId: turma.modalidadeId,
        descricao: turma.descricao,
        capacidadeMaxima: turma.capacidadeMaxima,
        ativo: turma.ativo,
      });
    }
  }, [turma, reset]);

  const mutation = useMutation({
    mutationFn: (data: Partial<Turma>) =>
      isEdit ? turmasApi.atualizar(id!, data) : turmasApi.criar(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['turmas'] });
      navigate('/turmas');
    },
  });

  const onSubmit = (data: any) => {
    mutation.mutate(data);
  };

  if (!modalidades) {
    return (
      <AppLayout>
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <Typography variant="h4" gutterBottom>
        {isEdit ? 'Editar Turma' : 'Nova Turma'}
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
                {...register('modalidadeId')}
                label="Modalidade *"
                select
                fullWidth
                error={!!errors.modalidadeId}
                helperText={errors.modalidadeId?.message}
              >
                {modalidades.map((modalidade) => (
                  <MenuItem key={modalidade.id} value={modalidade.id}>
                    {modalidade.nome}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                {...register('capacidadeMaxima', { valueAsNumber: true })}
                label="Capacidade Máxima"
                type="number"
                fullWidth
                inputProps={{ min: 1 }}
                InputLabelProps={{ shrink: true }}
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
            <Grid item xs={12}>
              <FormControlLabel
                control={<Switch {...register('ativo')} checked={ativo} />}
                label="Ativa"
              />
            </Grid>
          </Grid>

          <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            <Button variant="outlined" onClick={() => navigate('/turmas')}>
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
