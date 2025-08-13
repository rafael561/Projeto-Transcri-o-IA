import { useState } from 'react';
import { useApi } from './useApi';
import { useDebounce } from './useDebounce';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';
import type { Reuniao, PaginatedResponse } from '@/types';

interface HistoricoFiltros {
  palavraChave?: string;
  dataInicio?: string;
  dataFim?: string;
  participantes?: string[];
  statusTranscricao?: string;
  statusAnalise?: string;
  duracaoMinima?: number;
  duracaoMaxima?: number;
  ordenarPor?: string;
  pagina: number;
  tamanho: number;
}

const filtrosIniciais: HistoricoFiltros = {
  pagina: 0,
  tamanho: 20,
  ordenarPor: 'DATA_DESC',
};

export function useHistorico() {
  const [filtros, setFiltros] = useState<HistoricoFiltros>(filtrosIniciais);
  const [reunioes, setReunioes] = useState<Reuniao[]>([]);
  const [pagination, setPagination] = useState({
    pageNumber: 0,
    pageSize: 20,
    totalElements: 0,
    totalPages: 0,
    first: true,
    last: true,
  });

  // Debounce da busca por palavra-chave
  const debouncedPalavraChave = useDebounce(filtros.palavraChave || '', 500);

  // API para busca com filtros
  const buscarApi = useApi(
    async () => api.historico.buscar(filtros),
    {
      onSuccess: (response: PaginatedResponse<Reuniao>) => {
        setReunioes(response.content);
        setPagination(response.pageable);
      },
      onError: (error) => {
        toast.error(`Erro na busca: ${error}`);
      }
    }
  );

  // API para busca por palavra-chave
  const buscarPorPalavraApi = useApi(
    async (palavraChave: string, pagina = 0, tamanho = 20) => 
      api.historico.buscarPorPalavra(palavraChave, pagina, tamanho),
    {
      onSuccess: (response: PaginatedResponse<Reuniao>) => {
        setReunioes(response.content);
        setPagination(response.pageable);
      },
      onError: (error) => {
        toast.error(`Erro na busca por palavra: ${error}`);
      }
    }
  );

  // API para reuniões recentes
  const recentesApi = useApi(
    async (dias = 7) => api.historico.recentes(dias),
    {
      onSuccess: (response) => {
        setReunioes(response.data?.reunioes || []);
        // Para reuniões recentes, não há paginação
        setPagination({
          pageNumber: 0,
          pageSize: response.data?.reunioes?.length || 0,
          totalElements: response.data?.reunioes?.length || 0,
          totalPages: 1,
          first: true,
          last: true,
        });
      },
      onError: (error) => {
        toast.error(`Erro ao buscar reuniões recentes: ${error}`);
      }
    }
  );

  // API para busca por período
  const buscarPorPeriodoApi = useApi(
    async (dataInicio: string, dataFim: string, pagina = 0, tamanho = 20) => 
      api.historico.buscarPorPeriodo(dataInicio, dataFim, pagina, tamanho),
    {
      onSuccess: (response: PaginatedResponse<Reuniao>) => {
        setReunioes(response.content);
        setPagination(response.pageable);
      },
      onError: (error) => {
        toast.error(`Erro na busca por período: ${error}`);
      }
    }
  );

  // API para busca por status
  const buscarPorStatusApi = useApi(
    async (statusTranscricao?: string, statusAnalise?: string, pagina = 0, tamanho = 20) => 
      api.historico.buscarPorStatus(statusTranscricao, statusAnalise, pagina, tamanho),
    {
      onSuccess: (response: PaginatedResponse<Reuniao>) => {
        setReunioes(response.content);
        setPagination(response.pageable);
      },
      onError: (error) => {
        toast.error(`Erro na busca por status: ${error}`);
      }
    }
  );

  // API para estatísticas
  const estatisticasApi = useApi(
    async () => api.historico.estatisticas(),
    {
      onError: (error) => {
        toast.error(`Erro ao obter estatísticas: ${error}`);
      }
    }
  );

  // Atualizar filtros
  const updateFiltros = (novosFiltros: Partial<HistoricoFiltros>) => {
    setFiltros(prev => ({
      ...prev,
      ...novosFiltros,
      // Reset página quando filtros mudam
      pagina: novosFiltros.pagina !== undefined ? novosFiltros.pagina : 0,
    }));
  };

  // Limpar filtros
  const limparFiltros = () => {
    setFiltros(filtrosIniciais);
    setReunioes([]);
    setPagination({
      pageNumber: 0,
      pageSize: 20,
      totalElements: 0,
      totalPages: 0,
      first: true,
      last: true,
    });
  };

  // Buscar com filtros atuais
  const buscar = async () => {
    return buscarApi.execute();
  };

  // Buscar por palavra-chave
  const buscarPorPalavra = async (palavraChave: string, pagina = 0) => {
    if (!palavraChave.trim()) {
      toast.error('Digite uma palavra-chave para buscar');
      return;
    }
    return buscarPorPalavraApi.execute(palavraChave, pagina, filtros.tamanho);
  };

  // Buscar reuniões recentes
  const buscarRecentes = async (dias = 7) => {
    return recentesApi.execute(dias);
  };

  // Buscar por período
  const buscarPorPeriodo = async (dataInicio: string, dataFim: string, pagina = 0) => {
    if (!dataInicio || !dataFim) {
      toast.error('Selecione o período de busca');
      return;
    }
    return buscarPorPeriodoApi.execute(dataInicio, dataFim, pagina, filtros.tamanho);
  };

  // Buscar por status
  const buscarPorStatus = async (
    statusTranscricao?: string, 
    statusAnalise?: string, 
    pagina = 0
  ) => {
    return buscarPorStatusApi.execute(statusTranscricao, statusAnalise, pagina, filtros.tamanho);
  };

  // Obter estatísticas
  const obterEstatisticas = async () => {
    return estatisticasApi.execute();
  };

  // Ir para página específica
  const irParaPagina = async (pagina: number) => {
    updateFiltros({ pagina });
    
    // Executar busca baseada no tipo atual
    if (debouncedPalavraChave) {
      await buscarPorPalavra(debouncedPalavraChave, pagina);
    } else {
      await buscar();
    }
  };

  // Mudar tamanho da página
  const mudarTamanhoPagina = async (tamanho: number) => {
    updateFiltros({ tamanho, pagina: 0 });
    await buscar();
  };

  return {
    // Estado
    filtros,
    reunioes,
    pagination,
    
    // Loading states
    buscando: buscarApi.loading,
    buscandoPorPalavra: buscarPorPalavraApi.loading,
    buscandoRecentes: recentesApi.loading,
    buscandoPorPeriodo: buscarPorPeriodoApi.loading,
    buscandoPorStatus: buscarPorStatusApi.loading,
    obtendoEstatisticas: estatisticasApi.loading,
    
    // Dados
    estatisticas: estatisticasApi.data,
    
    // Ações de filtro
    updateFiltros,
    limparFiltros,
    
    // Ações de busca
    buscar,
    buscarPorPalavra,
    buscarRecentes,
    buscarPorPeriodo,
    buscarPorStatus,
    obterEstatisticas,
    
    // Navegação
    irParaPagina,
    mudarTamanhoPagina,
    
    // Estados derivados
    hasResults: reunioes.length > 0,
    isFirstPage: pagination.first,
    isLastPage: pagination.last,
    totalResults: pagination.totalElements,
    currentPage: pagination.pageNumber,
    totalPages: pagination.totalPages,
    
    // Helpers
    hasFilters: Object.keys(filtros).some(key => 
      key !== 'pagina' && key !== 'tamanho' && key !== 'ordenarPor' && 
      filtros[key as keyof HistoricoFiltros] !== undefined
    ),
  };
}
