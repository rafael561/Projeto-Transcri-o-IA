'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { FileText, Clock, User, Download, Eye, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent } from '@/components/ui/Card';
import { formatDate, formatDuration, formatPercentage } from '@/utils/formatters';
import { cn } from '@/lib/utils';
import type { Transcricao, StatusTranscricao } from '@/types';

interface TranscricaoItem extends Transcricao {
  reuniaoTitulo: string;
  reuniaoData: string;
  status: StatusTranscricao;
}

interface TranscricaoListProps {
  transcricoes: TranscricaoItem[];
  onView?: (transcricao: TranscricaoItem) => void;
  onDownload?: (transcricao: TranscricaoItem) => void;
  loading?: boolean;
  className?: string;
}

export const TranscricaoList: React.FC<TranscricaoListProps> = ({
  transcricoes,
  onView,
  onDownload,
  loading = false,
  className,
}) => {
  const [hoveredItem, setHoveredItem] = useState<number | null>(null);

  if (loading) {
    return (
      <div className={cn('space-y-4', className)}>
        {[...Array(3)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="animate-pulse">
                <div className="flex items-center justify-between mb-4">
                  <div className="h-6 bg-gray-200 rounded w-1/3"></div>
                  <div className="h-6 bg-gray-200 rounded w-20"></div>
                </div>
                <div className="space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-full"></div>
                  <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                </div>
                <div className="flex justify-between mt-4">
                  <div className="h-4 bg-gray-200 rounded w-24"></div>
                  <div className="h-4 bg-gray-200 rounded w-32"></div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!transcricoes.length) {
    return (
      <Card className={className}>
        <CardContent className="p-8 text-center">
          <FileText className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-lg font-medium text-gray-900">
            Nenhuma transcrição encontrada
          </h3>
          <p className="mt-1 text-gray-500">
            Faça upload de um arquivo de áudio para começar.
          </p>
          <div className="mt-6">
            <Link href="/upload">
              <Button>Fazer Upload</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={cn('space-y-4', className)}>
      {transcricoes.map((transcricao, index) => (
        <Card
          key={transcricao.id}
          className={cn(
            'transition-shadow cursor-pointer',
            hoveredItem === index && 'shadow-lg'
          )}
          onMouseEnter={() => setHoveredItem(index)}
          onMouseLeave={() => setHoveredItem(null)}
        >
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              {/* Main content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-2">
                  <FileText className="h-5 w-5 text-gray-600 flex-shrink-0" />
                  <h3 className="text-lg font-medium text-gray-900 truncate">
                    {transcricao.reuniaoTitulo}
                  </h3>
                  <Badge status={transcricao.status}>
                    {transcricao.status}
                  </Badge>
                </div>

                <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                  {transcricao.textoCompleto?.substring(0, 150)}
                  {transcricao.textoCompleto && transcricao.textoCompleto.length > 150 && '...'}
                </p>

                {/* Stats */}
                <div className="flex items-center gap-6 text-sm text-gray-500">
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>
                      {transcricao.metadados?.duracaoAudio
                        ? formatDuration(transcricao.metadados.duracaoAudio)
                        : 'N/A'
                      }
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <User className="h-4 w-4" />
                    <span>
                      {transcricao.participantesDetectados?.length || 0} participantes
                    </span>
                  </div>

                  <div>
                    <span>
                      {transcricao.metadados?.totalPalavras?.toLocaleString() || 0} palavras
                    </span>
                  </div>

                  {transcricao.metadados?.precisaoGeral && (
                    <div>
                      <span>
                        Precisão: {formatPercentage(transcricao.metadados.precisaoGeral * 100)}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 ml-4">
                {onView && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onView(transcricao)}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                )}

                {onDownload && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDownload(transcricao)}
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                )}

                <Button variant="ghost" size="sm">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Footer with date and metadata */}
            <div className="flex items-center justify-between mt-4 pt-4 border-t">
              <div className="text-sm text-gray-500">
                <span>Reunião: {formatDate(transcricao.reuniaoData)}</span>
              </div>

              <div className="text-sm text-gray-500">
                {transcricao.metadados?.apiUtilizada && (
                  <span>API: {transcricao.metadados.apiUtilizada}</span>
                )}
              </div>
            </div>

            {/* Participants preview */}
            {transcricao.participantesDetectados && transcricao.participantesDetectados.length > 0 && (
              <div className="mt-3 pt-3 border-t">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Participantes:</span>
                  <div className="flex -space-x-1">
                    {transcricao.participantesDetectados.slice(0, 3).map((participante, idx) => (
                      <div
                        key={idx}
                        className="h-6 w-6 rounded-full bg-gray-300 border-2 border-white flex items-center justify-center text-xs font-medium"
                        title={participante.nome}
                      >
                        {participante.nome.charAt(0).toUpperCase()}
                      </div>
                    ))}
                    {transcricao.participantesDetectados.length > 3 && (
                      <div className="h-6 w-6 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center text-xs text-gray-600">
                        +{transcricao.participantesDetectados.length - 3}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
