import { BaseEntity, NivelPrioridade } from './index';
import { ParticipanteInfo } from './transcricao';

export interface Relatorio extends BaseEntity {
  reuniaoId: number;
  tituloReuniao: string;
  dataReuniao: string;
  duracao: number;
  furpsAnalise: FurpsAnalise;
  participantes: ParticipanteResumo[];
  resumoExecutivo: string;
  conclusoes: string;
  proximosPassos: string[];
  metadados: MetadatosRelatorio;
}

export interface FurpsAnalise {
  funcionalidade: FurpsSecao;
  usabilidade: FurpsSecao;
  confiabilidade: FurpsSecao;
  performance: FurpsSecao;
  suportabilidade: FurpsSecao;
}

export interface FurpsSecao {
  resumo: string;
  pontosPrincipais: string[];
  recomendacoes?: string[];
  nivelPrioridade: NivelPrioridade;
}

export interface ParticipanteResumo {
  nome: string;
  tempoFala: number;
  percentualParticipacao: number;
  totalContribuicoes: number;
  cargo?: string;
}

export interface MetadatosRelatorio {
  dataGeracao: string;
  versao: string;
  formatoExportacao?: string;
  tempoProcessamentoTotal?: number;
  apiTranscricao?: string;
  apiAnalise?: string;
}

export interface RelatorioResponse {
  success: boolean;
  reuniaoId: number;
  relatorio: Relatorio;
  encontrado?: boolean;
}

export interface ExportResponse {
  success: boolean;
  reuniaoId: number;
  message: string;
  pdfPath?: string;
  jsonPath?: string;
  downloadUrl?: string;
}

export type FormatoExportacao = 'PDF' | 'JSON';
