import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { EmailTemplatesTab } from '../EmailTemplatesTab';
import { EMAIL_TEMPLATES_TEXTS } from '../EmailTemplatesTab.constants';
import { EmailTemplate, emailTemplatesApi } from '@/shared/api/email-templates.api';

jest.mock('@/shared/api/email-templates.api', () => ({
  emailTemplatesApi: {
    listTemplates: jest.fn(),
    previewTemplate: jest.fn(),
    updateTemplate: jest.fn(),
    resetTemplate: jest.fn(),
    sendTemplateTest: jest.fn(),
  },
}));

jest.mock('@/shared/services/media-upload.service', () => ({
  uploadMedia: jest.fn(),
}));

const mockedTemplatesApi = emailTemplatesApi as jest.Mocked<typeof emailTemplatesApi>;

const sampleTemplates: EmailTemplate[] = [
  {
    id: 'tpl-1',
    templateKey: 'RESET_PASSWORD',
    name: 'Redefinição de Senha',
    description: 'Link seguro de redefinição',
    subject: 'Redefinição de Senha - E.C. Pelotas',
    preheader: 'Recupere seu acesso',
    headerBgColor: '#0f2d59',
    accentColor: '#fbc02d',
    headerTitle: 'Esporte Clube Pelotas',
    headerSubtitle: 'Segurança',
    logoUrl: null,
    bannerUrl: null,
    heading: 'Recuperação de Acesso',
    bodyHtml: '<p>Clique no botão abaixo.</p>',
    ctaLabel: 'Redefinir Minha Senha',
    ctaUrlPlaceholder: '{{link_redefinicao}}',
    footerText: 'Esporte Clube Pelotas',
    availableVariables: ['link_redefinicao', 'validade_minutos'],
    active: true,
  },
];

describe('EmailTemplatesTab', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedTemplatesApi.listTemplates.mockResolvedValue(sampleTemplates);
    mockedTemplatesApi.previewTemplate.mockResolvedValue({
      templateKey: 'RESET_PASSWORD',
      subject: 'Redefinição de Senha - E.C. Pelotas',
      html: '<html><body>Preview Lobo</body></html>',
    });
  });

  it('loads templates, renders iframe live preview, inserts placeholder variable, and toggles Mobile preview', async () => {
    render(<EmailTemplatesTab />);

    await waitFor(() => {
      expect(screen.getByText(EMAIL_TEMPLATES_TEXTS.TITLE)).toBeInTheDocument();
    });

    const iframe = screen.getByTitle(EMAIL_TEMPLATES_TEXTS.PREVIEW_TITLE);
    expect(iframe).toBeInTheDocument();
    expect(iframe).toHaveAttribute('sandbox', '');

    const varBtn = screen.getByRole('button', { name: '{{validade_minutos}}' });
    fireEvent.click(varBtn);

    await waitFor(() => {
      const bodyTextarea = screen.getByDisplayValue(/\{\{validade_minutos\}\}/);
      expect(bodyTextarea).toBeInTheDocument();
    });

    const mobileBtn = screen.getByRole('button', { name: EMAIL_TEMPLATES_TEXTS.PREVIEW_MOBILE });
    fireEvent.click(mobileBtn);
    expect(iframe.className).toContain('w-[375px]');
  });
});
