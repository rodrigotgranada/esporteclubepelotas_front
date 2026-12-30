'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { LayoutContainer, Text, Badge } from '@/shared/ui/components/atoms';
import { ChevronDown, Search, Check, X } from 'lucide-react';

export interface SearchableSelectOption {
  value: string;
  label: string;
  badge?: string;
  keywords?: string;
}

export interface SearchableSelectProps {
  options: SearchableSelectOption[];
  value: string;
  onChange: (value: string) => void;
  clearValue?: string;
  onSearchChange?: (query: string) => void;
  isSearching?: boolean;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  loadingText?: string;
  className?: string;
  disabled?: boolean;
}

function normalizeSearchText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export const SearchableSelect: React.FC<SearchableSelectProps> = ({
  options,
  value,
  onChange,
  clearValue = 'ALL',
  onSearchChange,
  isSearching = false,
  placeholder = 'Selecione uma opção...',
  searchPlaceholder = 'Digite para filtrar...',
  emptyText = 'Nenhuma opção encontrada',
  loadingText = 'Buscando...',
  className = '',
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Encontrar opção selecionada atual
  const selectedOption = useMemo(() => {
    return options.find((opt) => opt.value === value);
  }, [options, value]);

  // Filtragem das opções com base na digitação (accent-insensitive)
  const filteredOptions = useMemo(() => {
    const q = normalizeSearchText(search);
    if (!q) return options;
    return options.filter((opt) => {
      const target = normalizeSearchText(`${opt.label} ${opt.keywords || ''}`);
      return target.includes(q);
    });
  }, [options, search]);

  // Fechar ao clicar fora ou apertar Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  // Foco automático no input de pesquisa ao abrir
  useEffect(() => {
    if (isOpen) {
      setSearch('');
      onSearchChange?.('');
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    }
  }, [isOpen, onSearchChange]);

  const handleSearchInput = (nextVal: string) => {
    setSearch(nextVal);
    onSearchChange?.(nextVal);
  };

  const handleSelect = (val: string) => {
    onChange(val);
    setIsOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(clearValue);
  };

  return (
    <LayoutContainer ref={containerRef} className={`relative w-full ${className}`}>
      {/* Botão Trigger que abre o dropdown */}
      <LayoutContainer
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={`flex items-center justify-between w-full px-3.5 py-2.5 rounded-xl border bg-surface text-left transition-all cursor-pointer ${
          disabled
            ? 'opacity-50 cursor-not-allowed border-border/40'
            : isOpen
            ? 'border-primary ring-2 ring-primary/30 shadow-md'
            : 'border-border hover:border-primary/60'
        }`}
      >
        <LayoutContainer className="flex items-center gap-2 truncate flex-1 min-w-0 pr-2">
          <Text
            className={`text-sm truncate ${
              selectedOption && selectedOption.value !== clearValue
                ? 'text-text-primary font-medium'
                : 'text-text-secondary'
            }`}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </Text>

          {selectedOption?.badge && (
            <Badge
              variant="default"
              className="text-[10px] px-1.5 py-0.5 border-border bg-background text-text-secondary shrink-0"
            >
              {selectedOption.badge}
            </Badge>
          )}
        </LayoutContainer>

        <LayoutContainer className="flex items-center gap-1 shrink-0 text-text-secondary">
          {selectedOption && selectedOption.value !== clearValue && !disabled && (
            <LayoutContainer
              onClick={handleClear}
              className="p-1 rounded-full hover:bg-background hover:text-text-primary transition-colors cursor-pointer"
              title="Limpar seleção"
            >
              <X size={13} />
            </LayoutContainer>
          )}
          <ChevronDown
            size={16}
            className={`transition-transform duration-200 ${isOpen ? 'rotate-180 text-primary' : ''}`}
          />
        </LayoutContainer>
      </LayoutContainer>

      {/* Menu Suspenso */}
      {isOpen && (
        <LayoutContainer className="absolute left-0 right-0 top-full mt-1.5 z-50 rounded-xl border border-border bg-drawer shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-100">
          {/* Campo de Busca no topo do dropdown */}
          <LayoutContainer className="p-2 border-b border-border bg-surface">
            <LayoutContainer className="relative flex items-center">
              <Search size={14} className="absolute left-3 text-text-secondary pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={(e) => handleSearchInput(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full pl-8 pr-7 py-1.5 text-xs bg-background border border-border rounded-lg text-text-primary placeholder:text-text-secondary focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/40 transition-all"
              />
              {search && (
                <LayoutContainer
                  onClick={() => handleSearchInput('')}
                  className="absolute right-2.5 text-text-secondary hover:text-text-primary cursor-pointer"
                >
                  <X size={12} />
                </LayoutContainer>
              )}
            </LayoutContainer>
          </LayoutContainer>

          {/* Lista de Opções Filtradas */}
          <LayoutContainer className="max-h-60 overflow-y-auto py-1 divide-y divide-border/40 bg-drawer">
            {isSearching && filteredOptions.length === 0 ? (
              <LayoutContainer className="py-4 px-3 text-center">
                <Text className="text-xs text-text-secondary">{loadingText}</Text>
              </LayoutContainer>
            ) : filteredOptions.length === 0 ? (
              <LayoutContainer className="py-4 px-3 text-center">
                <Text className="text-xs text-text-secondary">{emptyText}</Text>
              </LayoutContainer>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <LayoutContainer
                    key={opt.value}
                    onClick={() => handleSelect(opt.value)}
                    className={`flex items-center justify-between px-3.5 py-2.5 text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-primary/15 text-primary font-semibold'
                        : 'text-text-primary hover:bg-surface'
                    }`}
                  >
                    <LayoutContainer className="flex items-center gap-2 truncate flex-1 min-w-0 pr-2">
                      <Text className={`truncate ${isSelected ? 'text-primary font-bold' : 'text-text-primary'}`}>
                        {opt.label}
                      </Text>
                      {opt.badge && (
                        <Badge
                          variant="default"
                          className="text-[10px] px-1.5 py-0.5 border-border bg-surface text-text-secondary shrink-0"
                        >
                          {opt.badge}
                        </Badge>
                      )}
                    </LayoutContainer>

                    {isSelected && (
                      <Check size={14} className="text-primary shrink-0" />
                    )}
                  </LayoutContainer>
                );
              })
            )}
          </LayoutContainer>
        </LayoutContainer>
      )}
    </LayoutContainer>
  );
};

