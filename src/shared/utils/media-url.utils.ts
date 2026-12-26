const DEFAULT_PUBLIC_API_URL = 'http://localhost:7998';

/**
 * Normaliza URLs de mídia vindas da API ou legadas.
 * Paths relativos `/uploads/...` são resolvidos contra `NEXT_PUBLIC_API_URL`,
 * evitando 404 na origem do frontend (Next.js/Caddy).
 */
export function resolveMediaUrl(url?: string | null): string {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';

  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }

  const normalizedPath = trimmed.startsWith('uploads/') ? `/${trimmed}` : trimmed;
  if (normalizedPath.startsWith('/uploads/')) {
    const apiBase = (process.env.NEXT_PUBLIC_API_URL || DEFAULT_PUBLIC_API_URL).replace(/\/+$/, '');
    return `${apiBase}${normalizedPath}`;
  }

  return trimmed;
}
