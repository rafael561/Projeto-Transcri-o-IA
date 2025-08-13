'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Search, X, Clock, Filter } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useDebounce } from '@/hooks/useDebounce';
import { cn } from '@/lib/utils';

interface SearchSuggestion {
  id: string;
  type: 'recent' | 'suggestion' | 'filter';
  text: string;
  description?: string;
  count?: number;
}

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onFilter?: (filters: Record<string, any>) => void;
  placeholder?: string;
  className?: string;
  suggestions?: SearchSuggestion[];
  recentSearches?: string[];
  showFilters?: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  onFilter,
  placeholder = "Buscar reuniões, participantes, tópicos...",
  className,
  suggestions = [],
  recentSearches = [],
  showFilters = true
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeFilters, setActiveFilters] = useState<Record<string, any>>({});
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const debouncedValue = useDebounce(value, 300);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    onChange(newValue);
    setIsOpen(newValue.length > 0 || Object.keys(activeFilters).length > 0);
  };

  const handleInputFocus = () => {
    if (value.length > 0 || recentSearches.length > 0 || Object.keys(activeFilters).length > 0) {
      setIsOpen(true);
    }
  };

  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    if (suggestion.type === 'filter') {
      // Handle filter suggestion
      const newFilters = { ...activeFilters };
      // Parse filter from suggestion text
      // Example: "status:completed" -> { status: 'completed' }
      const [key, filterValue] = suggestion.text.split(':');
      if (key && filterValue) {
        newFilters[key] = filterValue;
        setActiveFilters(newFilters);
        onFilter?.(newFilters);
      }
    } else {
      // Handle regular search suggestion
      onChange(suggestion.text);
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  const handleClear = () => {
    onChange('');
    setActiveFilters({});
    onFilter?.({});
    inputRef.current?.focus();
  };

  const removeFilter = (filterKey: string) => {
    const newFilters = { ...activeFilters };
    delete newFilters[filterKey];
    setActiveFilters(newFilters);
    onFilter?.(newFilters);
  };

  const getFilteredSuggestions = (): SearchSuggestion[] => {
    const filtered: SearchSuggestion[] = [];

    // Add recent searches if no current search
    if (!value && recentSearches.length > 0) {
      recentSearches.slice(0, 3).forEach((search, index) => {
        filtered.push({
          id: `recent-${index}`,
          type: 'recent',
          text: search,
          description: 'Busca recente'
        });
      });
    }

    // Add matching suggestions
    if (value) {
      const matchingSuggestions = suggestions.filter(s => 
        s.text.toLowerCase().includes(value.toLowerCase())
      ).slice(0, 5);
      filtered.push(...matchingSuggestions);
    }

    // Add filter suggestions if showing filters
    if (showFilters && value) {
      const filterSuggestions: SearchSuggestion[] = [
        {
          id: 'filter-status-completed',
          type: 'filter',
          text: `status:concluida`,
          description: 'Filtrar por status concluído'
        },
        {
          id: 'filter-participant',
          type: 'filter',
          text: `participante:${value}`,
          description: 'Filtrar por participante'
        }
      ];
      filtered.push(...filterSuggestions.slice(0, 2));
    }

    return filtered;
  };

  const filteredSuggestions = getFilteredSuggestions();
  const hasActiveFilters = Object.keys(activeFilters).length > 0;

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      <div className="relative">
        <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
          <Search className="h-4 w-4 text-gray-400" />
        </div>
        
        <Input
          ref={inputRef}
          value={value}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          placeholder={placeholder}
          className="pl-10 pr-10"
        />

        {(value || hasActiveFilters) && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Active Filters */}
      {hasActiveFilters && (
        <div className="flex flex-wrap gap-2 mt-2">
          {Object.entries(activeFilters).map(([key, filterValue]) => (
            <Badge
              key={key}
              variant="secondary"
              className="cursor-pointer"
              onClick={() => removeFilter(key)}
            >
              <Filter className="h-3 w-3 mr-1" />
              {key}: {filterValue}
              <X className="h-3 w-3 ml-1" />
            </Badge>
          ))}
        </div>
      )}

      {/* Suggestions Dropdown */}
      {isOpen && filteredSuggestions.length > 0 && (
        <Card className="absolute top-full left-0 right-0 mt-1 z-20 shadow-lg">
          <CardContent className="p-2">
            <div className="space-y-1">
              {filteredSuggestions.map((suggestion) => (
                <button
                  key={suggestion.id}
                  type="button"
                  onClick={() => handleSuggestionClick(suggestion)}
                  className="w-full text-left px-3 py-2 rounded hover:bg-gray-50 focus:bg-gray-50 focus:outline-none"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex-shrink-0">
                      {suggestion.type === 'recent' && (
                        <Clock className="h-4 w-4 text-gray-400" />
                      )}
                      {suggestion.type === 'filter' && (
                        <Filter className="h-4 w-4 text-blue-500" />
                      )}
                      {suggestion.type === 'suggestion' && (
                        <Search className="h-4 w-4 text-gray-400" />
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-900 truncate">
                          {suggestion.text}
                        </p>
                        {suggestion.count && (
                          <span className="text-xs text-gray-500 ml-2">
                            {suggestion.count} resultados
                          </span>
                        )}
                      </div>
                      {suggestion.description && (
                        <p className="text-xs text-gray-500 truncate">
                          {suggestion.description}
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
            
            {/* Search tips */}
            {value && (
              <div className="border-t mt-2 pt-2">
                <p className="text-xs text-gray-500 px-3">
                  Pressione Enter para buscar "{value}"
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};
