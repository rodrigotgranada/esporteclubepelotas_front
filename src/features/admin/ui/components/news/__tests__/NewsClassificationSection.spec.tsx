import React from 'react';
import { render, screen } from '@testing-library/react';
import { useForm } from 'react-hook-form';
import { NewsClassificationSection } from '../NewsClassificationSection';
import { ADMIN_NEWS_TEXTS } from '../../../../constants/admin-news.constants';
import type { NewsArticleFormData } from '../../../../schemas/news/news.schema';

function Harness({
  showYouthOption,
  showFemaleOption,
  isYouth = false,
  isFemale = false,
}: {
  showYouthOption: boolean;
  showFemaleOption: boolean;
  isYouth?: boolean;
  isFemale?: boolean;
}) {
  const { control, setValue } = useForm<NewsArticleFormData>({
    defaultValues: {
      title: 'Título teste',
      categoryId: 'cat-1',
      isYouth,
      isFemale,
      showOnHomepage: true,
      status: 'DRAFT',
      featuredSlot: 'NONE',
      isPinned: false,
      sendNewsletter: false,
      tags: [],
      gallery: [],
    },
  });

  return (
    <NewsClassificationSection
      control={control}
      setValue={setValue}
      isYouth={isYouth}
      isFemale={isFemale}
      showYouthOption={showYouthOption}
      showFemaleOption={showFemaleOption}
    />
  );
}

describe('NewsClassificationSection', () => {
  it('hides disabled female/youth options completely when their modules are off', () => {
    const { rerender } = render(
      <Harness showYouthOption={true} showFemaleOption={false} />,
    );

    expect(screen.getByText(ADMIN_NEWS_TEXTS.DRAWER.SWITCH_IS_YOUTH_LABEL)).toBeInTheDocument();
    expect(
      screen.queryByText(ADMIN_NEWS_TEXTS.DRAWER.SWITCH_IS_FEMALE_LABEL),
    ).not.toBeInTheDocument();

    rerender(<Harness showYouthOption={false} showFemaleOption={false} />);
    expect(
      screen.queryByText(ADMIN_NEWS_TEXTS.DRAWER.SWITCH_IS_YOUTH_LABEL),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(ADMIN_NEWS_TEXTS.DRAWER.SWITCH_IS_FEMALE_LABEL),
    ).not.toBeInTheDocument();
  });

  it('shows distribution options when an active module switch is toggled on', () => {
    render(
      <Harness showYouthOption={true} showFemaleOption={true} isFemale={true} />,
    );

    expect(screen.getByText(ADMIN_NEWS_TEXTS.DRAWER.LABEL_SHOW_ON_HOMEPAGE)).toBeInTheDocument();
  });
});
