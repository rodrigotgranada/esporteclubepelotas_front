import axios from 'axios';

/**
 * Retorna true quando a falha ocorreu porque a API está offline/inacessível
 * (sem resposta HTTP, timeout ou erro de rede), evitando ruído no console.
 */
export function isApiOfflineError(error: unknown): boolean {
  if (!error) return false;

  if (axios.isAxiosError(error)) {
    if (!error.response) return true;
    return error.code === 'ERR_NETWORK' || error.code === 'ECONNABORTED';
  }

  if (error instanceof Error) {
    const msg = error.message.toLowerCase();
    return (
      error.name === 'AbortError' ||
      error.name === 'TimeoutError' ||
      msg.includes('network error') ||
      msg.includes('fetch failed') ||
      msg.includes('econnrefused')
    );
  }

  return false;
}

/**
 * Registra aviso apenas quando o erro não é mera indisponibilidade offline da API.
 */
export function logNonNetworkWarning(context: string, error: unknown): void {
  if (!isApiOfflineError(error)) {
    console.warn(context, error);
  }
}

/**
 * Extrai a mensagem legível de resposta de erro HTTP (ProblemDetail/API) ou usa o fallback.
 */
export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { detail?: unknown; message?: unknown; title?: unknown }
      | undefined;
    if (typeof data?.detail === 'string' && data.detail.trim()) return data.detail;
    if (typeof data?.message === 'string' && data.message.trim()) return data.message;
    if (typeof data?.title === 'string' && data.title.trim()) return data.title;
  }

  if (typeof error === 'object' && error !== null && 'response' in error) {
    const response = (
      error as { response?: { data?: { detail?: unknown; message?: unknown } } }
    ).response;
    if (typeof response?.data?.detail === 'string' && response.data.detail.trim()) {
      return response.data.detail;
    }
    if (typeof response?.data?.message === 'string' && response.data.message.trim()) {
      return response.data.message;
    }
  }

  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  return fallback;
}
