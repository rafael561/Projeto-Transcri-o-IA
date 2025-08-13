'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Layout } from '@/components/layout/Layout';
import { AnaliseViewer } from '@/components/analise/AnaliseViewer';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Breadcrumb } from '@/components/layout/Navigation';
import { useAnalise } from '@/hooks/useAnalise';
import { useApi } from '@/hooks/useApi';
import { api } from '@/lib/api';
import { ArrowLeft, FileOutput } from 'lucide-react';

export default function AnaliseDetalhePage() {
  const params = useParams();
  const router = useRouter();
  const reuniaoId = parseInt(params.id as string);

  const {
    analise,
    analisarCompleto,
    hasAnalise,
    isAnalyzing,
    canAnalyze,
  } = useAnalise(reuniaoId);

  // Buscar informações da reunião
  const reuniaoApi = useApi(
    async () => api.historico.buscar({
      reuniaoId,
      pagina: 0,
      tamanho: 1,
    }),
    { immediate: true }
  );

  const reuniao = reuniaoApi.data?.content?.[0];

  const breadcrumbItems = [
    { label: 'Análises', href: '/analise' },
    { label: reuniao?.titulo || `Reunião #${reuniaoId}` },
  ];

  const handleGerarRelatorio = () => {
    router.push(`/relatorio/${reuniaoId}`);
  };

  if (reuniaoApi.loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      </Layout>
    );
  }

  if (!reuniao) {
    return (
      <Layout>
        <Card>
          <CardContent className="p-8 text-center">
            <h3 className="text-lg font-medium text-gray-900">
              Reunião não encontrada
            </h3>
            <p className="text-gray-500 mt-2">
              A reunião com ID #{reuniaoId} não foi encontrada.
            </p>
            <Button
              variant="outline"
              onClick={() => router.push('/analise')}
              className="mt-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar às Análises
            </Button>
          </CardContent>
        </Card>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Breadcrumb */}
        <Breadcrumb items={breadcrumbItems} />

        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Análise Inteligente
            </h1>
            <p className="text-gray-600 mt-1">
              {reuniao.titulo}
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => router.push('/analise')}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>
            
            {hasAnalise && (
              <Button onClick={handleGerarRelatorio}>
                <FileOutput className="h-4 w-4 mr-2" />
                Gerar Relatório
              </Button>
            )}
          </div>
        </div>

        {/* Analysis Content */}
        {hasAnalise && analise ? (
          <AnaliseViewer analise={analise} />
        ) : isAnalyzing ? (
          <Card>
            <CardContent className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-4"></div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Processando Análise
              </h3>
              <p className="text-gray-600">
                A análise está sendo processada pela IA. Isso pode levar alguns minutos.
              </p>
            </CardContent>
          </Card>
        ) : canAnalyze ? (
          <Card>
            <CardContent className="p-8 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Iniciar Análise Inteligente
              </h3>
              <p className="text-gray-600 mb-6">
                Esta reunião ainda não foi analisada. Clique no botão abaixo para iniciar 
                a análise automática com IA.
              </p>
              <Button onClick={analisarCompleto}>
                Iniciar Análise
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-8 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Transcrição Necessária
              </h3>
              <p className="text-gray-600 mb-6">
                Para realizar a análise, é necessário que a transcrição desta reunião 
                esteja concluída.
              </p>
              <Button
                variant="outline"
                onClick={() => router.push(`/transcricao/${reuniaoId}`)}
              >
                Ver Transcrição
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
