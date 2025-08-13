import { useState, useEffect } from 'react';
import { useApi } from './useApi';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';
import type { Transcricao, TranscricaoResponse, StatusTranscricaoResponse } from '@/types';

export function useTranscricao(reuniaoId?: number) {
  const [transcricao, setTranscricao] = useState<Transcricao | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [status, setStatus] = useState<string>('');

  // API para iniciar transcrição
  const iniciarApi = useApi(
    async () => api.transcricao.iniciar(reuniaoId!),
    {
      onSuccess: (response) => {
        setJobId(response.data?.jobId || null);
        setStatus('EM_PROCESSAMENTO');
        toast.success('Transcrição iniciada!');
      },
      onError: (error) => {
        toast.error(`Erro ao iniciar transcrição: ${error}`);
      }
    }
  );

  // API para consultar status
  const statusApi = useApi(
    async () => api.transcricao.consultarStatus(jobId!),
    {
      onSuccess: (response: StatusTranscricaoResponse) => {
        setStatus(response.status);
      }
    }
  );

  // API para processar resultado
  const processarApi = useApi(
    async () => api.transcricao.processar(jobId!, reuniaoId!),
    {
      onSuccess: (response: TranscricaoResponse) => {
        setTranscricao(response.transcricao);
        setStatus('CONCLUIDA');
        toast.success('Transcrição processada com sucesso!');
      },
      onError: (error) => {
        setStatus('ERRO');
        toast.error(`Erro ao processar transcrição: ${error}`);
      }
    }
  );

  // API para buscar transcrição existente
  const buscarApi = useApi(
    async () => api.transcricao.buscar(reuniaoId!),
    {
      onSuccess: (response: TranscricaoResponse) => {
        if (response.encontrada) {
          setTranscricao(response.transcricao);
          setStatus('CONCLUIDA');
        }
      }
    }
  );

  // API para reprocessar
  const reprocessarApi = useApi(
    async () => api.transcricao.reprocessar(reuniaoId!),
    {
      onSuccess: (response: TranscricaoResponse) => {
        if (response.transcricao) {
          setTranscricao(response.transcricao);
          setStatus('CONCLUIDA');
          toast.success('Transcrição reprocessada!');
        } else if (response.status === 'EM_PROCESSAMENTO') {
          setStatus('EM_PROCESSAMENTO');
          toast('Nova transcrição iniciada');
        }
      },
      onError: (error) => {
        toast.error(`Erro ao reprocessar: ${error}`);
      }
    }
  );

  // API para obter apenas o texto
  const obterTextoApi = useApi(
    async (incluirTimestamps = false) => api.transcricao.obterTexto(reuniaoId!, incluirTimestamps),
    {
      onError: (error) => {
        toast.error(`Erro ao obter texto: ${error}`);
      }
    }
  );

  // Ações públicas
  const iniciarTranscricao = async () => {
    if (!reuniaoId) {
      toast.error('ID da reunião não fornecido');
      return;
    }
    return iniciarApi.execute();
  };

  const consultarStatus = async () => {
    if (!jobId) {
      toast.error('Job ID não disponível');
      return;
    }
    return statusApi.execute();
  };

  const processarResultado = async () => {
    if (!jobId || !reuniaoId) {
      toast.error('Job ID ou Reunião ID não disponível');
      return;
    }
    return processarApi.execute();
  };

  const buscarTranscricao = async () => {
    if (!reuniaoId) {
      toast.error('ID da reunião não fornecido');
      return;
    }
    return buscarApi.execute();
  };

  const reprocessarTranscricao = async () => {
    if (!reuniaoId) {
      toast.error('ID da reunião não fornecido');
      return;
    }
    return reprocessarApi.execute();
  };

  const obterTexto = async (incluirTimestamps = false) => {
    if (!reuniaoId) {
      toast.error('ID da reunião não fornecido');
      return;
    }
    return obterTextoApi.execute(incluirTimestamps);
  };

  // Polling do status quando há jobId
  useEffect(() => {
    if (!jobId || status === 'CONCLUIDA' || status === 'ERRO') {
      return;
    }

    const pollInterval = setInterval(() => {
      consultarStatus();
    }, 5000); // Poll a cada 5 segundos

    return () => clearInterval(pollInterval);
  }, [jobId, status]);

  // Auto-processar quando status for CONCLUIDA
  useEffect(() => {
    if (status === 'CONCLUIDA' && jobId && !transcricao) {
      processarResultado();
    }
  }, [status, jobId, transcricao]);

  // Buscar transcrição existente quando reuniaoId mudar
  useEffect(() => {
    if (reuniaoId && !transcricao && !jobId) {
      buscarTranscricao();
    }
  }, [reuniaoId]);

  // Retorno do hook
  return {
    // Estado
    transcricao,
    jobId,
    status,
    
    // Loading states
    iniciando: iniciarApi.loading,
    consultandoStatus: statusApi.loading,
    processando: processarApi.loading,
    buscando: buscarApi.loading,
    reprocessando: reprocessarApi.loading,
    obtendoTexto: obterTextoApi.loading,
    
    // Dados
    textoData: obterTextoApi.data,
    
    // Ações
    iniciarTranscricao,
    consultarStatus,
    processarResultado,
    buscarTranscricao,
    reprocessarTranscricao,
    obterTexto,
    
    // Estados derivados
    isProcessing: status === 'EM_PROCESSAMENTO',
    isCompleted: status === 'CONCLUIDA' && !!transcricao,
    hasError: status === 'ERRO',
    canStart: !jobId && status !== 'EM_PROCESSAMENTO',
    canReprocess: !!transcricao,
  };
}
