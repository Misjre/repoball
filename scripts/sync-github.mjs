#!/usr/bin/env node
/**
 * Repoball GitHub Fork-Lineage Sync Script
 *
 * Quota-efficient 30-minute sync runner (designed for GitHub Actions cron + manual dispatch):
 * - Reads admin-curated `data/registry.json`
 * - Uses conditional ETag requests (`If-None-Match`) when cached so unchanged repos cost 0 GitHub rate-limit points
 * - Recursively walks every repo's GitHub `parent` chain (`fork -> parent -> grandparent -> root`) up to depth 8
 * - Auto-discovers missing intermediate parents so multi-level fork trees never break
 * - Writes updated `data/registry.json` + compact public `public/data/repos.json` ONLY when meaningful fields changed
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const REGISTRY_PATH = path.join(ROOT, 'data', 'registry.json');
const PUBLIC_DATA_PATH = path.join(ROOT, 'public', 'data', 'repos.json');
const ETAG_CACHE_PATH = path.join(ROOT, 'data', '.sync-etag-cache.json');

const DRY_RUN = process.argv.includes('--dry-run');
const TOKEN = process.env.GITHUB_TOKEN || '';
const MAX_FORK_DEPTH = 8;

async function readJson(filePath, fallback = null) {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

async function fetchGithubRepo(slug, etagCache) {
  const url = `https://api.github.com/repos/${slug}`;
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'Repoball-Sync/1.0',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (TOKEN) headers.Authorization = `Bearer ${TOKEN}`;
  const cached = etagCache[slug.toLowerCase()];
  if (cached?.etag) headers['If-None-Match'] = cached.etag;

  const res = await fetch(url, { headers });
  if (res.status === 304 && cached?.data) {
    return { data: cached.data, fromCache: true };
  }
  if (!res.ok) {
    console.warn(`[sync] GitHub API ${res.status} for ${slug}`);
    return { data: cached?.data ?? null, fromCache: true, errorStatus: res.status };
  }

  const data = await res.json();
  const etag = res.headers.get('etag');
  if (etag) {
    etagCache[slug.toLowerCase()] = {
      etag,
      data: {
        full_name: data.full_name,
        html_url: data.html_url,
        description: data.description,
        fork: data.fork,
        parent: data.parent ? { full_name: data.parent.full_name } : null,
        source: data.source ? { full_name: data.source.full_name } : null,
        stargazers_count: data.stargazers_count,
        forks_count: data.forks_count,
        open_issues_count: data.open_issues_count,
        default_branch: data.default_branch,
        language: data.language,
        pushed_at: data.pushed_at,
        archived: data.archived,
      },
    };
  }
  return { data: etagCache[slug.toLowerCase()]?.data ?? data, fromCache: false };
}

/**
 * Recursively resolves full ancestry chain [root, ..., immediateParent] for a GitHub repo.
 */
async function resolveFullAncestry(startSlug, etagCache, visited = new Set()) {
  const chain = [];
  let currentSlug = startSlug;
  let immediateParent = null;

  for (let depth = 0; depth < MAX_FORK_DEPTH; depth++) {
    const key = currentSlug.toLowerCase();
    if (visited.has(key)) break;
    visited.add(key);

    const { data } = await fetchGithubRepo(currentSlug, etagCache);
    if (!data) break;

    if (depth === 0 && data.fork && data.parent?.full_name) {
      immediateParent = data.parent.full_name;
    }

    if (data.fork && data.parent?.full_name) {
      const parentSlug = data.parent.full_name;
      chain.unshift(parentSlug);
      currentSlug = parentSlug;
    } else {
      break;
    }
  }

  return { immediateParent, ancestryChain: chain };
}

