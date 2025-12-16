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
  MenuItem,
  CircularProgress,
  Alert,
} from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import AppLayout from '../../components/layout/AppLayout';
import { matriculasApi } from '../../api/endpoints/matriculas';
import { alunosApi } from '../../api/endpoints/alunos';
import { planosApi } from '../../api/endpoints/planos';
import { recepcionistasApi } from '../../api/endpoints/recepcionistas';
import type { Matricula } from '../../api/types';
import { formatCurrency } from '../../utils/formatters';
import { format } from 'date-fns';

export default function MatriculaFormPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const isEdit = !!id;

  const { data: matricula } = useQuery({
    queryKey: ['matricula', id],
    queryFn: () => matriculasApi.buscarPorId(id!),
    enabled: isEdit,
  });

  const { data: alunos } = useQuery({
    queryKey: ['alunos'],
    queryFn: () => alunosApi.listar('ATIVO'),
  });

  const { data: planos } = useQuery({
    queryKey: ['planos'],
    queryFn: () => planosApi.listar(true),
  });

  const { data: recepcionistas } = useQuery({
    queryKey: ['recepcionistas'],
    queryFn: () => recepcionistasApi.listar(true),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue,
  } = useForm<any>({
    defaultValues: {
      ativo: true,
      dataInicio: format(new Date(), 'yyyy-MM-dd'),
    },
  });

  const planoId = watch('planoId');
  const selectedPlano = planos?.find((p) => p.id === planoId);

  useEffect(() => {
    if (matricula) {
      reset({
        alunoId: matricula.alunoId,
        planoId: matricula.planoId,
        recepcionistaId: matricula.recepcionistaId || '',
        dataInicio: matricula.dataInicio.split('T')[0],
        dataFim: matricula.dataFim?.split('T')[0] || '',
        ativo: matricula.ativo,
      });
    } else if (!isEdit) {
      // Ao criar, sempre usar data de hoje
      setValue('dataInicio', format(new Date(), 'yyyy-MM-dd'));
    }
  }, [matricula, reset, isEdit, setValue]);

  const mutation = useMutation({
    mutationFn: (data: Partial<Matricula>) =>
      isEdit ? matriculasApi.atualizar(id!, data) : matriculasApi.criar(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['matriculas'] });
      navigate('/matriculas');
    },
  });

  const calcularValorFinal = () => {
    if (!selectedPlano) return 0;
    const valorBase = selectedPlano.valor;
    const descontoValor = selectedPlano.desconto ? (valorBase * selectedPlano.desconto) / 100 : 0;
    return valorBase - descontoValor;
  };

  const onSubmit = (data: any) => {
    const payload: any = {
      alunoId: data.alunoId,
      planoId: data.planoId,
      ativo: data.ativo,
    };
    
    if (data.recepcionistaId) {
      payload.recepcionistaId = data.recepcionistaId;
    }
    
    if (data.dataFim) {
      payload.dataFim = data.dataFim;
    }
    
    mutation.mutate(payload);
  };

  if (!alunos || !planos) {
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
        {isEdit ? 'Editar Matrícula' : 'Nova Matrícula'}
      </Typography>

      {!isEdit && (
        <Alert severity="info" sx={{ mb: 3 }}>
          A data de início será definida automaticamente como hoje.
        </Alert>
      )}

      <Paper sx={{ p: 3 }}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                {...register('alunoId', { required: 'Aluno é obrigatório' })}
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
                {...register('planoId', { required: 'Plano é obrigatório' })}
                label="Plano *"
                select
                fullWidth
                error={!!errors.planoId}
                helperText={errors.planoId?.message as string}
              >
                {planos.map((plano) => (
                  <MenuItem key={plano.id} value={plano.id}>
                    {plano.nome} - {formatCurrency(plano.valor)} ({plano.recorrência})
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            {selectedPlano && (
              <Grid item xs={12}>
                <Paper sx={{ p: 2, bgcolor: 'background.default' }}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Informações do Plano
                  </Typography>
                  <Typography variant="body2">
                    <strong>Valor:</strong> {formatCurrency(selectedPlano.valor)}
                  </Typography>
                  {selectedPlano.desconto && (
                    <Typography variant="body2">
                      <strong>Desconto:</strong> {selectedPlano.desconto}%
                    </Typography>
                  )}
                  <Typography variant="body2">
                    <strong>Recorrência:</strong> {selectedPlano.recorrência}
                  </Typography>
                  <Typography variant="h6" sx={{ mt: 1 }}>
                    <strong>Valor Final:</strong> {formatCurrency(calcularValorFinal())}
                  </Typography>
                </Paper>
              </Grid>
            )}
            <Grid item xs={12} md={6}>
              <TextField
                {...register('recepcionistaId')}
                label="Recepcionista"
                select
                fullWidth
              >
                <MenuItem value="">Nenhum</MenuItem>
                {recepcionistas?.map((rec) => (
                  <MenuItem key={rec.id} value={rec.id}>
                    {rec.nome}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                {...register('dataInicio')}
                label="Data de Início"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                disabled={!isEdit}
                helperText={!isEdit ? 'Sempre definida como hoje' : undefined}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                {...register('dataFim')}
                label="Data de Fim (Opcional)"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                helperText="Deixe em branco se a matrícula não tiver data de término"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                {...register('ativo')}
                label="Status"
                select
                fullWidth
              >
                <MenuItem value="true">Ativa</MenuItem>
                <MenuItem value="false">Inativa</MenuItem>
              </TextField>
            </Grid>
          </Grid>

          <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            <Button variant="outlined" onClick={() => navigate('/matriculas')}>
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
