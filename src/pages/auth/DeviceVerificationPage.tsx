import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
} from '@mui/material';
import { authApi } from '../../api/endpoints/auth';
import { useAuthStore } from '../../store/authStore';

const verificationSchema = z.object({
  codigo: z.string().length(6, { message: 'Código deve ter 6 dígitos' }),
});

type VerificationFormData = z.infer<typeof verificationSchema>;

export default function DeviceVerificationPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setAuth } = useAuthStore();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const dispositivoId = (location.state as any)?.dispositivoId || '';
  const codigoVerificacao = (location.state as any)?.codigoVerificacao || '';

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<VerificationFormData>({
    resolver: zodResolver(verificationSchema),
  });

  // Preencher código automaticamente temporariamente (até em produção)
  useEffect(() => {
    if (codigoVerificacao) {
      setValue('codigo', codigoVerificacao);
      // Auto-submit após 500ms
      const timer = setTimeout(async () => {
        setError(null);
        setLoading(true);
        try {
          const response = await authApi.verificarDispositivo({
            dispositivoId,
            codigo: codigoVerificacao,
          });
          if (response.token) {
            setAuth(response.token, {
              id: '',
              email: '',
              nome: '',
            });
            navigate('/dashboard');
          }
        } catch (err: any) {
          setError(err.response?.data?.message || 'Código inválido');
          setLoading(false);
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [codigoVerificacao, setValue, dispositivoId, setAuth, navigate]);

  const onSubmit = async (data: VerificationFormData) => {
    setError(null);
    setLoading(true);

    try {
      const response = await authApi.verificarDispositivo({
        dispositivoId,
        codigo: data.codigo,
      });

      if (response.token) {
        setAuth(response.token, {
          id: '',
          email: '',
          nome: '',
        });
        navigate('/dashboard');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Código inválido');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Paper elevation={3} sx={{ p: 4, width: '100%' }}>
          <Typography variant="h4" component="h1" gutterBottom align="center">
            Verificação de Dispositivo
          </Typography>
          <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 3 }}>
            Digite o código enviado para seu email
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            <TextField
              {...register('codigo')}
              label="Código de Verificação"
              fullWidth
              margin="normal"
              error={!!errors.codigo}
              helperText={errors.codigo?.message}
              inputProps={{ maxLength: 6 }}
              autoFocus
            />
            <Button
              type="submit"
              variant="contained"
              fullWidth
              sx={{ mt: 3, mb: 2 }}
              disabled={loading}
            >
              {loading ? 'Verificando...' : 'Verificar'}
            </Button>
          </form>
        </Paper>
      </Box>
    </Container>
  );
}


