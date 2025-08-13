'use client';

import React, { useState } from 'react';
import { Search, Clock, User, Download, Eye, EyeOff } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { useTranscricaoStore, useTranscricaoSegments } from '@/store/useTranscricaoStore';
import { formatDuration } from '@/utils/formatters';
import { cn } from '@/lib/utils';
import type { Transcricao } from '@/types';

interface TranscricaoViewerProps {
  transcricao: Transcricao;
  className?: string;
}

export const TranscricaoViewer: React.FC<TranscricaoViewerProps> = ({
  transcricao,
  className,
}) => {
  const [selectedSegment, setSelectedSegment] = useState<number | null>(null);
  const {
    setSearchTerm,
    setSelectedSpeaker,
    setShowTimestamps,
  } = useTranscricaoStore();
  
  const { segments, searchTerm, selectedSpeaker, showTimestamps } = useTranscricaoSegments();

  // Get unique speakers
  const speakers = Array.from(new Set(transcricao.segmentos?.map(s => s.speaker).filter(Boolean))) as string[];

  const handleExportText = () => {
    const text = showTimestamps 
      ? transcricao.textoComTimestamps || transcricao.textoCompleto
      : transcricao.textoCompleto;
    
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `transcricao-${transcricao.reuniaoId}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const jumpToTime = (time: number) => {
    // Emit event for audio player to jump to this time
    window.dispatchEvent(new CustomEvent('audioSeek', { detail: time }));
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header with controls */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Transcrição</CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowTimestamps(!showTimestamps)}
              >
                {showTimestamps ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                {showTimestamps ? 'Ocultar' : 'Mostrar'} Timestamps
              </Button>
              <Button variant="outline" size="sm" onClick={handleExportText}>
                <Download className="h-4 w-4 mr-2" />
                Exportar Texto
              </Button>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          {/* Search and filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <Input
                placeholder="Buscar na transcrição..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </div>
            
            <select
              value={selectedSpeaker || ''}
              onChange={(e) => setSelectedSpeaker(e.target.value || null)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm"
            >
              <option value="">Todos os participantes</option>
              {speakers.map(speaker => (
                <option key={speaker} value={speaker}>{speaker}</option>
              ))}
            </select>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">
                {transcricao.metadados?.totalPalavras || 0}
              </p>
              <p className="text-sm text-gray-500">Palavras</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">
                {transcricao.segmentos?.length || 0}
              </p>
              <p className="text-sm text-gray-500">Segmentos</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">
                {speakers.length}
              </p>
              <p className="text-sm text-gray-500">Participantes</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">
                {transcricao.metadados?.duracaoAudio 
                  ? formatDuration(transcricao.metadados.duracaoAudio)
                  : '0:00'
                }
              </p>
              <p className="text-sm text-gray-500">Duração</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transcription segments */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>
              Segmentos 
              {segments.length !== transcricao.segmentos?.length && (
                <span className="text-sm font-normal text-gray-500 ml-2">
                  ({segments.length} de {transcricao.segmentos?.length})
                </span>
              )}
            </span>
            {transcricao.metadados?.precisaoGeral && (
              <Badge variant="info">
                Precisão: {Math.round(transcricao.metadados.precisaoGeral * 100)}%
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        
        <CardContent>
          <div className="space-y-3">
            {segments.length > 0 ? (
              segments.map((segment, index) => (
                <div
                  key={index}
                  className={cn(
                    'p-4 border rounded-lg transition-colors cursor-pointer',
                    selectedSegment === index
                      ? 'border-primary-300 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  )}
                  onClick={() => {
                    setSelectedSegment(selectedSegment === index ? null : index);
                    if (segment.inicio) jumpToTime(segment.inicio);
                  }}
                >
                  <div className="flex items-start gap-3">
                    {/* Speaker info */}
                    <div className="flex-shrink-0">
                      {segment.speaker ? (
                        <Badge variant="secondary">
                          <User className="h-3 w-3 mr-1" />
                          {segment.speaker}
                        </Badge>
                      ) : (
                        <Badge variant="outline">
                          Desconhecido
                        </Badge>
                      )}
                    </div>

                    {/* Timestamp */}
                    {showTimestamps && (segment.timestamp || segment.inicio !== undefined) && (
                      <div className="flex-shrink-0">
                        <Badge variant="outline" className="text-xs">
                          <Clock className="h-3 w-3 mr-1" />
                          {segment.timestamp || formatDuration(segment.inicio || 0)}
                        </Badge>
                      </div>
                    )}

                    {/* Text content */}
                    <div className="flex-1 min-w-0">
                      <p className="text-gray-900 leading-relaxed">
                        {segment.texto}
                      </p>
                      
                      {/* Confidence score */}
                      {segment.confianca !== undefined && (
                        <div className="mt-2 flex items-center gap-2">
                          <span className="text-xs text-gray-500">Confiança:</span>
                          <div className="flex-1 max-w-20">
                            <div className="h-1 bg-gray-200 rounded">
                              <div
                                className={cn(
                                  'h-1 rounded',
                                  segment.confianca > 0.8 ? 'bg-green-500' :
                                  segment.confianca > 0.6 ? 'bg-yellow-500' : 'bg-red-500'
                                )}
                                style={{ width: `${segment.confianca * 100}%` }}
                              />
                            </div>
                          </div>
                          <span className="text-xs text-gray-500">
                            {Math.round(segment.confianca * 100)}%
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500">
                  {searchTerm || selectedSpeaker
                    ? 'Nenhum segmento encontrado com os filtros aplicados.'
                    : 'Nenhum segmento de transcrição disponível.'
                  }
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Full text view */}
      {!segments.length && transcricao.textoCompleto && (
        <Card>
          <CardHeader>
            <CardTitle>Texto Completo</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="prose max-w-none">
              <div className="whitespace-pre-wrap text-gray-900 leading-relaxed">
                {showTimestamps && transcricao.textoComTimestamps
                  ? transcricao.textoComTimestamps
                  : transcricao.textoCompleto
                }
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
