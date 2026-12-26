import { isUnoptimizedImageUrl } from './SafeImage';

describe('isUnoptimizedImageUrl', () => {
  it('marks /uploads/, svg, data and blob URLs as unoptimized for Next Image', () => {
    expect(isUnoptimizedImageUrl('https://api.esporteclubepelotas.com.br/uploads/users/123.png')).toBe(
      true,
    );
    expect(isUnoptimizedImageUrl('http://localhost:7998/uploads/news/cover.webp')).toBe(true);
    expect(isUnoptimizedImageUrl('/uploads/settings/logo.png')).toBe(true);
    expect(isUnoptimizedImageUrl('data:image/png;base64,AAA')).toBe(true);
    expect(isUnoptimizedImageUrl('blob:https://esporteclubepelotas.com.br/abc')).toBe(true);
    expect(isUnoptimizedImageUrl('/images/default-news-cover.svg')).toBe(true);
  });

  it('keeps standard external and static raster URLs eligible for optimization', () => {
    expect(isUnoptimizedImageUrl('https://firebasestorage.googleapis.com/v0/b/x/o/a.jpg')).toBe(
      false,
    );
    expect(isUnoptimizedImageUrl('/images/pelotas-logo.png')).toBe(false);
    expect(isUnoptimizedImageUrl(null)).toBe(false);
  });
});
