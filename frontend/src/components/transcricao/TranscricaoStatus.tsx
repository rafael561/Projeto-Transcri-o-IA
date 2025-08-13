'use client';

import React from 'react';
import { Clock, CheckCircle, AlertCircle, Loader2, Play } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { formatRelativeTime, formatDuration } from '@/utils/formatters';
import { cn } from '@/lib/utils';
import type { StatusTranscricao } from '@/types';

interface TranscricaoStatusProps {
  reuniaoId: number;
  status: StatusTranscricao;
  jobId?: string;
  progress?: number;
  startTime?: string;
  lastUpdate?: string;
  estimatedTimeRemaining?: number;
  onStart?: () => void;
  onCancel?: () => void;
  onRetry?: () => void;
  className?: string;
}

export const TranscricaoStatus: React.FC<TranscricaoStatusProps> = ({
  reuniaoId,
  status,
  jobId,
  progress = 0,
  startTime,
  lastUpdate,
  estimatedTimeRemaining,
  onStart,
  onCancel,
  onRetry,
  className,
}) => {
  const getStatusIcon = (status: StatusTranscricao) => {
    switch (status) {
      case 'CONCLUIDA':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'ERRO':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      case 'EM_PROCESSAMENTO':
        return <Loader2 className="h-5 w-5 text-primary-500 animate-spin" />;
      default:
        return <Clock className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStatusText = (status: StatusTranscricao) => {
    switch (status) {
      case 'PENDENTE':
        return 'Aguardando início';
      case 'EM_PROCESSAMENTO':
        return 'Processando transcrição...';
      case 'CONCLUIDA':
        return 'Transcrição concluída';
      case 'ERRO':
        return 'Erro na transcrição';
      default:
        return 'Status desconhecido';
    }
  };

  const getStatusColor = (status: StatusTranscricao) => {
    switch (status) {
      case 'CONCLUIDA':
        return 'success';
      case 'ERRO':
        return 'error';
      case 'EM_PROCESSAMENTO':
        return 'info';
      default:
        return 'warning';
    }
  };

  return (
    <Card className={cn('', className)}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Status da Transcrição</CardTitle>
          <Badge status={status} variant={getStatusColor(status)}>
            {status}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Status info */}
        <div className="flex items-center gap-3">
          {getStatusIcon(status)}
          <div className="flex-1">
            <p className="font-medium text-gray-900">
              {getStatusText(status)}
            </p>
            {jobId && (
              <p className="text-sm text-gray-500">
                Job ID: {jobId}
              </p>
            )}
          </div>
        </div>

        {/* Progress bar for processing */}
        {status === 'EM_PROCESSAMENTO' && (
          <div className="space-y-2">
            <Progress value={progress} />
            <div className="flex justify-between text-sm text-gray-600">
              <span>{progress}% concluído</span>
              {estimatedTimeRemaining && estimatedTimeRemaining > 0 && (
                <span>~{formatDuration(estimatedTimeRemaining)} restantes</span>
              )}
            </div>
          </div>
        )}

        {/* Timing information */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          {startTime && (
            <div>
              <p className="text-gray-600">Iniciado:</p>
              <p className="font-medium">{formatRelativeTime(startTime)}</p>
            </div>
          )}
          
          {lastUpdate && (
            <div>
              <p className="text-gray-600">Última atualização:</p>
              <p className="font-medium">{formatRelativeTime(lastUpdate)}</p>
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex gap-2 pt-4 border-t">
          {status === 'PENDENTE' && onStart && (
            <Button onClick={onStart} className="flex-1">
              <Play className="h-4 w-4 mr-2" />
              Iniciar Transcrição
            </Button>
          )}

          {status === 'EM_PROCESSAMENTO' && onCancel && (
            <Button variant="outline" onClick={onCancel} className="flex-1">
              Cancelar
            </Button>
          )}

          {status === 'ERRO' && onRetry && (
            <Button onClick={onRetry} className="flex-1">
              Tentar Novamente
            </Button>
          )}

          {status === 'CONCLUIDA' && (
            <div className="flex-1 text-center text-green-600 font-medium">
              ✓ Pronto para visualização
            </div>
          )}
        </div>

        {/* Process details for processing status */}
        {status === 'EM_PROCESSAMENTO' && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 mb-2">Processamento em andamento</h4>
            <div className="space-y-2 text-sm text-blue-800">
              <div className="flex items-center justify-between">
                <span>• Análise do arquivo de áudio</span>
                <span className="text-xs">Concluído</span>
              </div>
              <div className="flex items-center justify-between">
                <span>• Transcrição automática</span>
                <span className="text-xs">
                  {progress > 50 ? 'Em progresso...' : 'Aguardando...'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>• Identificação de participantes</span>
                <span className="text-xs">
                  {progress > 75 ? 'Em progresso...' : 'Aguardando...'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>• Finalização e revisão</span>
                <span className="text-xs">
                  {progress > 90 ? 'Em progresso...' : 'Aguardando...'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Error details */}
        {status === 'ERRO' && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <h4 className="font-medium text-red-900 mb-2">Erro na transcrição</h4>
            <p className="text-sm text-red-800">
              Ocorreu um problema durante o processamento. Verifique se o arquivo de áudio 
              está em um formato suportado e tente novamente.
            </p>
          </div>
        )}

        {/* Success details */}
        {status === 'CONCLUIDA' && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h4 className="font-medium text-green-900 mb-2">Transcrição concluída!</h4>
            <p className="text-sm text-green-800">
              A transcrição foi processada com sucesso e está pronta para visualização e análise.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
