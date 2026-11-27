import type {
  ForkFamilyGroup,
  RepoEntry,
  ResolvedRepoNode,
} from './types';

function normalizeSlug(slug: string): string {
  return slug.trim().toLowerCase();
}

/**
 * Resolves a flat list of repositories into multi-level fork trees (arbitrary depth:
 * root -> fork L1 -> fork L2 -> fork L3...).
 *
 * If a repo references a `forkedFrom` parent (or an `ancestryChain` ancestor) that is
 * not explicitly listed in `repos`, an implicit ancestor placeholder node is synthesized
 * so lineage chains are never broken.
 */
export function buildForkFamilies(repos: RepoEntry[]): {
  families: ForkFamilyGroup[];
  nodeBySlug: Map<string, ResolvedRepoNode>;
  allNodes: ResolvedRepoNode[];
} {
  const byKey = new Map<string, RepoEntry>();

  for (const repo of repos) {
    byKey.set(normalizeSlug(repo.slug), repo);
  }

  // Ensure every referenced parent / ancestryChain slug exists as a node
  const synthQueue: Array<{ slug: string; child: RepoEntry; nextParent: string | null }> = [];

  for (const repo of repos) {
    if (repo.ancestryChain && repo.ancestryChain.length > 0) {
      // ancestryChain is [root, ..., immediateParent]
      for (let i = 0; i < repo.ancestryChain.length; i++) {
        const ancSlug = repo.ancestryChain[i];
        const ancKey = normalizeSlug(ancSlug);
        if (!byKey.has(ancKey)) {
          synthQueue.push({
            slug: ancSlug,
            child: repo,
            nextParent: i > 0 ? repo.ancestryChain[i - 1] : null,
          });
        }
      }
    } else if (repo.forkedFrom) {
      const parentKey = normalizeSlug(repo.forkedFrom);
      if (!byKey.has(parentKey)) {
        synthQueue.push({
          slug: repo.forkedFrom,
          child: repo,
          nextParent: null,
        });
      }
    }
  }

  for (const item of synthQueue) {
    const key = normalizeSlug(item.slug);
    if (byKey.has(key)) continue;
    byKey.set(key, {
      slug: item.slug,
      url: `https://github.com/${item.slug}`,
      category: item.child.category,
      description: 'Upstream ancestor repository referenced by downstream forks.',
      gpuVendors: item.child.gpuVendors,
      vramTiers: ['unknown'],
      graphicsApis: item.child.graphicsApis,
      platforms: item.child.platforms,
      status: 'active',
      forkedFrom: item.nextParent,
      stars: 0,
      pushedAt: item.child.pushedAt,
      implicitAncestor: true,
      synthetic: item.child.synthetic,
    });
  }

  // Create raw node wrappers
  const nodeBySlug = new Map<string, ResolvedRepoNode>();
  for (const [key, repo] of byKey.entries()) {
    nodeBySlug.set(key, {
      repo,
      depth: 0,
      rootSlug: repo.slug,
      parentSlug: repo.forkedFrom,
      ancestors: [],
      children: [],
      descendantCount: 0,
    });
  }

  // Link parent -> child with cycle protection
  const roots: ResolvedRepoNode[] = [];
  for (const [key, node] of nodeBySlug.entries()) {
    const parentKey = node.parentSlug ? normalizeSlug(node.parentSlug) : null;
    if (parentKey && parentKey !== key && nodeBySlug.has(parentKey)) {
      // Guard against cycles
      let cursor: string | null = parentKey;
      let cycle = false;
      const seen = new Set<string>([key]);
      while (cursor) {
        if (seen.has(cursor)) {
          cycle = true;
          break;
        }
        seen.add(cursor);
        const parentNode = nodeBySlug.get(cursor);
        cursor = parentNode?.parentSlug ? normalizeSlug(parentNode.parentSlug) : null;
      }
      if (!cycle) {
        nodeBySlug.get(parentKey)!.children.push(node);
        continue;
      }
    }
    node.parentSlug = null;
    roots.push(node);
  }

  // Recursively compute depth, ancestors, rootSlug, descendantCount
  function hydrateSubtree(
    node: ResolvedRepoNode,
    depth: number,
    rootSlug: string,
    ancestors: string[],
  ): number {
    node.depth = depth;
    node.rootSlug = rootSlug;
    node.ancestors = [...ancestors];

    // Sort children: active/experimental first, branches with sub-forks first, then stars descending
    node.children.sort((a, b) => {
      const aArchived = a.repo.status === 'archived' || a.repo.status === 'broken' ? 1 : 0;
      const bArchived = b.repo.status === 'archived' || b.repo.status === 'broken' ? 1 : 0;
      if (aArchived !== bArchived) return aArchived - bArchived;
      const aHasKids = a.children.length > 0 ? 1 : 0;
      const bHasKids = b.children.length > 0 ? 1 : 0;
      if (bHasKids !== aHasKids) return bHasKids - aHasKids;
      if (b.repo.stars !== a.repo.stars) return b.repo.stars - a.repo.stars;
      return a.repo.slug.localeCompare(b.repo.slug);
    });

    let count = 0;
    const nextAncestors = [...ancestors, node.repo.slug];
    for (const child of node.children) {
      count += 1 + hydrateSubtree(child, depth + 1, rootSlug, nextAncestors);
    }
    node.descendantCount = count;
    return count;
  }

  for (const root of roots) {
    hydrateSubtree(root, 0, root.repo.slug, []);
  }

  // Sort roots by total family stars or direct stars descending
  roots.sort((a, b) => {
    if (b.repo.stars !== a.repo.stars) return b.repo.stars - a.repo.stars;
    return a.repo.slug.localeCompare(b.repo.slug);
  });

  const allNodes: ResolvedRepoNode[] = [];
  const families: ForkFamilyGroup[] = roots.map((root) => {
    const descendants: ResolvedRepoNode[] = [];
    let maxDepth = 0;

    function collect(node: ResolvedRepoNode) {
      allNodes.push(node);
      if (node.depth > 0) {
        descendants.push(node);
        if (node.depth > maxDepth) maxDepth = node.depth;
      }
      for (const child of node.children) {
        collect(child);
      }
    }
    collect(root);

    return {
      root,
      descendants,
      totalCount: 1 + descendants.length,
      maxDepth,
    };
  });

  return { families, nodeBySlug, allNodes };
}

export function formatStars(stars: number): string {
  if (!stars || stars <= 0) return '0';
  if (stars >= 1000) {
    const val = (stars / 1000).toFixed(stars >= 10000 ? 1 : 1);
    return `${val.replace(/\.0$/, '')}k`;
  }
  return String(stars);
}

export function formatRelativeTime(iso: string, nowMs = Date.now()): string {
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return 'unknown';
  const diffSec = Math.max(0, Math.floor((nowMs - ts) / 1000));
  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  const diffMo = Math.floor(diffDay / 30);
  return `${diffMo}mo ago`;
}
