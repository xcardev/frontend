// Tipos baseados nos DTOs do backend

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface Aluno {
  id: string;
  nome: string;
  cpf?: string;
  dataNascimento?: string;
  telefone?: string;
  email?: string;
  endereco?: string;
  status: 'ATIVO' | 'INATIVO';
  anotacoesInternas?: string;
  historicoEscolar?: string;
  historicoGraduacao?: string;
  situacaoFinanceira?: string;
  lesoes?: string;
  dataCriacao: string;
  dataAtualizacao?: string;
}

export interface CriarAlunoRequest {
  nome: string;
  cpf?: string;
  dataNascimento?: string;
  telefone?: string;
  email?: string;
  endereco?: string;
  status?: string;
  anotacoesInternas?: string;
  historicoEscolar?: string;
  historicoGraduacao?: string;
  situacaoFinanceira?: string;
  lesoes?: string;
}

export interface Plano {
  id: string;
  nome: string;
  descricao?: string;
  valor: number;
  desconto?: number;
  recorrência: string; // MENSAL, TRIMESTRAL, SEMESTRAL, ANUAL
  ativo: boolean;
  dataCriacao?: string;
}

export interface Matricula {
  id: string;
  alunoId: string;
  planoId: string;
  recepcionistaId?: string;
  valorFinal: number;
  dataInicio: string;
  dataFim?: string;
  ativo: boolean;
  dataCriacao: string;
}

export interface Pagamento {
  id: string;
  alunoId: string;
  matriculaId: string;
  recepcionistaId?: string;
  valor: number;
  dataVencimento: string;
  dataPagamento?: string;
  status: 'PENDENTE' | 'PAGO' | 'CANCELADO';
  metodo: 'PIX_MANUAL' | 'PIX_MAQUININHA' | 'DINHEIRO';
  comprovante?: string;
}

export interface Despesa {
  id: string;
  descricao: string;
  valor: number;
  data: string;
  categoria: string;
  comprovante?: string;
}

export interface Turma {
  id: string;
  nome: string;
  modalidadeId: string;
  horarioInicio?: string; // LocalTime no backend
  horarioFim?: string; // LocalTime no backend
  diasSemana?: string; // JSON array no backend
  instrutorNome?: string;
  descricao?: string;
  conteudoProgramatico?: string; // JSON/Texto no backend
  capacidadeMaxima?: number;
  professorId?: string;
  dataInicio?: string; // LocalDate no backend
  dataFim?: string; // LocalDate no backend
  ativo: boolean;
}

export interface Aula {
  id: string;
  turmaId: string;
  data: string; // LocalDate no backend
  horaInicio?: string; // LocalTime no backend (formato HH:mm)
  horaFim?: string; // LocalTime no backend (formato HH:mm)
  conteudo?: string; // Conteúdo da aula
  observacoes?: string;
  professorId?: string;
  status?: string; // AGENDADA, REALIZADA, CANCELADA
  dataCriacao?: string; // LocalDateTime no backend
}

export interface Presenca {
  id: string;
  alunoId: string;
  aulaId: string;
  presente: boolean;
  dataRegistro: string;
}

export interface AvaliacaoComportamental {
  id: string;
  alunoId: string;
  modalidadeId: string;
  mes: number;
  ano: number;
  desempenho: number; // 1-5
  disciplina: number; // 1-5
  participacao: number; // 1-5
  tecnica: number; // 1-5
  observacoes?: string;
  dataCriacao: string;
  // Helper para calcular média (não vem do backend)
  nota?: number; // Média calculada: (desempenho + disciplina + participacao + tecnica) / 4
}

export interface Modalidade {
  id: string;
  nome: string;
  descricao?: string;
  configuracoes?: Record<string, any>;
}

export interface Recepcionista {
  id: string;
  nome: string;
  email?: string;
  telefone?: string;
  percentualComissao: number;
  ativo: boolean;
}

export interface Comissao {
  id: string;
  recepcionistaId: string;
  matriculaId: string;
  pagamentoId: string;
  valorBase: number;
  percentual: number;
  valorComissao: number;
  mes: number;
  ano: number;
  pago: boolean;
  dataPagamento?: string;
}

export interface LoginRequest {
  email: string;
  senha: string;
  deviceId: string;
  deviceInfo: string;
}

export interface LoginResponse {
  token?: string;
  novoDispositivo: boolean;
  codigoVerificacao?: string;
  dispositivoId: string;
  userId?: string;
  nome?: string;
}

export interface VerificarDispositivoRequest {
  dispositivoId: string;
  codigo: string;
}

export interface TokenResponse {
  token: string;
}

export interface DashboardFinanceiro {
  receitas: number;
  despesas: number;
  fluxoCaixa: number;
  inadimplencia: {
    quantidade: number;
    valor: number;
  };
  linhaTempo: Array<{
    mes: number;
    ano: number;
    receitas: number;
    despesas: number;
  }>;
  comissoes: number;
}

export interface AgendaEvento {
  id: string;
  titulo: string;
  descricao?: string;
  dataInicio: string;
  dataFim?: string;
  tipo: string;
  turmaId?: string;
  alunoId?: string;
}
