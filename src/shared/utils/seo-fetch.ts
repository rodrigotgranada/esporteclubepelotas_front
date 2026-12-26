import { getServerApiUrl } from './server-api-url';

export async function fetchPublicServerJson<T>(
  path: string,
  revalidateSeconds = 60,
  timeoutMs = 4000,
  tags?: string[],
): Promise<T | null> {
  try {
    const apiUrl = getServerApiUrl();
    const res = await fetch(`${apiUrl}${path}`, {
      next: {
        revalidate: revalidateSeconds,
        ...(tags && tags.length > 0 ? { tags } : {}),
      },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

