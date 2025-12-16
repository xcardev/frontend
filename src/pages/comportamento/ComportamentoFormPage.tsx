import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  MenuItem,
  CircularProgress,
  Rating,
} from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import AppLayout from '../../components/layout/AppLayout';
import { comportamentoApi } from '../../api/endpoints/comportamento';
import { alunosApi } from '../../api/endpoints/alunos';
import { modalidadesApi } from '../../api/endpoints/modalidades';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { MESES } from '../../utils/constants';

const comportamentoSchema = z.object({
  alunoId: z.string().uuid({ message: 'Aluno é obrigatório' }),
  modalidadeId: z.string().uuid({ message: 'Modalidade é obrigatória' }),
  mes: z.number().min(1).max(12),
  ano: z.number().min(2020).max(2100),
  nota: z.number().min(1).max(5),
  observacoes: z.string().optional(),
});

export default function ComportamentoFormPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: alunos } = useQuery({
    queryKey: ['alunos'],
    queryFn: () => alunosApi.listar('ATIVO'),
  });

  const { data: modalidades } = useQuery({
    queryKey: ['modalidades'],
    queryFn: () => modalidadesApi.listar(),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm({
    resolver: zodResolver(comportamentoSchema),
    defaultValues: {
      mes: new Date().getMonth() + 1,
      ano: new Date().getFullYear(),
      nota: 3,
    },
  });

  const nota = watch('nota');

  const mutation = useMutation({
    mutationFn: (data: any) => comportamentoApi.avaliar(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comportamento'] });
      navigate('/comportamento');
    },
  });

  const onSubmit = (data: any) => {
    mutation.mutate(data);
  };

  if (!alunos || !modalidades) {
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
        Nova Avaliação Comportamental
      </Typography>

      <Paper sx={{ p: 3 }}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                {...register('alunoId')}
                label="Aluno *"
                select
                fullWidth
                error={!!errors.alunoId}
                helperText={errors.alunoId?.message as string}
              >
                {alunos.map((aluno) => (
                  <MenuItem key={aluno.id} value={aluno.id}>
                    {aluno.nome}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                {...register('modalidadeId')}
                label="Modalidade *"
                select
                fullWidth
                error={!!errors.modalidadeId}
                helperText={errors.modalidadeId?.message as string}
              >
                {modalidades.map((modalidade) => (
                  <MenuItem key={modalidade.id} value={modalidade.id}>
                    {modalidade.nome}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                {...register('mes', { valueAsNumber: true })}
                label="Mês *"
                select
                fullWidth
                error={!!errors.mes}
                helperText={errors.mes?.message as string}
              >
                {MESES.map((mes, index) => (
                  <MenuItem key={index + 1} value={index + 1}>
                    {mes}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                {...register('ano', { valueAsNumber: true })}
                label="Ano *"
                type="number"
                fullWidth
                InputLabelProps={{ shrink: true }}
                error={!!errors.ano}
                helperText={errors.ano?.message as string}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography component="legend">Nota *</Typography>
              <Rating
                value={nota}
                onChange={(_, newValue) => setValue('nota', newValue || 3)}
                max={5}
                size="large"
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
          </Grid>

          <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            <Button variant="outlined" onClick={() => navigate('/comportamento')}>
              Cancelar
            </Button>
            <Button type="submit" variant="contained" disabled={mutation.isPending}>
              {mutation.isPending ? 'Salvando...' : 'Criar'}
            </Button>
          </Box>
        </form>
      </Paper>
    </AppLayout>
  );
}

