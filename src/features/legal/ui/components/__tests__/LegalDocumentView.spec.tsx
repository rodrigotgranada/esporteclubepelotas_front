import React from 'react';
import { render, screen } from '@testing-library/react';
import { LegalDocumentView } from '../LegalDocumentView';
import {
  PRIVACY_POLICY_DOCUMENT,
  TERMS_OF_USE_DOCUMENT,
} from '../../../constants/legal.constants';

describe('LegalDocumentView', () => {
  it('renders Privacy Policy with LGPD, Meta/TikTok disclosure and CNPJ', () => {
    render(
      <LegalDocumentView
        document={PRIVACY_POLICY_DOCUMENT}
        contactEmail="contato@ecpelotas.com.br"
      />,
    );

    expect(screen.getByText('Política de Privacidade')).toBeInTheDocument();
    expect(screen.getByText(/CNPJ 92\.213\.238\/0001-90/)).toBeInTheDocument();
    expect(screen.getByText(/Meta Platforms/)).toBeInTheDocument();
    expect(screen.getByText('contato@ecpelotas.com.br')).toBeInTheDocument();
  });

  it('renders Terms of Use with Pelotas/RS forum', () => {
    render(<LegalDocumentView document={TERMS_OF_USE_DOCUMENT} />);

    expect(screen.getByText('Termos de Uso')).toBeInTheDocument();
    expect(screen.getByText(/Comarca de Pelotas\/RS/)).toBeInTheDocument();
  });
});
