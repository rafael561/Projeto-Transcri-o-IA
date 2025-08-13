// API Configuration
export const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api',
  TIMEOUT: 30000,
} as const;

// API Endpoints
export const API_ENDPOINTS = {
  // Audio endpoints
  AUDIO: {
    UPLOAD: '/audio/upload',
    VALIDAR: '/audio/validar',
    ANALISAR: (id: number) => `/audio/analisar/${id}`,
    FORMATOS_SUPORTADOS: '/audio/formatos-suportados',
    ESPACO_DISPONIVEL: '/audio/espaco-disponivel',
    LIMPEZA: '/audio/limpeza',
  },
  
  // Transcrição endpoints
  TRANSCRICAO: {
    INICIAR: (id: number) => `/transcricao/iniciar/${id}`,
    STATUS: (jobId: string) => `/transcricao/status/${jobId}`,
    PROCESSAR: (jobId: string, reuniaoId: number) => `/transcricao/processar/${jobId}/${reuniaoId}`,
    BUSCAR: (id: number) => `/transcricao/buscar/${id}`,
    LISTAR: '/transcricao/listar',
    REPROCESSAR: (id: number) => `/transcricao/reprocessar/${id}`,
    TEXTO: (id: number) => `/transcricao/texto/${id}`,
  },
  
  // Análise endpoints
  ANALISE: {
    COMPLETA: (id: number) => `/analise/completa/${id}`,
    SENTIMENTOS: (id: number) => `/analise/sentimentos/${id}`,
    RISCOS: (id: number) => `/analise/riscos/${id}`,
    OPORTUNIDADES: (id: number) => `/analise/oportunidades/${id}`,
    DECISOES: (id: number) => `/analise/decisoes/${id}`,
    RESUMO: (id: number) => `/analise/resumo/${id}`,
    METRICAS: (id: number) => `/analise/metricas/${id}`,
  },
  
  // Relatório endpoints
  RELATORIO: {
    GERAR: (id: number) => `/relatorio/gerar/${id}`,
    EXPORTAR_PDF: (id: number) => `/relatorio/exportar/pdf/${id}`,
    EXPORTAR_JSON: (id: number) => `/relatorio/exportar/json/${id}`,
    BUSCAR: (id: number) => `/relatorio/buscar/${id}`,
    LISTAR: '/relatorio/listar',
    ESTATISTICAS: '/relatorio/estatisticas',
    BUSCAR_CONTEUDO: '/relatorio/buscar-conteudo',
  },
  
  // Histórico endpoints
  HISTORICO: {
    BUSCAR: '/historico/buscar',
    BUSCAR_PALAVRA: '/historico/buscar-palavra',
    RECENTES: '/historico/recentes',
    ESTATISTICAS: '/historico/estatisticas',
    PERIODO: '/historico/periodo',
    STATUS: '/historico/status',
    STATUS_DISPONIVEIS: '/historico/status-disponiveis',
  },
} as const;

// UI Constants
export const UI_CONFIG = {
  ITEMS_PER_PAGE: 20,
  MAX_ITEMS_PER_PAGE: 100,
  DEBOUNCE_DELAY: 300,
  TOAST_DURATION: 5000,
  LOADING_TIMEOUT: 30000,
} as const;

// Status badges configuration
export const STATUS_COLORS = {
  PENDENTE: 'bg-yellow-100 text-yellow-800',
  EM_PROCESSAMENTO: 'bg-purple-100 text-purple-800',
  CONCLUIDA: 'bg-green-100 text-green-800',
  ERRO: 'bg-red-100 text-red-800',
} as const;

// File upload configuration
export const UPLOAD_CONFIG = {
  MAX_SIZE: 100 * 1024 * 1024, // 100MB
  CHUNK_SIZE: 1024 * 1024, // 1MB chunks
  ALLOWED_TYPES: [
    'audio/mp3', 'audio/mpeg', 'audio/wav', 'audio/m4a', 
    'audio/ogg', 'audio/flac', 'audio/aac',
    'video/mp4', 'video/avi', 'video/mov', 'video/mkv', 'video/webm'
  ],
  ALLOWED_EXTENSIONS: [
    '.mp3', '.wav', '.m4a', '.ogg', '.flac', '.aac',
    '.mp4', '.avi', '.mov', '.mkv', '.webm'
  ],
} as const;

// Navigation routes
export const ROUTES = {
  HOME: '/',
  UPLOAD: '/upload',
  TRANSCRICAO: '/transcricao',
  ANALISE: '/analise',
  RELATORIO: '/relatorio',
  HISTORICO: '/historico',
} as const;
