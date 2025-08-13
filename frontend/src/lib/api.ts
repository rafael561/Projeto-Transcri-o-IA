import axiosInstance from './axios';
import { API_ENDPOINTS } from './constants';
import type {
  ApiResponse,
  PaginatedResponse,
  Reuniao,
  Transcricao,
  Analise,
  Relatorio,
  UploadRequest,
  UploadResponse,
  TranscricaoResponse,
  AnaliseResponse,
  RelatorioResponse,
  StatusTranscricaoResponse,
  FileValidation,
  FormatosSuportados,
  EspacoDisponivel,
  EstatisticasGerais,
  HistoricoFiltroDTO,
  RiscosResponse,
  OportunidadesResponse,
  ExportResponse,
} from '@/types';

// Audio API
export const audioApi = {
  upload: async (file: File, data: UploadRequest): Promise<UploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('titulo', data.titulo);
    formData.append('dataReuniao', data.dataReuniao);
    if (data.duracao) formData.append('duracao', data.duracao.toString());
    if (data.descricao) formData.append('descricao', data.descricao);

    const response = await axiosInstance.post(API_ENDPOINTS.AUDIO.UPLOAD, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    
    return response.data;
  },

  validar: async (file: File): Promise<FileValidation> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await axiosInstance.post(API_ENDPOINTS.AUDIO.VALIDAR, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    
    return response.data;
  },

  formatosSuportados: async (): Promise<FormatosSuportados> => {
    const response = await axiosInstance.get(API_ENDPOINTS.AUDIO.FORMATOS_SUPORTADOS);
    return response.data;
  },

  espacoDisponivel: async (): Promise<EspacoDisponivel> => {
    const response = await axiosInstance.get(API_ENDPOINTS.AUDIO.ESPACO_DISPONIVEL);
    return response.data;
  },

  limpezaArquivos: async (diasAntigos: number): Promise<ApiResponse> => {
    const response = await axiosInstance.delete(API_ENDPOINTS.AUDIO.LIMPEZA, {
      params: { diasAntigos },
    });
    return response.data;
  },
};

// Transcrição API
export const transcricaoApi = {
  iniciar: async (reuniaoId: number): Promise<ApiResponse<{ jobId: string }>> => {
    const response = await axiosInstance.post(API_ENDPOINTS.TRANSCRICAO.INICIAR(reuniaoId));
    return response.data;
  },

  consultarStatus: async (jobId: string): Promise<StatusTranscricaoResponse> => {
    const response = await axiosInstance.get(API_ENDPOINTS.TRANSCRICAO.STATUS(jobId));
    return response.data;
  },

  processar: async (jobId: string, reuniaoId: number): Promise<TranscricaoResponse> => {
    const response = await axiosInstance.post(API_ENDPOINTS.TRANSCRICAO.PROCESSAR(jobId, reuniaoId));
    return response.data;
  },

  buscar: async (reuniaoId: number): Promise<TranscricaoResponse> => {
    const response = await axiosInstance.get(API_ENDPOINTS.TRANSCRICAO.BUSCAR(reuniaoId));
    return response.data;
  },

  listar: async (): Promise<ApiResponse<{ total: number; transcricoes: Transcricao[] }>> => {
    const response = await axiosInstance.get(API_ENDPOINTS.TRANSCRICAO.LISTAR);
    return response.data;
  },

  reprocessar: async (reuniaoId: number): Promise<TranscricaoResponse> => {
    const response = await axiosInstance.post(API_ENDPOINTS.TRANSCRICAO.REPROCESSAR(reuniaoId));
    return response.data;
  },

  obterTexto: async (reuniaoId: number, incluirTimestamps = false): Promise<ApiResponse<{ texto: string }>> => {
    const response = await axiosInstance.get(API_ENDPOINTS.TRANSCRICAO.TEXTO(reuniaoId), {
      params: { incluirTimestamps },
    });
    return response.data;
  },
};

// Análise API
export const analiseApi = {
  completa: async (reuniaoId: number): Promise<AnaliseResponse> => {
    const response = await axiosInstance.post(API_ENDPOINTS.ANALISE.COMPLETA(reuniaoId));
    return response.data;
  },

  sentimentos: async (reuniaoId: number): Promise<ApiResponse> => {
    const response = await axiosInstance.post(API_ENDPOINTS.ANALISE.SENTIMENTOS(reuniaoId));
    return response.data;
  },

  riscos: async (reuniaoId: number): Promise<RiscosResponse> => {
    const response = await axiosInstance.post(API_ENDPOINTS.ANALISE.RISCOS(reuniaoId));
    return response.data;
  },

  oportunidades: async (reuniaoId: number): Promise<OportunidadesResponse> => {
    const response = await axiosInstance.post(API_ENDPOINTS.ANALISE.OPORTUNIDADES(reuniaoId));
    return response.data;
  },

  decisoes: async (reuniaoId: number): Promise<ApiResponse<{ decisoes: string[] }>> => {
    const response = await axiosInstance.post(API_ENDPOINTS.ANALISE.DECISOES(reuniaoId));
    return response.data;
  },

  resumo: async (reuniaoId: number): Promise<ApiResponse> => {
    const response = await axiosInstance.post(API_ENDPOINTS.ANALISE.RESUMO(reuniaoId));
    return response.data;
  },

  metricas: async (reuniaoId: number): Promise<ApiResponse> => {
    const response = await axiosInstance.get(API_ENDPOINTS.ANALISE.METRICAS(reuniaoId));
    return response.data;
  },
};

