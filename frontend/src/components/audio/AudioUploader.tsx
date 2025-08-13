'use client';

import React, { useRef } from 'react';
import { Upload, FileAudio, X, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Progress } from '@/components/ui/Progress';
import { useUpload } from '@/hooks/useUpload';
import { formatFileSize } from '@/utils/fileUtils';
import { cn } from '@/lib/utils';

interface AudioUploaderProps {
  onUploadComplete?: (reuniaoId: number) => void;
  maxFiles?: number;
  className?: string;
}

export const AudioUploader: React.FC<AudioUploaderProps> = ({
  onUploadComplete,
  maxFiles = 5,
  className,
}) => {
  const {
    files,
    dragActive,
    uploading,
    addFiles,
    removeFile,
    clearFiles,
    handleDragEnter,
    handleDragLeave,
    handleDragOver,
    handleDrop,
    handleFileInput,
    openFileSelector,
    fileInputRef,
    stats,
  } = useUpload();

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'concluido':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'erro':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'uploading':
        return <div className="h-4 w-4 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />;
      default:
        return <FileAudio className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'concluido':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'erro':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'uploading':
        return 'text-blue-600 bg-blue-50 border-blue-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* Drop zone */}
      <div
        className={cn(
          'relative border-2 border-dashed rounded-lg p-6 transition-colors',
          dragActive
            ? 'border-primary-500 bg-primary-50'
            : 'border-gray-300 hover:border-gray-400',
          uploading && 'pointer-events-none opacity-50'
        )}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".mp3,.wav,.m4a,.ogg,.flac,.aac,.mp4,.avi,.mov,.mkv,.wmv,.webm"
          onChange={handleFileInput}
          className="hidden"
        />

        <div className="text-center">
          <Upload className="mx-auto h-12 w-12 text-gray-400" />
          <div className="mt-4">
            <p className="text-lg font-medium text-gray-900">
              Arraste arquivos aqui ou{' '}
              <button
                type="button"
                onClick={openFileSelector}
                className="text-primary-600 hover:text-primary-700 font-medium"
              >
                selecione
              </button>
            </p>
            <p className="mt-2 text-sm text-gray-500">
              Formatos suportados: MP3, WAV, M4A, OGG, FLAC, AAC, MP4, AVI, MOV
            </p>
            <p className="text-sm text-gray-500">
              Máximo: 100MB por arquivo | Até {maxFiles} arquivos
            </p>
          </div>
        </div>
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900">
              Arquivos Selecionados ({files.length})
            </h3>
            <Button
              variant="outline"
              size="sm"
              onClick={clearFiles}
              disabled={uploading}
            >
              Limpar Todos
            </Button>
          </div>

          <div className="space-y-3">
            {files.map((file, index) => (
              <div
                key={index}
                className={cn(
                  'flex items-center gap-4 p-4 border rounded-lg',
                  getStatusColor(file.status)
                )}
              >
                {/* File icon and status */}
                <div className="flex-shrink-0">
                  {getStatusIcon(file.status)}
                </div>

                {/* File info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {file.nome}
                    </p>
                    <p className="text-sm text-gray-500">
                      {formatFileSize(file.tamanho)}
                    </p>
                  </div>

                  {/* Progress bar */}
                  {file.status === 'uploading' && (
                    <div className="mt-2">
                      <Progress value={file.progresso} className="h-2" />
                    </div>
                  )}

                  {/* Error message */}
                  {file.erro && (
                    <p className="mt-1 text-sm text-red-600">{file.erro}</p>
                  )}

                  {/* Success info */}
                  {file.status === 'concluido' && file.reuniaoId && (
                    <p className="mt-1 text-sm text-green-600">
                      Reunião ID: {file.reuniaoId}
                    </p>
                  )}
                </div>

                {/* Remove button */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeFile(index)}
                  disabled={file.status === 'uploading'}
                  className="flex-shrink-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          {/* Upload stats */}
          {stats.total > 0 && (
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                  <p className="text-sm text-gray-500">Total</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-blue-600">{stats.uploading}</p>
                  <p className="text-sm text-gray-500">Enviando</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-green-600">{stats.concluidos}</p>
                  <p className="text-sm text-gray-500">Concluídos</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-red-600">{stats.erros}</p>
                  <p className="text-sm text-gray-500">Erros</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
