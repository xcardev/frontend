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
} from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import AppLayout from '../../components/layout/AppLayout';
import { modalidadesApi } from '../../api/endpoints/modalidades';
import type { Modalidade } from '../../api/types';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const modalidadeSchema = z.object({
  nome: z.string().min(3, { message: 'Nome deve ter pelo menos 3 caracteres' }),
  descricao: z.string().optional(),
});

export default function ModalidadeFormPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const isEdit = !!id;

  const { data: modalidade } = useQuery({
    queryKey: ['modalidade', id],
    queryFn: () => modalidadesApi.buscarPorId(id!),
    enabled: isEdit,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(modalidadeSchema),
  });

  useEffect(() => {
    if (modalidade) {
      reset({
        nome: modalidade.nome,
        descricao: modalidade.descricao,
      });
    }
  }, [modalidade, reset]);

  const mutation = useMutation({
    mutationFn: (data: Partial<Modalidade>) =>
      isEdit ? modalidadesApi.atualizar(id!, data) : modalidadesApi.criar(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['modalidades'] });
      navigate('/modalidades');
    },
  });

  const onSubmit = (data: any) => {
    mutation.mutate(data);
  };

  return (
    <AppLayout>
      <Typography variant="h4" gutterBottom>
        {isEdit ? 'Editar Modalidade' : 'Nova Modalidade'}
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
          </Grid>

          <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            <Button variant="outlined" onClick={() => navigate('/modalidades')}>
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

