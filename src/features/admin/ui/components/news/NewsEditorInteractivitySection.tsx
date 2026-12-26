'use client';

import React from 'react';
import { MailCheck } from 'lucide-react';
import { LayoutContainer, Text, Checkbox, Badge } from '@/shared/ui/components';
import { ADMIN_NEWS_TEXTS } from '../../../constants/admin-news.constants';

export interface NewsEditorInteractivitySectionProps {
  sendNewsletter: boolean;
  setSendNewsletter: (val: boolean) => void;
  newsletterSentAt?: string | null;
}

export const NewsEditorInteractivitySection: React.FC<NewsEditorInteractivitySectionProps> = ({
  sendNewsletter,
  setSendNewsletter,
  newsletterSentAt,
}) => {
  const { DRAWER: texts } = ADMIN_NEWS_TEXTS;
  const formattedSentAt = newsletterSentAt
    ? new Date(newsletterSentAt).toLocaleString('pt-BR', {
        dateStyle: 'short',
        timeStyle: 'short',
      })
    : null;

  return (
    <LayoutContainer className="flex flex-col gap-3 p-4 rounded-xl border border-border bg-surface shadow-xs">
      <LayoutContainer className="flex flex-col gap-0.5">
        <Text as="span" className="text-xs font-semibold text-text-primary uppercase tracking-wider flex items-center gap-1.5">
          <MailCheck className="w-3.5 h-3.5 text-primary" />
          {texts.LABEL_NEWSLETTER_SECTION}
        </Text>
      </LayoutContainer>

      <LayoutContainer className="flex flex-col gap-2 pt-1">
        <Checkbox
          id="send-newsletter"
          label={texts.LABEL_SEND_NEWSLETTER}
          description={texts.SEND_NEWSLETTER_HINT}
          checked={sendNewsletter}
          disabled={Boolean(newsletterSentAt)}
          onChange={(e) => setSendNewsletter(e.target.checked)}
        />

        {formattedSentAt && (
          <LayoutContainer className="pl-7">
            <Badge variant="success" size="sm" className="inline-flex items-center gap-1.5 font-semibold">
              <MailCheck className="w-3.5 h-3.5" />
              {texts.SEND_NEWSLETTER_SENT_BADGE(formattedSentAt)}
            </Badge>
          </LayoutContainer>
        )}
      </LayoutContainer>
    </LayoutContainer>
  );
};
