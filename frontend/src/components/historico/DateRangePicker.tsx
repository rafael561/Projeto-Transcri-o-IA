'use client';

import React, { useState } from 'react';
import { Calendar, X } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { cn } from '@/lib/utils';
import { formatDate } from '@/utils/formatters';

interface DateRange {
  inicio?: string;
  fim?: string;
}

interface DateRangePickerProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
  className?: string;
  label?: string;
  placeholder?: string;
}

export const DateRangePicker: React.FC<DateRangePickerProps> = ({
  value,
  onChange,
  className,
  label = "Período",
  placeholder = "Selecione o período"
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [tempRange, setTempRange] = useState<DateRange>(value);

  const handleApply = () => {
    onChange(tempRange);
    setIsOpen(false);
  };

  const handleClear = () => {
    const emptyRange = { inicio: undefined, fim: undefined };
    setTempRange(emptyRange);
    onChange(emptyRange);
    setIsOpen(false);
  };

  const handleQuickSelect = (days: number) => {
    const hoje = new Date();
    const inicio = new Date(hoje);
    inicio.setDate(hoje.getDate() - days);
    
    const range = {
      inicio: inicio.toISOString().split('T')[0],
      fim: hoje.toISOString().split('T')[0]
    };
    
    setTempRange(range);
  };

  const getDisplayText = () => {
    if (value.inicio && value.fim) {
      return `${formatDate(value.inicio)} - ${formatDate(value.fim)}`;
    } else if (value.inicio) {
      return `A partir de ${formatDate(value.inicio)}`;
    } else if (value.fim) {
      return `Até ${formatDate(value.fim)}`;
    }
    return placeholder;
  };

  const hasValue = value.inicio || value.fim;

  return (
    <div className={cn('relative', className)}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>
      )}
      
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            'w-full px-3 py-2 text-left border rounded-md shadow-sm bg-white',
            'hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500',
            hasValue ? 'text-gray-900 border-gray-300' : 'text-gray-500 border-gray-300'
          )}
        >
          <div className="flex items-center justify-between">
            <span className="truncate">{getDisplayText()}</span>
            <div className="flex items-center gap-2 ml-2">
              {hasValue && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleClear();
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <Calendar className="h-4 w-4 text-gray-400" />
            </div>
          </div>
        </button>

        {isOpen && (
          <>
            {/* Backdrop */}
            <div 
              className="fixed inset-0 z-10"
              onClick={() => setIsOpen(false)}
            />
            
            {/* Dropdown */}
            <Card className="absolute top-full left-0 right-0 mt-1 z-20 shadow-lg">
              <CardContent className="p-4">
                <div className="space-y-4">
                  {/* Custom date inputs */}
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      type="date"
                      label="Data início"
                      value={tempRange.inicio || ''}
                      onChange={(e) => setTempRange(prev => ({
                        ...prev,
                        inicio: e.target.value || undefined
                      }))}
                      max={tempRange.fim}
                    />
                    <Input
                      type="date"
                      label="Data fim"
                      value={tempRange.fim || ''}
                      onChange={(e) => setTempRange(prev => ({
                        ...prev,
                        fim: e.target.value || undefined
                      }))}
                      min={tempRange.inicio}
                    />
                  </div>

                  {/* Quick select buttons */}
                  <div>
                    <p className="text-xs font-medium text-gray-600 mb-2">
                      Períodos rápidos
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleQuickSelect(7)}
                        className="justify-start"
                      >
                        Últimos 7 dias
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleQuickSelect(30)}
                        className="justify-start"
                      >
                        Últimos 30 dias
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleQuickSelect(90)}
                        className="justify-start"
                      >
                        Últimos 90 dias
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleQuickSelect(365)}
                        className="justify-start"
                      >
                        Último ano
                      </Button>
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="flex justify-between pt-2 border-t">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleClear}
                    >
                      Limpar
                    </Button>
                    
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setIsOpen(false)}
                      >
                        Cancelar
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        onClick={handleApply}
                      >
                        Aplicar
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
};
