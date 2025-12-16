import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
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
  FormControlLabel,
  Switch,
  Checkbox,
  FormGroup,
  Divider,
  Chip,
} from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import AppLayout from '../../components/layout/AppLayout';
import { presencaApi } from '../../api/endpoints/presenca';
import { aulasApi } from '../../api/endpoints/aulas';
import { alunosApi } from '../../api/endpoints/alunos';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSnackbar } from '../../components/common/SnackbarProvider';
import { formatDate } from '../../utils/formatters';

const presencaSchema = z.object({
  aulaId: z.string().uuid({ message: 'Aula é obrigatória' }),
  alunoId: z.string().uuid({ message: 'Aluno é obrigatório' }).optional(),
  presente: z.boolean().default(true),
});

export default function PresencaFormPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const { showSnackbar } = useSnackbar();
  const aulaIdParam = searchParams.get('aulaId');
  const [modoLote, setModoLote] = useState(false);
  const [presencasLote, setPresencasLote] = useState<Record<string, boolean>>({});

  const { data: aulas } = useQuery({
    queryKey: ['aulas'],
    queryFn: () => aulasApi.listar(),
  });

  const { data: alunos } = useQuery({
    queryKey: ['alunos', 'ATIVO'],
    queryFn: () => alunosApi.listar('ATIVO'),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm({
    resolver: zodResolver(presencaSchema),
    defaultValues: {
      aulaId: aulaIdParam || '',
      alunoId: '',
      presente: true,
    },
  });

  const aulaId = watch('aulaId');

  const mutation = useMutation({
    mutationFn: (data: { alunoId: string; aulaId: string; presente: boolean }) =>
      presencaApi.criar(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['presenca'] });
      showSnackbar('Presença registrada com sucesso!', 'success');
      navigate('/presenca');
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.message || 'Erro ao registrar presença';
      showSnackbar(errorMessage, 'error');
    },
  });

  const mutationLote = useMutation({
    mutationFn: (presencas: Array<{ alunoId: string; aulaId: string; presente: boolean }>) =>
      presencaApi.registrarLote(presencas),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['presenca'] });
      showSnackbar('Presenças registradas com sucesso!', 'success');
      navigate('/presenca');
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.message || 'Erro ao registrar presenças';
      showSnackbar(errorMessage, 'error');
    },
  });

  const onSubmit = (data: any) => {
    if (modoLote) {
      const presencas = Object.entries(presencasLote).map(([alunoId, presente]) => ({
        alunoId,
        aulaId: data.aulaId,
        presente,
      }));
      if (presencas.length === 0) {
        showSnackbar('Selecione pelo menos um aluno', 'warning');
        return;
      }
      mutationLote.mutate(presencas);
    } else {
      if (!data.alunoId) {
        showSnackbar('Selecione um aluno', 'warning');
        return;
      }
      mutation.mutate({
        alunoId: data.alunoId,
        aulaId: data.aulaId,
        presente: data.presente,
      });
    }
  };

  const handleTogglePresenca = (alunoId: string, presente: boolean) => {
    setPresencasLote((prev) => ({
      ...prev,
      [alunoId]: presente,
    }));
  };

  const marcarTodos = (presente: boolean) => {
    if (!alunos) return;
    const novoEstado: Record<string, boolean> = {};
    alunos.forEach((aluno) => {
      novoEstado[aluno.id] = presente;
    });
    setPresencasLote(novoEstado);
  };

  return (
    <AppLayout>
      <Typography variant="h4" gutterBottom>
        Registrar Presença
      </Typography>

      <Paper sx={{ p: 3, mt: 3 }}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={modoLote}
                    onChange={(e) => {
                      setModoLote(e.target.checked);
                      setPresencasLote({});
                    }}
                  />
                }
                label="Registrar em lote (múltiplos alunos)"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                select
                label="Aula"
                fullWidth
                {...register('aulaId')}
                error={!!errors.aulaId}
                helperText={errors.aulaId?.message as string}
              >
                {aulas?.map((aula) => (
                  <MenuItem key={aula.id} value={aula.id}>
                    {formatDate(aula.data)} - {aula.horaInicio || 'N/A'} às {aula.horaFim || 'N/A'}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {!modoLote && (
              <>
                <Grid item xs={12} md={6}>
                  <TextField
                    select
                    label="Aluno"
                    fullWidth
                    {...register('alunoId')}
                    error={!!errors.alunoId}
                    helperText={errors.alunoId?.message as string}
                  >
                    <MenuItem value="">Selecione um aluno</MenuItem>
                    {alunos?.map((aluno) => (
                      <MenuItem key={aluno.id} value={aluno.id}>
                        {aluno.nome}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>

                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        defaultChecked
                        {...register('presente')}
                      />
                    }
                    label="Presente"
                  />
                </Grid>
              </>
            )}

            {modoLote && aulaId && (
              <>
                <Grid item xs={12}>
                  <Divider sx={{ my: 2 }} />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h6">Alunos</Typography>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button size="small" onClick={() => marcarTodos(true)}>
                        Marcar Todos Presentes
                      </Button>
                      <Button size="small" onClick={() => marcarTodos(false)}>
                        Marcar Todos Faltas
                      </Button>
                    </Box>
                  </Box>
                </Grid>

                <Grid item xs={12}>
                  <Paper variant="outlined" sx={{ p: 2, maxHeight: 400, overflow: 'auto' }}>
                    <FormGroup>
                      {alunos?.map((aluno) => (
                        <Box key={aluno.id} sx={{ mb: 1 }}>
                          <FormControlLabel
                            control={
                              <Checkbox
                                checked={presencasLote[aluno.id] === true}
                                onChange={(e) => handleTogglePresenca(aluno.id, e.target.checked)}
                              />
                            }
                            label={
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                                <Typography>{aluno.nome}</Typography>
                                <Chip
                                  label={presencasLote[aluno.id] === false ? 'Falta' : 'Presente'}
                                  color={presencasLote[aluno.id] === false ? 'error' : 'success'}
                                  size="small"
                                />
                              </Box>
                            }
                          />
                          {presencasLote[aluno.id] === true && (
                            <Button
                              size="small"
                              onClick={() => handleTogglePresenca(aluno.id, false)}
                              sx={{ ml: 4 }}
                            >
                              Marcar como Falta
                            </Button>
                          )}
                        </Box>
                      ))}
                    </FormGroup>
                  </Paper>
                </Grid>
              </>
            )}

            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                <Button variant="outlined" onClick={() => navigate('/presenca')}>
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={mutation.isPending || mutationLote.isPending}
                >
                  {mutation.isPending || mutationLote.isPending ? (
                    <CircularProgress size={24} />
                  ) : (
                    'Registrar'
                  )}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </AppLayout>
  );
}
