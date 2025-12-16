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
  CircularProgress,
  Alert,
} from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import AppLayout from '../../components/layout/AppLayout';
import { pagamentosApi } from '../../api/endpoints/pagamentos';
import { alunosApi } from '../../api/endpoints/alunos';
import { matriculasApi } from '../../api/endpoints/matriculas';
import { planosApi } from '../../api/endpoints/planos';
import { recepcionistasApi } from '../../api/endpoints/recepcionistas';
import { pagamentoSchema } from '../../utils/validators';
import { STATUS_PAGAMENTO, METODO_PAGAMENTO } from '../../utils/constants';
import type { Pagamento } from '../../api/types';
import FileUpload from '../../components/common/FileUpload';
import { useState } from 'react';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { calcularDataVencimento, formatDateInput } from '../../utils/dateHelpers';
import { format } from 'date-fns';

export default function PagamentoFormPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const isEdit = !!id;

  const { data: pagamento } = useQuery({
    queryKey: ['pagamento', id],
    queryFn: () => pagamentosApi.buscarPorId(id!),
    enabled: isEdit,
  });

  const { data: alunos } = useQuery({
    queryKey: ['alunos'],
    queryFn: () => alunosApi.listar('ATIVO'),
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
  } = useForm({
    resolver: zodResolver(pagamentoSchema),
    defaultValues: {
      status: 'PENDENTE',
      metodo: 'PIX_MANUAL',
    },
  });

  const alunoId = watch('alunoId');
  const matriculaId = watch('matriculaId');
  const status = watch('status');

  const { data: matriculas } = useQuery({
    queryKey: ['matriculas', alunoId],
    queryFn: () => matriculasApi.buscarPorAluno(alunoId!),
    enabled: !!alunoId,
  });

  const { data: matriculaSelecionada } = useQuery({
    queryKey: ['matricula', matriculaId],
    queryFn: () => matriculasApi.buscarPorId(matriculaId!),
    enabled: !!matriculaId,
  });

  const { data: planoMatricula } = useQuery({
    queryKey: ['plano', matriculaSelecionada?.planoId],
    queryFn: () => planosApi.buscarPorId(matriculaSelecionada!.planoId),
    enabled: !!matriculaSelecionada?.planoId,
  });

  // Preencher valor e vencimento automaticamente quando selecionar matrícula
  useEffect(() => {
    if (matriculaSelecionada && planoMatricula && !isEdit) {
      setValue('valor', matriculaSelecionada.valorFinal);
      const dataVencimento = calcularDataVencimento(planoMatricula.recorrência);
      setValue('dataVencimento', dataVencimento);
    }
  }, [matriculaSelecionada, planoMatricula, setValue, isEdit]);

  // Preencher data de pagamento quando status = PAGO
  useEffect(() => {
    if (status === 'PAGO' && !watch('dataPagamento')) {
      setValue('dataPagamento', format(new Date(), 'yyyy-MM-dd'));
    }
  }, [status, setValue, watch]);

  useEffect(() => {
    if (pagamento) {
      reset({
        alunoId: pagamento.alunoId,
        matriculaId: pagamento.matriculaId,
        recepcionistaId: pagamento.recepcionistaId,
        valor: pagamento.valor,
        dataVencimento: formatDateInput(pagamento.dataVencimento),
        dataPagamento: pagamento.dataPagamento ? formatDateInput(pagamento.dataPagamento) : '',
        status: pagamento.status,
        metodo: pagamento.metodo,
      });
    }
  }, [pagamento, reset]);

  const [comprovanteFile, setComprovanteFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const mutation = useMutation({
    mutationFn: async (data: Partial<Pagamento>) => {
      const result = isEdit
        ? await pagamentosApi.atualizar(id!, data)
        : await pagamentosApi.criar(data);
      
      if (comprovanteFile && result.id) {
        setUploading(true);
        try {
          await pagamentosApi.uploadComprovante(result.id, comprovanteFile);
        } finally {
          setUploading(false);
        }
      }
      
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pagamentos'] });
      navigate('/pagamentos');
    },
  });

  const onSubmit = (data: any) => {
    mutation.mutate(data);
  };

  if (!alunos || !recepcionistas) {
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
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
          {isEdit ? 'Editar Pagamento' : 'Novo Pagamento'}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {isEdit ? 'Atualize as informações do pagamento' : 'Crie um novo pagamento para um aluno'}
        </Typography>
      </Box>

      {!isEdit && matriculaSelecionada && planoMatricula && (
        <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
          Valor e data de vencimento preenchidos automaticamente baseados na matrícula e recorrência do plano ({planoMatricula.recorrência}).
        </Alert>
      )}

      <Paper 
        elevation={1}
        sx={{ 
          p: { xs: 2, sm: 3 },
          borderRadius: 2,
        }}
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                {...register('alunoId')}
                label="Aluno *"
                select
                fullWidth
                error={!!errors.alunoId}
                helperText={errors.alunoId?.message}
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
                {...register('matriculaId')}
                label="Matrícula *"
                select
                fullWidth
                error={!!errors.matriculaId}
                helperText={errors.matriculaId?.message}
                disabled={!alunoId}
              >
                {matriculas?.map((mat) => (
                  <MenuItem key={mat.id} value={mat.id}>
                    {formatDate(mat.dataInicio)} - {formatCurrency(mat.valorFinal)}
                    {mat.dataFim && ` (até ${formatDate(mat.dataFim)})`}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            {matriculaSelecionada && planoMatricula && (
              <Grid item xs={12}>
                <Paper 
                  sx={{ 
                    p: 2, 
                    bgcolor: 'background.default',
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                  }}
                >
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom sx={{ fontWeight: 600 }}>
                    Informações da Matrícula
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap', mt: 1 }}>
                    <Typography variant="body2">
                      <strong>Valor da Matrícula:</strong> {formatCurrency(matriculaSelecionada.valorFinal)}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Plano:</strong> {planoMatricula.nome} ({planoMatricula.recorrência})
                    </Typography>
                    <Typography variant="body2">
                      <strong>Data Início:</strong> {formatDate(matriculaSelecionada.dataInicio)}
                      {matriculaSelecionada.dataFim && (
                        <> - <strong>Data Fim:</strong> {formatDate(matriculaSelecionada.dataFim)}</>
                      )}
                    </Typography>
                  </Box>
                </Paper>
              </Grid>
            )}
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
                {...register('recepcionistaId')}
                label="Recepcionista"
                select
                fullWidth
              >
                <MenuItem value="">Nenhum</MenuItem>
                {recepcionistas.map((rec) => (
                  <MenuItem key={rec.id} value={rec.id}>
                    {rec.nome}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                {...register('dataVencimento')}
                label="Data de Vencimento *"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                error={!!errors.dataVencimento}
                helperText={errors.dataVencimento?.message}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                {...register('dataPagamento')}
                label="Data de Pagamento"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                disabled={status !== 'PAGO'}
                helperText={status === 'PAGO' ? 'Preenchida automaticamente' : 'Preencha apenas se o pagamento já foi realizado'}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                {...register('status')}
                label="Status"
                select
                fullWidth
              >
                {Object.values(STATUS_PAGAMENTO).map((status) => (
                  <MenuItem key={status} value={status}>
                    {status}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                {...register('metodo')}
                label="Método de Pagamento"
                select
                fullWidth
              >
                {Object.values(METODO_PAGAMENTO).map((metodo) => (
                  <MenuItem key={metodo} value={metodo}>
                    {metodo.replace('_', ' ')}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            {isEdit && pagamento?.comprovante && (
              <Grid item xs={12}>
                <Button
                  variant="outlined"
                  onClick={async () => {
                    const blob = await pagamentosApi.downloadComprovante(pagamento.comprovante!);
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = pagamento.comprovante!;
                    a.click();
                    window.URL.revokeObjectURL(url);
                  }}
                >
                  Baixar Comprovante
                </Button>
              </Grid>
            )}
            <Grid item xs={12}>
              <FileUpload
                onFileSelect={setComprovanteFile}
                accept="image/*,.pdf"
                label="Upload Comprovante"
                disabled={mutation.isPending || uploading}
              />
            </Grid>
          </Grid>

          <Box sx={{ mt: 4, display: 'flex', gap: 2, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
            <Button 
              variant="outlined" 
              onClick={() => navigate('/pagamentos')}
              sx={{ minWidth: { xs: '100%', sm: 120 } }}
            >
              Cancelar
            </Button>
            <Button 
              type="submit" 
              variant="contained" 
              disabled={mutation.isPending || uploading}
              sx={{ minWidth: { xs: '100%', sm: 120 } }}
            >
              {mutation.isPending || uploading ? 'Salvando...' : isEdit ? 'Atualizar' : 'Criar'}
            </Button>
          </Box>
        </form>
      </Paper>
    </AppLayout>
  );
}
