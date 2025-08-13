import { BaseEntity } from './index';

export interface Transcricao extends BaseEntity {
  reuniaoId: number;
  textoCompleto: string;
  textoComTimestamps?: string;
  segmentos?: SegmentoTranscricao[];
  participantesDetectados?: ParticipanteInfo[];
  metadados?: MetadatosTranscricao;
}

export interface SegmentoTranscricao {
  timestamp?: string;
  speaker?: string;
  texto: string;
  confianca?: number;
  inicio?: number; // em segundos
  fim?: number; // em segundos
}

export interface ParticipanteInfo {
  nome: string;
  tempoFala: number; // em segundos
  totalPalavras: number;
  percentualParticipacao: number;
}

export interface MetadatosTranscricao {
  precisaoGeral?: number;
  idiomaDetectado?: string;
  totalPalavras?: number;
  duracaoAudio?: number; // em segundos
  apiUtilizada?: string;
  dataProcessamento?: string;
  tempoProcessamento?: number; // em millisegundos
}

export interface TranscricaoResponse {
  reuniaoId: number;
  transcricao: Transcricao;
  jobId?: string;
  status?: string;
  encontrada?: boolean;
}

export interface StatusTranscricaoResponse {
  success: boolean;
  jobId: string;
  status: string;
  progresso?: string;
  statusRaw?: string;
  timestamp: string;
}
