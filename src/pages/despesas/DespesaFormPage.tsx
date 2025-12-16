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
import { despesasApi } from '../../api/endpoints/despesas';
import type { Despesa } from '../../api/types';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { currencySchema } from '../../utils/validators';
import FileUpload from '../../components/common/FileUpload';
import { useState } from 'react';

const despesaSchema = z.object({
  descricao: z.string().min(3, { message: 'Descrição deve ter pelo menos 3 caracteres' }),
  valor: currencySchema,
  data: z.string().min(1, { message: 'Data é obrigatória' }),
  categoria: z.string().min(1, { message: 'Categoria é obrigatória' }),
});

export default function DespesaFormPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const isEdit = !!id;

  const { data: despesa } = useQuery({
    queryKey: ['despesa', id],
    queryFn: () => despesasApi.buscarPorId(id!),
    enabled: isEdit,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(despesaSchema),
  });

  useEffect(() => {
    if (despesa) {
      reset({
        descricao: despesa.descricao,
        valor: despesa.valor,
        data: despesa.data.split('T')[0],
        categoria: despesa.categoria,
      });
    }
  }, [despesa, reset]);

  const [comprovanteFile, setComprovanteFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const mutation = useMutation({
    mutationFn: async (data: Partial<Despesa>) => {
      const result = isEdit
        ? await despesasApi.atualizar(id!, data)
        : await despesasApi.criar(data);
      
      if (comprovanteFile && result.id) {
        setUploading(true);
        try {
          await despesasApi.uploadComprovante(result.id, comprovanteFile);
        } finally {
          setUploading(false);
        }
      }
      
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['despesas'] });
      navigate('/despesas');
    },
  });

  const onSubmit = (data: any) => {
    mutation.mutate(data);
  };

  return (
    <AppLayout>
      <Typography variant="h4" gutterBottom>
        {isEdit ? 'Editar Despesa' : 'Nova Despesa'}
      </Typography>

      <Paper sx={{ p: 3 }}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                {...register('descricao')}
                label="Descrição *"
                fullWidth
                error={!!errors.descricao}
                helperText={errors.descricao?.message}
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
                {...register('data')}
                label="Data *"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                error={!!errors.data}
                helperText={errors.data?.message}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                {...register('categoria')}
                label="Categoria *"
                fullWidth
                error={!!errors.categoria}
                helperText={errors.categoria?.message}
              />
            </Grid>
            {isEdit && despesa?.comprovante && (
              <Grid item xs={12}>
                <Button
                  variant="outlined"
                  onClick={async () => {
                    const blob = await despesasApi.downloadComprovante(despesa.comprovante!);
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = despesa.comprovante!;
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

          <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            <Button variant="outlined" onClick={() => navigate('/despesas')}>
              Cancelar
            </Button>
            <Button type="submit" variant="contained" disabled={mutation.isPending || uploading}>
              {mutation.isPending || uploading ? 'Salvando...' : isEdit ? 'Atualizar' : 'Criar'}
            </Button>
          </Box>
        </form>
      </Paper>
    </AppLayout>
  );
}

