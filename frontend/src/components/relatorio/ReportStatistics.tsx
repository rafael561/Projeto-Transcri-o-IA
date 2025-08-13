'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Clock,
  Users,
  MessageSquare,
  Target,
  BarChart3,
  PieChart
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Relatorio } from '@/types';

interface ReportStatisticsProps {
  relatorio: Relatorio;
  className?: string;
}

export const ReportStatistics: React.FC<ReportStatisticsProps> = ({
  relatorio,
  className
}) => {
  // Extract statistics from the report
  const stats = {
    participacao: relatorio.metadados?.participacao || {},
    metricas: relatorio.metadados?.metricas || {},
    furpsScores: calculateFurpsScores(relatorio.furpsAnalise || {}),
    riscos: relatorio.metadados?.riscos || {},
    oportunidades: relatorio.metadados?.oportunidades || {}
  };

  const totalParticipantes = relatorio.participantes?.length || 0;
  const duracaoMinutos = relatorio.duracao || 0;
  const duracaoHoras = Math.floor(duracaoMinutos / 60);
  const duracaoRestante = duracaoMinutos % 60;

  return (
    <div className={cn('space-y-6', className)}>
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Duration */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Clock className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Duração</p>
                <p className="text-2xl font-bold text-gray-900">
                  {duracaoHoras > 0 ? `${duracaoHoras}h ${duracaoRestante}m` : `${duracaoMinutos}m`}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Participants */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Users className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Participantes</p>
                <p className="text-2xl font-bold text-gray-900">{totalParticipantes}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Decisions */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Target className="h-8 w-8 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Decisões</p>
                <p className="text-2xl font-bold text-gray-900">
                  {relatorio.proximosPassos?.length || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* FURPS Score */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <BarChart3 className="h-8 w-8 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Score FURPS</p>
                <p className="text-2xl font-bold text-gray-900">
                  {Math.round(stats.furpsScores.overall)}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* FURPS Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PieChart className="h-5 w-5" />
            Análise FURPS Detalhada
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Object.entries(stats.furpsScores.breakdown).map(([category, score]) => (
              <div key={category} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium capitalize">
                    {getFurpsDisplayName(category)}
                  </span>
                  <span className="text-sm text-gray-600">{Math.round(score)}%</span>
                </div>
                <Progress 
                  value={score} 
                  className="h-2"
                  variant={getScoreVariant(score)}
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Risk and Opportunity Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Risks */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              Análise de Riscos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {['ALTO', 'MEDIO', 'BAIXO'].map((nivel) => {
                const count = stats.riscos[nivel] || 0;
                const color = getRiskColor(nivel);
                
                return (
                  <div key={nivel} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={cn('w-3 h-3 rounded-full', color)} />
                      <span className="text-sm font-medium capitalize">{nivel.toLowerCase()}</span>
                    </div>
                    <Badge variant={getRiskVariant(nivel)}>
                      {count} {count === 1 ? 'risco' : 'riscos'}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Opportunities */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              Oportunidades
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {['ALTO', 'MEDIO', 'BAIXO'].map((potencial) => {
                const count = stats.oportunidades[potencial] || 0;
                const color = getOpportunityColor(potencial);
                
                return (
                  <div key={potencial} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={cn('w-3 h-3 rounded-full', color)} />
                      <span className="text-sm font-medium capitalize">{potencial.toLowerCase()}</span>
                    </div>
                    <Badge variant={getOpportunityVariant(potencial)}>
                      {count} {count === 1 ? 'oportunidade' : 'oportunidades'}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Participation Analysis */}
      {stats.participacao && Object.keys(stats.participacao).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Análise de Participação
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(stats.participacao).map(([participante, dados]: [string, any]) => (
                <div key={participante} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{participante}</span>
                    <span className="text-sm text-gray-600">
                      {Math.round(dados.percentual || 0)}% do tempo
                    </span>
                  </div>
                  <Progress 
                    value={dados.percentual || 0} 
                    className="h-2"
                  />
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>{dados.totalPalavras || 0} palavras</span>
                    <span>{dados.tempoFala || 0}s falando</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Key Metrics */}
      <Card>
        <CardHeader>
          <CardTitle>Métricas da Reunião</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">
                {stats.metricas.totalInterrupcoes || 0}
              </p>
              <p className="text-sm text-gray-500">Interrupções</p>
            </div>
            
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">
                {stats.metricas.totalPerguntas || 0}
              </p>
              <p className="text-sm text-gray-500">Perguntas</p>
            </div>
            
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">
                {stats.metricas.scoreEngajamento || 0}%
              </p>
              <p className="text-sm text-gray-500">Engajamento</p>
            </div>
            
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">
                {stats.metricas.scoreProdutividade || 0}%
              </p>
              <p className="text-sm text-gray-500">Produtividade</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Helper functions
function calculateFurpsScores(furpsAnalise: Record<string, any>) {
  const categories = ['funcionalidade', 'usabilidade', 'confiabilidade', 'performance', 'suportabilidade'];
  const breakdown: Record<string, number> = {};
  
  categories.forEach(category => {
    const analysis = furpsAnalise[category];
    if (analysis && analysis.nivelPrioridade) {
      // Convert priority level to score
      const scoreMap: Record<string, number> = {
        'BAIXA': 30,
        'MEDIA': 60,
        'ALTA': 85,
        'CRITICA': 95
      };
      breakdown[category] = scoreMap[analysis.nivelPrioridade] || 50;
    } else {
      breakdown[category] = 50; // Default score
    }
  });
  
  const overall = Object.values(breakdown).reduce((sum, score) => sum + score, 0) / categories.length;
  
  return { overall, breakdown };
}

function getFurpsDisplayName(category: string): string {
  const names: Record<string, string> = {
    'funcionalidade': 'Funcionalidade',
    'usabilidade': 'Usabilidade',
    'confiabilidade': 'Confiabilidade',
    'performance': 'Performance',
    'suportabilidade': 'Suportabilidade'
  };
  return names[category] || category;
}

function getScoreVariant(score: number): 'default' | 'success' | 'warning' | 'danger' {
  if (score >= 80) return 'success';
  if (score >= 60) return 'warning';
  if (score >= 40) return 'default';
  return 'danger';
}

function getRiskColor(nivel: string): string {
  const colors: Record<string, string> = {
    'ALTO': 'bg-red-500',
    'MEDIO': 'bg-yellow-500',
    'BAIXO': 'bg-green-500'
  };
  return colors[nivel] || 'bg-gray-500';
}

function getRiskVariant(nivel: string): 'default' | 'success' | 'warning' | 'danger' {
  const variants: Record<string, 'default' | 'success' | 'warning' | 'danger'> = {
    'ALTO': 'danger',
    'MEDIO': 'warning',
    'BAIXO': 'success'
  };
  return variants[nivel] || 'default';
}

function getOpportunityColor(potencial: string): string {
  const colors: Record<string, string> = {
    'ALTO': 'bg-green-500',
    'MEDIO': 'bg-blue-500',
    'BAIXO': 'bg-gray-500'
  };
  return colors[potencial] || 'bg-gray-500';
}

function getOpportunityVariant(potencial: string): 'default' | 'success' | 'info' | 'secondary' {
  const variants: Record<string, 'default' | 'success' | 'info' | 'secondary'> = {
    'ALTO': 'success',
    'MEDIO': 'info',
    'BAIXO': 'secondary'
  };
  return variants[potencial] || 'default';
}
