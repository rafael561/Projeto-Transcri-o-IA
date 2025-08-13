export interface UploadFile {
  file: File;
  nome: string;
  tamanho: number;
  tipo: string;
  progresso: number;
  status: UploadStatus;
  erro?: string;
  reuniaoId?: number;
}

export type UploadStatus = 'pendente' | 'uploading' | 'concluido' | 'erro';

export interface UploadRequest {
  titulo: string;
  dataReuniao: string;
  duracao?: number;
  descricao?: string;
  participantesEsperados?: string[];
  idioma?: string;
}

export interface UploadResponse {
  success: boolean;
  message: string;
  reuniaoId: number;
  titulo: string;
  dataReuniao: string;
  duracao: number;
  statusTranscricao: string;
  arquivo: string;
}

export interface FileValidation {
  valido: boolean;
  erro?: string;
  nomeArquivo: string;
  tamanho?: number;
  tipoMIME?: string;
}

export interface FormatosSuportados {
  formatosSuportados: string[];
  tamanhoMaximo: string;
  observacoes: string;
}

export interface EspacoDisponivel {
  espacoDisponivelBytes: number;
  espacoDisponivelMB: number;
  espacoDisponivelGB: number;
}

// Constantes para validação
export const ALLOWED_AUDIO_TYPES = [
  'audio/mp3',
  'audio/mpeg',
  'audio/wav',
  'audio/wave',
  'audio/x-wav',
  'audio/m4a',
  'audio/mp4',
  'audio/ogg',
  'audio/flac',
  'audio/aac'
];

export const ALLOWED_VIDEO_TYPES = [
  'video/mp4',
  'video/avi',
  'video/mov',
  'video/quicktime',
  'video/mkv',
  'video/wmv',
  'video/webm'
];

export const ALLOWED_EXTENSIONS = [
  '.mp3', '.wav', '.m4a', '.ogg', '.flac', '.aac',
  '.mp4', '.avi', '.mov', '.mkv', '.wmv', '.webm'
];

export const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB
