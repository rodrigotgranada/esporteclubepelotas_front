import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { SocialComposerSection } from '../SocialComposerSection';
import type { SocialChannelItem } from '@/features/admin/services/admin-social-media.service';
import type { NewsArticleData } from '@/features/admin/services/admin-news.service';

const channels: SocialChannelItem[] = [
  {
    id: 'sc-fb',
    platform: 'FACEBOOK',
    displayName: 'Facebook Oficial',
    enabled: true,
    publishMode: 'PREVIEW',
    accountHandle: 'Esporte Clube Pelotas',
    bioLinkCta: 'Confira no portal:',
    connected: false,
  },
];

const articles: NewsArticleData[] = [
  {
    _id: 'n-2',
    id: 'n-2',
    title: 'Vitória Áureo-Cerúleo na Boca do Lobo',
    subtitle: 'Partida emocionante',
    slug: 'vitoria-aureo-ceruleo',
    coverImage: '/uploads/news/vitoria.png',
    content: {},
    category: 'Futebol',
    tags: [],
    status: 'PUBLISHED',
    isFeatured: false,
    author: 'Redação',
    publishedAt: '2026-12-29T18:00:00Z',
    viewsCount: 10,
    isActive: true,
    createdAt: '2026-12-29T18:00:00Z',
    updatedAt: '2026-12-29T18:00:00Z',
  },
  {
    _id: 'n-1',
    id: 'n-1',
    title: 'Sub-20 inicia pré-temporada',
    subtitle: 'Base forte',
    slug: 'sub-20-pre-temporada',
    coverImage: '/uploads/news/sub20.png',
    content: {},
    category: 'Base',
    tags: [],
    status: 'PUBLISHED',
    isFeatured: false,
    author: 'Redação',
    publishedAt: '2026-12-20T12:00:00Z',
    viewsCount: 5,
    isActive: true,
    createdAt: '2026-12-20T12:00:00Z',
    updatedAt: '2026-12-20T12:00:00Z',
  },
];

describe('SocialComposerSection SearchableSelect news picker', () => {
  it('opens searchable dropdown, filters accent-insensitively, notifies search handler and selects article', () => {
    const onSelectArticle = jest.fn();
    const onSearchArticles = jest.fn();

    render(
      <SocialComposerSection
        channels={channels}
        publishedArticles={articles}
        selectedArticleId=""
        onSelectArticle={onSelectArticle}
        onSearchArticles={onSearchArticles}
        isSearchingArticles={false}
        articleUrl=""
        onChangeArticleUrl={jest.fn()}
        imageUrl=""
        fileInputRef={{ current: null }}
        onTriggerUpload={jest.fn()}
        onFileChange={jest.fn()}
        onOpenCropCurrent={jest.fn()}
        onRemoveImage={jest.fn()}
        caption=""
        onChangeCaption={jest.fn()}
        selectedPlatforms={['FACEBOOK']}
        onTogglePlatform={jest.fn()}
        showCustomCaptions={false}
        onToggleCustomCaptions={jest.fn()}
        customCaptions={{}}
        onChangeCustomCaption={jest.fn()}
        onSubmit={jest.fn()}
        isSaving={false}
        savingLabel=""
      />,
    );

    // Trigger mostra Preenchimento manual inicialmente
    fireEvent.click(screen.getByText('Preenchimento manual (sem matéria vinculada)'));

    const searchInput = screen.getByPlaceholderText('Digite o título ou assunto da matéria...');
    expect(searchInput).toBeInTheDocument();

    // Digitar sem acento encontra "Vitória Áureo-Cerúleo"
    fireEvent.change(searchInput, { target: { value: 'vitoria aureo' } });
    expect(onSearchArticles).toHaveBeenCalledWith('vitoria aureo');

    expect(screen.getByText('Vitória Áureo-Cerúleo na Boca do Lobo')).toBeInTheDocument();
    expect(screen.queryByText('Sub-20 inicia pré-temporada')).not.toBeInTheDocument();

    fireEvent.click(screen.getByText('Vitória Áureo-Cerúleo na Boca do Lobo'));
    expect(onSelectArticle).toHaveBeenCalledWith('n-2');
  });

  it('renders video preview player and hides image crop button when mediaType is VIDEO', () => {
    const onTriggerVideoUpload = jest.fn();

    render(
      <SocialComposerSection
        channels={channels}
        publishedArticles={articles}
        selectedArticleId=""
        onSelectArticle={jest.fn()}
        onSearchArticles={jest.fn()}
        isSearchingArticles={false}
        articleUrl="https://ecpelotas.com.br/noticias/treino"
        onChangeArticleUrl={jest.fn()}
        imageUrl="/uploads/social-media/treino.mp4"
        mediaType="VIDEO"
        fileInputRef={{ current: null }}
        videoInputRef={{ current: null }}
        onTriggerUpload={jest.fn()}
        onTriggerVideoUpload={onTriggerVideoUpload}
        onFileChange={jest.fn()}
        onVideoFileChange={jest.fn()}
        onOpenCropCurrent={jest.fn()}
        onRemoveImage={jest.fn()}
        caption="Treino do Lobo"
        onChangeCaption={jest.fn()}
        selectedPlatforms={['FACEBOOK']}
        onTogglePlatform={jest.fn()}
        showCustomCaptions={false}
        onToggleCustomCaptions={jest.fn()}
        customCaptions={{}}
        onChangeCustomCaption={jest.fn()}
        onSubmit={jest.fn()}
        isSaving={false}
        savingLabel=""
      />,
    );

    expect(screen.getByLabelText('Vídeo')).toBeInTheDocument();
    expect(screen.queryByText('Recortar Imagem Atual')).not.toBeInTheDocument();
    fireEvent.click(screen.getByText('Enviar Vídeo (MP4 / MOV / WEBM)'));
    expect(onTriggerVideoUpload).toHaveBeenCalledTimes(1);
  });
});
