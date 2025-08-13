'use client';

import React, { useState } from 'react';
import { AlertTriangle, Shield, AlertCircle, Filter, Download } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { exportToJSON } from '@/utils/exportUtils';
import { cn } from '@/lib/utils';
import type { RiscoIdentificado, NivelRisco } from '@/types';

interface RisksListProps {
  risks: RiscoIdentificado[];
  reuniaoId: number;
  className?: string;
}

export const RisksList: React.FC<RisksListProps> = ({
  risks,
  reuniaoId,
  className,
}) => {
  const [filterLevel, setFilterLevel] = useState<NivelRisco | 'ALL'>('ALL');

  const filteredRisks = filterLevel === 'ALL' 
    ? risks 
    : risks.filter(risk => risk.nivelRisco === filterLevel);

  const getRiskIcon = (nivel: NivelRisco) => {
    switch (nivel) {
      case 'ALTO':
        return <AlertTriangle className="h-5 w-5 text-red-500" />;
      case 'MEDIO':
        return <AlertCircle className="h-5 w-5 text-yellow-500" />;
      default:
        return <Shield className="h-5 w-5 text-blue-500" />;
    }
  };

  const getRiskColor = (nivel: NivelRisco) => {
    switch (nivel) {
      case 'ALTO':
        return 'border-red-200 bg-red-50';
      case 'MEDIO':
        return 'border-yellow-200 bg-yellow-50';
      default:
        return 'border-blue-200 bg-blue-50';
    }
  };

  const getRiskStats = () => {
    return {
      total: risks.length,
      alto: risks.filter(r => r.nivelRisco === 'ALTO').length,
      medio: risks.filter(r => r.nivelRisco === 'MEDIO').length,
      baixo: risks.filter(r => r.nivelRisco === 'BAIXO').length,
    };
  };

  const stats = getRiskStats();

  const handleExportRisks = () => {
    const exportData = {
      reuniaoId,
      dataExportacao: new Date().toISOString(),
      estatisticas: stats,
      riscos: filteredRisks,
    };
    
    exportToJSON(exportData, `riscos-reuniao-${reuniaoId}`);
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header with stats */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              Riscos Identificados
            </CardTitle>
            <Button variant="outline" size="sm" onClick={handleExportRisks}>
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
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <p className="text-2xl font-bold text-red-600">{stats.alto}</p>
              <p className="text-sm text-gray-500">Alto Risco</p>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <p className="text-2xl font-bold text-yellow-600">{stats.medio}</p>
              <p className="text-sm text-gray-500">Médio Risco</p>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-2xl font-bold text-blue-600">{stats.baixo}</p>
              <p className="text-sm text-gray-500">Baixo Risco</p>
            </div>
          </div>

          {/* Filter */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-700">Filtrar por nível:</span>
            </div>
            <select
              value={filterLevel}
              onChange={(e) => setFilterLevel(e.target.value as NivelRisco | 'ALL')}
              className="px-3 py-1 border border-gray-300 rounded-md text-sm"
            >
              <option value="ALL">Todos ({stats.total})</option>
              <option value="ALTO">Alto Risco ({stats.alto})</option>
              <option value="MEDIO">Médio Risco ({stats.medio})</option>
              <option value="BAIXO">Baixo Risco ({stats.baixo})</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Risks list */}
      <div className="space-y-4">
        {filteredRisks.length > 0 ? (
          filteredRisks.map((risk, index) => (
            <Card
              key={index}
              className={cn('border-l-4', getRiskColor(risk.nivelRisco))}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      {getRiskIcon(risk.nivelRisco)}
                      <Badge
                        variant={
                          risk.nivelRisco === 'ALTO' ? 'error' :
                          risk.nivelRisco === 'MEDIO' ? 'warning' : 'info'
                        }
                      >
                        {risk.nivelRisco} RISCO
                      </Badge>
                      {risk.categoria && (
                        <Badge variant="secondary">
                          {risk.categoria}
                        </Badge>
                      )}
                    </div>

                    <p className="text-gray-900 mb-3 leading-relaxed">
                      {risk.descricao}
                    </p>

                    {risk.contexto && (
                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">Contexto:</span> {risk.contexto}
                        </p>
                      </div>
                    )}

                    {/* Risk mitigation suggestions */}
                    <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <h5 className="font-medium text-blue-900 mb-2">
                        Sugestões de Mitigação
                      </h5>
                      <ul className="text-sm text-blue-800 space-y-1">
                        {risk.nivelRisco === 'ALTO' && (
                          <>
                            <li>• Criar plano de ação imediato</li>
                            <li>• Definir responsáveis e prazos</li>
                            <li>• Monitorar progresso semanalmente</li>
                            <li>• Escalar para gestão superior se necessário</li>
                          </>
                        )}
                        {risk.nivelRisco === 'MEDIO' && (
                          <>
                            <li>• Incluir no planejamento do sprint/ciclo</li>
                            <li>• Definir responsável pelo acompanhamento</li>
                            <li>• Revisar status quinzenalmente</li>
                            <li>• Documentar lições aprendidas</li>
                          </>
                        )}
                        {risk.nivelRisco === 'BAIXO' && (
                          <>
                            <li>• Manter no radar para monitoramento</li>
                            <li>• Revisar em reuniões mensais</li>
                            <li>• Documentar para referência futura</li>
                          </>
                        )}
                      </ul>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card>
            <CardContent className="p-8 text-center">
              <Shield className="mx-auto h-12 w-12 text-green-500" />
              <h3 className="mt-2 text-lg font-medium text-gray-900">
                {filterLevel === 'ALL' 
                  ? 'Nenhum risco identificado'
                  : `Nenhum risco de nível ${filterLevel} encontrado`
                }
              </h3>
              <p className="mt-1 text-gray-500">
                {filterLevel === 'ALL'
                  ? 'A análise não identificou riscos significativos nesta reunião.'
                  : 'Tente ajustar os filtros para ver outros níveis de risco.'
                }
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Risk summary insights */}
      {filteredRisks.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Análise Geral dos Riscos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.alto > 0 && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <h5 className="font-medium text-red-900 mb-2">
                    ⚠️ Atenção: Riscos de Alto Impacto Detectados
                  </h5>
                  <p className="text-sm text-red-800">
                    Foram identificados <strong>{stats.alto} riscos de alto impacto</strong> que 
                    requerem ação imediata. Recomenda-se criar um plano de mitigação 
                    e acompanhar o progresso de perto.
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h5 className="font-medium text-blue-900 mb-2">
                    Recomendações Gerais
                  </h5>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Priorizar riscos por impacto e probabilidade</li>
                    <li>• Designar responsáveis para cada risco</li>
                    <li>• Estabelecer cronograma de revisão</li>
                    <li>• Comunicar riscos aos stakeholders</li>
                  </ul>
                </div>

                <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                  <h5 className="font-medium text-gray-900 mb-2">
                    Próximos Passos
                  </h5>
                  <ul className="text-sm text-gray-700 space-y-1">
                    <li>• Documentar planos de mitigação</li>
                    <li>• Agendar reunião de acompanhamento</li>
                    <li>• Definir métricas de monitoramento</li>
                    <li>• Criar canal de comunicação para updates</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
