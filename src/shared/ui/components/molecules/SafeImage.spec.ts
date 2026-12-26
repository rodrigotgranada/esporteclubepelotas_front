import { isUnoptimizedImageUrl } from './SafeImage';
import { resolveMediaUrl } from '@/shared/utils/media-url.utils';

describe('isUnoptimizedImageUrl', () => {
  it('marks /uploads/, svg, data, blob and unconfigured external hosts as unoptimized for Next Image', () => {
    expect(isUnoptimizedImageUrl('https://api.esporteclubepelotas.com.br/uploads/users/123.png')).toBe(
      true,
    );
    expect(isUnoptimizedImageUrl('http://localhost:7998/uploads/news/cover.webp')).toBe(true);
    expect(isUnoptimizedImageUrl('/uploads/settings/logo.png')).toBe(true);
    expect(isUnoptimizedImageUrl('data:image/png;base64,AAA')).toBe(true);
    expect(isUnoptimizedImageUrl('blob:https://esporteclubepelotas.com.br/abc')).toBe(true);
    expect(isUnoptimizedImageUrl('/images/default-news-cover.svg')).toBe(true);
    expect(isUnoptimizedImageUrl('https://www.zeze.com.br/images/logo-zeze.png')).toBe(true);
  });

  it('keeps configured CDN and static raster URLs eligible for optimization', () => {
    expect(isUnoptimizedImageUrl('https://firebasestorage.googleapis.com/v0/b/x/o/a.jpg')).toBe(
      false,
    );
    expect(isUnoptimizedImageUrl('/images/pelotas-logo.png')).toBe(false);
    expect(isUnoptimizedImageUrl(null)).toBe(false);
  });
});

describe('resolveMediaUrl', () => {
  it('prepends API base URL to relative /uploads/ paths while preserving full and static URLs', () => {
    expect(resolveMediaUrl('/uploads/users/avatar.png')).toMatch(/\/uploads\/users\/avatar\.png$/);
    expect(resolveMediaUrl('/uploads/users/avatar.png')).toMatch(/^https?:\/\//);
    expect(resolveMediaUrl('https://api.esporteclubepelotas.com.br/uploads/a.png')).toBe(
      'https://api.esporteclubepelotas.com.br/uploads/a.png',
    );
    expect(resolveMediaUrl('/images/pelotas-logo.png')).toBe('/images/pelotas-logo.png');
    expect(resolveMediaUrl('   ')).toBe('');
  });
});
