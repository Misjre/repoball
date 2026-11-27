---
version: 1
slug: "src-pages-index-astro"
primary_target: "src/pages/index.astro"
related_targets: ["src/pages/admin.astro"]
---

# Surface Brief: Repoball Directory (`/`)

- **Scope & Mode:** Main public directory & fork-lineage explorer (`src/pages/index.astro`), Operate mode.
- **Audience & Job:** GTA VI PC emulation/recompilation enthusiasts and modders filtering GitHub repositories by category (Recomp, Translation, Xbox Emu, PS5 Emu), GPU vendor (AMD, NVIDIA, Intel), VRAM tier (<=8GB Low, 12GB Mid, 16GB+ High), and multi-level fork lineage (`root -> fork -> nested fork`).
- **Approved Comp:** `.impeccable/mocks/comp-3-sidebar-stacks.png` (Faceted Hardware Sidebar + Grouped Fork Family Stacks, GitHub-dark standard).
- **Sampled Comp Palette:**
  - Canvas ground: `#0d1117` (sampled dark navy-slate `#0a1012` / `#0d1117` range; header `#0f141b`, sidebar `#11161e`, cards `#121820` / `#161b22`, search input `#0a0f16`)
  - Structural borders: `#28303b` / `#30363d` (1px hairline)
  - Primary link accent: `#58a6ff`
  - Sync live pill: `#133023` bg, `#3fb950` dot & active text
  - AMD vendor pill: `#7c2934` / `#88444d` crimson fill, `#ffd7db` text
  - NVIDIA vendor pill: `#296831` / `#438649` emerald fill, `#dcffe4` text
  - Intel vendor pill: `#20549f` cobalt fill, `#dbeafe` text
  - Low VRAM (<=8GB) pill: `#785814` amber fill, `#fef3c7` text
- **Implementation Medium Inventory:**
  - Top navigation bar (brand SVG icon + Repoball wordmark + subtitle + Demo Data badge + search bar + Synced status pill + Admin button): Semantic HTML/CSS + inline SVG brand mark & icons.
  - Left faceted hardware sidebar (Category checklist, GPU Target chips, VRAM Budget toggles, Fork Lineage radio, Build Status filters): Semantic HTML/CSS + interactive vanilla TypeScript controller; collapses to mobile filter drawer below 960px.
  - Main content stream (summary count + active removable filter chips + sort select + grouped Fork Family Stack cards with orthogonal CSS/SVG tree connectors for L0 -> L1 -> L2+): Semantic HTML/CSS + client-side zero-dependency TypeScript filtering & expandable lineage drawer.
  - Comp defects omitted intentionally: literal `FAMILY STACK 1/2/3` eyebrow kickers removed; missing AMD badge on Root 1 corrected; stray checkmarks inside NVIDIA result pills removed.
- **Memorable Moment:** Filtering by `AMD` or `<=8GB Low VRAM` immediately dims non-matching upstream parents into quiet structural context rows while illuminating the exact nested forks (and their full `root -> parent -> child` path) that fit the user's GPU.
