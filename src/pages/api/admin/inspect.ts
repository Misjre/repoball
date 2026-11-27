import type { APIRoute } from 'astro';
import { verifyAdminRequest } from '../../../lib/admin-auth';
import { extractSlugFromInput } from '../../../lib/registry';

export const prerender = false;

interface GithubRepoPayload {
  full_name: string;
  html_url: string;
  description: string | null;
  fork: boolean;
  parent?: { full_name: string } | null;
  stargazers_count: number;
  forks_count: number;
  default_branch: string;
  language: string | null;
  pushed_at: string;
  archived: boolean;
}

async function fetchRepo(slug: string): Promise<GithubRepoPayload | null> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'Repoball-Admin-Inspect/1.0',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`https://api.github.com/repos/${slug}`, { headers });
  if (!res.ok) return null;
  return (await res.json()) as GithubRepoPayload;
}

export const POST: APIRoute = async ({ request }) => {
  const auth = verifyAdminRequest(request);
  if (!auth.ok) {
    return new Response(JSON.stringify({ error: auth.error }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let input = '';
  try {
    const body = (await request.json()) as { input?: string };
    input = body.input || '';
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON payload.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const slug = extractSlugFromInput(input);
  if (!slug) {
    return new Response(JSON.stringify({ error: 'Enter a valid GitHub URL or owner/repo slug.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const primary = await fetchRepo(slug);
  if (!primary) {
    return new Response(
      JSON.stringify({ error: `Could not fetch "${slug}" from GitHub (check spelling or rate limit).` }),
      { status: 404, headers: { 'Content-Type': 'application/json' } },
    );
  }

  // Recursively walk fork ancestry up to depth 8
  const ancestryChain: string[] = [];
  let immediateParent: string | null = primary.fork && primary.parent ? primary.parent.full_name : null;
  let cursor = immediateParent;
  const seen = new Set<string>([primary.full_name.toLowerCase()]);

  for (let depth = 0; depth < 8 && cursor; depth++) {
    if (seen.has(cursor.toLowerCase())) break;
    seen.add(cursor.toLowerCase());
    ancestryChain.unshift(cursor);
    const parentData = await fetchRepo(cursor);
    if (parentData?.fork && parentData.parent?.full_name) {
      cursor = parentData.parent.full_name;
    } else {
      break;
    }
  }

  return new Response(
    JSON.stringify({
      ok: true,
      inspected: {
        slug: primary.full_name,
        url: primary.html_url,
        description: primary.description || '',
        forkedFrom: immediateParent,
        ancestryChain,
        stars: primary.stargazers_count,
        forksCount: primary.forks_count,
        defaultBranch: primary.default_branch,
        language: primary.language || undefined,
        pushedAt: primary.pushed_at,
        archivedOnGithub: primary.archived,
        status: primary.archived ? 'archived' : 'active',
      },
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } },
  );
};