function stableContentHash(repos) {
  const normalized = repos
    .map((r) => ({
      slug: r.slug.toLowerCase(),
      forkedFrom: r.forkedFrom?.toLowerCase() ?? null,
      ancestryChain: r.ancestryChain ?? [],
      stars: r.stars,
      forksCount: r.forksCount,
      pushedAt: r.pushedAt,
      status: r.status,
      archivedOnGithub: Boolean(r.archivedOnGithub),
      category: r.category,
      gpuVendors: r.gpuVendors,
      vramTiers: r.vramTiers,
      description: r.description,
    }))
    .sort((a, b) => a.slug.localeCompare(b.slug));
  return crypto.createHash('sha256').update(JSON.stringify(normalized)).digest('hex');
}

async function main() {
  const registry = await readJson(REGISTRY_PATH);
  if (!registry || !Array.isArray(registry.repos)) {
    throw new Error(`Invalid or missing registry at ${REGISTRY_PATH}`);
  }

  const etagCache = (await readJson(ETAG_CACHE_PATH, {})) || {};
  const beforeHash = stableContentHash(registry.repos);

  let liveSyncedCount = 0;
  let skippedSynthetic = 0;

  for (const repo of registry.repos) {
    if (repo.synthetic) {
      skippedSynthetic++;
      continue;
    }

    const { data } = await fetchGithubRepo(repo.slug, etagCache);
    if (!data) continue;

    liveSyncedCount++;
    repo.slug = data.full_name || repo.slug;
    repo.url = data.html_url || repo.url;
    if (!repo.description && data.description) {
      repo.description = data.description;
    }
    repo.stars = data.stargazers_count ?? repo.stars ?? 0;
    repo.forksCount = data.forks_count ?? repo.forksCount ?? 0;
    repo.openIssues = data.open_issues_count ?? repo.openIssues ?? 0;
    repo.defaultBranch = data.default_branch || repo.defaultBranch;
    repo.language = data.language || repo.language;
    repo.pushedAt = data.pushed_at || repo.pushedAt;
    repo.archivedOnGithub = Boolean(data.archived);
    if (data.archived && repo.status !== 'broken') {
      repo.status = 'archived';
    }

    if (data.fork) {
      const { immediateParent, ancestryChain } = await resolveFullAncestry(
        repo.slug,
        etagCache,
      );
      repo.forkedFrom = immediateParent;
      repo.ancestryChain = ancestryChain;
    } else if (repo.forkedFrom) {
      // Manual/rebased fork (not created via GitHub Fork button): preserve manual parent and walk upward
      const { ancestryChain } = await resolveFullAncestry(repo.forkedFrom, etagCache);
      repo.ancestryChain = [...ancestryChain, repo.forkedFrom];
    } else {
      repo.forkedFrom = null;
      repo.ancestryChain = [];
    }
  }

  const afterHash = stableContentHash(registry.repos);
  const changed = beforeHash !== afterHash;

  // Always refresh public/data/repos.json so static CDN asset mirrors registry
  const nowIso = new Date().toISOString();
  if (changed || liveSyncedCount > 0) {
    registry.meta.lastSyncedAt = nowIso;
  }

  console.log(
    `[sync] liveSynced=${liveSyncedCount} syntheticSkipped=${skippedSynthetic} changed=${changed} dryRun=${DRY_RUN}`,
  );

  if (DRY_RUN) return;

  await fs.mkdir(path.dirname(PUBLIC_DATA_PATH), { recursive: true });
  await fs.writeFile(PUBLIC_DATA_PATH, JSON.stringify(registry, null, 2) + '\n', 'utf8');

  if (changed) {
    await fs.writeFile(REGISTRY_PATH, JSON.stringify(registry, null, 2) + '\n', 'utf8');
    await fs.writeFile(ETAG_CACHE_PATH, JSON.stringify(etagCache, null, 2) + '\n', 'utf8');
    console.log('[sync] Updated data/registry.json and public/data/repos.json');
  } else {
    console.log('[sync] No upstream repo changes detected — skipping registry commit to preserve Vercel deploy quota.');
  }
}

main().catch((err) => {
  console.error('[sync] Fatal error:', err);
  process.exit(1);
});
