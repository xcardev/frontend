import { addMonths, format } from 'date-fns';

/**
 * Calcula a data de vencimento baseada na recorrência do plano
 * @param recorrência - MENSAL, TRIMESTRAL, SEMESTRAL, ANUAL
 * @param dataBase - Data base para cálculo (padrão: hoje)
 * @returns Data de vencimento formatada (yyyy-MM-dd)
 */
export const calcularDataVencimento = (
  recorrência: string,
  dataBase: Date = new Date()
): string => {
  let meses = 1;
  
  switch (recorrência) {
    case 'MENSAL':
      meses = 1;
      break;
    case 'TRIMESTRAL':
      meses = 3;
      break;
    case 'SEMESTRAL':
      meses = 6;
      break;
    case 'ANUAL':
      meses = 12;
      break;
    default:
      meses = 1;
  }
  
  const dataVencimento = addMonths(dataBase, meses);
  return format(dataVencimento, 'yyyy-MM-dd');
};

/**
 * Formata data para input type="date" (yyyy-MM-dd)
 */
export const formatDateInput = (date: string | Date): string => {
  if (typeof date === 'string') {
    return date.split('T')[0];
  }
  return format(date, 'yyyy-MM-dd');
};

