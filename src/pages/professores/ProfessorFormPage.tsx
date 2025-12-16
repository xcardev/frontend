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
  Alert,
  CircularProgress,
} from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import AppLayout from '../../components/layout/AppLayout';
import { professoresApi, type CriarProfessorRequest } from '../../api/endpoints/professores';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSnackbar } from '../../components/common/SnackbarProvider';
import MaskedTextField from '../../components/common/MaskedTextField';
import { validatePhone } from '../../utils/masks';

const professorSchema = z.object({
  nome: z.string().min(3, { message: 'Nome deve ter pelo menos 3 caracteres' }).max(100, { message: 'Nome deve ter no máximo 100 caracteres' }),
  dataNascimento: z.string().min(1, { message: 'Data de nascimento é obrigatória' }).refine(
    (date) => {
      const dateObj = new Date(date);
      const today = new Date();
      return dateObj <= today;
    },
    { message: 'Data de nascimento não pode ser no futuro' }
  ),
  email: z.string().email({ message: 'Email inválido' }).optional().or(z.literal('')),
  telefone: z.string().optional().refine(
    (phone) => !phone || validatePhone(phone),
    { message: 'Telefone inválido. Use o formato (00) 00000-0000' }
  ),
  dataAdmissao: z.string().min(1, { message: 'Data de admissão é obrigatória' }),
  numeroMatricula: z.string().max(50, { message: 'Número de matrícula deve ter no máximo 50 caracteres' }).optional(),
  instagram: z.string().max(100, { message: 'Instagram deve ter no máximo 100 caracteres' }).optional(),
  observacoes: z.string().max(1000, { message: 'Observações devem ter no máximo 1000 caracteres' }).optional(),
  ativo: z.boolean().default(true),
});

export default function ProfessorFormPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { showSnackbar } = useSnackbar();
  const isEdit = !!id;

  const { data: professor, isLoading: loadingProfessor, error: errorProfessor } = useQuery({
    queryKey: ['professor', id],
    queryFn: () => professoresApi.buscarPorId(id!),
    enabled: isEdit,
    retry: 1,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm({
    resolver: zodResolver(professorSchema),
    defaultValues: {
      ativo: true,
    },
  });

  const ativo = watch('ativo');

  useEffect(() => {
    if (professor) {
      reset({
        nome: professor.nome,
        dataNascimento: professor.dataNascimento?.split('T')[0] || '',
        email: professor.email || '',
        telefone: professor.telefone || '',
        dataAdmissao: professor.dataAdmissao?.split('T')[0] || '',
        numeroMatricula: professor.numeroMatricula || '',
        instagram: professor.instagram || '',
        observacoes: professor.observacoes || '',
        ativo: professor.ativo,
      });
    }
  }, [professor, reset]);

  const mutation = useMutation({
    mutationFn: (data: CriarProfessorRequest) =>
      isEdit ? professoresApi.atualizar(id!, data) : professoresApi.criar(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['professores'] });
      showSnackbar(
        isEdit ? 'Professor atualizado com sucesso!' : 'Professor criado com sucesso!',
        'success'
      );
      navigate('/professores');
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.message || 'Erro ao salvar professor';
      showSnackbar(errorMessage, 'error');
    },
  });

  const onSubmit = (data: any) => {
    mutation.mutate(data);
  };

  if (loadingProfessor) {
    return (
      <AppLayout>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
          <CircularProgress />
        </Box>
      </AppLayout>
    );
  }

  if (errorProfessor && isEdit) {
    return (
      <AppLayout>
        <Box sx={{ maxWidth: 1200, mx: 'auto', p: 3 }}>
          <Alert severity="error" sx={{ mb: 2 }}>
            Erro ao carregar professor. Tente novamente.
          </Alert>
          <Button variant="outlined" onClick={() => navigate('/professores')}>
            Voltar
          </Button>
        </Box>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <Box sx={{ maxWidth: 1200, mx: 'auto', p: 3 }}>
        <Typography variant="h4" sx={{ mb: 3 }}>
          {isEdit ? 'Editar Professor' : 'Novo Professor'}
        </Typography>

        {mutation.isError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            Erro ao salvar professor. Verifique os dados e tente novamente.
          </Alert>
        )}

        <Paper sx={{ p: 3 }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  {...register('nome')}
                  label="Nome *"
                  fullWidth
                  error={!!errors.nome}
                  helperText={errors.nome?.message as string}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  {...register('dataNascimento')}
                  label="Data de Nascimento *"
                  type="date"
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  error={!!errors.dataNascimento}
                  helperText={errors.dataNascimento?.message as string}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  {...register('email')}
                  label="Email"
                  type="email"
                  fullWidth
                  error={!!errors.email}
                  helperText={errors.email?.message as string}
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
                  helperText={errors.telefone?.message as string || 'Formato: (00) 00000-0000'}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  {...register('dataAdmissao')}
                  label="Data de Admissão *"
                  type="date"
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  error={!!errors.dataAdmissao}
                  helperText={errors.dataAdmissao?.message as string}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  {...register('numeroMatricula')}
                  label="Número de Matrícula"
                  fullWidth
                  error={!!errors.numeroMatricula}
                  helperText={errors.numeroMatricula?.message as string}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  {...register('instagram')}
                  label="Instagram"
                  fullWidth
                  error={!!errors.instagram}
                  helperText={errors.instagram?.message as string}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  {...register('observacoes')}
                  label="Observações"
                  fullWidth
                  multiline
                  rows={4}
                  error={!!errors.observacoes}
                  helperText={errors.observacoes?.message as string}
                />
              </Grid>

              <Grid item xs={12}>
                <FormControlLabel
                  control={<Switch {...register('ativo')} checked={ativo} />}
                  label="Ativo"
                />
              </Grid>

              <Grid item xs={12}>
                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                  <Button variant="outlined" onClick={() => navigate('/professores')}>
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={mutation.isPending}
                    startIcon={mutation.isPending ? <CircularProgress size={20} /> : null}
                  >
                    {mutation.isPending ? 'Salvando...' : 'Salvar'}
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </form>
        </Paper>
      </Box>
    </AppLayout>
  );
}
