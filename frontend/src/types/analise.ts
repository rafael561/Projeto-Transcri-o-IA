import { BaseEntity, NivelRisco } from './index';

export interface Analise extends BaseEntity {
  reuniaoId: number;
  resumoGeral: string;
  principaisDecisoes: string[];
  topicosAbordados: string[];
  riscosIdentificados: RiscoIdentificado[];
  oportunidadesIdentificadas: OportunidadeIdentificada[];
  analiseEmocional: AnaliseEmocional;
  metricas: MetricasReuniao;
}

export interface RiscoIdentificado {
  descricao: string;
  categoria?: string;
  nivelRisco: NivelRisco;
  contexto?: string;
}

export interface OportunidadeIdentificada {
  descricao: string;
  categoria?: string;
  potencial: NivelRisco; // usando mesmo enum
  contexto?: string;
}

export interface AnaliseEmocional {
  sentimentoGeral: 'POSITIVO' | 'NEUTRO' | 'NEGATIVO';
  scorePositividade: number; // 0.0 a 1.0
  momentosTensao: string[];
  momentosPositivos: string[];
}

export interface MetricasReuniao {
  totalInterrupcoes?: number;
  tempoMedioFala?: number;
  participanteMaisAtivo?: string;
  participanteMenosAtivo?: string;
  totalPerguntas?: number;
  totalDecisoes?: number;
  dataAnalise: string;
  tempoProcessamento: number; // em millisegundos
}

export interface AnaliseResponse {
  success: boolean;
  reuniaoId: number;
  analise: Analise;
  tempoProcessamento?: number;
}

export interface RiscosResponse {
  success: boolean;
  reuniaoId: number;
  totalRiscos: number;
  riscos: RiscoIdentificado[];
  estatisticas?: {
    altos: number;
    medios: number;
    baixos: number;
  };
}

export interface OportunidadesResponse {
  success: boolean;
  reuniaoId: number;
  totalOportunidades: number;
  oportunidades: OportunidadeIdentificada[];
  estatisticas?: {
    altas: number;
    medias: number;
    baixas: number;
  };
}
