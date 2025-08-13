'use client';

import React, { useState } from 'react';
import { Target, TrendingUp, Star, Filter, Download } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { exportToJSON } from '@/utils/exportUtils';
import { cn } from '@/lib/utils';
import type { OportunidadeIdentificada, NivelRisco } from '@/types';

interface OpportunityListProps {
  opportunities: OportunidadeIdentificada[];
  reuniaoId: number;
  className?: string;
}

export const OpportunityList: React.FC<OpportunityListProps> = ({
  opportunities,
  reuniaoId,
  className,
}) => {
  const [filterLevel, setFilterLevel] = useState<NivelRisco | 'ALL'>('ALL');

  const filteredOpportunities = filterLevel === 'ALL' 
    ? opportunities 
    : opportunities.filter(opp => opp.potencial === filterLevel);

  const getOpportunityIcon = (potencial: NivelRisco) => {
    switch (potencial) {
      case 'ALTO':
        return <Star className="h-5 w-5 text-green-500" />;
      case 'MEDIO':
        return <TrendingUp className="h-5 w-5 text-blue-500" />;
      default:
        return <Target className="h-5 w-5 text-gray-500" />;
    }
  };

  const getOpportunityColor = (potencial: NivelRisco) => {
    switch (potencial) {
      case 'ALTO':
        return 'border-green-200 bg-green-50';
      case 'MEDIO':
        return 'border-blue-200 bg-blue-50';
      default:
        return 'border-gray-200 bg-gray-50';
    }
  };

  const getOpportunityStats = () => {
    return {
      total: opportunities.length,
      alto: opportunities.filter(o => o.potencial === 'ALTO').length,
      medio: opportunities.filter(o => o.potencial === 'MEDIO').length,
      baixo: opportunities.filter(o => o.potencial === 'BAIXO').length,
    };
  };

  const stats = getOpportunityStats();

  const handleExportOpportunities = () => {
    const exportData = {
      reuniaoId,
      dataExportacao: new Date().toISOString(),
      estatisticas: stats,
      oportunidades: filteredOpportunities,
    };
    
    exportToJSON(exportData, `oportunidades-reuniao-${reuniaoId}`);
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header with stats */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-green-500" />
              Oportunidades Identificadas
            </CardTitle>
            <Button variant="outline" size="sm" onClick={handleExportOpportunities}>
              <Download className="h-4 w-4 mr-2" />
              Exportar
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Stats cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              <p className="text-sm text-gray-500">Total</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <p className="text-2xl font-bold text-green-600">{stats.alto}</p>
              <p className="text-sm text-gray-500">Alto Potencial</p>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-2xl font-bold text-blue-600">{stats.medio}</p>
              <p className="text-sm text-gray-500">Médio Potencial</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <p className="text-2xl font-bold text-gray-600">{stats.baixo}</p>
              <p className="text-sm text-gray-500">Baixo Potencial</p>
            </div>
          </div>

          {/* Filter */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-700">Filtrar por potencial:</span>
            </div>
            <select
              value={filterLevel}
              onChange={(e) => setFilterLevel(e.target.value as NivelRisco | 'ALL')}
              className="px-3 py-1 border border-gray-300 rounded-md text-sm"
            >
              <option value="ALL">Todas ({stats.total})</option>
              <option value="ALTO">Alto Potencial ({stats.alto})</option>
              <option value="MEDIO">Médio Potencial ({stats.medio})</option>
              <option value="BAIXO">Baixo Potencial ({stats.baixo})</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Opportunities list */}
      <div className="space-y-4">
        {filteredOpportunities.length > 0 ? (
          filteredOpportunities.map((opportunity, index) => (
            <Card
              key={index}
              className={cn('border-l-4', getOpportunityColor(opportunity.potencial))}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      {getOpportunityIcon(opportunity.potencial)}
                      <Badge
                        variant={
                          opportunity.potencial === 'ALTO' ? 'success' :
                          opportunity.potencial === 'MEDIO' ? 'info' : 'secondary'
                        }
                      >
                        {opportunity.potencial} POTENCIAL
                      </Badge>
                      {opportunity.categoria && (
                        <Badge variant="secondary">
                          {opportunity.categoria}
                        </Badge>
                      )}
                    </div>

                    <p className="text-gray-900 mb-3 leading-relaxed">
                      {opportunity.descricao}
                    </p>

                    {opportunity.contexto && (
                      <div className="bg-gray-50 rounded-lg p-3 mb-4">
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">Contexto:</span> {opportunity.contexto}
                        </p>
                      </div>
                    )}

                    {/* Action suggestions */}
                    <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                      <h5 className="font-medium text-green-900 mb-2">
                        Sugestões de Ação
                      </h5>
                      <ul className="text-sm text-green-800 space-y-1">
                        {opportunity.potencial === 'ALTO' && (
                          <>
                            <li>• Priorizar para implementação imediata</li>
                            <li>• Definir equipe dedicada para execução</li>
                            <li>• Estabelecer métricas de sucesso</li>
                            <li>• Criar cronograma detalhado de implementação</li>
                          </>
                        )}
                        {opportunity.potencial === 'MEDIO' && (
                          <>
                            <li>• Incluir no planejamento do próximo trimestre</li>
                            <li>• Fazer análise de viabilidade detalhada</li>
                            <li>• Definir recursos necessários</li>
                            <li>• Estabelecer marcos de progresso</li>
                          </>
                        )}
                        {opportunity.potencial === 'BAIXO' && (
                          <>
                            <li>• Manter na lista de oportunidades futuras</li>
                            <li>• Revisar viabilidade em 6 meses</li>
                            <li>• Documentar para referência futura</li>
                            <li>• Considerar quando recursos estiverem disponíveis</li>
                          </>
                        )}
                      </ul>
                    </div>

                    {/* Implementation effort estimate */}
                    <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <h5 className="font-medium text-blue-900 mb-2">
                        Estimativa de Esforço
                      </h5>
                      <div className="text-sm text-blue-800">
                        {opportunity.potencial === 'ALTO' && (
                          <p>Esforço estimado: <strong>Alto</strong> - Requer dedicação significativa mas com retorno garantido</p>
                        )}
                        {opportunity.potencial === 'MEDIO' && (
                          <p>Esforço estimado: <strong>Médio</strong> - Requer planejamento adequado e recursos moderados</p>
                        )}
                        {opportunity.potencial === 'BAIXO' && (
                          <p>Esforço estimado: <strong>Baixo</strong> - Pode ser implementado com recursos mínimos</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card>
            <CardContent className="p-8 text-center">
              <Target className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-lg font-medium text-gray-900">
                {filterLevel === 'ALL' 
                  ? 'Nenhuma oportunidade identificada'
                  : `Nenhuma oportunidade de ${filterLevel.toLowerCase()} potencial encontrada`
                }
              </h3>
              <p className="mt-1 text-gray-500">
                {filterLevel === 'ALL'
                  ? 'A análise não identificou oportunidades específicas nesta reunião.'
                  : 'Tente ajustar os filtros para ver outros níveis de potencial.'
                }
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Opportunities summary insights */}
      {filteredOpportunities.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Análise Geral das Oportunidades</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.alto > 0 && (
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <h5 className="font-medium text-green-900 mb-2">
                    🎯 Destaque: Oportunidades de Alto Potencial Detectadas
                  </h5>
                  <p className="text-sm text-green-800">
                    Foram identificadas <strong>{stats.alto} oportunidades de alto potencial</strong> que 
                    podem gerar valor significativo. Recomenda-se priorizar a implementação 
                    dessas oportunidades no próximo ciclo de planejamento.
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h5 className="font-medium text-blue-900 mb-2">
                    Estratégia de Implementação
                  </h5>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Priorizar por potencial de impacto</li>
                    <li>• Considerar recursos disponíveis</li>
                    <li>• Definir responsáveis e cronograma</li>
                    <li>• Estabelecer KPIs para acompanhamento</li>
                  </ul>
                </div>

                <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                  <h5 className="font-medium text-gray-900 mb-2">
                    Próximos Passos
                  </h5>
                  <ul className="text-sm text-gray-700 space-y-1">
                    <li>• Agendar sessão de priorização</li>
                    <li>• Fazer análise de viabilidade técnica</li>
                    <li>• Estimar custos e benefícios</li>
                    <li>• Criar roadmap de implementação</li>
                  </ul>
                </div>
              </div>

              {/* ROI potential indicator */}
              <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-4">
                <h5 className="font-medium text-gray-900 mb-2">
                  💡 Potencial de Retorno sobre Investimento
                </h5>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-green-600">{stats.alto}</p>
                    <p className="text-xs text-gray-600">ROI Alto</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-blue-600">{stats.medio}</p>
                    <p className="text-xs text-gray-600">ROI Médio</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-600">{stats.baixo}</p>
                    <p className="text-xs text-gray-600">ROI Baixo</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
