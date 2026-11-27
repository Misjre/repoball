export type RepoCategory =
  | 'recomp'
  | 'translation'
  | 'xbox-emu'
  | 'ps5-emu'
  | 'tools';

export type GpuVendor = 'amd' | 'nvidia' | 'intel';

export type VramTier = 'low' | 'mid' | 'high' | 'unknown';

export type GraphicsApi = 'vulkan' | 'dx12' | 'metal' | 'opengl';

export type TargetPlatform = 'windows' | 'linux' | 'macos';

export type BuildStatus = 'active' | 'experimental' | 'archived' | 'broken';

export type CommunityVerdict = 'recommended' | 'mixed' | 'caution' | 'unverified';

export type TrustRating = 'high' | 'moderate' | 'low' | 'caution';

export interface RepoEntry {
  /** GitHub "owner/repo" slug (canonical unique key, lowercase normalized when matching) */
  slug: string;
  /** Full GitHub URL */
  url: string;
  /** Primary classification */
  category: RepoCategory;
  /** Short technical summary */
  description: string;
  /** Targeted GPU vendors */
  gpuVendors: GpuVendor[];
  /** Optional vendor-specific optimization callout (e.g. "RDNA 3/4 Wave64", "RTX + DLSS") */
  gpuNote?: string;
  /** Supported VRAM tiers: low (<=8GB), mid (12GB), high (16GB+), unknown */
  vramTiers: VramTier[];
  /** Optional minimum VRAM in GB (e.g. 6, 8, 12, 16, 24) */
  vramMinGb?: number | null;
  /** Graphics APIs supported */
  graphicsApis: GraphicsApi[];
  /** OS targets */
  platforms: TargetPlatform[];
  /** Build viability status */
  status: BuildStatus;
  /** Detailed maintainer/curator build notes (flags, shader cache, caveats) */
  buildNotes?: string;
  /** Optional community perception distilled from Discord/forums */
  communityVerdict?: CommunityVerdict;
  communityNotes?: string;
  mentionCount?: number;
  /** True when corroborated by the vetted/higher-trust community channel */
  trustedSource?: boolean;
  /** Community-feedback trust rating */
  trustRating?: TrustRating;
  /** Immediate upstream parent slug ("owner/repo") if this repo is a fork; null if original root */
  forkedFrom: string | null;
  /** Optional full resolved ancestry from top-most root to immediate parent (auto-populated by sync script) */
  ancestryChain?: string[];
  /** Auto-populated GitHub metadata */
  stars: number;
  forksCount?: number;
  openIssues?: number;
  defaultBranch?: string;
  language?: string;
  latestRelease?: string | null;
  pushedAt: string;
  archivedOnGithub?: boolean;
  /** True if this entry was auto-discovered as an upstream ancestor of a listed fork */
  implicitAncestor?: boolean;
  /** True for demo placeholder records prior to real repo import */
  synthetic?: boolean;
}

export interface RegistryMeta {
  demoMode: boolean;
  lastSyncedAt: string;
  syncCadenceMinutes: number;
  schemaVersion: number;
  sourceNote?: string;
}

export interface RegistryData {
  meta: RegistryMeta;
  repos: RepoEntry[];
}

export interface ResolvedRepoNode {
  repo: RepoEntry;
  /** 0 = original root, 1 = direct fork, 2 = fork-of-a-fork, etc. */
  depth: number;
  /** Top-most root ancestor slug */
  rootSlug: string;
  /** Immediate parent slug (null if depth 0) */
  parentSlug: string | null;
  /** Ordered ancestry slugs from root up to (excluding) this repo */
  ancestors: string[];
  /** Direct downstream forks */
  children: ResolvedRepoNode[];
  /** Total descendants in subtree */
  descendantCount: number;
}

export interface ForkFamilyGroup {
  root: ResolvedRepoNode;
  /** Flattened pre-order list of all descendants (depth >= 1) */
  descendants: ResolvedRepoNode[];
  /** Total repos in family including root */
  totalCount: number;
  /** Maximum fork nesting depth in this family */
  maxDepth: number;
}

export const CATEGORY_LABELS: Record<RepoCategory, string> = {
  recomp: 'Recomp Frameworks',
  translation: 'Translation Layers',
  'xbox-emu': 'Xbox Emulators',
  'ps5-emu': 'PS5 Emulators',
  tools: 'Tools & Patches',
};

export const CATEGORY_SHORT_LABELS: Record<RepoCategory, string> = {
  recomp: 'Recomp',
  translation: 'Translation',
  'xbox-emu': 'Xbox Emu',
  'ps5-emu': 'PS5 Emu',
  tools: 'Tools',
};

export const VRAM_LABELS: Record<VramTier, string> = {
  low: '≤8GB Low VRAM',
  mid: '12GB Mid VRAM',
  high: '16GB+ High VRAM',
  unknown: 'Unspecified VRAM',
};

export const VRAM_SHORT_LABELS: Record<VramTier, string> = {
  low: '8GB Low VRAM',
  mid: '12GB Mid',
  high: '16GB+ High',
  unknown: 'VRAM N/A',
};

export const GPU_LABELS: Record<GpuVendor, string> = {
  amd: 'AMD',
  nvidia: 'NVIDIA',
  intel: 'Intel',
};

export const API_LABELS: Record<GraphicsApi, string> = {
  vulkan: 'Vulkan',
  dx12: 'DX12',
  metal: 'Metal',
  opengl: 'OpenGL',
};

export const STATUS_LABELS: Record<BuildStatus, string> = {
  active: 'Active',
  experimental: 'Experimental',
  archived: 'Archived',
  broken: 'Broken',
};

export const TRUST_LABELS: Record<TrustRating, string> = {
  high: 'High Trust',
  moderate: 'Moderate Trust',
  low: 'Unverified',
  caution: 'Caution',
};
