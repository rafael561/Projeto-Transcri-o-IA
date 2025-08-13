'use client';

import React from 'react';
import Link from 'next/link';
import { Calendar, Clock, Users, FileText, BarChart3, Eye, MoreHorizontal } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatDate, formatDurationMinutes, formatRelativeTime } from '@/utils/formatters';
import { cn } from '@/lib/utils';
import type { Reuniao } from '@/types';

interface HistoricoListProps {
  reunioes: Reuniao[];
  loading?: boolean;
  onViewTranscricao?: (reuniao: Reuniao) => void;
  onViewAnalise?: (reuniao: Reuniao) => void;
  onViewRelatorio?: (reuniao: Reuniao) => void;
  className?: string;
}

export const HistoricoList: React.FC<HistoricoListProps> = ({
  reunioes,
  loading = false,
  onViewTranscricao,
  onViewAnalise,
  onViewRelatorio,
  className,
}) => {
  if (loading) {
    return (
      <div className={cn('space-y-4', className)}>
        {[...Array(5)].map((_, i) => (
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

  if (!reunioes.length) {
    return (
      <Card className={className}>
        <CardContent className="p-8 text-center">
          <Calendar className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-lg font-medium text-gray-900">
            Nenhuma reunião encontrada
          </h3>
          <p className="mt-1 text-gray-500">
            Tente ajustar os filtros ou fazer upload de um novo arquivo.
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
      {reunioes.map((reuniao) => (
        <Card key={reuniao.id} className="hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              {/* Main content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-medium text-gray-900 truncate">
                    {reuniao.titulo}
                  </h3>
                  <div className="flex gap-2">
                    <Badge status={reuniao.statusTranscricao}>
                      {reuniao.statusTranscricao}
                    </Badge>
                    {reuniao.statusAnalise !== 'PENDENTE' && (
                      <Badge status={reuniao.statusAnalise}>
                        Análise: {reuniao.statusAnalise}
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Meeting details */}
                <div className="flex items-center gap-6 text-sm text-gray-500 mb-4">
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

                {/* Participants preview */}
                {reuniao.participantes && reuniao.participantes.length > 0 && (
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-sm text-gray-600">Participantes:</span>
                    <div className="flex -space-x-1">
                      {reuniao.participantes.slice(0, 3).map((participante, idx) => (
                        <div
                          key={idx}
                          className="h-6 w-6 rounded-full bg-gray-300 border-2 border-white flex items-center justify-center text-xs font-medium"
                          title={participante.nome}
                        >
                          {participante.nome.charAt(0).toUpperCase()}
                        </div>
                      ))}
                      {reuniao.participantes.length > 3 && (
                        <div className="h-6 w-6 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center text-xs text-gray-600">
                          +{reuniao.participantes.length - 3}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Timestamps */}
                <div className="text-xs text-gray-400">
                  Criado {formatRelativeTime(reuniao.dataCriacao || '')}
                  {reuniao.dataAtualizacao && reuniao.dataAtualizacao !== reuniao.dataCriacao && (
                    <span> • Atualizado {formatRelativeTime(reuniao.dataAtualizacao)}</span>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 ml-4">
                {/* Transcription actions */}
                {reuniao.statusTranscricao === 'CONCLUIDA' && onViewTranscricao && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onViewTranscricao(reuniao)}
                    title="Ver Transcrição"
                  >
                    <FileText className="h-4 w-4" />
                  </Button>
                )}

                {/* Analysis actions */}
                {reuniao.statusAnalise === 'CONCLUIDA' && onViewAnalise && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onViewAnalise(reuniao)}
                    title="Ver Análise"
                  >
                    <BarChart3 className="h-4 w-4" />
                  </Button>
                )}

                {/* Report actions */}
                {reuniao.statusAnalise === 'CONCLUIDA' && onViewRelatorio && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onViewRelatorio(reuniao)}
                    title="Ver Relatório"
                  >
                    <FileText className="h-4 w-4" />
                  </Button>
                )}

                {/* View details */}
                <Link href={`/reuniao/${reuniao.id}`}>
                  <Button variant="ghost" size="sm" title="Ver Detalhes">
                    <Eye className="h-4 w-4" />
                  </Button>
                </Link>

                {/* More options */}
                <Button variant="ghost" size="sm" title="Mais Opções">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Progress indicators */}
            <div className="mt-4 pt-4 border-t">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <div className={cn(
                      'w-2 h-2 rounded-full',
                      reuniao.statusTranscricao === 'CONCLUIDA' ? 'bg-green-500' :
                      reuniao.statusTranscricao === 'EM_PROCESSAMENTO' ? 'bg-blue-500' :
                      reuniao.statusTranscricao === 'ERRO' ? 'bg-red-500' : 'bg-gray-300'
                    )} />
                    <span className="text-gray-600">Transcrição</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className={cn(
                      'w-2 h-2 rounded-full',
                      reuniao.statusAnalise === 'CONCLUIDA' ? 'bg-green-500' :
                      reuniao.statusAnalise === 'EM_PROCESSAMENTO' ? 'bg-blue-500' :
                      reuniao.statusAnalise === 'ERRO' ? 'bg-red-500' : 'bg-gray-300'
                    )} />
                    <span className="text-gray-600">Análise</span>
                  </div>
                </div>

                <div className="text-gray-500">
                  ID: #{reuniao.id}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
