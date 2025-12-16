import { Box, Typography } from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import PeopleIcon from '@mui/icons-material/People';
import PaymentIcon from '@mui/icons-material/Payment';
import ReceiptIcon from '@mui/icons-material/Receipt';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import AccountBoxIcon from '@mui/icons-material/AccountBox';
import QuickActionCard from '../dashboard/QuickActionCard';

export default function QuickActions() {
  const actions = [
    {
      title: 'Novo Aluno',
      description: 'Cadastrar novo aluno',
      icon: <PeopleIcon sx={{ fontSize: 32 }} />,
      path: '/alunos/novo',
      color: 'primary.main',
    },
    {
      title: 'Nova Matrícula',
      description: 'Matricular aluno',
      icon: <AccountBoxIcon sx={{ fontSize: 32 }} />,
      path: '/matriculas/novo',
      color: 'success.main',
    },
    {
      title: 'Registrar Pagamento',
      description: 'Registrar pagamento',
      icon: <PaymentIcon sx={{ fontSize: 32 }} />,
      path: '/pagamentos/novo',
      color: 'success.main',
    },
    {
      title: 'Nova Despesa',
      description: 'Registrar despesa',
      icon: <ReceiptIcon sx={{ fontSize: 32 }} />,
      path: '/despesas/novo',
      color: 'error.main',
    },
    {
      title: 'Agendar Aula',
      description: 'Criar novo evento',
      icon: <CalendarTodayIcon sx={{ fontSize: 32 }} />,
      path: '/agenda',
      color: 'info.main',
    },
  ];

  return (
    <Box>
      <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
        Ações Rápidas
      </Typography>
      <Grid container spacing={2}>
        {actions.map((action) => (
          <Grid item xs={12} sm={6} md={4} lg={2} key={action.path}>
            <QuickActionCard {...action} />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
