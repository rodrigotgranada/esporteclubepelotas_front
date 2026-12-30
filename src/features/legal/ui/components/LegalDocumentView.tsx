'use client';

import React from 'react';
import Link from 'next/link';
import { LayoutContainer, Title, Text, Badge, Button } from '@/shared/ui/components';
import { ArrowLeft, Mail, ShieldCheck } from 'lucide-react';
import {
  LEGAL_COMMON_TEXTS,
  LegalDocumentContent,
} from '../../constants/legal.constants';

interface LegalDocumentViewProps {
  document: LegalDocumentContent;
  contactEmail?: string | null;
}

export const LegalDocumentView: React.FC<LegalDocumentViewProps> = ({
  document,
  contactEmail,
}) => {
  const effectiveEmail = contactEmail?.trim() || LEGAL_COMMON_TEXTS.DEFAULT_EMAIL;

  return (
    <LayoutContainer className="min-h-screen bg-background py-12 px-4 sm:px-6 lg:px-8">
      <LayoutContainer className="max-w-4xl mx-auto space-y-8">
        <LayoutContainer className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              leftIcon={<ArrowLeft className="w-4 h-4" />}
            >
              {LEGAL_COMMON_TEXTS.BACK_HOME}
            </Button>
          </Link>

          <Link href={document.crossLinkHref}>
            <Button type="button" variant="outline" size="sm">
              {document.crossLinkLabel}
            </Button>
          </Link>
        </LayoutContainer>

        <LayoutContainer className="rounded-3xl border border-border bg-surface p-6 sm:p-10 space-y-8 shadow-sm">
          <LayoutContainer className="space-y-3 border-b border-border pb-6">
            <Badge variant="primary" size="sm">
              {document.badge}
            </Badge>
            <Title level="h1" className="text-3xl sm:text-4xl font-black text-text-primary">
              {document.title}
            </Title>
            <Text className="text-sm sm:text-base text-text-secondary leading-relaxed">
              {document.subtitle}
            </Text>
            <Text className="text-xs text-text-secondary font-medium">
              {document.updatedAtLabel}
            </Text>
          </LayoutContainer>

          <LayoutContainer className="space-y-7">
            {document.sections.map((section) => (
              <LayoutContainer key={section.id} className="space-y-2.5">
                <Title level="h2" className="text-lg sm:text-xl font-bold text-text-primary">
                  {section.heading}
                </Title>
                <LayoutContainer className="space-y-2">
                  {section.paragraphs.map((paragraph, idx) => (
                    <Text
                      key={`${section.id}-p-${idx}`}
                      className="text-sm sm:text-base text-text-secondary leading-relaxed"
                    >
                      {paragraph}
                    </Text>
                  ))}
                </LayoutContainer>
              </LayoutContainer>
            ))}
          </LayoutContainer>

          <LayoutContainer className="rounded-2xl border border-primary/35 bg-primary/10 p-5 space-y-2">
            <LayoutContainer className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-primary shrink-0" />
              <Text className="text-sm font-bold text-text-primary">
                {LEGAL_COMMON_TEXTS.CONTACT_SECTION_LABEL}
              </Text>
            </LayoutContainer>
            <Text className="text-xs sm:text-sm text-text-secondary">
              {document.controllerInfo}
            </Text>
            <LayoutContainer className="flex items-center gap-2 pt-1">
              <Mail className="w-4 h-4 text-primary shrink-0" />
              <a
                href={`mailto:${effectiveEmail}`}
                className="text-sm font-semibold text-primary hover:underline"
              >
                {effectiveEmail}
              </a>
            </LayoutContainer>
          </LayoutContainer>
        </LayoutContainer>
      </LayoutContainer>
    </LayoutContainer>
  );
};
