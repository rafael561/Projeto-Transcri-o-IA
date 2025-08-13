'use client';

import React, { useState } from 'react';
import { Shield, Users, Zap, Gauge, Wrench } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { cn } from '@/lib/utils';
import type { FurpsAnalise, FurpsSecao, NivelPrioridade } from '@/types';

interface FurpsAnalysisProps {
  analysis: FurpsAnalise;
  className?: string;
}

const furpsIcons = {
  funcionalidade: Shield,
  usabilidade: Users,
  confiabilidade: Shield,
  performance: Gauge,
  suportabilidade: Wrench,
};

const furpsDescriptions = {
  funcionalidade: 'Recursos, capacidades e funcionalidades do sistema ou processo',
  usabilidade: 'Facilidade de uso, interface e experiência do usuário',
  confiabilidade: 'Disponibilidade, precisão e recuperação de falhas',
  performance: 'Velocidade, eficiência e utilização de recursos',
  suportabilidade: 'Manutenibilidade, testabilidade e flexibilidade',
};

export const FurpsAnalysis: React.FC<FurpsAnalysisProps> = ({
  analysis,
  className,
}) => {
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  const getPriorityScore = (prioridade: NivelPrioridade): number => {
    switch (prioridade) {
      case 'ALTA': return 90;
      case 'MEDIA': return 60;
      case 'BAIXA': return 30;
      default: return 50;
    }
  };

  const getPriorityColor = (prioridade: NivelPrioridade) => {
    switch (prioridade) {
      case 'ALTA': return 'error';
      case 'MEDIA': return 'warning';
      case 'BAIXA': return 'success';
      default: return 'secondary';
    }
  };

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* FURPS Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary-600" />
            Análise FURPS - Metodologia Completa
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <h5 className="font-medium text-blue-900 mb-2">
              📊 Sobre a Metodologia FURPS
            </h5>
            <p className="text-sm text-blue-800">
              FURPS é um framework para categorizar requisitos de software em cinco dimensões: 
              <strong> Funcionalidade, Usabilidade, Confiabilidade, Performance e Suportabilidade</strong>. 
              Esta análise identifica pontos críticos em cada dimensão baseada no conteúdo da reunião.
            </p>
          </div>

          {/* Priority Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {(['ALTA', 'MEDIA', 'BAIXA'] as NivelPrioridade[]).map(nivel => {
              const count = Object.values(analysis).filter(
                secao => secao.nivelPrioridade === nivel
              ).length;
              
              return (
                <div key={nivel} className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-900">{count}</p>
                  <p className="text-sm text-gray-600">Prioridade {nivel}</p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* FURPS Sections */}
      <div className="space-y-4">
        {Object.entries(analysis).map(([categoria, secao]) => {
          const Icon = furpsIcons[categoria as keyof typeof furpsIcons];
          const isExpanded = expandedSection === categoria;
          
          return (
            <Card key={categoria} className="transition-shadow hover:shadow-lg">
              <CardHeader 
                className="cursor-pointer"
                onClick={() => toggleSection(categoria)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Icon className="h-6 w-6 text-primary-600" />
                    <div>
                      <CardTitle className="capitalize">
                        {categoria}
                      </CardTitle>
                      <p className="text-sm text-gray-500 mt-1">
                        {furpsDescriptions[categoria as keyof typeof furpsDescriptions]}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Badge variant={getPriorityColor(secao.nivelPrioridade)}>
                      {secao.nivelPrioridade} PRIORIDADE
                    </Badge>
                    <div className="text-right">
                      <div className="w-16">
                        <Progress 
                          value={getPriorityScore(secao.nivelPrioridade)} 
                          color={getPriorityColor(secao.nivelPrioridade)}
                          className="h-2"
                        />
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {getPriorityScore(secao.nivelPrioridade)}%
                      </p>
                    </div>
                  </div>
                </div>
              </CardHeader>

              <CardContent className={cn(
                'transition-all duration-200',
                isExpanded ? 'pb-6' : 'pb-0 max-h-0 overflow-hidden'
              )}>
                <div className="space-y-4">
                  {/* Resumo */}
                  <div>
                    <h5 className="font-medium text-gray-900 mb-2">Resumo da Análise</h5>
                    <div className="prose max-w-none">
                      <p className="text-gray-700 leading-relaxed">
                        {secao.resumo}
                      </p>
                    </div>
                  </div>

                  {/* Pontos Principais */}
                  {secao.pontosPrincipais && secao.pontosPrincipais.length > 0 && (
                    <div>
                      <h5 className="font-medium text-gray-900 mb-2">
                        Pontos Principais Identificados
                      </h5>
                      <div className="space-y-2">
                        {secao.pontosPrincipais.map((ponto, index) => (
                          <div
                            key={index}
                            className="flex items-start gap-2 p-3 bg-gray-50 rounded-lg"
                          >
                            <span className="flex-shrink-0 w-6 h-6 bg-primary-100 text-primary-700 rounded-full text-xs flex items-center justify-center font-medium">
                              {index + 1}
                            </span>
                            <p className="text-sm text-gray-700">{ponto}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Recomendações */}
                  {secao.recomendacoes && secao.recomendacoes.length > 0 && (
                    <div>
                      <h5 className="font-medium text-gray-900 mb-2">
                        Recomendações de Ação
                      </h5>
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="space-y-2">
                          {secao.recomendacoes.map((recomendacao, index) => (
                            <div key={index} className="flex items-start gap-2">
                              <span className="text-blue-600 font-bold">•</span>
                              <p className="text-sm text-blue-800">{recomendacao}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Priority Action Items */}
                  <div className={cn(
                    'p-4 rounded-lg border',
                    secao.nivelPrioridade === 'ALTA' ? 'bg-red-50 border-red-200' :
                    secao.nivelPrioridade === 'MEDIA' ? 'bg-yellow-50 border-yellow-200' :
                    'bg-green-50 border-green-200'
                  )}>
                    <h5 className={cn(
                      'font-medium mb-2',
                      secao.nivelPrioridade === 'ALTA' ? 'text-red-900' :
                      secao.nivelPrioridade === 'MEDIA' ? 'text-yellow-900' :
                      'text-green-900'
                    )}>
                      {secao.nivelPrioridade === 'ALTA' ? '🚨 Ação Urgente Necessária' :
                       secao.nivelPrioridade === 'MEDIA' ? '⚠️ Atenção Requerida' :
                       '✅ Situação Controlada'
                      }
                    </h5>
                    <p className={cn(
                      'text-sm',
                      secao.nivelPrioridade === 'ALTA' ? 'text-red-800' :
                      secao.nivelPrioridade === 'MEDIA' ? 'text-yellow-800' :
                      'text-green-800'
                    )}>
                      {secao.nivelPrioridade === 'ALTA' ? 
                        'Esta área requer atenção imediata e recursos prioritários para resolver questões críticas identificadas.' :
                       secao.nivelPrioridade === 'MEDIA' ? 
                        'Esta área precisa de acompanhamento e pode ser incluída no próximo ciclo de planejamento.' :
                        'Esta área está em bom estado, mas continue monitorando para manter a qualidade.'
                      }
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Overall FURPS Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Resumo Geral da Análise FURPS</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Priority distribution chart */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h5 className="font-medium text-gray-900 mb-3">Distribuição de Prioridades</h5>
                <div className="space-y-2">
                  {(['ALTA', 'MEDIA', 'BAIXA'] as NivelPrioridade[]).map(nivel => {
                    const count = Object.values(analysis).filter(
                      secao => secao.nivelPrioridade === nivel
                    ).length;
                    const percentage = (count / Object.keys(analysis).length) * 100;
                    
                    return (
                      <div key={nivel} className="flex items-center gap-3">
                        <span className="w-20 text-sm text-gray-600">{nivel}:</span>
                        <div className="flex-1">
                          <Progress 
                            value={percentage} 
                            color={getPriorityColor(nivel)}
                            className="h-2"
                          />
                        </div>
                        <span className="w-12 text-sm text-gray-600">{count}/5</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3">
                <h5 className="font-medium text-gray-900">Recomendações Gerais</h5>
                <div className="text-sm text-gray-700 space-y-2">
                  {Object.values(analysis).some(s => s.nivelPrioridade === 'ALTA') && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-red-800">
                        <strong>Ação Imediata:</strong> Há áreas de alta prioridade que precisam de atenção urgente.
                      </p>
                    </div>
                  )}
                  {Object.values(analysis).some(s => s.nivelPrioridade === 'MEDIA') && (
                    <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-yellow-800">
                        <strong>Planejamento:</strong> Incluir áreas de média prioridade no próximo ciclo.
                      </p>
                    </div>
                  )}
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-blue-800">
                      <strong>Monitoramento:</strong> Estabelecer processo de acompanhamento regular.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Action timeline */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h5 className="font-medium text-gray-900 mb-3">Cronograma Sugerido de Ações</h5>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="p-3 bg-red-50 border border-red-200 rounded">
                  <p className="font-medium text-red-900">Imediato (1-2 semanas)</p>
                  <p className="text-red-700">Tratar itens de alta prioridade</p>
                </div>
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded">
                  <p className="font-medium text-yellow-900">Curto prazo (1-3 meses)</p>
                  <p className="text-yellow-700">Abordar itens de média prioridade</p>
                </div>
                <div className="p-3 bg-green-50 border border-green-200 rounded">
                  <p className="font-medium text-green-900">Contínuo</p>
                  <p className="text-green-700">Monitorar e manter qualidade</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
