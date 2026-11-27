import crypto from 'node:crypto';

export interface AuthResult {
  ok: boolean;
  isLocalDevFallback: boolean;
  error?: string;
}

export function verifyAdminRequest(request: Request): AuthResult {
  const configured = process.env.ADMIN_SECRET?.trim() || '';
  const isDev = Boolean(import.meta.env.DEV);
  const provided = (request.headers.get('x-admin-secret') || '').trim();

  if (!configured) {
    if (isDev) {
      if (provided === 'dev-admin') {
        return { ok: true, isLocalDevFallback: true };
      }
      return {
        ok: false,
        isLocalDevFallback: true,
        error: 'Local dev mode: enter "dev-admin" or set ADMIN_SECRET in .env.',
      };
    }
    return {
      ok: false,
      isLocalDevFallback: false,
      error: 'ADMIN_SECRET is not configured on this deployment.',
    };
  }

  if (!provided) {
    return { ok: false, isLocalDevFallback: false, error: 'Missing admin secret.' };
  }

  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(configured, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, isLocalDevFallback: false, error: 'Invalid admin secret.' };
  }

  return { ok: true, isLocalDevFallback: false };
}

export function hasGithubWriteConfig(): boolean {
  return Boolean(
    process.env.GITHUB_TOKEN?.trim() &&
      process.env.GITHUB_OWNER?.trim() &&
      process.env.GITHUB_REPO?.trim(),
  );
}

export async function commitRegistryToGithub(serializedJson: string, commitMessage: string) {
  const token = process.env.GITHUB_TOKEN!.trim();
  const owner = process.env.GITHUB_OWNER!.trim();
  const repo = process.env.GITHUB_REPO!.trim();
  const branch = process.env.GITHUB_BRANCH?.trim() || 'main';

  const targets = ['data/registry.json', 'public/data/repos.json'];
  const contentB64 = Buffer.from(serializedJson, 'utf8').toString('base64');

  for (const filePath of targets) {
    const getUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}?ref=${encodeURIComponent(branch)}`;
    const headers = {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'User-Agent': 'Repoball-Admin/1.0',
      'X-GitHub-Api-Version': '2022-11-28',
    };

    let sha: string | undefined;
    const existing = await fetch(getUrl, { headers });
    if (existing.ok) {
      const existingData = (await existing.json()) as { sha?: string };
      sha = existingData.sha;
    }

    const putUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}`;
    const putRes = await fetch(putUrl, {
      method: 'PUT',
      headers: {
        ...headers,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: `${commitMessage} (${filePath})`,
        content: contentB64,
        branch,
        ...(sha ? { sha } : {}),
      }),
    });

    if (!putRes.ok) {
      const errBody = await putRes.text();
      throw new Error(`GitHub Contents API error (${putRes.status}) on ${filePath}: ${errBody}`);
    }
  }
}

export async function dispatchGithubSyncWorkflow(reason = 'manual-admin-refresh') {
  const token = process.env.GITHUB_TOKEN!.trim();
  const owner = process.env.GITHUB_OWNER!.trim();
  const repo = process.env.GITHUB_REPO!.trim();
  const branch = process.env.GITHUB_BRANCH?.trim() || 'main';
  const workflow = process.env.GITHUB_SYNC_WORKFLOW?.trim() || 'sync-repos.yml';

  const url = `https://api.github.com/repos/${owner}/${repo}/actions/workflows/${encodeURIComponent(workflow)}/dispatches`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'Repoball-Admin/1.0',
      'X-GitHub-Api-Version': '2022-11-28',
    },
    body: JSON.stringify({
      ref: branch,
      inputs: { reason },
    }),
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`GitHub Actions dispatch failed (${res.status}): ${errBody}`);
  }
}
