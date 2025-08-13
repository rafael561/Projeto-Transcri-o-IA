'use client';

import React, { useState } from 'react';
import { FileOutput, Download, Share, Eye, Calendar, Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Tabs } from '@/components/layout/Navigation';
import { FurpsAnalysis } from './FurpsAnalysis';
import { ExecutiveSummary } from './ExecutiveSummary';
import { ExportOptions } from './ExportOptions';
import { formatDate, formatDurationMinutes } from '@/utils/formatters';
import { cn } from '@/lib/utils';
import type { Relatorio } from '@/types';

interface RelatorioViewerProps {
  relatorio: Relatorio;
  onExportPDF?: () => void;
  onExportJSON?: () => void;
  className?: string;
}

const tabItems = [
  { label: 'Visão Geral', value: 'overview' },
  { label: 'Análise FURPS', value: 'furps', badge: 'Metodologia' },
  { label: 'Resumo Executivo', value: 'executive' },
  { label: 'Participantes', value: 'participants' },
  { label: 'Exportar', value: 'export' },
];

export const RelatorioViewer: React.FC<RelatorioViewerProps> = ({
  relatorio,
  onExportPDF,
  onExportJSON,
  className,
}) => {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FileOutput className="h-6 w-6 text-primary-600" />
              <div>
                <CardTitle>Relatório FURPS - {relatorio.tituloReuniao}</CardTitle>
                <p className="text-sm text-gray-500 mt-1">
                  Gerado em {formatDate(relatorio.metadados.dataGeracao)}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Badge variant="info">
                v{relatorio.metadados.versao}
              </Badge>
              <Badge variant="success">
                Metodologia FURPS
              </Badge>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          {/* Quick info */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gray-500" />
              <div>
                <p className="text-sm text-gray-500">Data da Reunião</p>
                <p className="font-medium">{formatDate(relatorio.dataReuniao)}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-gray-500" />
              <div>
                <p className="text-sm text-gray-500">Duração</p>
                <p className="font-medium">{formatDurationMinutes(relatorio.duracao)}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-gray-500" />
              <div>
                <p className="text-sm text-gray-500">Participantes</p>
                <p className="font-medium">{relatorio.participantes.length}</p>
              </div>
            </div>
            
            <div className="flex gap-2">
              {onExportPDF && (
                <Button variant="outline" size="sm" onClick={onExportPDF}>
                  <Download className="h-4 w-4 mr-2" />
                  PDF
                </Button>
              )}
              {onExportJSON && (
                <Button variant="outline" size="sm" onClick={onExportJSON}>
                  <Download className="h-4 w-4 mr-2" />
                  JSON
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Navigation Tabs */}
      <Tabs
        items={tabItems}
        value={activeTab}
        onValueChange={setActiveTab}
      />

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === 'overview' && (
          <OverviewTab relatorio={relatorio} />
        )}

        {activeTab === 'furps' && (
          <FurpsAnalysis analysis={relatorio.furpsAnalise} />
        )}

        {activeTab === 'executive' && (
          <ExecutiveSummary
            resumo={relatorio.resumoExecutivo}
            conclusoes={relatorio.conclusoes}
            proximosPassos={relatorio.proximosPassos}
          />
        )}

        {activeTab === 'participants' && (
          <ParticipantsTab participants={relatorio.participantes} />
        )}

        {activeTab === 'export' && (
          <ExportOptions
            relatorio={relatorio}
            onExportPDF={onExportPDF}
            onExportJSON={onExportJSON}
          />
        )}
      </div>
    </div>
  );
};

// Overview Tab Component
interface OverviewTabProps {
  relatorio: Relatorio;
}

const OverviewTab: React.FC<OverviewTabProps> = ({ relatorio }) => {
  return (
    <div className="space-y-6">
      {/* Executive Summary Card */}
      <Card>
        <CardHeader>
          <CardTitle>Resumo Executivo</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="prose max-w-none">
            <p className="text-gray-700 leading-relaxed">
              {relatorio.resumoExecutivo}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* FURPS Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Análise FURPS - Visão Geral</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(relatorio.furpsAnalise).map(([categoria, analise]) => (
              <div
                key={categoria}
                className="p-4 border rounded-lg"
              >
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-gray-900 capitalize">
                    {categoria}
                  </h4>
                  <Badge
                    variant={
                      analise.nivelPrioridade === 'ALTA' ? 'error' :
                      analise.nivelPrioridade === 'MEDIA' ? 'warning' : 'success'
                    }
                  >
                    {analise.nivelPrioridade}
                  </Badge>
                </div>
                <p className="text-sm text-gray-600 line-clamp-3">
                  {analise.resumo}
                </p>
                <div className="mt-2">
                  <p className="text-xs text-gray-500">
                    {analise.pontosPrincipais.length} pontos identificados
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Next Steps Preview */}
      {relatorio.proximosPassos && relatorio.proximosPassos.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Próximos Passos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {relatorio.proximosPassos.slice(0, 5).map((passo, index) => (
                <div key={index} className="flex items-start gap-2">
                  <span className="flex-shrink-0 w-6 h-6 bg-primary-100 text-primary-700 rounded-full text-xs flex items-center justify-center font-medium">
                    {index + 1}
                  </span>
                  <p className="text-sm text-gray-700">{passo}</p>
                </div>
              ))}
              {relatorio.proximosPassos.length > 5 && (
                <p className="text-sm text-gray-500 ml-8">
                  E mais {relatorio.proximosPassos.length - 5} itens...
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

// Participants Tab Component
interface ParticipantsTabProps {
  participants: any[];
}

const ParticipantsTab: React.FC<ParticipantsTabProps> = ({ participants }) => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Participantes da Reunião
            <Badge variant="info">{participants.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {participants.map((participante, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 border rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                    <span className="text-primary-700 font-medium">
                      {participante.nome.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{participante.nome}</p>
                    {participante.cargo && (
                      <p className="text-sm text-gray-500">{participante.cargo}</p>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center gap-6 text-sm text-gray-600">
                  <div className="text-center">
                    <p className="font-medium">{formatDuration(participante.tempoFala)}</p>
                    <p className="text-xs">Tempo de fala</p>
                  </div>
                  <div className="text-center">
                    <p className="font-medium">{participante.percentualParticipacao.toFixed(1)}%</p>
                    <p className="text-xs">Participação</p>
                  </div>
                  <div className="text-center">
                    <p className="font-medium">{participante.totalContribuicoes}</p>
                    <p className="text-xs">Contribuições</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
