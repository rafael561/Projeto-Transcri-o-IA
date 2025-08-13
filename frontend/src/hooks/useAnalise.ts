import { useState } from 'react';
import { useApi } from './useApi';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';
import type { 
  Analise, 
  AnaliseResponse, 
  RiscosResponse, 
  OportunidadesResponse 
} from '@/types';

export function useAnalise(reuniaoId?: number) {
  const [analise, setAnalise] = useState<Analise | null>(null);

  // API para análise completa
  const analiseCompletaApi = useApi(
    async () => api.analise.completa(reuniaoId!),
    {
      onSuccess: (response: AnaliseResponse) => {
        setAnalise(response.analise);
        toast.success('Análise concluída com sucesso!');
      },
      onError: (error) => {
        toast.error(`Erro na análise: ${error}`);
      }
    }
  );

  // API para análise de sentimentos
  const sentimentosApi = useApi(
    async () => api.analise.sentimentos(reuniaoId!),
    {
      onError: (error) => {
        toast.error(`Erro na análise de sentimentos: ${error}`);
      }
    }
  );

  // API para identificação de riscos
  const riscosApi = useApi(
    async () => api.analise.riscos(reuniaoId!),
    {
      onError: (error) => {
        toast.error(`Erro na identificação de riscos: ${error}`);
      }
    }
  );

  // API para identificação de oportunidades
  const oportunidadesApi = useApi(
    async () => api.analise.oportunidades(reuniaoId!),
    {
      onError: (error) => {
        toast.error(`Erro na identificação de oportunidades: ${error}`);
      }
    }
  );

  // API para extração de decisões
  const decisoesApi = useApi(
    async () => api.analise.decisoes(reuniaoId!),
    {
      onError: (error) => {
        toast.error(`Erro na extração de decisões: ${error}`);
      }
    }
  );

  // API para resumo executivo
  const resumoApi = useApi(
    async () => api.analise.resumo(reuniaoId!),
    {
      onError: (error) => {
        toast.error(`Erro na geração do resumo: ${error}`);
      }
    }
  );

  // API para métricas
  const metricasApi = useApi(
    async () => api.analise.metricas(reuniaoId!),
    {
      onError: (error) => {
        toast.error(`Erro ao obter métricas: ${error}`);
      }
    }
  );

  // Executar análise completa
  const analisarCompleto = async () => {
    if (!reuniaoId) {
      toast.error('ID da reunião não fornecido');
      return;
    }
    return analiseCompletaApi.execute();
  };

  // Analisar sentimentos
  const analisarSentimentos = async () => {
    if (!reuniaoId) {
      toast.error('ID da reunião não fornecido');
      return;
    }
    return sentimentosApi.execute();
  };

  // Identificar riscos
  const identificarRiscos = async () => {
    if (!reuniaoId) {
      toast.error('ID da reunião não fornecido');
      return;
    }
    return riscosApi.execute();
  };

  // Identificar oportunidades
  const identificarOportunidades = async () => {
    if (!reuniaoId) {
      toast.error('ID da reunião não fornecido');
      return;
    }
    return oportunidadesApi.execute();
  };

  // Extrair decisões
  const extrairDecisoes = async () => {
    if (!reuniaoId) {
      toast.error('ID da reunião não fornecido');
      return;
    }
    return decisoesApi.execute();
  };

  // Gerar resumo executivo
  const gerarResumo = async () => {
    if (!reuniaoId) {
      toast.error('ID da reunião não fornecido');
      return;
    }
    return resumoApi.execute();
  };

  // Obter métricas
  const obterMetricas = async () => {
    if (!reuniaoId) {
      toast.error('ID da reunião não fornecido');
      return;
    }
    return metricasApi.execute();
  };

  // Executar todas as análises
  const executarTodasAnalises = async () => {
    if (!reuniaoId) {
      toast.error('ID da reunião não fornecido');
      return;
    }

    const results = await Promise.allSettled([
      analisarCompleto(),
      analisarSentimentos(),
      identificarRiscos(),
      identificarOportunidades(),
      extrairDecisoes(),
      gerarResumo(),
      obterMetricas(),
    ]);

    const sucessCount = results.filter(r => r.status === 'fulfilled').length;
    const errorCount = results.filter(r => r.status === 'rejected').length;

    if (sucessCount > 0) {
      toast.success(`${sucessCount} análises concluídas com sucesso`);
    }
    
    if (errorCount > 0) {
      toast.error(`${errorCount} análises falharam`);
    }

    return results;
  };

  return {
    // Estado
    analise,
    
    // Loading states
    analisandoCompleto: analiseCompletaApi.loading,
    analisandoSentimentos: sentimentosApi.loading,
    identificandoRiscos: riscosApi.loading,
    identificandoOportunidades: oportunidadesApi.loading,
    extraindoDecisoes: decisoesApi.loading,
    gerandoResumo: resumoApi.loading,
    obtendoMetricas: metricasApi.loading,
    
    // Dados das APIs específicas
    sentimentos: sentimentosApi.data,
    riscos: riscosApi.data as RiscosResponse | null,
    oportunidades: oportunidadesApi.data as OportunidadesResponse | null,
    decisoes: decisoesApi.data,
    resumo: resumoApi.data,
    metricas: metricasApi.data,
    
    // Ações
    analisarCompleto,
    analisarSentimentos,
    identificarRiscos,
    identificarOportunidades,
    extrairDecisoes,
    gerarResumo,
    obterMetricas,
    executarTodasAnalises,
    
    // Estados derivados
    hasAnalise: !!analise,
    isAnalyzing: analiseCompletaApi.loading || sentimentosApi.loading || riscosApi.loading,
    canAnalyze: !!reuniaoId,
    
    // Estatísticas dos riscos
    riscosStats: riscosApi.data ? {
      total: riscosApi.data.totalRiscos,
      altos: riscosApi.data.estatisticas?.altos || 0,
      medios: riscosApi.data.estatisticas?.medios || 0,
      baixos: riscosApi.data.estatisticas?.baixos || 0,
    } : null,
    
    // Estatísticas das oportunidades
    oportunidadesStats: oportunidadesApi.data ? {
      total: oportunidadesApi.data.totalOportunidades,
      altas: oportunidadesApi.data.estatisticas?.altas || 0,
      medias: oportunidadesApi.data.estatisticas?.medias || 0,
      baixas: oportunidadesApi.data.estatisticas?.baixas || 0,
    } : null,
  };
}
