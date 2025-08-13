import { AxiosError } from 'axios';
import type { ApiResponse } from '@/types';

/**
 * Verifica se resposta da API é de sucesso
 */
export const isApiSuccess = <T>(response: ApiResponse<T>): response is { success: true; data: T } => {
  return response.success === true;
};

/**
 * Extrai mensagem de erro da resposta da API
 */
export const getApiErrorMessage = (error: AxiosError | Error | any): string => {
  // Se é erro do Axios
  if (error.isAxiosError) {
    const axiosError = error as AxiosError;
    const responseData = axiosError.response?.data as any;
    
    return responseData?.mensagem || 
           responseData?.message || 
           responseData?.erro || 
           'Erro na comunicação com o servidor';
  }
  
  // Se é um erro comum do JavaScript
  if (error instanceof Error) {
    return error.message;
  }
  
  // Se é uma string
  if (typeof error === 'string') {
    return error;
  }
  
  return 'Erro desconhecido';
};

/**
 * Cria objeto de erro padronizado
 */
export const createApiError = (message: string, status?: number): ApiResponse => {
  return {
    success: false,
    erro: 'Erro da API',
    mensagem: message,
    timestamp: new Date().toISOString(),
  };
};

/**
 * Verifica se erro é de rede
 */
export const isNetworkError = (error: AxiosError): boolean => {
  return error.code === 'NETWORK_ERROR' || error.message === 'Network Error';
};

/**
 * Verifica se erro é de timeout
 */
export const isTimeoutError = (error: AxiosError): boolean => {
  return error.code === 'ECONNABORTED';
};

/**
 * Retry de requisição com backoff exponencial
 */
export const retryWithBackoff = async <T>(
  fn: () => Promise<T>,
  maxRetries = 3,
  baseDelay = 1000
): Promise<T> => {
  let lastError: any;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      
      if (attempt === maxRetries) {
        throw error;
      }
      
      // Só faz retry em erros de rede ou timeout
      if (error.isAxiosError && (isNetworkError(error) || isTimeoutError(error))) {
        const delay = baseDelay * Math.pow(2, attempt);
        await sleep(delay);
      } else {
        throw error;
      }
    }
  }
  
  throw lastError;
};

/**
 * Sleep helper
 */
const sleep = (ms: number): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

/**
 * Debounce de função
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void => {
  let timeoutId: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};

/**
 * Throttle de função
 */
export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void => {
  let lastExecuted = 0;
  
  return (...args: Parameters<T>) => {
    const now = Date.now();
    
    if (now - lastExecuted >= delay) {
      func(...args);
      lastExecuted = now;
    }
  };
};

/**
 * Converte parâmetros de query em string
 */
export const buildQueryString = (params: Record<string, any>): string => {
  const searchParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, String(value));
    }
  });
  
  return searchParams.toString();
};

/**
 * Sanitiza dados para envio
 */
export const sanitizeApiData = (data: any): any => {
  if (data === null || data === undefined) {
    return data;
  }
  
  if (Array.isArray(data)) {
    return data.map(sanitizeApiData);
  }
  
  if (typeof data === 'object') {
    const sanitized: any = {};
    
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined) {
        sanitized[key] = sanitizeApiData(value);
      }
    });
    
    return sanitized;
  }
  
  return data;
};
