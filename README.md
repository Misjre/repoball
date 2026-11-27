# Repoball — GTA VI PC Recomp & Emulator Fork Index

A zero-quota-friendly, static-first directory for classifying GTA VI PC recompilation frameworks, translation layers, Xbox emulators, and PS5 emulators by **multi-level GitHub fork lineage** (`root → L1 fork → L2 nested fork → ...`), **GPU vendor** (AMD, NVIDIA, Intel), and **VRAM budget** (≤8GB Low, 12GB Mid, 16GB+ High).

## Quota-Efficient Vercel Architecture

- **Public reads = 0 Vercel Serverless Function invocations:** `/` is pre-rendered static HTML served directly from Vercel's Edge CDN.
- **Free 30-minute GitHub refresh cadence:** `.github/workflows/sync-repos.yml` runs every 30 minutes on GitHub Actions (bypassing Vercel Hobby's 1/day cron limit), uses conditional ETag (`If-None-Match`) requests so unchanged repos cost 0 GitHub rate-limit points, recursively resolves deep `parent → grandparent → root` fork chains, and **skips committing/redeploying** whenever nothing changed upstream.
- **Admin-only mutations:** `/admin` and `/api/admin/*` are gated by `ADMIN_SECRET` (timing-safe check). Admins can inspect any GitHub URL's fork tree, add/edit entries, bulk-import JSON from an LLM-digested Discord log, and trigger an immediate manual refresh via GitHub Actions `workflow_dispatch`.

## Local Development

```bash
npm install
npm run dev
```

- Public directory: `http://localhost:4321/`
- Admin console: `http://localhost:4321/admin` (in local dev when `ADMIN_SECRET` is unset, unlock with `dev-admin`)

## Deploying Free on Vercel

1. Push this repository to GitHub.
2. Import the repo into [Vercel](https://vercel.com) (Hobby free plan, Astro framework auto-detected).
3. Set these Environment Variables in Vercel Project Settings:
   - `ADMIN_SECRET` — long random password to unlock `/admin`
   - `GITHUB_TOKEN` — Fine-grained GitHub PAT with `Contents: Read & Write` and `Actions: Read & Write` on this repo
   - `GITHUB_OWNER` — your GitHub username/org
   - `GITHUB_REPO` — repository name (e.g. `repoball`)
   - `GITHUB_BRANCH` — `main`
4. Enable GitHub Actions in your GitHub repo so the 30-minute `.github/workflows/sync-repos.yml` workflow runs automatically.

## Importing Repos from a Discord Chat Log (LLM Digest Schema)

Have your LLM output a JSON array matching this schema and paste it straight into `/admin#import` (or replace `data/registry.json` directly):

```json
[
  {
    "slug": "owner/repo-name",
    "category": "recomp | translation | xbox-emu | ps5-emu | tools",
    "description": "Concise 1-line summary",
    "gpuVendors": ["amd", "nvidia", "intel"],
    "gpuNote": "Optional vendor callout (e.g. RDNA3 Wave64 / RTX DLSS)",
    "vramTiers": ["low", "mid", "high"],
    "vramMinGb": 8,
    "graphicsApis": ["vulkan", "dx12"],
    "platforms": ["windows", "linux"],
    "status": "active | experimental | archived | broken",
    "forkedFrom": "upstream-owner/parent-repo or null",
    "buildNotes": "Important Discord caveats, flags, or fork diffs"
  }
]
```

> Tip: Even if the Discord log doesn't mention every intermediate fork parent, leave `forkedFrom` as `null` or partial and run `npm run sync` (or click **Manual Refresh Now** in `/admin`) — `scripts/sync-github.mjs` automatically walks GitHub's API up to 8 levels deep to build the exact `root → L1 → L2 → ...` tree!
