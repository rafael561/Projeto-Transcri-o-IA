'use client';

import React, { useState } from 'react';
import { CheckCircle, AlertCircle, FileAudio, Info } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useApi } from '@/hooks/useApi';
import { api } from '@/lib/api';
import { validateFile, formatFileSize } from '@/utils/fileUtils';
import { cn } from '@/lib/utils';

interface FileValidatorProps {
  file: File;
  onValidated?: (isValid: boolean, errors?: string[]) => void;
  className?: string;
}

export const FileValidator: React.FC<FileValidatorProps> = ({
  file,
  onValidated,
  className,
}) => {
  const [localValidation, setLocalValidation] = useState(() => validateFile(file));

  const serverValidationApi = useApi(
    async () => api.audio.validar(file),
    {
      onSuccess: (result) => {
        onValidated?.(result.valido, result.valido ? [] : [result.erro || 'Erro desconhecido']);
      },
      onError: (error) => {
        onValidated?.(false, [error]);
      }
    }
  );

  const runServerValidation = () => {
    serverValidationApi.execute();
  };

  const validationChecks = [
    {
      label: 'Tamanho do arquivo',
      valid: file.size <= 100 * 1024 * 1024, // 100MB
      message: file.size > 100 * 1024 * 1024 
        ? `Arquivo muito grande (${formatFileSize(file.size)}). Máximo: 100MB`
        : `${formatFileSize(file.size)} ✓`,
    },
    {
      label: 'Tipo de arquivo',
      valid: ['audio/', 'video/'].some(type => file.type.startsWith(type)),
      message: file.type.startsWith('audio/') || file.type.startsWith('video/')
        ? `${file.type} ✓`
        : `Tipo não suportado: ${file.type}`,
    },
    {
      label: 'Extensão do arquivo',
      valid: /\.(mp3|wav|m4a|ogg|flac|aac|mp4|avi|mov|mkv|wmv|webm)$/i.test(file.name),
      message: /\.(mp3|wav|m4a|ogg|flac|aac|mp4|avi|mov|mkv|wmv|webm)$/i.test(file.name)
        ? 'Extensão válida ✓'
        : 'Extensão não suportada',
    },
    {
      label: 'Nome do arquivo',
      valid: file.name.length > 0 && file.name.length <= 255,
      message: file.name.length > 255
        ? 'Nome muito longo'
        : 'Nome válido ✓',
    },
  ];

  const allChecksValid = validationChecks.every(check => check.valid);

  return (
    <div className={cn('bg-white border rounded-lg p-4', className)}>
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <FileAudio className="h-5 w-5 text-gray-600" />
        <div className="flex-1">
          <h4 className="text-sm font-medium text-gray-900">{file.name}</h4>
          <p className="text-xs text-gray-500">{formatFileSize(file.size)}</p>
        </div>
        <Badge variant={allChecksValid ? 'success' : 'error'}>
          {allChecksValid ? 'Válido' : 'Inválido'}
        </Badge>
      </div>

      {/* Validation checks */}
      <div className="space-y-2 mb-4">
        {validationChecks.map((check, index) => (
          <div key={index} className="flex items-center gap-2">
            {check.valid ? (
              <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0" />
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900">{check.label}</p>
              <p className={cn(
                'text-xs',
                check.valid ? 'text-green-600' : 'text-red-600'
              )}>
                {check.message}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Server validation */}
      {allChecksValid && (
        <div className="border-t pt-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Info className="h-4 w-4 text-blue-500" />
              <span className="text-sm text-gray-700">Validação no servidor</span>
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={runServerValidation}
              loading={serverValidationApi.loading}
              disabled={serverValidationApi.loading}
            >
              Validar
            </Button>
          </div>

          {/* Server validation result */}
          {serverValidationApi.data && (
            <div className="mt-3 p-2 rounded border">
              {serverValidationApi.data.valido ? (
                <div className="flex items-center gap-2 text-green-600">
                  <CheckCircle className="h-4 w-4" />
                  <span className="text-sm">Arquivo validado pelo servidor</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-red-600">
                  <AlertCircle className="h-4 w-4" />
                  <span className="text-sm">{serverValidationApi.data.erro}</span>
                </div>
              )}
            </div>
          )}

          {serverValidationApi.error && (
            <div className="mt-3 p-2 rounded border border-red-200 bg-red-50">
              <div className="flex items-center gap-2 text-red-600">
                <AlertCircle className="h-4 w-4" />
                <span className="text-sm">Erro na validação: {serverValidationApi.error}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Local validation errors */}
      {!localValidation.valid && (
        <div className="border-t pt-4">
          <div className="bg-red-50 border border-red-200 rounded p-3">
            <h5 className="text-sm font-medium text-red-800 mb-1">
              Problemas encontrados:
            </h5>
            <ul className="text-sm text-red-700 space-y-1">
              {localValidation.errors.map((error, index) => (
                <li key={index}>• {error}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
