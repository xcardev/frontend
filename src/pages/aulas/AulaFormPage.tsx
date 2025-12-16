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
  CircularProgress,
  MenuItem,
} from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import AppLayout from '../../components/layout/AppLayout';
import { aulasApi } from '../../api/endpoints/aulas';
import { turmasApi } from '../../api/endpoints/turmas';
import type { Aula } from '../../api/types';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const aulaSchema = z.object({
  turmaId: z.string().uuid({ message: 'Turma é obrigatória' }),
  data: z.string().min(1, { message: 'Data é obrigatória' }),
  horaInicio: z.string().optional(),
  horaFim: z.string().optional(),
  conteudo: z.string().optional(),
  observacoes: z.string().optional(),
  professorId: z.string().uuid().optional(),
  status: z.string().optional(),
});

export default function AulaFormPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const isEdit = !!id;

  const { data: aula } = useQuery({
    queryKey: ['aula', id],
    queryFn: () => aulasApi.buscarPorId(id!),
    enabled: isEdit,
  });

  const { data: turmas } = useQuery({
    queryKey: ['turmas'],
    queryFn: () => turmasApi.listar(true),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(aulaSchema),
  });

  useEffect(() => {
    if (aula) {
      reset({
        turmaId: aula.turmaId,
        data: aula.data.split('T')[0],
        horaInicio: aula.horaInicio || '',
        horaFim: aula.horaFim || '',
        conteudo: aula.conteudo || '',
        observacoes: aula.observacoes || '',
        professorId: aula.professorId || '',
        status: aula.status || 'AGENDADA',
      });
    }
  }, [aula, reset]);

  const mutation = useMutation({
    mutationFn: (data: Partial<Aula>) =>
      isEdit ? aulasApi.atualizar(id!, data) : aulasApi.criar(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['aulas'] });
      navigate('/aulas');
    },
  });

  const onSubmit = (data: any) => {
    mutation.mutate(data);
  };

  if (!turmas) {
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
        {isEdit ? 'Editar Aula' : 'Nova Aula'}
      </Typography>

      <Paper sx={{ p: 3 }}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                {...register('turmaId')}
                label="Turma *"
                select
                fullWidth
                error={!!errors.turmaId}
                helperText={errors.turmaId?.message}
              >
                {turmas?.map((turma) => (
                  <MenuItem key={turma.id} value={turma.id}>
                    {turma.nome}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                {...register('data')}
                label="Data *"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                error={!!errors.data}
                helperText={errors.data?.message}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                {...register('horaInicio')}
                label="Hora de Início"
                type="time"
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                {...register('horaFim')}
                label="Hora de Fim"
                type="time"
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                {...register('conteudo')}
                label="Conteúdo da Aula"
                fullWidth
                multiline
                rows={4}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                {...register('observacoes')}
                label="Observações"
                fullWidth
                multiline
                rows={3}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                {...register('status')}
                label="Status"
                select
                fullWidth
              >
                <MenuItem value="AGENDADA">Agendada</MenuItem>
                <MenuItem value="REALIZADA">Realizada</MenuItem>
                <MenuItem value="CANCELADA">Cancelada</MenuItem>
              </TextField>
            </Grid>
          </Grid>

          <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            <Button variant="outlined" onClick={() => navigate('/aulas')}>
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
