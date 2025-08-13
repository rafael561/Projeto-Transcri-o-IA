'use client';

import React from 'react';
import { BarChart3, Clock, Users, MessageSquare, TrendingUp, Activity } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { formatDuration, formatRelativeTime } from '@/utils/formatters';
import { cn } from '@/lib/utils';
import type { MetricasReuniao } from '@/types';

interface AnalysisMetricsProps {
  metrics: MetricasReuniao;
  reuniaoId: number;
  className?: string;
}

export const AnalysisMetrics: React.FC<AnalysisMetricsProps> = ({
  metrics,
  reuniaoId,
  className,
}) => {
  const getPerformanceScore = () => {
    let score = 0;
    let factors = 0;

    // Factor 1: Interruption rate (lower is better)
    if (metrics.totalInterrupcoes !== undefined) {
      factors++;
      if (metrics.totalInterrupcoes < 5) score += 25;
      else if (metrics.totalInterrupcoes < 10) score += 15;
      else if (metrics.totalInterrupcoes < 20) score += 10;
    }

    // Factor 2: Questions asked (moderate amount is good)
    if (metrics.totalPerguntas !== undefined) {
      factors++;
      if (metrics.totalPerguntas >= 5 && metrics.totalPerguntas <= 15) score += 25;
      else if (metrics.totalPerguntas >= 3 && metrics.totalPerguntas <= 20) score += 20;
      else if (metrics.totalPerguntas > 0) score += 15;
    }

    // Factor 3: Decisions made (more is generally better)
    if (metrics.totalDecisoes !== undefined) {
      factors++;
      if (metrics.totalDecisoes >= 3) score += 25;
      else if (metrics.totalDecisoes >= 1) score += 20;
      else score += 10;
    }

    // Factor 4: Balanced participation (if we have most/least active)
    if (metrics.participanteMaisAtivo && metrics.participanteMenosAtivo) {
      factors++;
      if (metrics.participanteMaisAtivo !== metrics.participanteMenosAtivo) {
        score += 25; // Good balance
      } else {
        score += 10; // Might indicate low participation
      }
    }

    return factors > 0 ? Math.round(score / factors) * 4 : 75; // Scale to 100
  };

  const performanceScore = getPerformanceScore();

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'success';
    if (score >= 60) return 'warning';
    return 'error';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excelente';
    if (score >= 60) return 'Boa';
    if (score >= 40) return 'Regular';
    return 'Pode melhorar';
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* Overall Performance Score */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary-600" />
            Score de Performance da Reunião
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center mb-6">
            <div className="text-center">
              <div className="text-4xl font-bold text-gray-900 mb-2">
                {performanceScore}
              </div>
              <Badge
                variant={
                  performanceScore >= 80 ? 'success' : 
                  performanceScore >= 60 ? 'warning' : 'error'
                }
                className="text-sm"
              >
                {getScoreLabel(performanceScore)}
              </Badge>
            </div>
          </div>
          
          <Progress 
            value={performanceScore} 
            color={getScoreColor(performanceScore)} 
            className="h-3 mb-4"
          />
          
          <p className="text-sm text-gray-600 text-center">
            Score baseado em interrupções, perguntas, decisões e participação balanceada
          </p>
        </CardContent>
      </Card>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Interrupções</p>
                <p className="text-2xl font-bold text-gray-900">
                  {metrics.totalInterrupcoes || 0}
                </p>
                <p className="text-xs text-gray-500">
                  {(metrics.totalInterrupcoes || 0) < 10 ? 'Boa fluidez' : 'Muitas interrupções'}
                </p>
              </div>
              <MessageSquare className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Perguntas</p>
                <p className="text-2xl font-bold text-gray-900">
                  {metrics.totalPerguntas || 0}
                </p>
                <p className="text-xs text-gray-500">
                  {(metrics.totalPerguntas || 0) > 5 ? 'Alto engajamento' : 'Baixo engajamento'}
                </p>
              </div>
              <Activity className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Decisões</p>
                <p className="text-2xl font-bold text-gray-900">
                  {metrics.totalDecisoes || 0}
                </p>
                <p className="text-xs text-gray-500">
                  {(metrics.totalDecisoes || 0) > 2 ? 'Muito produtiva' : 'Pouco decisiva'}
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Tempo Médio/Fala</p>
                <p className="text-2xl font-bold text-gray-900">
                  {metrics.tempoMedioFala ? formatDuration(metrics.tempoMedioFala) : 'N/A'}
                </p>
                <p className="text-xs text-gray-500">Por participante</p>
              </div>
              <Clock className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Participation Analysis */}
      {(metrics.participanteMaisAtivo || metrics.participanteMenosAtivo) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-600" />
              Análise de Participação
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {metrics.participanteMaisAtivo && (
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <h5 className="font-medium text-green-900 mb-2">
                    👑 Participante Mais Ativo
                  </h5>
                  <p className="text-lg font-semibold text-green-800">
                    {metrics.participanteMaisAtivo}
                  </p>
                  <p className="text-sm text-green-700">
                    Liderou as discussões e contribuiu significativamente
                  </p>
                </div>
              )}

              {metrics.participanteMenosAtivo && (
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h5 className="font-medium text-blue-900 mb-2">
                    💭 Participante Menos Ativo
                  </h5>
                  <p className="text-lg font-semibold text-blue-800">
                    {metrics.participanteMenosAtivo}
                  </p>
                  <p className="text-sm text-blue-700">
                    Pode precisar de mais estímulo para participação
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Processing Information */}
      <Card>
        <CardHeader>
          <CardTitle>Informações do Processamento</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <Clock className="mx-auto h-8 w-8 text-gray-600 mb-2" />
              <p className="text-sm text-gray-600">Tempo de Processamento</p>
              <p className="text-lg font-bold text-gray-900">
                {Math.round(metrics.tempoProcessamento / 1000)}s
              </p>
            </div>

            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <BarChart3 className="mx-auto h-8 w-8 text-gray-600 mb-2" />
              <p className="text-sm text-gray-600">Processado em</p>
              <p className="text-lg font-bold text-gray-900">
                {formatRelativeTime(metrics.dataAnalise)}
              </p>
            </div>

            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <Activity className="mx-auto h-8 w-8 text-gray-600 mb-2" />
              <p className="text-sm text-gray-600">Reunião ID</p>
              <p className="text-lg font-bold text-gray-900">#{reuniaoId}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Insights and Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle>Insights e Recomendações</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Performance insights */}
            <div className={cn(
              'p-4 rounded-lg border',
              performanceScore >= 80 ? 'bg-green-50 border-green-200' :
              performanceScore >= 60 ? 'bg-yellow-50 border-yellow-200' :
              'bg-red-50 border-red-200'
            )}>
              <h5 className={cn(
                'font-medium mb-2',
                performanceScore >= 80 ? 'text-green-900' :
                performanceScore >= 60 ? 'text-yellow-900' :
                'text-red-900'
              )}>
                {performanceScore >= 80 ? '🎉 Reunião Excelente!' :
                 performanceScore >= 60 ? '👍 Reunião Boa' :
                 '📈 Oportunidade de Melhoria'
                }
              </h5>
              <p className={cn(
                'text-sm',
                performanceScore >= 80 ? 'text-green-800' :
                performanceScore >= 60 ? 'text-yellow-800' :
                'text-red-800'
              )}>
                {performanceScore >= 80 ? 
                  'Esta reunião teve excelente dinâmica, com boa participação, poucas interrupções e resultados concretos.' :
                 performanceScore >= 60 ? 
                  'Esta reunião teve bom desempenho, mas há espaço para melhorias na dinâmica ou nos resultados.' :
                  'Esta reunião pode ser melhorada em aspectos como participação, foco ou capacidade de decisão.'
                }
              </p>
            </div>

            {/* Specific recommendations */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h5 className="font-medium text-blue-900 mb-2">
                  💡 Pontos Fortes Identificados
                </h5>
                <ul className="text-sm text-blue-800 space-y-1">
                  {(metrics.totalInterrupcoes || 0) < 10 && (
                    <li>• Boa fluidez nas discussões</li>
                  )}
                  {(metrics.totalDecisoes || 0) > 2 && (
                    <li>• Alta capacidade de tomada de decisão</li>
                  )}
                  {(metrics.totalPerguntas || 0) > 5 && (
                    <li>• Bom engajamento dos participantes</li>
                  )}
                  {metrics.participanteMaisAtivo && metrics.participanteMenosAtivo && 
                   metrics.participanteMaisAtivo !== metrics.participanteMenosAtivo && (
                    <li>• Participação distribuída entre membros</li>
                  )}
                </ul>
              </div>

              <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                <h5 className="font-medium text-orange-900 mb-2">
                  🎯 Oportunidades de Melhoria
                </h5>
                <ul className="text-sm text-orange-800 space-y-1">
                  {(metrics.totalInterrupcoes || 0) >= 15 && (
                    <li>• Reduzir número de interrupções</li>
                  )}
                  {(metrics.totalDecisoes || 0) === 0 && (
                    <li>• Melhorar capacidade decisória</li>
                  )}
                  {(metrics.totalPerguntas || 0) < 3 && (
                    <li>• Estimular maior participação</li>
                  )}
                  <li>• Definir agenda mais estruturada</li>
                  <li>• Implementar follow-up das decisões</li>
                </ul>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
