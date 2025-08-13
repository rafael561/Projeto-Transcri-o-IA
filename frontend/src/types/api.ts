export interface ApiConfig {
  baseURL: string;
  timeout: number;
}

export interface ApiError {
  success: false;
  erro: string;
  mensagem: string;
  timestamp: string;
  status?: number;
}

export interface ApiSuccessResponse<T = any> {
  success: true;
  data?: T;
  message?: string;
  timestamp?: string;
}

export type ApiResponse<T = any> = ApiSuccessResponse<T> | ApiError;

// Tipos para parâmetros de filtro
export interface FilterParams {
  pagina?: number;
  tamanho?: number;
  ordenarPor?: string;
}

export interface DateRangeFilter {
  dataInicio?: string;
  dataFim?: string;
}

// Tipos para estatísticas
export interface StatusCount {
  [key: string]: number;
}

export interface EstatisticasGerais {
  reunioes_por_status_transcricao: StatusCount;
  reunioes_por_status_analise: StatusCount;
  estatisticas_transcricao?: {
    total_transcricoes: number;
    precisao_media: number;
    tempo_processamento_medio: number;
    duracao_media_audio: number;
    palavras_media: number;
  };
  estatisticas_relatorio?: {
    total_relatorios: number;
    tempo_processamento_medio: number;
  };
  relatorios_por_mes?: Array<{
    ano: number;
    mes: number;
    total: number;
  }>;
}
