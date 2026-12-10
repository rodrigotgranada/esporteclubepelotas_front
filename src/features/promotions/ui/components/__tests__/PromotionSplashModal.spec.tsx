import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { PromotionSplashModal } from '../PromotionSplashModal';
import { promotionsService } from '../../../services/promotions.service';
import { PROMOTIONS_MODAL_TEXTS } from '../../../constants/promotions.constants';

jest.mock('next/navigation', () => ({
  usePathname: () => '/',
}));

jest.mock('@/store/useSystemModulesStore', () => ({
  useSystemModulesStore: () => ({
    isLoaded: true,
    isModuleActive: () => true,
  }),
}));

jest.mock('@/shared/hooks/useRealtimeEvents', () => ({
  useRealtimeEvents: jest.fn(),
}));

jest.mock('../../../services/promotions.service', () => ({
  promotionsService: {
    getActivePromotion: jest.fn(),
  },
}));

const mockedPromotionsService = promotionsService as jest.Mocked<typeof promotionsService>;

describe('PromotionSplashModal', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    sessionStorage.clear();
  });

  it('renders pure centered clickable image without footer/button when FULL_IMAGE and showButton=false, with viewport close button', async () => {
    mockedPromotionsService.getActivePromotion.mockResolvedValue({
      id: 'promo-full-1',
      title: 'Campanha Pura',
      imageUrl: 'https://cdn.exemplo.com/arte.jpg',
      targetUrl: '/socio',
      buttonLabel: 'Ser Sócio',
      clickMode: 'FULL_IMAGE',
      showButton: false,
      isActive: true,
      updatedAt: '2026-12-10T10:00:00Z',
    });

    render(<PromotionSplashModal />);

    await waitFor(() => {
      expect(screen.getByAltText('Campanha Pura')).toBeInTheDocument();
    });

    const closeBtn = screen.getByRole('button', { name: 'Fechar modal' });
    expect(closeBtn.className).toContain('fixed');
    expect(screen.queryByText(PROMOTIONS_MODAL_TEXTS.CLOSE_BUTTON)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Ser Sócio/i })).not.toBeInTheDocument();

    const link = screen.getByAltText('Campanha Pura').closest('a');
    expect(link).toHaveAttribute('href', '/socio');

    fireEvent.click(closeBtn);
    await waitFor(() => {
      expect(screen.queryByAltText('Campanha Pura')).not.toBeInTheDocument();
    });
  });

  it('keeps image unlinked when BUTTON_ONLY and renders CTA button in footer', async () => {
    mockedPromotionsService.getActivePromotion.mockResolvedValue({
      id: 'promo-btn-1',
      title: 'Campanha Botão',
      imageUrl: 'https://cdn.exemplo.com/arte2.jpg',
      targetUrl: 'https://loja.ecpelotas.com.br',
      buttonLabel: 'Garantir Manto',
      clickMode: 'BUTTON_ONLY',
      showButton: true,
      isActive: true,
      updatedAt: '2026-12-10T10:00:00Z',
    });

    render(<PromotionSplashModal />);

    await waitFor(() => {
      expect(screen.getByAltText('Campanha Botão')).toBeInTheDocument();
    });

    expect(screen.getByAltText('Campanha Botão').closest('a')).toBeNull();
    expect(screen.queryByText(PROMOTIONS_MODAL_TEXTS.BADGE)).not.toBeInTheDocument();
    expect(screen.queryByText(PROMOTIONS_MODAL_TEXTS.CLOSE_BUTTON)).not.toBeInTheDocument();
    const ctaButton = screen.getByRole('button', { name: /Garantir Manto/i });
    expect(ctaButton.closest('a')).toHaveAttribute('href', 'https://loja.ecpelotas.com.br');
  });
});
