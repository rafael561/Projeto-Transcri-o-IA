'use client';

import React from 'react';
import { CheckCircle, AlertCircle, Clock, Upload } from 'lucide-react';
import { Progress } from '@/components/ui/Progress';
import { Badge } from '@/components/ui/Badge';
import { formatFileSize } from '@/utils/fileUtils';
import { cn } from '@/lib/utils';

interface UploadStep {
  id: string;
  label: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  progress?: number;
  error?: string;
}

interface UploadProgressProps {
  fileName: string;
  fileSize: number;
  overallProgress: number;
  steps: UploadStep[];
  className?: string;
}

export const UploadProgress: React.FC<UploadProgressProps> = ({
  fileName,
  fileSize,
  overallProgress,
  steps,
  className,
}) => {
  const getStepIcon = (status: UploadStep['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'error':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      case 'processing':
        return <div className="h-5 w-5 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />;
      default:
        return <Clock className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStepStatus = (status: UploadStep['status']) => {
    switch (status) {
      case 'completed':
        return 'Concluído';
      case 'error':
        return 'Erro';
      case 'processing':
        return 'Processando...';
      default:
        return 'Aguardando';
    }
  };

  return (
    <div className={cn('bg-white border rounded-lg p-6', className)}>
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Upload className="h-6 w-6 text-primary-600" />
        <div className="flex-1">
          <h3 className="text-lg font-medium text-gray-900">{fileName}</h3>
          <p className="text-sm text-gray-500">{formatFileSize(fileSize)}</p>
        </div>
        <Badge variant={overallProgress === 100 ? 'success' : 'info'}>
          {Math.round(overallProgress)}%
        </Badge>
      </div>

      {/* Overall progress */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Progresso Geral</span>
          <span>{Math.round(overallProgress)}%</span>
        </div>
        <Progress 
          value={overallProgress} 
          color={overallProgress === 100 ? 'success' : 'primary'}
        />
      </div>

      {/* Steps */}
      <div className="space-y-4">
        <h4 className="text-sm font-medium text-gray-900">Etapas do Processamento</h4>
        
        <div className="space-y-3">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center gap-3">
              {/* Step number or icon */}
              <div className="flex-shrink-0">
                {getStepIcon(step.status)}
              </div>

              {/* Step content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-900">
                    {step.label}
                  </p>
                  <p className="text-sm text-gray-500">
                    {getStepStatus(step.status)}
                  </p>
                </div>

                {/* Step progress */}
                {step.status === 'processing' && step.progress !== undefined && (
                  <div className="mt-1">
                    <Progress value={step.progress} className="h-1" />
                  </div>
                )}

                {/* Step error */}
                {step.error && (
                  <p className="mt-1 text-sm text-red-600">{step.error}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Exemplo de uso com steps padrão
export const defaultUploadSteps: UploadStep[] = [
  {
    id: 'upload',
    label: 'Upload do arquivo',
    status: 'pending',
  },
  {
    id: 'validation',
    label: 'Validação do arquivo',
    status: 'pending',
  },
  {
    id: 'processing',
    label: 'Processamento inicial',
    status: 'pending',
  },
  {
    id: 'transcription',
    label: 'Preparação para transcrição',
    status: 'pending',
  },
];
