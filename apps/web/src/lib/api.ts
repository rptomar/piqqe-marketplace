/**
 * Resolves the API base URL for both local development and Vercel Services deployment.
 * - On Vercel Services, public `/v1/*` requests share the same domain as `web`.
 * - For server-side functions/handlers, Vercel injects the `API_URL` service binding.
 * - Locally with split dev servers (`web` on :3000, `api` on :4000), defaults to `http://localhost:4000`.
 */
export function getApiBaseUrl(): string {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, '');
  }
  if (
    typeof window !== 'undefined' &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1'
  ) {
    return '';
  }
  return 'http://localhost:4000';
}

/**
 * Resolves the internal Fastify service URL for server-side requests using the Vercel `API_URL` binding.
 */
export function getInternalApiUrl(): string {
  return (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000').replace(
    /\/$/,
    ''
  );
}
