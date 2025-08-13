import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import toast from 'react-hot-toast';
import { API_CONFIG } from './constants';

// Create axios instance
const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
axiosInstance.interceptors.request.use(
  (config: AxiosRequestConfig) => {
    // Add authentication token if available
    const token = localStorage.getItem('auth_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Log request in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`);
    }
    
    return config;
  },
  (error) => {
    console.error('❌ Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    // Log successful response in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`✅ API Response: ${response.status} ${response.config.url}`);
    }
    
    return response;
  },
  (error) => {
    const { response } = error;
    
    // Log error in development
    if (process.env.NODE_ENV === 'development') {
      console.error(`❌ API Error: ${response?.status} ${error.config?.url}`, error);
    }
    
    // Handle different error scenarios
    if (response) {
      switch (response.status) {
        case 400:
          toast.error(response.data?.mensagem || 'Dados inválidos');
          break;
        case 401:
          toast.error('Não autorizado. Faça login novamente.');
          // Redirect to login if needed
          // window.location.href = '/login';
          break;
        case 403:
          toast.error('Acesso negado');
          break;
        case 404:
          toast.error(response.data?.mensagem || 'Recurso não encontrado');
          break;
        case 500:
          toast.error('Erro interno do servidor. Tente novamente.');
          break;
        default:
          toast.error('Erro inesperado. Tente novamente.');
      }
    } else if (error.code === 'ECONNABORTED') {
      toast.error('Tempo limite da requisição excedido');
    } else if (error.message === 'Network Error') {
      toast.error('Erro de rede. Verifique sua conexão.');
    } else {
      toast.error('Erro inesperado. Tente novamente.');
    }
    
    return Promise.reject(error);
  }
);

export default axiosInstance;
