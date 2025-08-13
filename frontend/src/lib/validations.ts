import { z } from 'zod';
import { UPLOAD_CONFIG } from './constants';

// Schema para upload de arquivo
export const uploadSchema = z.object({
  titulo: z
    .string()
    .min(1, 'Título é obrigatório')
    .max(500, 'Título deve ter no máximo 500 caracteres'),
  
  dataReuniao: z
    .string()
    .min(1, 'Data da reunião é obrigatória')
    .refine((date) => {
      const parsedDate = new Date(date);
      return !isNaN(parsedDate.getTime());
    }, 'Data inválida'),
  
  duracao: z
    .number()
    .min(1, 'Duração deve ser maior que 0')
    .max(480, 'Duração máxima de 8 horas')
    .optional(),
  
  descricao: z
    .string()
    .max(1000, 'Descrição deve ter no máximo 1000 caracteres')
    .optional(),
  
  participantesEsperados: z
    .array(z.string())
    .optional(),
  
  idioma: z
    .string()
    .optional(),
});

// Schema para filtros de histórico
export const historicoFiltroSchema = z.object({
  palavraChave: z.string().optional(),
  
  dataInicio: z
    .string()
    .optional()
    .refine((date) => {
      if (!date) return true;
      return !isNaN(new Date(date).getTime());
    }, 'Data de início inválida'),
  
  dataFim: z
    .string()
    .optional()
    .refine((date) => {
      if (!date) return true;
      return !isNaN(new Date(date).getTime());
    }, 'Data de fim inválida'),
  
  participantes: z.array(z.string()).optional(),
  
  statusTranscricao: z
    .enum(['PENDENTE', 'EM_PROCESSAMENTO', 'CONCLUIDA', 'ERRO'])
    .optional(),
  
  statusAnalise: z
    .enum(['PENDENTE', 'EM_PROCESSAMENTO', 'CONCLUIDA', 'ERRO'])
    .optional(),
  
  duracaoMinima: z.number().min(0).optional(),
  duracaoMaxima: z.number().min(0).optional(),
  
  ordenarPor: z
    .enum(['DATA_ASC', 'DATA_DESC', 'TITULO_ASC', 'TITULO_DESC', 'DURACAO_ASC', 'DURACAO_DESC'])
    .default('DATA_DESC'),
  
  pagina: z.number().min(0).default(0),
  tamanho: z.number().min(1).max(100).default(20),
});

// Schema para busca por palavra-chave
export const searchSchema = z.object({
  query: z
    .string()
    .min(2, 'Busca deve ter pelo menos 2 caracteres')
    .max(100, 'Busca deve ter no máximo 100 caracteres'),
});

// Validações personalizadas para arquivos
export const validateFile = (file: File) => {
  const errors: string[] = [];
  
  // Validar tamanho
  if (file.size > UPLOAD_CONFIG.MAX_SIZE) {
    errors.push(`Arquivo muito grande. Máximo: ${formatFileSize(UPLOAD_CONFIG.MAX_SIZE)}`);
  }
  
  // Validar tipo
  if (!UPLOAD_CONFIG.ALLOWED_TYPES.includes(file.type)) {
    errors.push('Tipo de arquivo não suportado');
  }
  
  // Validar extensão
  const extension = '.' + file.name.split('.').pop()?.toLowerCase();
  if (!UPLOAD_CONFIG.ALLOWED_EXTENSIONS.includes(extension)) {
    errors.push('Extensão de arquivo não permitida');
  }
  
  return {
    valid: errors.length === 0,
    errors,
  };
};

// Helper para formatar tamanho de arquivo
const formatFileSize = (bytes: number): string => {
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  if (bytes === 0) return '0 Bytes';
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${Math.round(bytes / Math.pow(1024, i))} ${sizes[i]}`;
};

// Validação de data range
export const validateDateRange = (startDate: string, endDate: string) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return { valid: false, error: 'Datas inválidas' };
  }
  
  if (start > end) {
    return { valid: false, error: 'Data de início deve ser anterior à data de fim' };
  }
  
  return { valid: true };
};

// Validação de email
export const emailSchema = z
  .string()
  .email('Email inválido');

// Validação de URL
export const urlSchema = z
  .string()
  .url('URL inválida');

// Schema para configurações do usuário
export const userSettingsSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']).default('system'),
  language: z.enum(['pt-BR', 'en-US']).default('pt-BR'),
  notifications: z.boolean().default(true),
  autoRefresh: z.boolean().default(true),
  itemsPerPage: z.number().min(10).max(100).default(20),
});

// Tipos derivados dos schemas
export type UploadFormData = z.infer<typeof uploadSchema>;
export type HistoricoFiltroData = z.infer<typeof historicoFiltroSchema>;
export type SearchFormData = z.infer<typeof searchSchema>;
export type UserSettingsData = z.infer<typeof userSettingsSchema>;
