import fs from 'node:fs/promises';
import path from 'node:path';
import type { RegistryData, RepoEntry } from './types';
import registryJson from '../../data/registry.json';

export function loadStaticRegistry(): RegistryData {
  return registryJson as RegistryData;
}

export async function readDiskRegistry(): Promise<RegistryData> {
  const filePath = path.join(process.cwd(), 'data', 'registry.json');
  const raw = await fs.readFile(filePath, 'utf8');
  return JSON.parse(raw) as RegistryData;
}

export async function writeDiskRegistry(data: RegistryData): Promise<void> {
  const registryPath = path.join(process.cwd(), 'data', 'registry.json');
  const publicPath = path.join(process.cwd(), 'public', 'data', 'repos.json');
  const serialized = JSON.stringify(data, null, 2) + '\n';
  await fs.mkdir(path.dirname(registryPath), { recursive: true });
  await fs.mkdir(path.dirname(publicPath), { recursive: true });
  await Promise.all([
    fs.writeFile(registryPath, serialized, 'utf8'),
    fs.writeFile(publicPath, serialized, 'utf8'),
  ]);
}

export function extractSlugFromInput(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const ghMatch = trimmed.match(
    /(?:https?:\/\/)?(?:www\.)?github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?(?:\/.*)?$/i,
  );
  if (ghMatch) {
    return `${ghMatch[1]}/${ghMatch[2]}`;
  }
  const slugMatch = trimmed.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/);
  if (slugMatch) {
    return `${slugMatch[1]}/${slugMatch[2]}`;
  }
  return null;
}

export function normalizeRepoEntry(raw: Partial<RepoEntry>): RepoEntry | null {
  const slug = extractSlugFromInput(raw.slug || raw.url || '');
  if (!slug) return null;
  const validCategories = new Set(['recomp', 'translation', 'xbox-emu', 'ps5-emu', 'tools']);
  const validGpus = new Set(['amd', 'nvidia', 'intel']);
  const validVrams = new Set(['low', 'mid', 'high', 'unknown']);
  const validApis = new Set(['vulkan', 'dx12', 'metal', 'opengl']);
  const validPlatforms = new Set(['windows', 'linux', 'macos']);
  const validStatuses = new Set(['active', 'experimental', 'archived', 'broken']);
  const validVerdicts = new Set(['recommended', 'mixed', 'caution', 'unverified']);
  const validTrusts = new Set(['high', 'moderate', 'low', 'caution']);

  const category = validCategories.has(String(raw.category))
    ? (raw.category as RepoEntry['category'])
    : 'recomp';

  const gpuVendors = Array.isArray(raw.gpuVendors)
    ? (raw.gpuVendors.filter((g) => validGpus.has(String(g))) as RepoEntry['gpuVendors'])
    : [];

  const vramTiers: RepoEntry['vramTiers'] = Array.isArray(raw.vramTiers)
    ? (raw.vramTiers.filter((v) => validVrams.has(String(v))) as RepoEntry['vramTiers'])
    : ['unknown'];

  const graphicsApis: RepoEntry['graphicsApis'] = Array.isArray(raw.graphicsApis)
    ? (raw.graphicsApis.filter((a) => validApis.has(String(a))) as RepoEntry['graphicsApis'])
    : ['vulkan'];

  const platforms: RepoEntry['platforms'] = Array.isArray(raw.platforms)
    ? (raw.platforms.filter((p) => validPlatforms.has(String(p))) as RepoEntry['platforms'])
    : ['windows'];

  const status = validStatuses.has(String(raw.status))
    ? (raw.status as RepoEntry['status'])
    : 'active';

  const forkedFrom = raw.forkedFrom ? extractSlugFromInput(raw.forkedFrom) : null;

  return {
    slug,
    url: `https://github.com/${slug}`,
    category,
    description: (raw.description || '').trim() || 'No description provided yet.',
    gpuVendors,
    gpuNote: raw.gpuNote?.trim() || undefined,
    vramTiers: vramTiers.length > 0 ? vramTiers : ['unknown'],
    vramMinGb:
      typeof raw.vramMinGb === 'number' && Number.isFinite(raw.vramMinGb)
        ? raw.vramMinGb
        : null,
    graphicsApis,
    platforms,
    status,
    buildNotes: raw.buildNotes?.trim() || undefined,
    communityVerdict: validVerdicts.has(String(raw.communityVerdict))
      ? (raw.communityVerdict as RepoEntry['communityVerdict'])
      : undefined,
    communityNotes: raw.communityNotes?.trim() || undefined,
    mentionCount:
      typeof raw.mentionCount === 'number' && Number.isFinite(raw.mentionCount)
        ? raw.mentionCount
        : undefined,
    trustedSource: Boolean(raw.trustedSource) || undefined,
    trustRating: validTrusts.has(String(raw.trustRating))
      ? (raw.trustRating as RepoEntry['trustRating'])
      : undefined,
    forkedFrom,
    ancestryChain: Array.isArray(raw.ancestryChain)
      ? raw.ancestryChain
          .map((s) => extractSlugFromInput(String(s)))
          .filter((s): s is string => Boolean(s))
      : undefined,
    stars: typeof raw.stars === 'number' && Number.isFinite(raw.stars) ? raw.stars : 0,
    forksCount:
      typeof raw.forksCount === 'number' && Number.isFinite(raw.forksCount)
        ? raw.forksCount
        : undefined,
    defaultBranch: raw.defaultBranch?.trim() || undefined,
    language: raw.language?.trim() || undefined,
    latestRelease: raw.latestRelease?.trim() || null,
    pushedAt: raw.pushedAt || new Date().toISOString(),
    archivedOnGithub: Boolean(raw.archivedOnGithub),
    synthetic: Boolean(raw.synthetic),
  };
}
