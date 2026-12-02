'use client';

import React from 'react';
import { notFound } from 'next/navigation';
import { Users } from 'lucide-react';
import {
  LayoutContainer,
  Title,
  Text,
  Spinner,
} from '@/shared/ui/components';
import { FOOTBALL_CONSTANTS } from '../../constants/football.constants';
import { useSquad } from '../../hooks/useSquad';
import { SquadHero } from '../components/SquadHero';
import { SquadFilterBar } from '../components/SquadFilterBar';
import { SquadSectorSection } from '../components/SquadSectorSection';

export const SquadFeature: React.FC = () => {
  const {
    selectedCategory,
    handleSelectCategory,
    selectedYear,
    handleSelectYear,
    availableYears,
    availableCategories,
    squad,
    sectors,
    isLoading,
    isModuleActive,
    search,
    setSearch,
  } = useSquad();

  // Módulo desativado
  if (!isLoading && !isModuleActive) {
    notFound();
  }

  return (
    <LayoutContainer className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
      {/* Hero do Elenco */}
      <SquadHero squad={squad} selectedCategory={selectedCategory} />

      {/* Barra de Filtros (Masculino / Feminino, Temporadas, Busca) */}
      <SquadFilterBar
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
        selectedYear={selectedYear}
        onSelectYear={handleSelectYear}
        availableYears={availableYears}
        availableCategories={availableCategories}
        search={search}
        onSearchChange={setSearch}
      />

      {/* Loading State */}
      {isLoading ? (
        <LayoutContainer className="flex flex-col items-center justify-center py-24 gap-3">
          <Spinner size={32} />
          <Text as="p" className="text-sm font-semibold text-text-muted">
            {FOOTBALL_CONSTANTS.LOADING_TEXT}
          </Text>
        </LayoutContainer>
      ) : !squad ? (
        /* Empty State */
        <LayoutContainer className="p-12 sm:p-16 rounded-3xl bg-surface border border-border text-center flex flex-col items-center justify-center gap-3 animate-in fade-in">
          <LayoutContainer className="p-4 rounded-2xl bg-background border border-border shadow-xs text-primary mb-1">
            <Users className="w-8 h-8 opacity-40 text-primary" />
          </LayoutContainer>
          <Title level="h3" className="text-lg font-bold text-text-primary">
            {FOOTBALL_CONSTANTS.EMPTY.TITLE}
          </Title>
          <Text as="p" className="text-sm text-text-muted max-w-sm">
            {FOOTBALL_CONSTANTS.EMPTY.DESCRIPTION}
          </Text>
        </LayoutContainer>
      ) : (
        /* Setores Táticos (sem ícones ao lado dos títulos) */
        <LayoutContainer className="flex flex-col animate-in fade-in duration-300">
          <SquadSectorSection
            title={FOOTBALL_CONSTANTS.SECTORS.GOALKEEPER}
            members={sectors.goalkeepers}
          />

          <SquadSectorSection
            title={FOOTBALL_CONSTANTS.SECTORS.DEFENDER}
            members={sectors.defenders}
          />

          <SquadSectorSection
            title={FOOTBALL_CONSTANTS.SECTORS.MIDFIELDER}
            members={sectors.midfielders}
          />

          <SquadSectorSection
            title={FOOTBALL_CONSTANTS.SECTORS.FORWARD}
            members={sectors.forwards}
          />

          {sectors.staff && sectors.staff.length > 0 && (
            <SquadSectorSection
              title={FOOTBALL_CONSTANTS.SECTORS.STAFF}
              members={sectors.staff}
            />
          )}
        </LayoutContainer>
      )}
    </LayoutContainer>
  );
};
