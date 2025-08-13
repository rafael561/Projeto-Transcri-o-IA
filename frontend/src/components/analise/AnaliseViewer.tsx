'use client';

import React, { useState } from 'react';
import { BarChart3, Brain, TrendingUp, AlertTriangle, Target, FileText } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Tabs } from '@/components/layout/Navigation';
import { SentimentAnalysis } from './SentimentAnalysis';
import { RisksList } from './RisksList';
import { OpportunityList } from './OpportunityList';
import { DecisionsList } from './DecisionsList';
import { AnalysisMetrics } from './AnalysisMetrics';
import { formatRelativeTime } from '@/utils/formatters';
import { cn } from '@/lib/utils';
import type { Analise } from '@/types';

interface AnaliseViewerProps {
  analise: Analise;
  className?: string;
}

const tabItems = [
  { label: 'Visão Geral', value: 'overview' },
  { label: 'Sentimentos', value: 'sentiments', badge: 'IA' },
  { label: 'Riscos', value: 'risks' },
  { label: 'Oportunidades', value: 'opportunities' },
  { label: 'Decisões', value: 'decisions' },
  { label: 'Métricas', value: 'metrics' },
];

export const AnaliseViewer: React.FC<AnaliseViewerProps> = ({
  analise,
  className,
}) => {
  const [activeTab, setActiveTab] = useState('overview');

  const getTabBadges = () => {
    return {
      risks: analise.riscosIdentificados?.length || 0,
      opportunities: analise.oportunidadesIdentificadas?.length || 0,
      decisions: analise.principaisDecisoes?.length || 0,
    };
  };

  const badges = getTabBadges();

  // Update tab items with dynamic badges
  const updatedTabItems = tabItems.map(item => ({
    ...item,
    badge: item.value === 'risks' ? badges.risks :
           item.value === 'opportunities' ? badges.opportunities :
           item.value === 'decisions' ? badges.decisions :
           item.badge,
  }));

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Brain className="h-6 w-6 text-primary-600" />
              <div>
                <CardTitle>Análise Inteligente da Reunião</CardTitle>
                <p className="text-sm text-gray-500 mt-1">
                  Processada {formatRelativeTime(analise.metricas.dataAnalise)}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Badge variant="info">
                <BarChart3 className="h-3 w-3 mr-1" />
                IA DeepSeek
              </Badge>
              <Badge variant="success">
                Processamento: {Math.round(analise.metricas.tempoProcessamento / 1000)}s
              </Badge>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Navigation Tabs */}
      <Tabs
        items={updatedTabItems}
        value={activeTab}
        onValueChange={setActiveTab}
      />

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === 'overview' && (
          <OverviewTab analise={analise} />
        )}

        {activeTab === 'sentiments' && analise.analiseEmocional && (
          <SentimentAnalysis analise={analise.analiseEmocional} />
        )}

        {activeTab === 'risks' && (
          <RisksList 
            risks={analise.riscosIdentificados || []}
            reuniaoId={analise.reuniaoId}
          />
        )}

        {activeTab === 'opportunities' && (
          <OpportunityList 
            opportunities={analise.oportunidadesIdentificadas || []}
            reuniaoId={analise.reuniaoId}
          />
        )}

        {activeTab === 'decisions' && (
          <DecisionsList 
            decisions={analise.principaisDecisoes || []}
            reuniaoId={analise.reuniaoId}
          />
        )}

        {activeTab === 'metrics' && (
          <AnalysisMetrics 
            metrics={analise.metricas}
            reuniaoId={analise.reuniaoId}
          />
        )}
      </div>
    </div>
  );
};

// Overview Tab Component
interface OverviewTabProps {
  analise: Analise;
}

const OverviewTab: React.FC<OverviewTabProps> = ({ analise }) => {
  const totalRiscos = analise.riscosIdentificados?.length || 0;
  const riscosAltos = analise.riscosIdentificados?.filter(r => r.nivelRisco === 'ALTO').length || 0;
  const totalOportunidades = analise.oportunidadesIdentificadas?.length || 0;
  const oportunidadesAltas = analise.oportunidadesIdentificadas?.filter(o => o.potencial === 'ALTO').length || 0;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Riscos Identificados</p>
                <p className="text-2xl font-bold text-gray-900">{totalRiscos}</p>
                {riscosAltos > 0 && (
                  <p className="text-sm text-red-600">{riscosAltos} de alto impacto</p>
                )}
              </div>
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Oportunidades</p>
                <p className="text-2xl font-bold text-gray-900">{totalOportunidades}</p>
                {oportunidadesAltas > 0 && (
                  <p className="text-sm text-green-600">{oportunidadesAltas} de alto potencial</p>
                )}
              </div>
              <Target className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Decisões Tomadas</p>
                <p className="text-2xl font-bold text-gray-900">
                  {analise.principaisDecisoes?.length || 0}
                </p>
              </div>
              <FileText className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Sentimento Geral</p>
                <p className="text-lg font-bold text-gray-900">
                  {analise.analiseEmocional?.sentimentoGeral || 'N/A'}
                </p>
                {analise.analiseEmocional?.scorePositividade && (
                  <p className="text-sm text-gray-600">
                    {Math.round(analise.analiseEmocional.scorePositividade * 100)}% positivo
                  </p>
                )}
              </div>
              <TrendingUp className="h-8 w-8 text-primary-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Resumo Geral */}
      <Card>
        <CardHeader>
          <CardTitle>Resumo Geral da Análise</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="prose max-w-none">
            <p className="text-gray-700 leading-relaxed">
              {analise.resumoGeral || 'Resumo não disponível.'}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Tópicos Abordados */}
      {analise.topicosAbordados && analise.topicosAbordados.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Principais Tópicos Abordados</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {analise.topicosAbordados.map((topico, index) => (
                <Badge key={index} variant="secondary">
                  {topico}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Risks Preview */}
        {analise.riscosIdentificados && analise.riscosIdentificados.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Principais Riscos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {analise.riscosIdentificados.slice(0, 3).map((risco, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <Badge 
                      variant={
                        risco.nivelRisco === 'ALTO' ? 'error' :
                        risco.nivelRisco === 'MEDIO' ? 'warning' : 'secondary'
                      }
                      className="mt-0.5"
                    >
                      {risco.nivelRisco}
                    </Badge>
                    <p className="text-sm text-gray-700 flex-1">
                      {risco.descricao}
                    </p>
                  </div>
                ))}
                {analise.riscosIdentificados.length > 3 && (
                  <p className="text-sm text-gray-500 text-center">
                    E mais {analise.riscosIdentificados.length - 3} riscos...
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Top Opportunities Preview */}
        {analise.oportunidadesIdentificadas && analise.oportunidadesIdentificadas.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Principais Oportunidades</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {analise.oportunidadesIdentificadas.slice(0, 3).map((oportunidade, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <Badge 
                      variant={
                        oportunidade.potencial === 'ALTO' ? 'success' :
                        oportunidade.potencial === 'MEDIO' ? 'info' : 'secondary'
                      }
                      className="mt-0.5"
                    >
                      {oportunidade.potencial}
                    </Badge>
                    <p className="text-sm text-gray-700 flex-1">
                      {oportunidade.descricao}
                    </p>
                  </div>
                ))}
                {analise.oportunidadesIdentificadas.length > 3 && (
                  <p className="text-sm text-gray-500 text-center">
                    E mais {analise.oportunidadesIdentificadas.length - 3} oportunidades...
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};
