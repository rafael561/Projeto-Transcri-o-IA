'use client';

import React, { useState } from 'react';
import { CheckCircle, FileText, Download, Copy, Share } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { exportToJSON, copyToClipboard } from '@/utils/exportUtils';
import { formatRelativeTime } from '@/utils/formatters';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';

interface DecisionsListProps {
  decisions: string[];
  reuniaoId: number;
  className?: string;
}

export const DecisionsList: React.FC<DecisionsListProps> = ({
  decisions,
  reuniaoId,
  className,
}) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleExportDecisions = () => {
    const exportData = {
      reuniaoId,
      dataExportacao: new Date().toISOString(),
      totalDecisoes: decisions.length,
      decisoes: decisions.map((decisao, index) => ({
        id: index + 1,
        texto: decisao,
        prioridade: index < 3 ? 'Alta' : index < 6 ? 'Média' : 'Normal',
      })),
    };
    
    exportToJSON(exportData, `decisoes-reuniao-${reuniaoId}`);
  };

  const handleCopyDecision = async (decision: string, index: number) => {
    const success = await copyToClipboard(decision);
    if (success) {
      setCopiedIndex(index);
      toast.success('Decisão copiada para a área de transferência');
      setTimeout(() => setCopiedIndex(null), 2000);
    } else {
      toast.error('Erro ao copiar decisão');
    }
  };

  const handleCopyAllDecisions = async () => {
    const allDecisions = decisions
      .map((decision, index) => `${index + 1}. ${decision}`)
      .join('\n\n');
    
    const success = await copyToClipboard(allDecisions);
    if (success) {
      toast.success('Todas as decisões copiadas');
    } else {
      toast.error('Erro ao copiar decisões');
    }
  };

  const generateActionItems = (decision: string) => {
    // Simple heuristics to generate action items based on decision text
    const actionItems = [];
    
    if (decision.toLowerCase().includes('implementar') || decision.toLowerCase().includes('desenvolver')) {
      actionItems.push('Definir cronograma de implementação');
      actionItems.push('Alocar recursos necessários');
    }
    
    if (decision.toLowerCase().includes('revisar') || decision.toLowerCase().includes('analisar')) {
      actionItems.push('Agendar sessão de revisão');
      actionItems.push('Preparar documentação necessária');
    }
    
    if (decision.toLowerCase().includes('contratar') || decision.toLowerCase().includes('equipe')) {
      actionItems.push('Definir perfil desejado');
      actionItems.push('Iniciar processo seletivo');
    }
    
    // Default action items
    if (actionItems.length === 0) {
      actionItems.push('Definir responsável pela execução');
      actionItems.push('Estabelecer prazo de conclusão');
      actionItems.push('Definir critérios de sucesso');
    }
    
    return actionItems;
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              Decisões Tomadas na Reunião
              <Badge variant="info">{decisions.length}</Badge>
            </CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleCopyAllDecisions}>
                <Copy className="h-4 w-4 mr-2" />
                Copiar Todas
              </Button>
              <Button variant="outline" size="sm" onClick={handleExportDecisions}>
                <Download className="h-4 w-4 mr-2" />
                Exportar
              </Button>
            </div>
          </div>
        </CardHeader>
        
        {decisions.length > 0 && (
          <CardContent>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h5 className="font-medium text-blue-900 mb-2">
                📋 Resumo das Decisões
              </h5>
              <p className="text-sm text-blue-800">
                Foram tomadas <strong>{decisions.length} decisões</strong> durante esta reunião. 
                Estas decisões devem ser documentadas e acompanhadas para garantir a implementação adequada.
              </p>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Decisions list */}
      <div className="space-y-4">
        {decisions.length > 0 ? (
          decisions.map((decision, index) => (
            <Card key={index} className="border-l-4 border-l-green-400">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <Badge variant="success">
                        Decisão #{index + 1}
                      </Badge>
                      <Badge variant="outline">
                        {index < 3 ? 'Alta Prioridade' : 
                         index < 6 ? 'Média Prioridade' : 'Normal'}
                      </Badge>
                    </div>

                    <p className="text-gray-900 mb-4 leading-relaxed text-lg">
                      {decision}
                    </p>

                    {/* Action items suggestions */}
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                      <h5 className="font-medium text-green-900 mb-2">
                        📝 Próximas Ações Sugeridas
                      </h5>
                      <ul className="text-sm text-green-800 space-y-1">
                        {generateActionItems(decision).map((action, actionIndex) => (
                          <li key={actionIndex}>• {action}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Implementation template */}
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <h5 className="font-medium text-gray-900 mb-2">
                        🎯 Template de Implementação
                      </h5>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="font-medium text-gray-700">O Que:</p>
                          <p className="text-gray-600">{decision.substring(0, 50)}...</p>
                        </div>
                        <div>
                          <p className="font-medium text-gray-700">Quando:</p>
                          <p className="text-gray-600">A definir</p>
                        </div>
                        <div>
                          <p className="font-medium text-gray-700">Quem:</p>
                          <p className="text-gray-600">A definir</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="flex flex-col gap-2 ml-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCopyDecision(decision, index)}
                      className="flex-shrink-0"
                    >
                      {copiedIndex === index ? (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Share className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card>
            <CardContent className="p-8 text-center">
              <FileText className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-lg font-medium text-gray-900">
                Nenhuma decisão identificada
              </h3>
              <p className="mt-1 text-gray-500">
                A análise não identificou decisões explícitas tomadas durante esta reunião.
              </p>
              <p className="mt-2 text-sm text-gray-400">
                Isso pode indicar que a reunião foi mais informativa ou de brainstorming.
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Decisions analysis */}
      {decisions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Análise das Decisões</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Decision categories */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <p className="text-2xl font-bold text-red-600">
                    {decisions.filter((_, i) => i < 3).length}
                  </p>
                  <p className="text-sm text-gray-500">Alta Prioridade</p>
                </div>
                <div className="text-center p-4 bg-yellow-50 rounded-lg">
                  <p className="text-2xl font-bold text-yellow-600">
                    {decisions.filter((_, i) => i >= 3 && i < 6).length}
                  </p>
                  <p className="text-sm text-gray-500">Média Prioridade</p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <p className="text-2xl font-bold text-green-600">
                    {decisions.filter((_, i) => i >= 6).length}
                  </p>
                  <p className="text-sm text-gray-500">Normal</p>
                </div>
              </div>

              {/* Recommendations */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h5 className="font-medium text-blue-900 mb-2">
                    💡 Recomendações Gerais
                  </h5>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Documentar todas as decisões formalmente</li>
                    <li>• Definir responsáveis para cada decisão</li>
                    <li>• Estabelecer prazos de implementação</li>
                    <li>• Criar sistema de acompanhamento</li>
                  </ul>
                </div>

                <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                  <h5 className="font-medium text-gray-900 mb-2">
                    📅 Próximos Passos
                  </h5>
                  <ul className="text-sm text-gray-700 space-y-1">
                    <li>• Criar atas formais da reunião</li>
                    <li>• Distribuir lista de ações por email</li>
                    <li>• Agendar reunião de follow-up</li>
                    <li>• Configurar lembretes de progresso</li>
                  </ul>
                </div>
              </div>

              {/* Decision quality insights */}
              <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-4">
                <h5 className="font-medium text-gray-900 mb-2">
                  🎯 Qualidade das Decisões
                </h5>
                <p className="text-sm text-gray-700">
                  {decisions.length > 5 ? (
                    <>Esta reunião foi <strong>muito produtiva</strong> em termos de tomada de decisões. 
                    Um alto número de decisões pode indicar boa liderança e consenso entre participantes.</>
                  ) : decisions.length > 2 ? (
                    <>Esta reunião teve <strong>produtividade adequada</strong> na tomada de decisões. 
                    O número de decisões está dentro do esperado para uma reunião eficiente.</>
                  ) : decisions.length > 0 ? (
                    <>Esta reunião teve <strong>poucas decisões</strong> formais. 
                    Isso pode indicar necessidade de maior objetividade ou preparação prévia.</>
                  ) : (
                    <>Esta reunião <strong>não resultou em decisões</strong> explícitas. 
                    Considere reformular a estrutura para sessões mais decisivas.</>
                  )}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
