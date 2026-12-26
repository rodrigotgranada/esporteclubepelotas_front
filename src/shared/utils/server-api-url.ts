/**
 * Resolve a URL base da API para chamadas executadas exclusivamente no servidor Next.js (SSR / Proxy).
 * Em Docker/VPS, permite apontar `INTERNAL_API_URL=http://backend:8080` para trafegar na rede interna
 * sem depender de DNS externo ou handshake TLS do proxy reverso.
 */
export function getServerApiUrl(): string {
  return (
    process.env.INTERNAL_API_URL?.trim() ||
    process.env.NEXT_PUBLIC_API_URL?.trim() ||
    'http://localhost:7998'
  ).replace(/\/+$/, '');
}
