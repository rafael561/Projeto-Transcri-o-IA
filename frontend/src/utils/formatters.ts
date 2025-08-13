import { format, formatDistanceToNow, parseISO, isValid } from 'date-fns';
import { ptBR } from 'date-fns/locale';

/**
 * Formata data para exibição brasileira
 */
export const formatDate = (date: string | Date, pattern = 'dd/MM/yyyy'): string => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(dateObj)) return 'Data inválida';
    return format(dateObj, pattern, { locale: ptBR });
  } catch (error) {
    return 'Data inválida';
  }
};

/**
 * Formata data e hora para exibição brasileira
 */
export const formatDateTime = (date: string | Date): string => {
  return formatDate(date, 'dd/MM/yyyy HH:mm');
};

/**
 * Formata tempo relativo (ex: "há 2 horas")
 */
export const formatRelativeTime = (date: string | Date): string => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(dateObj)) return 'Data inválida';
    return formatDistanceToNow(dateObj, { 
      addSuffix: true, 
      locale: ptBR 
    });
  } catch (error) {
    return 'Data inválida';
  }
};

/**
 * Formata duração em segundos para formato legível
 */
export const formatDuration = (seconds: number): string => {
  if (!seconds || seconds < 0) return '0s';
  
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;
  
  const parts: string[] = [];
  
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}min`);
  if (remainingSeconds > 0 || parts.length === 0) {
    parts.push(`${remainingSeconds}s`);
  }
  
  return parts.join(' ');
};

/**
 * Formata duração em minutos para formato legível
 */
export const formatDurationMinutes = (minutes: number): string => {
  if (!minutes || minutes < 0) return '0 minutos';
  
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  
  if (hours === 0) {
    return `${remainingMinutes} minuto${remainingMinutes !== 1 ? 's' : ''}`;
  } else if (remainingMinutes === 0) {
    return `${hours} hora${hours !== 1 ? 's' : ''}`;
  } else {
    return `${hours}h${remainingMinutes.toString().padStart(2, '0')}min`;
  }
};

/**
 * Formata tamanho de arquivo para formato legível
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};

/**
 * Formata número para formato brasileiro
 */
export const formatNumber = (num: number, decimals = 0): string => {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num);
};

/**
 * Formata porcentagem
 */
export const formatPercentage = (value: number, decimals = 1): string => {
  return `${formatNumber(value, decimals)}%`;
};

/**
 * Formata precisão (0-1) para porcentagem
 */
export const formatAccuracy = (value: number): string => {
  return formatPercentage(value * 100, 1);
};

/**
 * Capitaliza primeira letra
 */
export const capitalize = (str: string): string => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

/**
 * Trunca texto com reticências
 */
export const truncateText = (text: string, maxLength: number): string => {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + '...';
};

/**
 * Formata status para exibição
 */
export const formatStatus = (status: string): string => {
  const statusMap: { [key: string]: string } = {
    'PENDENTE': 'Pendente',
    'EM_PROCESSAMENTO': 'Em Processamento',
    'CONCLUIDA': 'Concluída',
    'ERRO': 'Erro',
    'POSITIVO': 'Positivo',
    'NEGATIVO': 'Negativo',
    'NEUTRO': 'Neutro',
    'ALTO': 'Alto',
    'MEDIO': 'Médio',
    'BAIXO': 'Baixo',
    'ALTA': 'Alta',
    'MEDIA': 'Média',
    'BAIXA': 'Baixa',
  };
  
  return statusMap[status] || capitalize(status);
};

/**
 * Remove acentos de string
 */
export const removeAccents = (str: string): string => {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
};

/**
 * Cria slug a partir de string
 */
export const createSlug = (str: string): string => {
  return removeAccents(str)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
};
