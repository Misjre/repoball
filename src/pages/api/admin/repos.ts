import type { APIRoute } from 'astro';
import {
  commitRegistryToGithub,
  hasGithubWriteConfig,
  verifyAdminRequest,
} from '../../../lib/admin-auth';
import {
  loadStaticRegistry,
  normalizeRepoEntry,
  readDiskRegistry,
  writeDiskRegistry,
} from '../../../lib/registry';
import type { RegistryData, RepoEntry } from '../../../lib/types';

export const prerender = false;

async function getCurrentRegistry(): Promise<RegistryData> {
  try {
    return await readDiskRegistry();
  } catch {
    return loadStaticRegistry();
  }
}

async function saveRegistry(data: RegistryData, commitMsg: string): Promise<'github-api' | 'local-disk'> {
  const serialized = JSON.stringify(data, null, 2) + '\n';
  if (hasGithubWriteConfig()) {
    await commitRegistryToGithub(serialized, commitMsg);
    return 'github-api';
  }
  await writeDiskRegistry(data);
  return 'local-disk';
}

export const GET: APIRoute = async ({ request }) => {
  const auth = verifyAdminRequest(request);
  if (!auth.ok) {
    return new Response(JSON.stringify({ error: auth.error }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  const registry = await getCurrentRegistry();
  return new Response(JSON.stringify(registry), {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
};

export const POST: APIRoute = async ({ request }) => {
  const auth = verifyAdminRequest(request);
  if (!auth.ok) {
    return new Response(JSON.stringify({ error: auth.error }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let body: {
    action?: 'upsert' | 'delete' | 'bulk-import';
    repo?: Partial<RepoEntry>;
    slug?: string;
    repos?: Partial<RepoEntry>[];
    replaceAll?: boolean;
    disableDemoMode?: boolean;
  };

  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON request body.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const registry = await getCurrentRegistry();

  if (body.action === 'delete' && body.slug) {
    const key = body.slug.trim().toLowerCase();
    const before = registry.repos.length;
    registry.repos = registry.repos.filter((r) => r.slug.toLowerCase() !== key);
    if (registry.repos.length === before) {
      return new Response(JSON.stringify({ error: `Repository "${body.slug}" not found.` }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    const mode = await saveRegistry(registry, `chore(admin): remove ${body.slug}`);
    return new Response(JSON.stringify({ ok: true, mode, registry }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (body.action === 'bulk-import' && Array.isArray(body.repos)) {
    const valid: RepoEntry[] = [];
    const invalidCount = { value: 0 };

    for (const item of body.repos) {
      const normalized = normalizeRepoEntry({ ...item, synthetic: false });
      if (normalized) valid.push(normalized);
      else invalidCount.value++;
    }

    if (valid.length === 0) {
      return new Response(
        JSON.stringify({
          error: 'No valid GitHub repo entries found. Each entry needs a valid "slug" (owner/repo) or GitHub "url".',
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } },
      );
    }

    if (body.replaceAll) {
      registry.repos = valid;
    } else {
      const map = new Map<string, RepoEntry>();
      for (const existing of registry.repos) {
        map.set(existing.slug.toLowerCase(), existing);
      }
      for (const incoming of valid) {
        map.set(incoming.slug.toLowerCase(), incoming);
      }
      registry.repos = Array.from(map.values());
    }

    if (body.disableDemoMode) {
      registry.meta.demoMode = false;
    }
    registry.meta.lastSyncedAt = new Date().toISOString();

    const mode = await saveRegistry(registry, `feat(admin): bulk import ${valid.length} repos`);
    return new Response(
      JSON.stringify({
        ok: true,
        imported: valid.length,
        skipped: invalidCount.value,
        mode,
        registry,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    );
  }

  // Default: single upsert
  const normalized = normalizeRepoEntry(body.repo || {});
  if (!normalized) {
    return new Response(
      JSON.stringify({ error: 'Provide a valid GitHub URL or owner/repo slug.' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } },
    );
  }

  const idx = registry.repos.findIndex(
    (r) => r.slug.toLowerCase() === normalized.slug.toLowerCase(),
  );
  if (idx >= 0) {
    registry.repos[idx] = { ...registry.repos[idx], ...normalized };
  } else {
    registry.repos.unshift(normalized);
  }
  if (body.disableDemoMode) {
    registry.meta.demoMode = false;
  }

  const mode = await saveRegistry(registry, `feat(admin): upsert ${normalized.slug}`);
  return new Response(JSON.stringify({ ok: true, mode, repo: normalized, registry }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};
