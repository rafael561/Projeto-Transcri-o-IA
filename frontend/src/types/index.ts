export * from './api';
export * from './reuniao';
export * from './transcricao';
export * from './analise';
export * from './relatorio';
export * from './upload';

// Tipos base comuns
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  erro?: string;
  mensagem?: string;
  timestamp?: string;
}

export interface PaginatedResponse<T = any> {
  content: T[];
  pageable: {
    pageNumber: number;
    pageSize: number;
    totalElements: number;
    totalPages: number;
    first: boolean;
    last: boolean;
  };
}

export interface BaseEntity {
  id: number;
  dataCriacao?: string;
  dataAtualizacao?: string;
}

export type StatusTranscricao = 'PENDENTE' | 'EM_PROCESSAMENTO' | 'CONCLUIDA' | 'ERRO';
export type StatusAnalise = 'PENDENTE' | 'EM_PROCESSAMENTO' | 'CONCLUIDA' | 'ERRO';
export type NivelRisco = 'BAIXO' | 'MEDIO' | 'ALTO';
export type NivelPrioridade = 'BAIXA' | 'MEDIA' | 'ALTA';
