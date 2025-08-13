'use client';

import React from 'react';
import { FileText, Target, TrendingUp, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

interface ExecutiveSummaryProps {
  resumo: string;
  conclusoes: string;
  proximosPassos: string[];
  className?: string;
}

export const ExecutiveSummary: React.FC<ExecutiveSummaryProps> = ({
  resumo,
  conclusoes,
  proximosPassos,
  className,
}) => {
  return (
    <div className={cn('space-y-6', className)}>
      {/* Executive Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary-600" />
            Resumo Executivo
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="prose max-w-none">
            <div className="text-gray-700 leading-relaxed whitespace-pre-wrap">
              {resumo}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Findings & Conclusions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-green-600" />
            Principais Conclusões
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="prose max-w-none">
            <div className="text-gray-700 leading-relaxed whitespace-pre-wrap">
              {conclusoes}
            </div>
          </div>
          
          {/* Key insights highlight */}
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h5 className="font-medium text-blue-900 mb-2">
              💡 Insights Principais
            </h5>
            <div className="text-sm text-blue-800 space-y-1">
              <p>• Esta análise identifica pontos críticos que requerem atenção imediata</p>
              <p>• As recomendações são baseadas em metodologias consolidadas (FURPS)</p>
              <p>• Os próximos passos estão priorizados por impacto e urgência</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Action Plan */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-orange-600" />
            Plano de Ação - Próximos Passos
            <Badge variant="info">{proximosPassos.length} itens</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {proximosPassos.map((passo, index) => {
              // Determine priority based on position (first items are higher priority)
              const getPrioridade = (index: number) => {
                if (index < 3) return { label: 'Alta', color: 'error', icon: '🔥' };
                if (index < 6) return { label: 'Média', color: 'warning', icon: '⚠️' };
                return { label: 'Normal', color: 'info', icon: '📋' };
              };

              const prioridade = getPrioridade(index);

              return (
                <div
                  key={index}
                  className={cn(
                    'flex items-start gap-4 p-4 border-l-4 rounded-lg',
                    prioridade.color === 'error' ? 'border-l-red-400 bg-red-50' :
                    prioridade.color === 'warning' ? 'border-l-yellow-400 bg-yellow-50' :
                    'border-l-blue-400 bg-blue-50'
                  )}
                >
                  <div className="flex-shrink-0">
                    <span className="text-lg">{prioridade.icon}</span>
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant={prioridade.color as any}>
                        #{index + 1} - {prioridade.label} Prioridade
                      </Badge>
                    </div>
                    
                    <p className="text-gray-900 mb-3 leading-relaxed">
                      {passo}
                    </p>

                    {/* Action details */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                      <div className="bg-white bg-opacity-60 rounded p-2">
                        <p className="font-medium text-gray-700">Prazo Sugerido:</p>
                        <p className="text-gray-600">
                          {prioridade.label === 'Alta' ? '1-2 semanas' :
                           prioridade.label === 'Média' ? '2-4 semanas' : '1-3 meses'}
                        </p>
                      </div>
                      <div className="bg-white bg-opacity-60 rounded p-2">
                        <p className="font-medium text-gray-700">Responsável:</p>
                        <p className="text-gray-600">A definir</p>
                      </div>
                      <div className="bg-white bg-opacity-60 rounded p-2">
                        <p className="font-medium text-gray-700">Status:</p>
                        <p className="text-gray-600">Pendente</p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {proximosPassos.length === 0 && (
              <div className="text-center py-8">
                <CheckCircle className="mx-auto h-12 w-12 text-gray-300" />
                <p className="mt-2 text-sm text-gray-500">
                  Nenhum próximo passo específico foi identificado
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Implementation Timeline */}
      {proximosPassos.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Cronograma de Implementação</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Timeline visualization */}
              <div className="relative">
                <div className="absolute left-4 top-4 bottom-4 w-0.5 bg-gray-200"></div>
                
                <div className="space-y-6">
                  {/* Immediate actions */}
                  <div className="relative flex items-start gap-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                      <span className="text-red-600 font-bold text-sm">1</span>
                    </div>
                    <div>
                      <h5 className="font-medium text-gray-900">Imediato (1-2 semanas)</h5>
                      <p className="text-sm text-gray-600">
                        {proximosPassos.filter((_, i) => i < 3).length} itens de alta prioridade
                      </p>
                    </div>
                  </div>

                  {/* Short term actions */}
                  <div className="relative flex items-start gap-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                      <span className="text-yellow-600 font-bold text-sm">2</span>
                    </div>
                    <div>
                      <h5 className="font-medium text-gray-900">Curto Prazo (2-4 semanas)</h5>
                      <p className="text-sm text-gray-600">
                        {proximosPassos.filter((_, i) => i >= 3 && i < 6).length} itens de média prioridade
                      </p>
                    </div>
                  </div>

                  {/* Long term actions */}
                  <div className="relative flex items-start gap-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 font-bold text-sm">3</span>
                    </div>
                    <div>
                      <h5 className="font-medium text-gray-900">Médio Prazo (1-3 meses)</h5>
                      <p className="text-sm text-gray-600">
                        {proximosPassos.filter((_, i) => i >= 6).length} itens de prioridade normal
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Success metrics */}
              <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                <h5 className="font-medium text-green-900 mb-2">
                  📈 Métricas de Sucesso
                </h5>
                <div className="text-sm text-green-800 space-y-1">
                  <p>• Implementação de 100% dos itens de alta prioridade em 2 semanas</p>
                  <p>• Progresso mensurável em todos os itens de média prioridade em 1 mês</p>
                  <p>• Revisão quinzenal do progresso com stakeholders</p>
                  <p>• Documentação completa de lições aprendidas</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Executive Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle>Recomendações Executivas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h5 className="font-medium text-blue-900 mb-2">
                🎯 Foco Estratégico
              </h5>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Priorizar itens que impactam diretamente os objetivos de negócio</li>
                <li>• Alocar recursos adequados para implementação</li>
                <li>• Estabelecer ownership claro para cada item</li>
              </ul>
            </div>

            <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
              <h5 className="font-medium text-gray-900 mb-2">
                📊 Acompanhamento
              </h5>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>• Implementar dashboard de progresso</li>
                <li>• Agendar reuniões regulares de status</li>
                <li>• Definir critérios claros de conclusão</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
