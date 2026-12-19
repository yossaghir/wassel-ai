# ARCHITECTURE.md

## System Architecture

WASSEL AI uses an **offline-first, local-first PWA architecture** built on Next.js 15 App Router:

1. **Presentation Layer (`src/components/`, `src/app/`):**
   - Mobile-first shell (`390 × 844` baseline, responsive to tablet/desktop) with 5 bottom navigation tabs (`Home`, `Messages`, `Assistant`, `Calendar`, `More`), safe-area insets, and 3 interface modes (`Simple`, `Intelligent`, `Expert`).
   - Dark Emerald CSS custom properties (`src/app/globals.css`) supporting Dark Emerald, High Contrast, Light Theme, Reduced Motion, RTL/LTR, and 100%–200% font scaling.
2. **State & Offline Persistence Layer (`src/lib/db/`, `src/lib/store/`):**
   - IndexedDB (`wassel-ai-db`) via `idb` storing normalized entities scoped by `userId`.
   - Persistent `sync_queue` with idempotency keys, retry counts, and conflict versioning.
   - Service Worker (`public/sw.js`) caching shell routes and offline fallback without mislabeling cached external data as live.
3. **Domain Engines (`src/lib/engines/`):**
   - **Personal AI Agent & Tool Registry (`ai-agent.ts`, `tool-registry.ts`):** 14-step pipeline with Zod-validated allowlisted tools, 3 autonomy levels (`Manual`, `Assisted`, `Controlled Automatic`), global automation pause, approval queue, and immutable audit logs.
   - **Smart Context Engine (`context-engine.ts`):** Cross-module rules (trip → weather/docs/budget/conflicts; rain → windows/laundry/outdoor; child birthday → gift/budget/calendar; mechanic → pickup/quote/follow-up; low medication → pharmacy/prescriber suggestion) with explicit *why* explanations.
   - **Notification Engine (`notification-engine.ts`):** Central scheduler with recurrence, quiet hours, snooze, priority levels (Emergency, Important, Normal, Information), Friday prayer calendar block rule, and delivery reliability monitor.
   - **Smart Trust Engine (`trust-engine.ts`):** Attaches source, retrieval timestamp, verification status (`Verified`, `Requires confirmation`, `Estimated`, `Cached`, `Unavailable`), and freshness metadata to external results.
   - **International Country Engine (`country-packs.ts`):** Independent country packs (Morocco, United States, France, Spain, UK, Germany, Canada, Saudi Arabia, UAE, etc.) with residence/work/travel separation.
4. **Server & Integration Layer (`src/app/api/`, `src/lib/providers/`):**
   - Provider interfaces for AI, Weather, Travel, Maps, News, Sports, Messaging, Banking, and Billing.
   - Clearly labeled mock providers when credentials are absent; real server routes never leak secrets to client bundles.
