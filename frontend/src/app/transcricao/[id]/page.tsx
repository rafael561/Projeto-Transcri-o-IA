'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Layout } from '@/components/layout/Layout';
import { TranscricaoViewer } from '@/components/transcricao/TranscricaoViewer';
import { TranscricaoStatus } from '@/components/transcricao/TranscricaoStatus';
import { ParticipantesList } from '@/components/transcricao/ParticipantesList';
import { AudioPlayer } from '@/components/audio/AudioPlayer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Breadcrumb } from '@/components/layout/Navigation';
import { useTranscricao } from '@/hooks/useTranscricao';
import { useApi } from '@/hooks/useApi';
import { api } from '@/lib/api';
import { formatDate, formatDurationMinutes } from '@/utils/formatters';
import { 
  FileText, 
  BarChart3, 
  Calendar, 
  Clock, 
  Users, 
  ArrowLeft,
  Play,
  Download 
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function TranscricaoDetalhePage() {
  const params = useParams();
  const router = useRouter();
  const reuniaoId = parseInt(params.id as string);

  const [selectedParticipante, setSelectedParticipante] = useState(null);

  const {
    transcricao,
    iniciarTranscricao,
    reprocessarTranscricao,
    obterTexto,
    isProcessing,
    isCompleted,
    hasError,
    canStart,
    canReprocess,
  } = useTranscricao(reuniaoId);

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
    { label: 'Transcrições', href: '/transcricao' },
    { label: reuniao?.titulo || `Reunião #${reuniaoId}` },
  ];

  const handleIniciarAnalise = () => {
    router.push(`/analise/${reuniaoId}`);
  };

  const handleBaixarTexto = async (incluirTimestamps = false) => {
    try {
      const response = await obterTexto(incluirTimestamps);
      if (response?.texto) {
        const blob = new Blob([response.texto], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `transcricao-${reuniaoId}${incluirTimestamps ? '-com-timestamps' : ''}.txt`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        toast.success('Transcrição baixada com sucesso!');
      }
    } catch (error) {
      toast.error('Erro ao baixar transcrição');
    }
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
              onClick={() => router.push('/transcricao')}
              className="mt-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar às Transcrições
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
            <h1 className="text-3xl font-bold text-gray-900">{reuniao.titulo}</h1>
            <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                <span>{formatDate(reuniao.dataReuniao)}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>{formatDurationMinutes(reuniao.duracao)}</span>
              </div>
              {reuniao.participantes && (
                <div className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  <span>{reuniao.participantes.length} participantes</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => router.push('/transcricao')}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>
            
            {isCompleted && (
              <>
                <Button
                  variant="outline"
                  onClick={() => handleBaixarTexto(false)}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Baixar Texto
                </Button>
                
                <Button onClick={handleIniciarAnalise}>
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Iniciar Análise
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Status Card */}
        <TranscricaoStatus
          reuniaoId={reuniaoId}
          status={reuniao.statusTranscricao}
          onStart={canStart ? iniciarTranscricao : undefined}
          onRetry={canReprocess ? reprocessarTranscricao : undefined}
        />

        {/* Audio Player */}
        {reuniao.arquivoAudio && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Play className="h-5 w-5" />
                Áudio da Reunião
              </CardTitle>
            </CardHeader>
            <CardContent>
              <AudioPlayer
                src={reuniao.arquivoAudio}
                fileName={reuniao.titulo}
              />
            </CardContent>
          </Card>
        )}

        {/* Transcription Content */}
        {isCompleted && transcricao && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main transcription */}
            <div className="lg:col-span-2">
              <TranscricaoViewer transcricao={transcricao} />
            </div>

            {/* Sidebar with participants */}
            <div>
              <ParticipantesList
                participantes={transcricao.participantesDetectados || []}
                onParticipanteSelect={setSelectedParticipante}
                selectedParticipante={selectedParticipante}
              />
            </div>
          </div>
        )}

        {/* Processing Message */}
        {isProcessing && (
          <Card>
            <CardContent className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-4"></div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Processando Transcrição
              </h3>
              <p className="text-gray-600">
                A transcrição está sendo processada. Isso pode levar alguns minutos 
                dependendo do tamanho do arquivo.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Error Message */}
        {hasError && (
          <Card>
            <CardContent className="p-8 text-center">
              <div className="text-red-500 mb-4">
                <FileText className="h-12 w-12 mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Erro na Transcrição
              </h3>
              <p className="text-gray-600 mb-4">
                Ocorreu um erro durante o processamento da transcrição. 
                Tente novamente ou entre em contato com o suporte.
              </p>
              {canReprocess && (
                <Button onClick={reprocessarTranscricao}>
                  Tentar Novamente
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
