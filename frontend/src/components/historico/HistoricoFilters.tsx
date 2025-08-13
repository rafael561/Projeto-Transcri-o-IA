'use client';

import React, { useState } from 'react';
import { Filter, X, Calendar, Users, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { getDefaultDateRange } from '@/utils/dateUtils';
import { cn } from '@/lib/utils';
import type { StatusTranscricao, StatusAnalise } from '@/types';

interface FiltrosAtivos {
  palavraChave?: string;
  dataInicio?: string;
  dataFim?: string;
  participantes?: string[];
  statusTranscricao?: StatusTranscricao;
  statusAnalise?: StatusAnalise;
  duracaoMinima?: number;
  duracaoMaxima?: number;
}

interface HistoricoFiltersProps {
  filtros: FiltrosAtivos;
  onFiltrosChange: (filtros: FiltrosAtivos) => void;
  onLimparFiltros: () => void;
  className?: string;
}

export const HistoricoFilters: React.FC<HistoricoFiltersProps> = ({
  filtros,
  onFiltrosChange,
  onLimparFiltros,
  className,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [participanteInput, setParticipanteInput] = useState('');

  const handleFiltroChange = (key: keyof FiltrosAtivos, value: any) => {
    onFiltrosChange({
      ...filtros,
      [key]: value === '' ? undefined : value,
    });
  };

  const adicionarParticipante = () => {
    if (participanteInput.trim() && !filtros.participantes?.includes(participanteInput.trim())) {
      const novosParticipantes = [...(filtros.participantes || []), participanteInput.trim()];
      handleFiltroChange('participantes', novosParticipantes);
      setParticipanteInput('');
    }
  };

  const removerParticipante = (participante: string) => {
    const novosParticipantes = filtros.participantes?.filter(p => p !== participante);
    handleFiltroChange('participantes', novosParticipantes?.length ? novosParticipantes : undefined);
  };

  const aplicarPeriodoRapido = (dias: number) => {
    const hoje = new Date();
    const dataInicio = new Date(hoje);
    dataInicio.setDate(hoje.getDate() - dias);
    
    handleFiltroChange('dataInicio', dataInicio.toISOString().split('T')[0]);
    handleFiltroChange('dataFim', hoje.toISOString().split('T'));
  };

  const contarFiltrosAtivos = () => {
    let count = 0;
    if (filtros.palavraChave) count++;
    if (filtros.dataInicio || filtros.dataFim) count++;
    if (filtros.participantes?.length) count++;
    if (filtros.statusTranscricao) count++;
    if (filtros.statusAnalise) count++;
    if (filtros.duracaoMinima || filtros.duracaoMaxima) count++;
    return count;
  };

  const filtrosAtivosCount = contarFiltrosAtivos();

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtros
            {filtrosAtivosCount > 0 && (
              <Badge variant="info">{filtrosAtivosCount}</Badge>
            )}
          </CardTitle>
          <div className="flex gap-2">
            {filtrosAtivosCount > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={onLimparFiltros}
              >
                <X className="h-4 w-4 mr-2" />
                Limpar
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? 'Recolher' : 'Expandir'}
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className={cn(
        'transition-all duration-200',
        !expanded && 'pb-0 max-h-0 overflow-hidden'
      )}>
        <div className="space-y-6">
          {/* Search */}
          <div>
            <Input
              placeholder="Buscar por palavra-chave..."
              value={filtros.palavraChave || ''}
              onChange={(e) => handleFiltroChange('palavraChave', e.target.value)}
              label="Busca Textual"
              helpText="Busca no título e conteúdo das reuniões"
            />
          </div>

          {/* Date Range */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="h-4 w-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">Período</span>
            </div>
            
            <div className="grid grid-cols-2 gap-3 mb-3">
              <Input
                type="date"
                value={filtros.dataInicio || ''}
                onChange={(e) => handleFiltroChange('dataInicio', e.target.value)}
                label="Data Início"
              />
              <Input
                type="date"
                value={filtros.dataFim || ''}
                onChange={(e) => handleFiltroChange('dataFim', e.target.value)}
                label="Data Fim"
              />
            </div>
            
            {/* Quick date filters */}
            <div className="flex gap-2 flex-wrap">
              <Button
                variant="outline"
                size="sm"
                onClick={() => aplicarPeriodoRapido(7)}
              >
                Últimos 7 dias
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => aplicarPeriodoRapido(30)}
              >
                Últimos 30 dias
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => aplicarPeriodoRapido(90)}
              >
                Últimos 3 meses
              </Button>
            </div>
          </div>

          {/* Participants */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Users className="h-4 w-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">Participantes</span>
            </div>
            
            <div className="flex gap-2 mb-3">
              <Input
                placeholder="Nome do participante"
                value={participanteInput}
                onChange={(e) => setParticipanteInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    adicionarParticipante();
                  }
                }}
                className="flex-1"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={adicionarParticipante}
                disabled={!participanteInput.trim()}
              >
                Adicionar
              </Button>
            </div>
            
            {filtros.participantes && filtros.participantes.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {filtros.participantes.map((participante) => (
                  <Badge
                    key={participante}
                    variant="secondary"
                    className="cursor-pointer"
                    onClick={() => removerParticipante(participante)}
                  >
                    {participante}
                    <X className="h-3 w-3 ml-1" />
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Status filters */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Status da Transcrição
              </label>
              <select
                value={filtros.statusTranscricao || ''}
                onChange={(e) => handleFiltroChange('statusTranscricao', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="">Todos</option>
                <option value="PENDENTE">Pendente</option>
                <option value="EM_PROCESSAMENTO">Em Processamento</option>
                <option value="CONCLUIDA">Concluída</option>
                <option value="ERRO">Erro</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Status da Análise
              </label>
              <select
                value={filtros.statusAnalise || ''}
                onChange={(e) => handleFiltroChange('statusAnalise', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="">Todos</option>
                <option value="PENDENTE">Pendente</option>
                <option value="EM_PROCESSAMENTO">Em Processamento</option>
                <option value="CONCLUIDA">Concluída</option>
                <option value="ERRO">Erro</option>
              </select>
            </div>
          </div>

          {/* Duration filters */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Clock className="h-4 w-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">Duração (minutos)</span>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <Input
                type="number"
                placeholder="Mínimo"
                value={filtros.duracaoMinima || ''}
                onChange={(e) => handleFiltroChange('duracaoMinima', parseInt(e.target.value) || undefined)}
                label="Duração Mínima"
              />
              <Input
                type="number"
                placeholder="Máximo"
                value={filtros.duracaoMaxima || ''}
                onChange={(e) => handleFiltroChange('duracaoMaxima', parseInt(e.target.value) || undefined)}
                label="Duração Máxima"
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
