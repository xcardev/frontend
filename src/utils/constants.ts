// Constantes da aplicação

export const APP_NAME = import.meta.env.VITE_APP_NAME || 'UNARTE';

export const STATUS_ALUNO = {
  ATIVO: 'ATIVO',
  INATIVO: 'INATIVO',
} as const;

export const STATUS_PAGAMENTO = {
  PENDENTE: 'PENDENTE',
  PAGO: 'PAGO',
  CANCELADO: 'CANCELADO',
} as const;

export const METODO_PAGAMENTO = {
  PIX_MANUAL: 'PIX_MANUAL',
  PIX_MAQUININHA: 'PIX_MAQUININHA',
  DINHEIRO: 'DINHEIRO',
} as const;

export const NOTAS_COMPORTAMENTO = [1, 2, 3, 4, 5] as const;

export const MESES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
] as const;

export const RECORRENCIA_PLANO = {
  MENSAL: 'MENSAL',
  TRIMESTRAL: 'TRIMESTRAL',
  SEMESTRAL: 'SEMESTRAL',
  ANUAL: 'ANUAL',
} as const;


