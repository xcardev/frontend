import { Box, Button, Typography } from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import AppLayout from '../../components/layout/AppLayout';
import { useNavigate } from 'react-router-dom';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <AppLayout>
      <Box sx={{ maxWidth: 560 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
          Página não encontrada
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          O endereço acessado não existe ou foi movido.
        </Typography>
        <Button variant="contained" startIcon={<HomeIcon />} onClick={() => navigate('/dashboard')}>
          Ir para o Dashboard
        </Button>
      </Box>
    </AppLayout>
  );
}

