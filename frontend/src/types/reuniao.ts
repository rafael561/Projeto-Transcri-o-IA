import { BaseEntity, StatusTranscricao, StatusAnalise } from './index';

export interface Reuniao extends BaseEntity {
  titulo: string;
  dataReuniao: string;
  duracao: number; // em minutos
  arquivoAudio?: string;
  statusTranscricao: StatusTranscricao;
  statusAnalise: StatusAnalise;
  participantes?: Participante[];
}

export interface Participante extends BaseEntity {
  reuniaoId: number;
  nome: string;
  tempoFala?: number; // em segundos
  totalPalavras?: number;
  percentualParticipacao?: number;
  cargo?: string;
  departamento?: string;
}

export interface CriarReuniaoRequest {
  titulo: string;
  dataReuniao: string;
  duracao?: number;
  descricao?: string;
  participantesEsperados?: string[];
  idioma?: string;
}
