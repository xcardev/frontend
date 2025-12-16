import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import PersonIcon from '@mui/icons-material/Person';
import AccountBoxIcon from '@mui/icons-material/AccountBox';
import SportsMartialArtsIcon from '@mui/icons-material/SportsMartialArts';
import ReceiptIcon from '@mui/icons-material/Receipt';
import AccountBoxOutlinedIcon from '@mui/icons-material/AccountBoxOutlined';
import ClassIcon from '@mui/icons-material/Class';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import SchoolIcon from '@mui/icons-material/School';
import AssessmentIcon from '@mui/icons-material/Assessment';
import PsychologyIcon from '@mui/icons-material/Psychology';
import PaymentIcon from '@mui/icons-material/Payment';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import CategoryIcon from '@mui/icons-material/Category';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import CakeIcon from '@mui/icons-material/Cake';
import MessageIcon from '@mui/icons-material/Message';
import SettingsApplicationsIcon from '@mui/icons-material/SettingsApplications';
import BackupIcon from '@mui/icons-material/Backup';
import SettingsIcon from '@mui/icons-material/Settings';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';

export interface MenuItem {
  id: string;
  label: string;
  path: string;
  icon: React.ReactNode;
  badge?: number;
}

export interface MenuCategory {
  id: string;
  label: string;
  icon: React.ReactNode;
  items: MenuItem[];
}

export const menuCategories: MenuCategory[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: <DashboardIcon />,
    items: [
      {
        id: 'dashboard-main',
        label: 'Visão Geral',
        path: '/dashboard',
        icon: <DashboardIcon />,
      },
    ],
  },
  {
    id: 'pessoas',
    label: 'Gestão de Pessoas',
    icon: <PeopleIcon />,
    items: [
      {
        id: 'alunos',
        label: 'Alunos',
        path: '/alunos',
        icon: <PeopleIcon />,
      },
      {
        id: 'professores',
        label: 'Professores',
        path: '/professores',
        icon: <PersonIcon />,
      },
      {
        id: 'recepcionistas',
        label: 'Recepcionistas',
        path: '/recepcionistas',
        icon: <AccountBoxIcon />,
      },
    ],
  },
  {
    id: 'academico',
    label: 'Gestão Acadêmica',
    icon: <SchoolIcon />,
    items: [
      {
        id: 'modalidades',
        label: 'Modalidades',
        path: '/modalidades',
        icon: <SportsMartialArtsIcon />,
      },
      {
        id: 'planos',
        label: 'Planos',
        path: '/planos',
        icon: <ReceiptIcon />,
      },
      {
        id: 'matriculas',
        label: 'Matrículas',
        path: '/matriculas',
        icon: <AccountBoxOutlinedIcon />,
      },
      {
        id: 'turmas',
        label: 'Turmas',
        path: '/turmas',
        icon: <ClassIcon />,
      },
    ],
  },
  {
    id: 'operacional',
    label: 'Operacional',
    icon: <CalendarTodayIcon />,
    items: [
      {
        id: 'agenda',
        label: 'Agenda',
        path: '/agenda',
        icon: <CalendarTodayIcon />,
      },
      {
        id: 'aulas',
        label: 'Aulas',
        path: '/aulas',
        icon: <SchoolIcon />,
      },
      {
        id: 'presenca',
        label: 'Presença',
        path: '/presenca',
        icon: <AssessmentIcon />,
      },
      {
        id: 'comportamento',
        label: 'Comportamento',
        path: '/comportamento',
        icon: <PsychologyIcon />,
      },
    ],
  },
  {
    id: 'financeiro',
    label: 'Financeiro',
    icon: <PaymentIcon />,
    items: [
      {
        id: 'pagamentos',
        label: 'Pagamentos',
        path: '/pagamentos',
        icon: <PaymentIcon />,
      },
      {
        id: 'despesas',
        label: 'Despesas',
        path: '/despesas',
        icon: <ReceiptLongIcon />,
      },
      {
        id: 'fluxo-caixa',
        label: 'Fluxo de Caixa',
        path: '/fluxo-caixa',
        icon: <AccountBalanceIcon />,
      },
      {
        id: 'categorias-receita',
        label: 'Categorias Receita',
        path: '/categorias-receita',
        icon: <CategoryIcon />,
      },
      {
        id: 'categorias-despesa',
        label: 'Categorias Despesa',
        path: '/categorias-despesa',
        icon: <CategoryIcon />,
      },
      {
        id: 'formas-pagamento',
        label: 'Formas de Pagamento',
        path: '/formas-pagamento',
        icon: <AttachMoneyIcon />,
      },
    ],
  },
  {
    id: 'relatorios',
    label: 'Relatórios',
    icon: <CakeIcon />,
    items: [
      {
        id: 'aniversariantes',
        label: 'Aniversariantes',
        path: '/relatorios/aniversariantes',
        icon: <CakeIcon />,
      },
    ],
  },
  {
    id: 'comunicacao',
    label: 'Comunicação',
    icon: <MessageIcon />,
    items: [
      {
        id: 'comunicacao-main',
        label: 'Mensagens',
        path: '/comunicacao',
        icon: <MessageIcon />,
      },
    ],
  },
  {
    id: 'sistema',
    label: 'Sistema',
    icon: <SettingsApplicationsIcon />,
    items: [
      {
        id: 'perfil',
        label: 'Perfil',
        path: '/perfil',
        icon: <PersonOutlineIcon />,
      },
      {
        id: 'backups',
        label: 'Backups',
        path: '/backups',
        icon: <BackupIcon />,
      },
      {
        id: 'configuracoes',
        label: 'Configurações',
        path: '/configuracoes',
        icon: <SettingsIcon />,
      },
    ],
  },
];

// Função auxiliar para encontrar item do menu pela rota
export const findMenuItemByPath = (path: string): MenuItem | null => {
  for (const category of menuCategories) {
    const item = category.items.find((item) => {
      if (item.path === '/dashboard' || item.path === '/comunicacao') {
        return path === item.path;
      }
      return path.startsWith(item.path);
    });
    if (item) return item;
  }
  return null;
};

// Função auxiliar para encontrar categoria pela rota
export const findCategoryByPath = (path: string): MenuCategory | null => {
  for (const category of menuCategories) {
    const item = category.items.find((item) => {
      if (item.path === '/dashboard' || item.path === '/comunicacao') {
        return path === item.path;
      }
      return path.startsWith(item.path);
    });
    if (item) return category;
  }
  return null;
};
