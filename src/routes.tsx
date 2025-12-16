import { createBrowserRouter, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import LoginPage from './pages/auth/LoginPage';
import DeviceVerificationPage from './pages/auth/DeviceVerificationPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import AlunosListPage from './pages/alunos/AlunosListPage';
import AlunoFormPage from './pages/alunos/AlunoFormPage';
import AlunoDetailPage from './pages/alunos/AlunoDetailPage';
import PlanosListPage from './pages/planos/PlanosListPage';
import PlanoFormPage from './pages/planos/PlanoFormPage';
import MatriculasListPage from './pages/matriculas/MatriculasListPage';
import MatriculaFormPage from './pages/matriculas/MatriculaFormPage';
import PagamentosListPage from './pages/pagamentos/PagamentosListPage';
import PagamentoFormPage from './pages/pagamentos/PagamentoFormPage';
import DespesasListPage from './pages/despesas/DespesasListPage';
import AgendaCalendarPage from './pages/agenda/AgendaCalendarPage';
import PresencaListPage from './pages/presenca/PresencaListPage';
import PresencaFormPage from './pages/presenca/PresencaFormPage';
import ComportamentoListPage from './pages/comportamento/ComportamentoListPage';
import ComportamentoFormPage from './pages/comportamento/ComportamentoFormPage';
import ComunicacaoPage from './pages/comunicacao/ComunicacaoPage';
import ComunicacaoFormPage from './pages/comunicacao/ComunicacaoFormPage';
import ModalidadesListPage from './pages/modalidades/ModalidadesListPage';
import RecepcionistasListPage from './pages/recepcionistas/RecepcionistasListPage';
import DespesaFormPage from './pages/despesas/DespesaFormPage';
import ModalidadeFormPage from './pages/modalidades/ModalidadeFormPage';
import RecepcionistaFormPage from './pages/recepcionistas/RecepcionistaFormPage';
import TurmasListPage from './pages/turmas/TurmasListPage';
import TurmaFormPage from './pages/turmas/TurmaFormPage';
import AulasListPage from './pages/aulas/AulasListPage';
import AulaFormPage from './pages/aulas/AulaFormPage';
import ProfessoresListPage from './pages/professores/ProfessoresListPage';
import ProfessorFormPage from './pages/professores/ProfessorFormPage';
import CategoriasReceitaPage from './pages/categorias/CategoriasReceitaPage';
import CategoriasDespesaPage from './pages/categorias/CategoriasDespesaPage';
import FormasPagamentoPage from './pages/categorias/FormasPagamentoPage';
import AniversariantesPage from './pages/relatorios/AniversariantesPage';
import FluxoCaixaDiarioPage from './pages/financeiro/FluxoCaixaDiarioPage';
import ProfilePage from './pages/profile/ProfilePage';
import SettingsPage from './pages/settings/SettingsPage';
import BackupsPage from './pages/sistema/BackupsPage';
import NotFoundPage from './pages/notfound/NotFoundPage';

// Componente para proteger rotas
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
};

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/verificar-dispositivo',
    element: <DeviceVerificationPage />,
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <DashboardPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/dashboard',
    element: (
      <ProtectedRoute>
        <DashboardPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/alunos',
    element: (
      <ProtectedRoute>
        <AlunosListPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/alunos/novo',
    element: (
      <ProtectedRoute>
        <AlunoFormPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/alunos/:id',
    element: (
      <ProtectedRoute>
        <AlunoDetailPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/alunos/:id/editar',
    element: (
      <ProtectedRoute>
        <AlunoFormPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/planos',
    element: (
      <ProtectedRoute>
        <PlanosListPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/planos/novo',
    element: (
      <ProtectedRoute>
        <PlanoFormPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/planos/:id/editar',
    element: (
      <ProtectedRoute>
        <PlanoFormPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/matriculas',
    element: (
      <ProtectedRoute>
        <MatriculasListPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/matriculas/novo',
    element: (
      <ProtectedRoute>
        <MatriculaFormPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/matriculas/:id/editar',
    element: (
      <ProtectedRoute>
        <MatriculaFormPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/pagamentos',
    element: (
      <ProtectedRoute>
        <PagamentosListPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/pagamentos/novo',
    element: (
      <ProtectedRoute>
        <PagamentoFormPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/pagamentos/:id/editar',
    element: (
      <ProtectedRoute>
        <PagamentoFormPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/despesas',
    element: (
      <ProtectedRoute>
        <DespesasListPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/despesas/novo',
    element: (
      <ProtectedRoute>
        <DespesaFormPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/despesas/:id/editar',
    element: (
      <ProtectedRoute>
        <DespesaFormPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/agenda',
    element: (
      <ProtectedRoute>
        <AgendaCalendarPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/presenca',
    element: (
      <ProtectedRoute>
        <PresencaListPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/presenca/registrar',
    element: (
      <ProtectedRoute>
        <PresencaFormPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/comportamento',
    element: (
      <ProtectedRoute>
        <ComportamentoListPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/comportamento/novo',
    element: (
      <ProtectedRoute>
        <ComportamentoFormPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/comunicacao',
    element: (
      <ProtectedRoute>
        <ComunicacaoPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/comunicacao/enviar',
    element: (
      <ProtectedRoute>
        <ComunicacaoFormPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/modalidades',
    element: (
      <ProtectedRoute>
        <ModalidadesListPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/modalidades/novo',
    element: (
      <ProtectedRoute>
        <ModalidadeFormPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/modalidades/:id/editar',
    element: (
      <ProtectedRoute>
        <ModalidadeFormPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/recepcionistas',
    element: (
      <ProtectedRoute>
        <RecepcionistasListPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/recepcionistas/novo',
    element: (
      <ProtectedRoute>
        <RecepcionistaFormPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/recepcionistas/:id/editar',
    element: (
      <ProtectedRoute>
        <RecepcionistaFormPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/turmas',
    element: (
      <ProtectedRoute>
        <TurmasListPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/turmas/novo',
    element: (
      <ProtectedRoute>
        <TurmaFormPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/turmas/:id/editar',
    element: (
      <ProtectedRoute>
        <TurmaFormPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/aulas',
    element: (
      <ProtectedRoute>
        <AulasListPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/aulas/novo',
    element: (
      <ProtectedRoute>
        <AulaFormPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/aulas/:id/editar',
    element: (
      <ProtectedRoute>
        <AulaFormPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/professores',
    element: (
      <ProtectedRoute>
        <ProfessoresListPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/professores/novo',
    element: (
      <ProtectedRoute>
        <ProfessorFormPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/professores/:id/editar',
    element: (
      <ProtectedRoute>
        <ProfessorFormPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/categorias-receita',
    element: (
      <ProtectedRoute>
        <CategoriasReceitaPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/categorias-despesa',
    element: (
      <ProtectedRoute>
        <CategoriasDespesaPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/formas-pagamento',
    element: (
      <ProtectedRoute>
        <FormasPagamentoPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/relatorios/aniversariantes',
    element: (
      <ProtectedRoute>
        <AniversariantesPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/fluxo-caixa',
    element: (
      <ProtectedRoute>
        <FluxoCaixaDiarioPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/backups',
    element: (
      <ProtectedRoute>
        <BackupsPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/perfil',
    element: (
      <ProtectedRoute>
        <ProfilePage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/configuracoes',
    element: (
      <ProtectedRoute>
        <SettingsPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '*',
    element: (
      <ProtectedRoute>
        <NotFoundPage />
      </ProtectedRoute>
    ),
  },
]);
