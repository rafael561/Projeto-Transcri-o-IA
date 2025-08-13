'use client';

import React, { useState, useMemo } from 'react';
import { Search, X, Filter, User, Clock, ChevronDown } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';
import type { Transcricao, SegmentoTranscricao } from '@/types';

interface SearchResult {
  segmento: SegmentoTranscricao;
  matches: Array<{
    text: string;
    start: number;
    end: number;
  }>;
}

interface TranscricaoSearchProps {
  transcricao: Transcricao;
  onSegmentoSelect?: (segmento: SegmentoTranscricao) => void;
  onSpeakerFilter?: (speaker: string | null) => void;
  selectedSpeaker?: string | null;
  className?: string;
}

export const TranscricaoSearch: React.FC<TranscricaoSearchProps> = ({
  transcricao,
  onSegmentoSelect,
  onSpeakerFilter,
  selectedSpeaker,
  className
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [timeFilter, setTimeFilter] = useState<{ start?: number; end?: number }>({});
  const [isSearching, setIsSearching] = useState(false);

  // Get unique speakers
  const speakers = useMemo(() => {
    if (!transcricao.segmentos) return [];
    
    const uniqueSpeakers = new Set<string>();
    transcricao.segmentos.forEach(segmento => {
      if (segmento.speaker) {
        uniqueSpeakers.add(segmento.speaker);
      }
    });
    
    return Array.from(uniqueSpeakers).sort();
  }, [transcricao.segmentos]);

  // Search function
  const searchResults = useMemo(() => {
    if (!searchTerm.trim() || !transcricao.segmentos) {
      return [];
    }

    setIsSearching(true);
    
    const results: SearchResult[] = [];
    const searchTermLower = searchTerm.toLowerCase();

    transcricao.segmentos.forEach(segmento => {
      // Apply speaker filter
      if (selectedSpeaker && segmento.speaker !== selectedSpeaker) {
        return;
      }

      // Apply time filter
      if (timeFilter.start && segmento.inicio < timeFilter.start) {
        return;
      }
      if (timeFilter.end && segmento.fim > timeFilter.end) {
        return;
      }

      // Search in segment text
      const texto = segmento.texto.toLowerCase();
      const matches: Array<{ text: string; start: number; end: number }> = [];
      
      let startIndex = 0;
      while (startIndex < texto.length) {
        const index = texto.indexOf(searchTermLower, startIndex);
        if (index === -1) break;
        
        matches.push({
          text: segmento.texto.substring(index, index + searchTerm.length),
          start: index,
          end: index + searchTerm.length
        });
        
        startIndex = index + 1;
      }

      if (matches.length > 0) {
        results.push({
          segmento,
          matches
        });
      }
    });

    setTimeout(() => setIsSearching(false), 100);
    return results;
  }, [searchTerm, transcricao.segmentos, selectedSpeaker, timeFilter]);

  const handleClearSearch = () => {
    setSearchTerm('');
  };

  const handleClearFilters = () => {
    onSpeakerFilter?.(null);
    setTimeFilter({});
  };

  const hasActiveFilters = selectedSpeaker || timeFilter.start || timeFilter.end;

  const formatTimestamp = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const highlightText = (text: string, matches: SearchResult['matches']): React.ReactNode => {
    if (matches.length === 0) return text;

    const parts: React.ReactNode[] = [];
    let lastIndex = 0;

    matches.forEach((match, index) => {
      // Add text before match
      if (match.start > lastIndex) {
        parts.push(text.substring(lastIndex, match.start));
      }

      // Add highlighted match
      parts.push(
        <mark key={index} className="bg-yellow-200 text-yellow-900 rounded px-1">
          {text.substring(match.start, match.end)}
        </mark>
      );

      lastIndex = match.end;
    });

    // Add remaining text
    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex));
    }

    return parts;
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* Search Input */}
      <div className="relative">
        <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
          <Search className="h-4 w-4 text-gray-400" />
        </div>
        
        <Input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Buscar na transcrição..."
          className="pl-10 pr-20"
        />

        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center gap-2">
          {searchTerm && (
            <button
              onClick={handleClearSearch}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              'p-1',
              (showFilters || hasActiveFilters) && 'text-primary-600'
            )}
          >
            <Filter className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Active Filters */}
      {hasActiveFilters && (
        <div className="flex flex-wrap gap-2">
          {selectedSpeaker && (
            <Badge
              variant="secondary"
              className="cursor-pointer"
              onClick={() => onSpeakerFilter?.(null)}
            >
              <User className="h-3 w-3 mr-1" />
              {selectedSpeaker}
              <X className="h-3 w-3 ml-1" />
            </Badge>
          )}
          
          {(timeFilter.start || timeFilter.end) && (
            <Badge
              variant="secondary"
              className="cursor-pointer"
              onClick={() => setTimeFilter({})}
            >
              <Clock className="h-3 w-3 mr-1" />
              {timeFilter.start && formatTimestamp(timeFilter.start)}
              {timeFilter.start && timeFilter.end && ' - '}
              {timeFilter.end && formatTimestamp(timeFilter.end)}
              <X className="h-3 w-3 ml-1" />
            </Badge>
          )}
        </div>
      )}

      {/* Advanced Filters */}
      {showFilters && (
        <Card>
          <CardContent className="p-4 space-y-4">
            {/* Speaker Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Filtrar por participante
              </label>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={selectedSpeaker === null ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => onSpeakerFilter?.(null)}
                >
                  Todos
                </Button>
                {speakers.map(speaker => (
                  <Button
                    key={speaker}
                    variant={selectedSpeaker === speaker ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => onSpeakerFilter?.(speaker)}
                  >
                    {speaker}
                  </Button>
                ))}
              </div>
            </div>

            {/* Time Range Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Filtrar por tempo (em segundos)
              </label>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  type="number"
                  placeholder="Início"
                  value={timeFilter.start || ''}
                  onChange={(e) => setTimeFilter(prev => ({
                    ...prev,
                    start: e.target.value ? parseInt(e.target.value) : undefined
                  }))}
                  min="0"
                />
                <Input
                  type="number"
                  placeholder="Fim"
                  value={timeFilter.end || ''}
                  onChange={(e) => setTimeFilter(prev => ({
                    ...prev,
                    end: e.target.value ? parseInt(e.target.value) : undefined
                  }))}
                  min={timeFilter.start || 0}
                />
              </div>
            </div>

            {/* Clear Filters */}
            {hasActiveFilters && (
              <div className="pt-2 border-t">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClearFilters}
                >
                  Limpar todos os filtros
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Search Results */}
      {searchTerm && (
        <div className="space-y-2">
          {/* Results header */}
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>
              {isSearching ? 'Buscando...' : `${searchResults.length} resultado${searchResults.length !== 1 ? 's' : ''} encontrado${searchResults.length !== 1 ? 's' : ''}`}
            </span>
            {searchResults.length > 0 && (
              <span>
                {searchResults.reduce((acc, result) => acc + result.matches.length, 0)} ocorrência{searchResults.reduce((acc, result) => acc + result.matches.length, 0) !== 1 ? 's' : ''}
              </span>
            )}
          </div>

          {/* Results list */}
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {searchResults.map((result, index) => (
              <Card 
                key={index}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => onSegmentoSelect?.(result.segmento)}
              >
                <CardContent className="p-3">
                  <div className="flex items-start gap-3">
                    {/* Timestamp and speaker */}
                    <div className="flex-shrink-0 text-xs text-gray-500">
                      <div className="font-medium">
                        {formatTimestamp(result.segmento.inicio)}
                      </div>
                      {result.segmento.speaker && (
                        <div className="mt-1">
                          {result.segmento.speaker}
                        </div>
                      )}
                    </div>

                    {/* Text with highlights */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900 leading-relaxed">
                        {highlightText(result.segmento.texto, result.matches)}
                      </p>
                      
                      {/* Match count */}
                      {result.matches.length > 1 && (
                        <div className="mt-1">
                          <Badge variant="secondary" className="text-xs">
                            {result.matches.length} ocorrências
                          </Badge>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* No results */}
            {searchResults.length === 0 && !isSearching && (
              <div className="text-center py-8 text-gray-500">
                <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>Nenhum resultado encontrado para "{searchTerm}"</p>
                {hasActiveFilters && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleClearFilters}
                    className="mt-2"
                  >
                    Tentar sem filtros
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
