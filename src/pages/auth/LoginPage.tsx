import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Container,
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Alert,
  CircularProgress,
} from '@mui/material';
import { loginSchema } from '../../utils/validators';
import { authApi } from '../../api/endpoints/auth';
import { useAuthStore } from '../../store/authStore';

export default function LoginPage() {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: any) => {
    setError('');
    setLoading(true);
    try {
      const deviceId = localStorage.getItem('deviceId') || crypto.randomUUID();
      const deviceInfo = navigator.userAgent;
      localStorage.setItem('deviceId', deviceId);

      const response = await authApi.login({
        email: data.email,
        senha: data.senha,
        deviceId,
        deviceInfo,
      });

      if (response.novoDispositivo && response.codigoVerificacao) {
        navigate('/verificar-dispositivo', {
          state: { codigoVerificacao: response.codigoVerificacao, dispositivoId: response.dispositivoId },
        });
      } else if (response.token) {
        setAuth(response.token, {
          id: response.userId || '',
          email: data.email,
          nome: response.nome || '',
        });
        navigate('/dashboard');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao fazer login');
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
          py: 4,
        }}
      >
        <Paper 
          elevation={4} 
          sx={{ 
            p: { xs: 3, sm: 4 }, 
            width: '100%',
            borderRadius: 3,
          }}
        >
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 700 }}>
              UNARTE
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Sistema de Gestão de Dojo
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            <TextField
              {...register('email')}
              label="Email"
              type="email"
              fullWidth
              margin="normal"
              error={!!errors.email}
              helperText={errors.email?.message}
              autoComplete="email"
              autoFocus
            />
            <TextField
              {...register('senha')}
              label="Senha"
              type="password"
              fullWidth
              margin="normal"
              error={!!errors.senha}
              helperText={errors.senha?.message}
              autoComplete="current-password"
            />
            <Button
              type="submit"
              variant="contained"
              fullWidth
              size="large"
              sx={{ mt: 3, mb: 2, py: 1.5, borderRadius: 2 }}
              disabled={loading}
            >
              {loading ? <CircularProgress size={24} /> : 'Entrar'}
            </Button>
          </form>
        </Paper>
      </Box>
    </Container>
  );
}
