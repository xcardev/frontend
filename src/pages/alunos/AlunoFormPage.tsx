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
  MenuItem,
} from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import AppLayout from '../../components/layout/AppLayout';
import { alunosApi } from '../../api/endpoints/alunos';
import type { CriarAlunoRequest } from '../../api/types';
import { alunoSchema } from '../../utils/validators';
import { STATUS_ALUNO } from '../../utils/constants';
import MaskedTextField from '../../components/common/MaskedTextField';
import { useSnackbar } from '../../components/common/SnackbarProvider';

export default function AlunoFormPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { showSnackbar } = useSnackbar();
  const isEdit = !!id;

  const { data: aluno } = useQuery({
    queryKey: ['aluno', id],
    queryFn: () => alunosApi.buscarPorId(id!),
    enabled: isEdit,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(alunoSchema),
    defaultValues: {
      status: 'ATIVO' as const,
    },
  });

  useEffect(() => {
    if (aluno) {
      reset({
        nome: aluno.nome,
        cpf: aluno.cpf,
        dataNascimento: aluno.dataNascimento,
        telefone: aluno.telefone,
        email: aluno.email,
        endereco: aluno.endereco,
        status: aluno.status,
        anotacoesInternas: aluno.anotacoesInternas,
        historicoEscolar: aluno.historicoEscolar,
        historicoGraduacao: aluno.historicoGraduacao,
        situacaoFinanceira: aluno.situacaoFinanceira,
        lesoes: aluno.lesoes,
      });
    }
  }, [aluno, reset]);

  const mutation = useMutation({
    mutationFn: (data: CriarAlunoRequest) =>
      isEdit ? alunosApi.atualizar(id!, data) : alunosApi.criar(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alunos'] });
      showSnackbar(
        isEdit ? 'Aluno atualizado com sucesso!' : 'Aluno criado com sucesso!',
        'success'
      );
      navigate('/alunos');
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.message || 'Erro ao salvar aluno';
      showSnackbar(errorMessage, 'error');
    },
  });

  const onSubmit = (data: any) => {
    mutation.mutate(data as CriarAlunoRequest);
  };

  return (
    <AppLayout>
      <Typography variant="h4" gutterBottom>
        {isEdit ? 'Editar Aluno' : 'Novo Aluno'}
      </Typography>

      <Paper sx={{ p: 3 }}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                {...register('nome')}
                label="Nome *"
                fullWidth
                error={!!errors.nome}
                helperText={errors.nome?.message}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <MaskedTextField
                {...register('cpf')}
                mask="cpf"
                label="CPF"
                fullWidth
                placeholder="000.000.000-00"
                error={!!errors.cpf}
                helperText={errors.cpf?.message || 'Formato: 000.000.000-00'}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                {...register('dataNascimento')}
                label="Data de Nascimento"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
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
                {...register('email')}
                label="Email"
                type="email"
                fullWidth
                error={!!errors.email}
                helperText={errors.email?.message}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                {...register('status')}
                label="Status"
                select
                fullWidth
              >
                {Object.values(STATUS_ALUNO).map((status) => (
                  <MenuItem key={status} value={status}>
                    {status}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField
                {...register('endereco')}
                label="Endereço"
                fullWidth
                multiline
                rows={2}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                {...register('historicoEscolar')}
                label="Histórico Escolar"
                fullWidth
                multiline
                rows={3}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                {...register('historicoGraduacao')}
                label="Histórico de Graduação"
                fullWidth
                multiline
                rows={3}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                {...register('lesoes')}
                label="Lesões"
                fullWidth
                multiline
                rows={2}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                {...register('anotacoesInternas')}
                label="Anotações Internas"
                fullWidth
                multiline
                rows={3}
              />
            </Grid>
          </Grid>

          <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            <Button variant="outlined" onClick={() => navigate('/alunos')}>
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
