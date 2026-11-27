---
name: Repoball
description: GitHub-dark engineering directory for GTA VI PC recompilation frameworks, translation layers, and console emulator fork trees.
colors:
  canvas: "#0d1117"
  topbar: "#0f141b"
  sidebar: "#11161e"
  card: "#141a22"
  input: "#0a0f16"
  border-default: "#29323e"
  border-strong: "#3d4857"
  text-primary: "#e6edf3"
  text-secondary: "#9aa7b8"
  text-muted: "#7b8899"
  link-blue: "#58a6ff"
  sync-green: "#3fb950"
  amd-crimson: "#6f232d"
  nvidia-emerald: "#205729"
  intel-cobalt: "#1b4887"
  vram-amber: "#6b4e11"
typography:
  title:
    fontFamily: "Public Sans, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "1.18rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Public Sans, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "0.88rem"
    fontWeight: 400
    lineHeight: 1.45
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "0.92rem"
    fontWeight: 600
    lineHeight: 1.35
rounded:
  sm: "6px"
  md: "8px"
  pill: "999px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "24px"
components:
  button-default:
    backgroundColor: "#19202a"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.sm}"
    padding: "0 12px"
    height: "34px"
  button-primary:
    backgroundColor: "#1f6feb"
    textColor: "#ffffff"
    rounded: "{rounded.sm}"
    padding: "0 12px"
    height: "34px"
  card-family:
    backgroundColor: "{colors.card}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.md}"
    padding: "15px 18px"
  input-search:
    backgroundColor: "{colors.input}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.sm}"
    height: "36px"
---

# Design System: Repoball

## Overview

**Creative North Star: "The GitHub-Dark Hardware Registry"**

Repoball embraces the familiar, high-trust visual vocabulary of GitHub-dark developer directories paired with ProtonDB/Modrinth-style faceted hardware filtering. Every layout choice prioritizes fast technical scanability: persistent hardware filters sit on the left while multi-level fork families stay structurally unified on the right via orthogonal connector rails.

Color never decorates chrome. Dark navy-slate surfaces remain quiet so hardware-target badges (crimson for AMD, emerald for NVIDIA, cobalt for Intel, warm amber for ≤8GB Low VRAM) and live sync status read instantaneously at a glance.

**Key Characteristics:**
- High-density dark-navy engineering surfaces (`#0d1117` canvas, `#11161e` sidebar, `#141a22` family cards) separated by crisp 1px hairlines.
- Strict semantic color quarantine: vendor and VRAM badges carry the only saturated fills outside primary action links.
- Structural fork hierarchy via nested orthogonal rails (`L0 ROOT → L1 FORK → L2+ NESTED`) rather than detached flat cards.
- Context-preserving filtering: matching deep forks keep non-matching parent rows softly visible (`upstream context`) so ancestry never breaks.

## Colors

The palette anchors on deep charcoal-navy neutrals with semantic hardware-vendor and VRAM fills calibrated for ≥4.5:1 text legibility.

### Primary
- **GitHub Link Blue** (`#58a6ff`): Repository slugs, primary navigation focus rings, and text links; shifts to `#79c0ff` on hover.
- **Sync Emerald** (`#3fb950`): Live 30-minute sync heartbeat dot and active status indicators over dark forest tint (`#132c21`).

### Secondary
- **AMD Crimson** (`#6f232d`, active `#842834`, border `#a53c4a`, ink `#ffe0e4`): Exclusive and multi-vendor AMD GPU tags and filter toggles.
- **NVIDIA Emerald** (`#205729`, active `#276b32`, border `#3a8a46`, ink `#d7fbe0`): NVIDIA GPU tags and filter toggles.
- **Intel Cobalt** (`#1b4887`, active `#2157a3`, border `#3672c7`, ink `#dcebff`): Intel Arc GPU tags and filter toggles.
- **Low-VRAM Amber** (`#6b4e11`, border `#ad7e1e`, ink `#fef3c7`): ≤8GB Low VRAM budget tags and active filter pills.

### Neutral
- **Deep Canvas** (`#0d1117`): Primary page ground and browser scrollbar track.
- **Topbar Slate** (`#0f141b`): Sticky top header bar.
- **Sidebar Panel** (`#11161e`): Faceted hardware filter rail.
- **Family Card Surface** (`#141a22`): Upstream root card header; attached fork list steps subtly darker (`#11171f`) with `#1a222d` row hover.
- **Recessed Input** (`#0a0f16`): Search bar, admin inputs, and expandable lineage drawers.
- **Hairline Border** (`#29323e`): Standard 1px card, input, and divider stroke; orthogonal tree rails use `#364150`.
- **Primary / Secondary / Muted Ink** (`#e6edf3` / `#9aa7b8` / `#7b8899`): Three-step text hierarchy across titles, descriptions, and metadata timestamps.

