'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Layout } from '@/components/layout/Layout';
import { RelatorioViewer } from '@/components/relatorio/RelatorioViewer';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Breadcrumb } from '@/components/layout/Navigation';
import { useRelatorio } from '@/hooks/useRelatorio';
import { useApi } from '@/hooks/useApi';
import { api } from '@/lib/api';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

export default function RelatorioDetalhePage() {
  const params = useParams();
  const router = useRouter();
  const reuniaoId = parseInt(params.id as string);

  const {
    relatorio,
    gerarRelatorio,
    downloadPDF,
    downloadJSON,
    hasRelatorio,
    gerando,
    canGenerate,
  } = useRelatorio(reuniaoId);

  // Buscar informações da reunião
  const reuniaoApi = useApi(
    async () => api.historico.buscar({
      reuniaoId,
      pagina: 0,
      tamanho: 1,
    }),
    { immediate: true }
  );

  const reuniao = reuniaoApi.data?.content?.;

  const breadcrumbItems = [
    { label: 'Relatórios', href: '/relatorio' },
    { label: reuniao?.titulo || `Reunião #${reuniaoId}` },
  ];

  const handleGerarRelatorio = async () => {
    try {
      await gerarRelatorio();
      toast.success('Relatório gerado com sucesso!');
    } catch (error) {
      toast.error('Erro ao gerar relatório');
    }
  };

  const handleDownloadPDF = async () => {
    try {
      await downloadPDF();
    } catch (error) {
      toast.error('Erro ao baixar PDF');
    }
  };

  const handleDownloadJSON = async () => {
    try {
      await downloadJSON();
    } catch (error) {
      toast.error('Erro ao baixar JSON');
    }
  };

  if (reuniaoApi.loading || gerando) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          {gerando && (
            <p className="ml-4 text-gray-600">Gerando relatório FURPS...</p>
          )}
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
              onClick={() => router.push('/relatorio')}
              className="mt-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar aos Relatórios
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
              Relatório FURPS
            </h1>
            <p className="text-gray-600 mt-1">
              {reuniao.titulo}
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => router.push('/relatorio')}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>
          </div>
        </div>

        {/* Report Content */}
        {hasRelatorio && relatorio ? (
          <RelatorioViewer
            relatorio={relatorio}
            onExportPDF={handleDownloadPDF}
            onExportJSON={handleDownloadJSON}
          />
        ) : canGenerate ? (
          <Card>
            <CardContent className="p-8 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Gerar Relatório FURPS
              </h3>
              <p className="text-gray-600 mb-6">
                Este relatório ainda não foi gerado. Clique no botão abaixo para criar 
                um relatório estruturado seguindo a metodologia FURPS.
              </p>
              <Button onClick={handleGerarRelatorio}>
                Gerar Relatório
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-8 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Análise Necessária
              </h3>
              <p className="text-gray-600 mb-6">
                Para gerar o relatório FURPS, é necessário que a análise desta reunião 
                esteja concluída.
              </p>
              <Button
                variant="outline"
                onClick={() => router.push(`/analise/${reuniaoId}`)}
              >
                Ver Análise
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
