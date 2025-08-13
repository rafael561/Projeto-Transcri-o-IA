'use client';

import React, { useState } from 'react';
import { Check, ChevronDown, Filter, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';
import type { StatusTranscricao, StatusAnalise } from '@/types';

interface StatusOption {
  value: string;
  label: string;
  color: string;
  description?: string;
}

interface StatusFilterProps {
  transcricaoValue: StatusTranscricao | '';
  analiseValue: StatusAnalise | '';
  onTranscricaoChange: (value: StatusTranscricao | '') => void;
  onAnaliseChange: (value: StatusAnalise | '') => void;
  className?: string;
}

const transcricaoOptions: StatusOption[] = [
  { value: '', label: 'Todos', color: 'gray', description: 'Todos os status' },
  { value: 'PENDENTE', label: 'Pendente', color: 'gray', description: 'Aguardando processamento' },
  { value: 'EM_PROCESSAMENTO', label: 'Processando', color: 'blue', description: 'Em processamento' },
  { value: 'CONCLUIDA', label: 'Concluída', color: 'green', description: 'Processamento concluído' },
  { value: 'ERRO', label: 'Erro', color: 'red', description: 'Erro no processamento' },
];

const analiseOptions: StatusOption[] = [
  { value: '', label: 'Todos', color: 'gray', description: 'Todos os status' },
  { value: 'PENDENTE', label: 'Pendente', color: 'gray', description: 'Aguardando análise' },
  { value: 'EM_PROCESSAMENTO', label: 'Processando', color: 'blue', description: 'Análise em andamento' },
  { value: 'CONCLUIDA', label: 'Concluída', color: 'green', description: 'Análise concluída' },
  { value: 'ERRO', label: 'Erro', color: 'red', description: 'Erro na análise' },
];

export const StatusFilter: React.FC<StatusFilterProps> = ({
  transcricaoValue,
  analiseValue,
  onTranscricaoChange,
  onAnaliseChange,
  className
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const getSelectedTranscricao = () => 
    transcricaoOptions.find(option => option.value === transcricaoValue) || transcricaoOptions[0];
  
  const getSelectedAnalise = () => 
    analiseOptions.find(option => option.value === analiseValue) || analiseOptions[0];

  const hasFilters = transcricaoValue !== '' || analiseValue !== '';

  const handleClear = () => {
    onTranscricaoChange('');
    onAnaliseChange('');
    setIsOpen(false);
  };

  const getStatusBadgeVariant = (color: string) => {
    switch (color) {
      case 'green': return 'success';
      case 'blue': return 'info';
      case 'red': return 'danger';
      case 'yellow': return 'warning';
      default: return 'secondary';
    }
  };

  return (
    <div className={cn('relative', className)}>
      {/* Trigger Button */}
      <Button
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'w-full justify-between',
          hasFilters && 'border-primary-300 bg-primary-50'
        )}
      >
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4" />
          <span>Status</span>
          {hasFilters && (
            <Badge variant="info" className="text-xs">
              {(transcricaoValue !== '' ? 1 : 0) + (analiseValue !== '' ? 1 : 0)}
            </Badge>
          )}
        </div>
        <ChevronDown className={cn(
          'h-4 w-4 transition-transform',
          isOpen && 'transform rotate-180'
        )} />
      </Button>

      {/* Active Filters Display */}
      {hasFilters && (
        <div className="flex flex-wrap gap-2 mt-2">
          {transcricaoValue !== '' && (
            <Badge
              variant={getStatusBadgeVariant(getSelectedTranscricao().color)}
              className="cursor-pointer"
              onClick={() => onTranscricaoChange('')}
            >
              Transcrição: {getSelectedTranscricao().label}
              <X className="h-3 w-3 ml-1" />
            </Badge>
          )}
          {analiseValue !== '' && (
            <Badge
              variant={getStatusBadgeVariant(getSelectedAnalise().color)}
              className="cursor-pointer"
              onClick={() => onAnaliseChange('')}
            >
              Análise: {getSelectedAnalise().label}
              <X className="h-3 w-3 ml-1" />
            </Badge>
          )}
        </div>
      )}

      {/* Dropdown */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          
          {/* Content */}
          <Card className="absolute top-full left-0 right-0 mt-1 z-20 shadow-lg">
            <CardContent className="p-4">
              <div className="space-y-6">
                {/* Transcrição Status */}
                <div>
                  <h4 className="text-sm font-medium text-gray-900 mb-3">
                    Status da Transcrição
                  </h4>
                  <div className="space-y-2">
                    {transcricaoOptions.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => onTranscricaoChange(option.value as StatusTranscricao | '')}
                        className={cn(
                          'w-full flex items-center gap-3 p-2 rounded-lg text-left hover:bg-gray-50',
                          transcricaoValue === option.value && 'bg-primary-50 border border-primary-200'
                        )}
                      >
                        <div className={cn(
                          'w-4 h-4 rounded border-2 flex items-center justify-center',
                          transcricaoValue === option.value 
                            ? 'border-primary-500 bg-primary-500' 
                            : 'border-gray-300'
                        )}>
                          {transcricaoValue === option.value && (
                            <Check className="h-3 w-3 text-white" />
                          )}
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">
                              {option.label}
                            </span>
                            {option.value !== '' && (
                              <div className={cn(
                                'w-2 h-2 rounded-full',
                                option.color === 'green' && 'bg-green-500',
                                option.color === 'blue' && 'bg-blue-500',
                                option.color === 'red' && 'bg-red-500',
                                option.color === 'yellow' && 'bg-yellow-500',
                                option.color === 'gray' && 'bg-gray-400'
                              )} />
                            )}
                          </div>
                          {option.description && (
                            <p className="text-xs text-gray-500">
                              {option.description}
                            </p>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Análise Status */}
                <div>
                  <h4 className="text-sm font-medium text-gray-900 mb-3">
                    Status da Análise
                  </h4>
                  <div className="space-y-2">
                    {analiseOptions.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => onAnaliseChange(option.value as StatusAnalise | '')}
                        className={cn(
                          'w-full flex items-center gap-3 p-2 rounded-lg text-left hover:bg-gray-50',
                          analiseValue === option.value && 'bg-primary-50 border border-primary-200'
                        )}
                      >
                        <div className={cn(
                          'w-4 h-4 rounded border-2 flex items-center justify-center',
                          analiseValue === option.value 
                            ? 'border-primary-500 bg-primary-500' 
                            : 'border-gray-300'
                        )}>
                          {analiseValue === option.value && (
                            <Check className="h-3 w-3 text-white" />
                          )}
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">
                              {option.label}
                            </span>
                            {option.value !== '' && (
                              <div className={cn(
                                'w-2 h-2 rounded-full',
                                option.color === 'green' && 'bg-green-500',
                                option.color === 'blue' && 'bg-blue-500',
                                option.color === 'red' && 'bg-red-500',
                                option.color === 'yellow' && 'bg-yellow-500',
                                option.color === 'gray' && 'bg-gray-400'
                              )} />
                            )}
                          </div>
                          {option.description && (
                            <p className="text-xs text-gray-500">
                              {option.description}
                            </p>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Action buttons */}
                {hasFilters && (
                  <div className="flex justify-between pt-4 border-t">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleClear}
                    >
                      Limpar Filtros
                    </Button>
                    
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => setIsOpen(false)}
                    >
                      Aplicar
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};
