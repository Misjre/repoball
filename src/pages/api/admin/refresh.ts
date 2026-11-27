import type { APIRoute } from 'astro';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import path from 'node:path';
import {
  dispatchGithubSyncWorkflow,
  hasGithubWriteConfig,
  verifyAdminRequest,
} from '../../../lib/admin-auth';

export const prerender = false;

const execFileAsync = promisify(execFile);

export const POST: APIRoute = async ({ request }) => {
  const auth = verifyAdminRequest(request);
  if (!auth.ok) {
    return new Response(JSON.stringify({ error: auth.error }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    if (hasGithubWriteConfig()) {
      await dispatchGithubSyncWorkflow('manual-admin-refresh');
      return new Response(
        JSON.stringify({
          ok: true,
          mode: 'github-actions-dispatch',
          message:
            'Dispatched GitHub Actions sync workflow. Fork trees & stars will refresh and redeploy automatically if upstream repos changed.',
          triggeredAt: new Date().toISOString(),
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }

    if (import.meta.env.DEV) {
      const scriptPath = path.join(process.cwd(), 'scripts', 'sync-github.mjs');
      const { stdout } = await execFileAsync(process.execPath, [scriptPath], {
        cwd: process.cwd(),
        timeout: 60000,
      });
      return new Response(
        JSON.stringify({
          ok: true,
          mode: 'local-sync-script',
          message: stdout.trim() || 'Local sync finished.',
          triggeredAt: new Date().toISOString(),
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }

    return new Response(
      JSON.stringify({
        error:
          'Configure GITHUB_TOKEN, GITHUB_OWNER, and GITHUB_REPO in Vercel environment variables to trigger manual syncs in production.',
      }),
      { status: 501, headers: { 'Content-Type': 'application/json' } },
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Manual sync failed.';
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
