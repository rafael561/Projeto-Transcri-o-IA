'use client';

import React from 'react';
import { User, Clock, MessageSquare, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { formatDuration, formatPercentage } from '@/utils/formatters';
import { cn } from '@/lib/utils';
import type { ParticipanteInfo } from '@/types';

interface ParticipantesListProps {
  participantes: ParticipanteInfo[];
  onParticipanteSelect?: (participante: ParticipanteInfo | null) => void;
  selectedParticipante?: ParticipanteInfo | null;
  showStats?: boolean;
  className?: string;
}

export const ParticipantesList: React.FC<ParticipantesListProps> = ({
  participantes,
  onParticipanteSelect,
  selectedParticipante,
  showStats = true,
  className,
}) => {
  if (!participantes || participantes.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>Participantes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <User className="mx-auto h-12 w-12 text-gray-400" />
            <p className="mt-2 text-sm text-gray-600">
              Nenhum participante identificado
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Sort by participation percentage
  const sortedParticipantes = [...participantes].sort(
    (a, b) => b.percentualParticipacao - a.percentualParticipacao
  );

  // Calculate totals for stats
  const totalTempoFala = participantes.reduce((sum, p) => sum + p.tempoFala, 0);
  const totalPalavras = participantes.reduce((sum, p) => sum + p.totalPalavras, 0);
  const participanteMaisAtivo = sortedParticipantes[0];

  return (
    <div className={cn('space-y-4', className)}>
      {/* Stats overview */}
      {showStats && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Estatísticas de Participação
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">
                  {participantes.length}
                </p>
                <p className="text-sm text-gray-500">Participantes</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">
                  {formatDuration(totalTempoFala)}
                </p>
                <p className="text-sm text-gray-500">Tempo Total de Fala</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">
                  {totalPalavras.toLocaleString()}
                </p>
                <p className="text-sm text-gray-500">Total de Palavras</p>
              </div>
            </div>

            {participanteMaisAtivo && (
              <div className="mt-4 p-3 bg-primary-50 border border-primary-200 rounded-lg">
                <div className="flex items-center gap-2">
                  <Badge variant="info">Mais Ativo</Badge>
                  <span className="font-medium text-gray-900">
                    {participanteMaisAtivo.nome}
                  </span>
                  <span className="text-sm text-gray-600">
                    ({formatPercentage(participanteMaisAtivo.percentualParticipacao)} do tempo)
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Participants list */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Participantes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {sortedParticipantes.map((participante, index) => (
              <div
                key={index}
                className={cn(
                  'p-4 border rounded-lg transition-colors cursor-pointer',
                  selectedParticipante?.nome === participante.nome
                    ? 'border-primary-300 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                )}
                onClick={() => onParticipanteSelect?.(
                  selectedParticipante?.nome === participante.nome 
                    ? null 
                    : participante
                )}
              >
                <div className="flex items-start justify-between">
                  {/* Participant info */}
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                      <User className="h-5 w-5 text-gray-600" />
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-gray-900">
                        {participante.nome}
                      </h4>
                      <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          <span>{formatDuration(participante.tempoFala)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MessageSquare className="h-4 w-4" />
                          <span>{participante.totalPalavras} palavras</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Participation percentage */}
                  <div className="text-right">
                    <p className="text-lg font-semibold text-gray-900">
                      {formatPercentage(participante.percentualParticipacao)}
                    </p>
                    <p className="text-sm text-gray-500">participação</p>
                  </div>
                </div>

                {/* Participation bar */}
                <div className="mt-3">
                  <Progress 
                    value={participante.percentualParticipacao} 
                    className="h-2"
                    color={
                      participante.percentualParticipacao > 40 ? 'success' :
                      participante.percentualParticipacao > 20 ? 'warning' : 'error'
                    }
                  />
                </div>

                {/* Additional stats */}
                <div className="mt-3 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Palavras/minuto:</span>
                    <span className="ml-2 font-medium">
                      {participante.tempoFala > 0 
                        ? Math.round((participante.totalPalavras / participante.tempoFala) * 60)
                        : 0
                      }
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Posição:</span>
                    <span className="ml-2 font-medium">#{index + 1}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Filter message */}
          {onParticipanteSelect && selectedParticipante && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>Filtro ativo:</strong> Mostrando apenas segmentos de{' '}
                <strong>{selectedParticipante.nome}</strong>.{' '}
                <button
                  onClick={() => onParticipanteSelect(null)}
                  className="text-blue-600 hover:text-blue-800 underline"
                >
                  Remover filtro
                </button>
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
