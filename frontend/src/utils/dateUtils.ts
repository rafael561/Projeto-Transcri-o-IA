import { format, parseISO, startOfDay, endOfDay, subDays, addDays, isValid } from 'date-fns';
import { ptBR } from 'date-fns/locale';

/**
 * Converte string ISO para Date
 */
export const parseDate = (dateString: string): Date | null => {
  try {
    const date = parseISO(dateString);
    return isValid(date) ? date : null;
  } catch {
    return null;
  }
};

/**
 * Formata data para input date HTML
 */
export const formatDateForInput = (date: Date | string): string => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(dateObj)) return '';
    return format(dateObj, 'yyyy-MM-dd');
  } catch {
    return '';
  }
};

/**
 * Formata data e hora para input datetime-local HTML
 */
export const formatDateTimeForInput = (date: Date | string): string => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(dateObj)) return '';
    return format(dateObj, "yyyy-MM-dd'T'HH:mm");
  } catch {
    return '';
  }
};

/**
 * Obtém início do dia
 */
export const getStartOfDay = (date: Date | string): Date => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return startOfDay(dateObj);
};

/**
 * Obtém fim do dia
 */
export const getEndOfDay = (date: Date | string): Date => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return endOfDay(dateObj);
};

/**
 * Obtém data de N dias atrás
 */
export const getDaysAgo = (days: number): Date => {
  return subDays(new Date(), days);
};

/**
 * Obtém data daqui a N dias
 */
export const getDaysFromNow = (days: number): Date => {
  return addDays(new Date(), days);
};

/**
 * Verifica se data está dentro de um período
 */
export const isDateInRange = (
  date: Date | string,
  startDate: Date | string,
  endDate: Date | string
): boolean => {
  try {
    const checkDate = typeof date === 'string' ? parseISO(date) : date;
    const start = typeof startDate === 'string' ? parseISO(startDate) : startDate;
    const end = typeof endDate === 'string' ? parseISO(endDate) : endDate;

    return checkDate >= start && checkDate <= end;
  } catch {
    return false;
  }
};

/**
 * Obtém nome do mês em português
 */
export const getMonthName = (date: Date | string): string => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return format(dateObj, 'MMMM', { locale: ptBR });
  } catch {
    return '';
  }
};

/**
 * Obtém nome do dia da semana em português
 */
export const getDayName = (date: Date | string): string => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return format(dateObj, 'EEEE', { locale: ptBR });
  } catch {
    return '';
  }
};

/**
 * Obtém período padrão (últimos 30 dias)
 */
export const getDefaultDateRange = () => {
  const end = new Date();
  const start = getDaysAgo(30);
  
  return {
    start: formatDateForInput(start),
    end: formatDateForInput(end),
  };
};

/**
 * Valida se string é uma data válida
 */
export const isValidDateString = (dateString: string): boolean => {
  try {
    const date = parseISO(dateString);
    return isValid(date);
  } catch {
    return false;
  }
};
