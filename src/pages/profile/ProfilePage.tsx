import { Box, Button, Card, CardContent, Divider, Stack, Typography } from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import AppLayout from '../../components/layout/AppLayout';
import { useAuthStore } from '../../store/authStore';
import { useNavigate } from 'react-router-dom';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <AppLayout>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
          Perfil
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Informações da sua conta e sessão
        </Typography>
      </Box>

      <Card variant="outlined">
        <CardContent>
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            Conta
          </Typography>
          <Divider sx={{ my: 2 }} />
          <Stack spacing={1}>
            <Typography variant="body2" color="text.secondary">
              Nome
            </Typography>
            <Typography variant="body1">{user?.nome || '-'}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Email
            </Typography>
            <Typography variant="body1">{user?.email || '-'}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              ID
            </Typography>
            <Typography variant="body1" sx={{ fontFamily: 'monospace' }}>
              {user?.id || '-'}
            </Typography>
          </Stack>

          <Divider sx={{ my: 3 }} />
          <Button variant="outlined" color="inherit" startIcon={<LogoutIcon />} onClick={handleLogout}>
            Sair
          </Button>
        </CardContent>
      </Card>
    </AppLayout>
  );
}