// Relatório API
export const relatorioApi = {
  gerar: async (reuniaoId: number, forceRegenerate = false): Promise<RelatorioResponse> => {
    const response = await axiosInstance.post(API_ENDPOINTS.RELATORIO.GERAR(reuniaoId), null, {
      params: { forceRegenerate },
    });
    return response.data;
  },

  buscar: async (reuniaoId: number): Promise<RelatorioResponse> => {
    const response = await axiosInstance.get(API_ENDPOINTS.RELATORIO.BUSCAR(reuniaoId));
    return response.data;
  },

  listar: async (): Promise<ApiResponse<{ total: number; relatorios: Relatorio[] }>> => {
    const response = await axiosInstance.get(API_ENDPOINTS.RELATORIO.LISTAR);
    return response.data;
  },

  exportarPDF: async (reuniaoId: number): Promise<ExportResponse> => {
    const response = await axiosInstance.get(API_ENDPOINTS.RELATORIO.EXPORTAR_PDF(reuniaoId));
    return response.data;
  },

  downloadPDF: async (reuniaoId: number): Promise<Blob> => {
    const response = await axiosInstance.get(API_ENDPOINTS.RELATORIO.EXPORTAR_PDF(reuniaoId), {
      params: { download: true },
      responseType: 'blob',
    });
    return response.data;
  },

  exportarJSON: async (reuniaoId: number): Promise<ExportResponse> => {
    const response = await axiosInstance.get(API_ENDPOINTS.RELATORIO.EXPORTAR_JSON(reuniaoId));
    return response.data;
  },

  downloadJSON: async (reuniaoId: number): Promise<Blob> => {
    const response = await axiosInstance.get(API_ENDPOINTS.RELATORIO.EXPORTAR_JSON(reuniaoId), {
      params: { download: true },
      responseType: 'blob',
    });
    return response.data;
  },

  estatisticas: async (): Promise<ApiResponse<{ estatisticas: EstatisticasGerais }>> => {
    const response = await axiosInstance.get(API_ENDPOINTS.RELATORIO.ESTATISTICAS);
    return response.data;
  },

  buscarPorConteudo: async (palavraChave: string): Promise<ApiResponse<{ relatorios: Relatorio[] }>> => {
    const response = await axiosInstance.get(API_ENDPOINTS.RELATORIO.BUSCAR_CONTEUDO, {
      params: { palavraChave },
    });
    return response.data;
  },
};

// Histórico API
export const historicoApi = {
  buscar: async (filtros: HistoricoFiltroDTO): Promise<PaginatedResponse<Reuniao>> => {
    const response = await axiosInstance.post(API_ENDPOINTS.HISTORICO.BUSCAR, filtros);
    return response.data;
  },

  buscarPorPalavra: async (palavraChave: string, pagina = 0, tamanho = 20): Promise<PaginatedResponse<Reuniao>> => {
    const response = await axiosInstance.get(API_ENDPOINTS.HISTORICO.BUSCAR_PALAVRA, {
      params: { palavraChave, pagina, tamanho },
    });
    return response.data;
  },

  recentes: async (dias = 7): Promise<ApiResponse<{ reunioes: Reuniao[] }>> => {
    const response = await axiosInstance.get(API_ENDPOINTS.HISTORICO.RECENTES, {
      params: { dias },
    });
    return response.data;
  },

  estatisticas: async (): Promise<ApiResponse<{ estatisticas: any }>> => {
    const response = await axiosInstance.get(API_ENDPOINTS.HISTORICO.ESTATISTICAS);
    return response.data;
  },

  buscarPorPeriodo: async (
    dataInicio: string,
    dataFim: string,
    pagina = 0,
    tamanho = 20
  ): Promise<PaginatedResponse<Reuniao>> => {
    const response = await axiosInstance.get(API_ENDPOINTS.HISTORICO.PERIODO, {
      params: { dataInicio, dataFim, pagina, tamanho },
    });
    return response.data;
  },

  buscarPorStatus: async (
    statusTranscricao?: string,
    statusAnalise?: string,
    pagina = 0,
    tamanho = 20
  ): Promise<PaginatedResponse<Reuniao>> => {
    const response = await axiosInstance.get(API_ENDPOINTS.HISTORICO.STATUS, {
      params: { statusTranscricao, statusAnalise, pagina, tamanho },
    });
    return response.data;
  },

  statusDisponiveis: async (): Promise<ApiResponse> => {
    const response = await axiosInstance.get(API_ENDPOINTS.HISTORICO.STATUS_DISPONIVEIS);
    return response.data;
  },
};

// Export all APIs
export const api = {
  audio: audioApi,
  transcricao: transcricaoApi,
  analise: analiseApi,
  relatorio: relatorioApi,
  historico: historicoApi,
};

export default api;
