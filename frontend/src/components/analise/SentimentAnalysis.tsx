'use client';

import React from 'react';
import { Smile, Frown, Meh, TrendingUp, TrendingDown } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { cn } from '@/lib/utils';
import type { AnaliseEmocional } from '@/types';

interface SentimentAnalysisProps {
  analise: AnaliseEmocional;
  className?: string;
}

export const SentimentAnalysis: React.FC<SentimentAnalysisProps> = ({
  analise,
  className,
}) => {
  const getSentimentIcon = (sentimento: string) => {
    switch (sentimento) {
      case 'POSITIVO':
        return <Smile className="h-6 w-6 text-green-500" />;
      case 'NEGATIVO':
        return <Frown className="h-6 w-6 text-red-500" />;
      default:
        return <Meh className="h-6 w-6 text-gray-500" />;
    }
  };

  const getSentimentColor = (sentimento: string) => {
    switch (sentimento) {
      case 'POSITIVO':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'NEGATIVO':
        return 'text-red-600 bg-red-50 border-red-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 0.7) return 'success';
    if (score >= 0.4) return 'warning';
    return 'error';
  };

  const scorePercentage = Math.round(analise.scorePositividade * 100);

  return (
    <div className={cn('space-y-6', className)}>
      {/* Overall Sentiment */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            {getSentimentIcon(analise.sentimentoGeral)}
            Análise de Sentimentos Geral
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Sentiment Classification */}
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3">
                Classificação Geral
              </h4>
              <div className={cn(
                'p-4 rounded-lg border text-center',
                getSentimentColor(analise.sentimentoGeral)
              )}>
                <div className="flex items-center justify-center gap-2 mb-2">
                  {getSentimentIcon(analise.sentimentoGeral)}
                  <span className="text-lg font-semibold">
                    {analise.sentimentoGeral}
                  </span>
                </div>
                <p className="text-sm opacity-80">
                  {analise.sentimentoGeral === 'POSITIVO' && 'Reunião teve clima construtivo e colaborativo'}
                  {analise.sentimentoGeral === 'NEGATIVO' && 'Reunião apresentou momentos de tensão ou conflito'}
                  {analise.sentimentoGeral === 'NEUTRO' && 'Reunião manteve tom profissional e equilibrado'}
                </p>
              </div>
            </div>

            {/* Positivity Score */}
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3">
                Score de Positividade
              </h4>
              <div className="space-y-3">
                <div className="text-center">
                  <span className="text-3xl font-bold text-gray-900">
                    {scorePercentage}%
                  </span>
                  <p className="text-sm text-gray-500">Positividade detectada</p>
                </div>
                
                <Progress 
                  value={scorePercentage} 
                  color={getScoreColor(analise.scorePositividade)}
                  showValue={false}
                />
                
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Negativo</span>
                  <span>Neutro</span>
                  <span>Positivo</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Positive Moments */}
      {analise.momentosPositivos && analise.momentosPositivos.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-700">
              <TrendingUp className="h-5 w-5" />
              Momentos Positivos Detectados
              <Badge variant="success">{analise.momentosPositivos.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {analise.momentosPositivos.map((momento, index) => (
                <div
                  key={index}
                  className="p-4 bg-green-50 border border-green-200 rounded-lg"
                >
                  <div className="flex items-start gap-3">
                    <Smile className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm text-green-800 leading-relaxed">
                        {momento}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {analise.momentosPositivos.length === 0 && (
              <div className="text-center py-8">
                <Smile className="mx-auto h-12 w-12 text-gray-300" />
                <p className="mt-2 text-sm text-gray-500">
                  Nenhum momento especificamente positivo foi detectado
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tension Moments */}
      {analise.momentosTensao && analise.momentosTensao.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-700">
              <TrendingDown className="h-5 w-5" />
              Momentos de Tensão Detectados
              <Badge variant="error">{analise.momentosTensao.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {analise.momentosTensao.map((momento, index) => (
                <div
                  key={index}
                  className="p-4 bg-red-50 border border-red-200 rounded-lg"
                >
                  <div className="flex items-start gap-3">
                    <Frown className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm text-red-800 leading-relaxed">
                        {momento}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {analise.momentosTensao.length === 0 && (
              <div className="text-center py-8">
                <Meh className="mx-auto h-12 w-12 text-gray-300" />
                <p className="mt-2 text-sm text-gray-500">
                  Nenhum momento de tensão foi detectado
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Sentiment Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Insights da Análise</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Recommendations based on sentiment */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h5 className="font-medium text-blue-900 mb-2">
                  Recomendações Gerais
                </h5>
                <ul className="text-sm text-blue-800 space-y-1">
                  {analise.sentimentoGeral === 'POSITIVO' && (
                    <>
                      <li>• Manter o clima colaborativo nas próximas reuniões</li>
                      <li>• Documentar as práticas que geraram engajamento</li>
                      <li>• Aproveitar o momentum para decisões importantes</li>
                    </>
                  )}
                  {analise.sentimentoGeral === 'NEGATIVO' && (
                    <>
                      <li>• Investigar as causas dos momentos de tensão</li>
                      <li>• Considerar reuniões de alinhamento individual</li>
                      <li>• Revisar formato e dinâmica das reuniões</li>
                    </>
                  )}
                  {analise.sentimentoGeral === 'NEUTRO' && (
                    <>
                      <li>• Buscar formas de aumentar o engajamento</li>
                      <li>• Incluir mais dinâmicas participativas</li>
                      <li>• Verificar se todos estão sendo ouvidos</li>
                    </>
                  )}
                </ul>
              </div>

              <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                <h5 className="font-medium text-gray-900 mb-2">
                  Próximos Passos
                </h5>
                <ul className="text-sm text-gray-700 space-y-1">
                  <li>• Compartilhar análise com participantes</li>
                  <li>• Coletar feedback sobre a dinâmica da reunião</li>
                  <li>• Ajustar agenda da próxima reunião se necessário</li>
                  <li>• Monitorar evolução do clima nas próximas sessões</li>
                </ul>
              </div>
            </div>

            {/* Summary statistics */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h5 className="font-medium text-gray-900 mb-3">Resumo Estatístico</h5>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div>
                  <p className="text-lg font-bold text-gray-900">
                    {scorePercentage}%
                  </p>
                  <p className="text-xs text-gray-500">Positividade</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-green-600">
                    {analise.momentosPositivos?.length || 0}
                  </p>
                  <p className="text-xs text-gray-500">Momentos +</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-red-600">
                    {analise.momentosTensao?.length || 0}
                  </p>
                  <p className="text-xs text-gray-500">Momentos -</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-gray-900">
                    {analise.sentimentoGeral}
                  </p>
                  <p className="text-xs text-gray-500">Classificação</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