### Named Rules
**The Hardware Color Quarantine Rule.** Saturated fills belong exclusively to GPU vendor pills, VRAM budget tags, build status indicators, and primary actions. Chrome and containers stay strictly neutral.

## Typography

**UI Font:** Public Sans (with `-apple-system, BlinkMacSystemFont, Segoe UI, sans-serif` fallback)
**Monospace Font:** JetBrains Mono (with `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace` fallback)

**Character:** Workhorse neo-grotesk legibility paired with crisp tabular monospace strictly reserved for `owner/repo` slugs, fork depth codes (`L1 FORK`, `L2 NESTED`), branches, star counts, and relative timestamps.

### Hierarchy
- **Brand Title** (`700`, `1.18rem`, `1.15`, `-0.02em`): Top bar wordmark.
- **Repository Slug** (`600`, `1rem` root / `0.92rem` fork, monospace): Primary clickable anchor of every row.
- **Body / Description** (`400`, `0.88rem`, `1.45`, max `78ch`): Concise repository and build notes.
- **Facet Headings** (`600`, `0.73rem`, uppercase, `0.06em` tracking): Sidebar filter group headers.
- **Pills & Metadata** (`600`, `0.72rem`, `tabular-nums`): Compact hardware, VRAM, API, status, and star indicators.

## Layout

A centered `1380px` max-width workspace divided into a `60px` sticky top navigation bar and a two-column grid (`264px` sticky left filter sidebar + flexible right stream with `22px` gap). Below `1024px`, the sidebar collapses cleanly into an off-canvas slide-over drawer triggered by a `Filters` button in the stream header. Below `720px`, fork rows stack vertically with `flex: 0 0 auto; width: 100%` on the identity block and indented hardware pills aligned beneath.

## Elevation & Depth

**Flat Tonal Layering.** Repoball uses zero drop shadows and zero blurred glass panels. Hierarchy is communicated strictly through stepped surface luminance (`#0a0f16` inset → `#0d1117` canvas → `#11161e` sidebar → `#141a22` family card) and crisp 1px `#29323e` / `#3d4857` hairline borders.

## Shapes

- **Cards & Panels:** Gently rounded corners (`8px` radius) with 1px solid borders.
- **Buttons, Inputs & Filter Chips:** Compact rounded rectangles (`6px` radius).
- **Hardware, Category & Status Pills:** Full capsule pills (`999px` radius, `22px` height) with 1px tinted borders.
- **Fork Tree Connectors:** Sharp 90-degree 1px orthogonal vertical rails and elbows (`#364150`) indented `26px` per fork depth level.

## Components

### Buttons
- **Shape:** Compact rounded rectangle (`6px` radius, `34px` default height, `28px` compact height).
- **Default:** `#19202a` fill, `1px solid #29323e`, `#e6edf3` ink; hovers to `#212a36` / `#3d4857`.
- **Primary:** `#1f6feb` fill, `1px solid #388bfd`, `#ffffff` ink; hovers to `#388bfd`.
- **Danger:** `#4c1b22` fill, `1px solid #8f303c`, `#ffd6db` ink.

### Hardware & VRAM Pills
- **Style:** Full capsule (`999px` radius), `22px` height, `0 7px` padding, 1px tinted border matching each vendor/tier hue.
- **State:** Single-vendor forks label explicitly (`AMD Only`, `NVIDIA Only`, `Intel Only`); archived/broken rows step down to `0.68` opacity with muted ink while remaining legible on hover.

### Fork Family Stack Card
- **Corner Style:** `8px` radius, `1px solid #29323e` border, `#141a22` root header over `#11171f` attached fork branch list.
- **Distinctive Behavior:** Clicking `Specs & Lineage` or `Details` toggles an inset `#0b1017` drawer displaying the clickable `ROOT → L1 → L2 → CURRENT` ancestry chain, hardware matrix, curator build notes, and Discord community perception.

### Inputs & Search
- **Style:** Recessed `#0a0f16` background, `1px solid #29323e`, `6px` radius, `36px` height, `/` keyboard shortcut hint on right.
- **Focus:** Border shifts to `#58a6ff` with `#080c12` fill and crisp `2px` `#58a6ff` focus-visible ring.

## Do's and Don'ts

### Do:
- **Do** preserve parent/root rows in dimmed `upstream context` mode whenever a child fork matches active hardware filters.
- **Do** use `tabular-nums` on all star counts, sync timestamps, repository counts, and VRAM numbers.
- **Do** use consistent 1.5px–2px stroke inline SVGs for every UI icon.

### Don't:
- **Don't** flatten nested forks into a detached card grid that breaks parent → child → grandchild visibility.
- **Don't** add drop shadows, neon glows, gradient text, or eyebrow kickers above headings.
- **Don't** override `[hidden]` with unguarded `display: flex` or `display: inline-flex` rules.
