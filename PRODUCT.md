# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Astro + TypeScript + lightweight interactive islands, deployed on Vercel (Hobby free tier) with static public output and minimal admin-only serverless endpoints.

## Users

- **Primary (Public Visitors):** PC gamers, emulation enthusiasts, modders, and reverse engineers tracking the rapidly evolving GTA VI PC recompilation, translation layer, Xbox emulator, and PS5 emulator ecosystem. They arrive to quickly identify which GitHub repositories and nested forks target their specific GPU vendor (AMD, NVIDIA, Intel) and VRAM tier (Low VRAM, Mid VRAM, High VRAM), and to trace which upstream project any fork descends from.
- **Secondary (Site Admins):** Curators who add, edit, classify, and tag GitHub repository links, verify hardware/build targets, and trigger on-demand metadata refreshes.

## Product Purpose

Repoball classifies and organizes GTA VI PC recompilation frameworks, translation layers, Xbox emulators, and PS5 emulators into a clear, searchable, fork-aware index. Success means a visitor can determine in seconds whether a repo is an original upstream project, a direct fork, or a nested fork-of-a-fork, trace its complete ancestry chain, and filter straight to builds compatible with their exact GPU vendor and VRAM budget.

## Positioning

Unlike flat "awesome-lists" or generic GitHub topic pages that mix unrelated forks together without hardware context, Repoball makes multi-level fork lineage (`root -> fork -> nested fork`) and hardware targeting (AMD/NVIDIA/Intel + Low/Mid/High VRAM + build platform) first-class structural dimensions while staying 100% free and ultra-lean on Vercel's Hobby tier.

## Operating Context

- Public browsing must be fast, zero-login, and served statically from Vercel's Edge CDN so viral traffic spikes never burn Vercel serverless quotas or GitHub API rate limits.
- Repository metadata (fork parent chain, stars, last commit/push timestamp, release tags, archive/activity status) refreshes automatically every ~30 minutes via scheduled background sync (GitHub Actions conditional/batched API polling that only commits/redeploys when upstream data changes).
- Only authenticated admins may add, edit, classify, or remove links, and admins have a dedicated manual refresh trigger to force an immediate GitHub sync outside the 30-minute window.
- Viewed heavily on desktop (often alongside terminals, Discord, or hardware monitors) and on mobile when checking new build drops.

## Capabilities and Constraints

- **Multi-Level Fork Lineage:** Every link displays whether it is original, a direct fork, or a fork-of-a-fork (arbitrary depth), showing its immediate parent, full ancestry path, and downstream forks.
- **Core Categories:** Recompilation Frameworks, Translation Layers, Xbox Emulators, PS5 Emulators (extensible to Tools/Patches if needed).
- **Hardware & Build Targeting:** First-class filtering and clear badges for GPU vendor (AMD, NVIDIA, Intel, Cross-Vendor), VRAM tiers (Low VRAM <=8GB, Mid VRAM 12GB, High VRAM 16GB+, Unspecified), Graphics API (Vulkan, DX12, Metal), OS (Windows, Linux/SteamOS), and Build Status (Active, Experimental, Archived, Broken).
- **Admin-Only Curation & Refresh:** Protected `/admin` workflow to add new GitHub repo URLs, classify hardware/category metadata, edit notes, and trigger manual GitHub sync.
- **Vercel Free-Tier Quota Efficiency:** Static pre-rendered HTML & compact JSON payloads for all public traffic (0 serverless invocations per public pageview); scheduled 30-minute sync runs on GitHub Actions (bypassing Vercel Hobby's 1/day cron limit) and skips deploys when nothing changed.
- **Data Provenance:** Until admins populate live GTA VI repository URLs, demonstration entries must be clearly labeled as synthetic/sample data so visitors and admins never mistake placeholder repos for verified builds.

## Brand Commitments

- **Visual Direction:** The user explicitly chose the familiar GitHub-dark developer directory standard (`#0D1117` / `#161B22` surfaces, `#30363D` hairline borders, `#58A6FF` repo links, crisp hardware target pills) executed at full engineering craft alongside developer/compatibility tools like GitHub, ProtonDB, and Modrinth.

## Evidence on Hand

- Greenfield repository (`c:\Users\taco_\Repoball`) with no pre-existing repo list or brand assets.
- Real GTA VI recomp/emulator GitHub URLs have not yet been supplied by the user; initial build will ship with clearly labeled synthetic demonstration entries covering all categories, multi-level fork chains, and AMD/NVIDIA/VRAM combinations, plus an admin workflow and replacement checklist for swapping in real URLs.

## Product Principles

1. **Lineage Before Popularity:** Never hide fork ancestry behind star counts; always make root -> parent -> child relationships immediately legible.
2. **Hardware Fit in One Glance:** GPU vendor and VRAM requirements are primary decision filters, not buried footnotes.
3. **Zero-Quota Public Reads:** Public traffic hits static CDN assets only; dynamic compute is strictly reserved for rare admin mutations and scheduled background syncs.
4. **Honest Status Over Hype:** Clearly surface stale, archived, experimental, or unverified builds alongside last-synced timestamps.
