import { z } from 'zod';

// Validação de CPF
export const cpfSchema = z.string().refine(
  (cpf) => {
    const cleaned = cpf.replace(/\D/g, '');
    if (cleaned.length !== 11) return false;
    
    // Verificar se todos os dígitos são iguais
    if (/^(\d)\1{10}$/.test(cleaned)) return false;
    
    // Validar dígitos verificadores
    let sum = 0;
    for (let i = 0; i < 9; i++) {
      sum += parseInt(cleaned.charAt(i)) * (10 - i);
    }
    let digit = 11 - (sum % 11);
    if (digit >= 10) digit = 0;
    if (digit !== parseInt(cleaned.charAt(9))) return false;
    
    sum = 0;
    for (let i = 0; i < 10; i++) {
      sum += parseInt(cleaned.charAt(i)) * (11 - i);
    }
    digit = 11 - (sum % 11);
    if (digit >= 10) digit = 0;
    if (digit !== parseInt(cleaned.charAt(10))) return false;
    
    return true;
  },
  { message: 'CPF inválido' }
);

// Validação de telefone
export const phoneSchema = z.string().refine(
  (phone) => {
    const cleaned = phone.replace(/\D/g, '');
    return cleaned.length === 10 || cleaned.length === 11;
  },
  { message: 'Telefone deve ter 10 ou 11 dígitos' }
);

// Validação de email
export const emailSchema = z.string().email({ message: 'Email inválido' });

// Validação de valor monetário
export const currencySchema = z.number().min(0.01, { message: 'Valor deve ser maior que zero' });

// Schemas de validação para formulários
export const alunoSchema = z.object({
  nome: z.string().min(3, { message: 'Nome deve ter pelo menos 3 caracteres' }),
  cpf: z.string().optional().or(cpfSchema.optional()),
  dataNascimento: z.string().optional(),
  telefone: phoneSchema.optional(),
  email: z.string().optional().or(emailSchema.optional()),
  endereco: z.string().optional(),
  status: z.enum(['ATIVO', 'INATIVO']).default('ATIVO'),
  anotacoesInternas: z.string().optional(),
  historicoEscolar: z.string().optional(),
  historicoGraduacao: z.string().optional(),
  situacaoFinanceira: z.string().optional(),
  lesoes: z.string().optional(),
});

export const planoSchema = z.object({
  nome: z.string().min(3, { message: 'Nome deve ter pelo menos 3 caracteres' }),
  descricao: z.string().optional(),
  valor: currencySchema,
  desconto: z.number().min(0).max(100).optional(),
  recorrência: z.enum(['MENSAL', 'TRIMESTRAL', 'SEMESTRAL', 'ANUAL']).refine((val) => val !== undefined, {
    message: 'Recorrência é obrigatória',
  }),
  ativo: z.boolean().default(true),
});

export const pagamentoSchema = z.object({
  alunoId: z.string().uuid({ message: 'Aluno é obrigatório' }),
  matriculaId: z.string().uuid({ message: 'Matrícula é obrigatória' }),
  recepcionistaId: z.string().uuid().optional(),
  valor: currencySchema,
  dataVencimento: z.string().min(1, { message: 'Data de vencimento é obrigatória' }),
  dataPagamento: z.string().optional(),
  status: z.enum(['PENDENTE', 'PAGO', 'CANCELADO']).default('PENDENTE'),
  metodo: z.enum(['PIX_MANUAL', 'PIX_MAQUININHA', 'DINHEIRO']),
});

export const loginSchema = z.object({
  email: z.string().email({ message: 'Email inválido' }),
  senha: z.string().min(6, { message: 'Senha deve ter pelo menos 6 caracteres' }),
});


