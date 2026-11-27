import type { APIRoute } from 'astro';
import { hasGithubWriteConfig, verifyAdminRequest } from '../../../lib/admin-auth';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const auth = verifyAdminRequest(request);
  if (!auth.ok) {
    return new Response(
      JSON.stringify({
        authenticated: false,
        error: auth.error,
        isLocalDevFallback: auth.isLocalDevFallback,
      }),
      { status: 401, headers: { 'Content-Type': 'application/json' } },
    );
  }

  return new Response(
    JSON.stringify({
      authenticated: true,
      storageMode: hasGithubWriteConfig() ? 'github-api' : 'local-disk',
      isLocalDevFallback: auth.isLocalDevFallback,
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } },
  );
};
