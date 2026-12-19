# WASSEL AI

**ONE ASSISTANT. YOUR ENTIRE LIFE.**

WASSEL AI is a mobile-first, offline-capable personal life operating system built to help users **Observe, Understand, Organize, Anticipate, Protect, Act, and Learn** — while keeping the user firmly in control.

## Architecture & Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript (strict)
- **Styling:** Tailwind CSS v4 with the official **Dark Emerald** design system (plus high-contrast and light theme variants)
- **Local Persistence:** IndexedDB (`idb`) with offline-first synchronization queue & idempotency keys
- **Offline Runtime:** Service Worker (`public/sw.js`) and Web App Manifest (`public/manifest.webmanifest`)
- **Validation:** Zod schemas for all forms, API payloads, and AI agent tool calls
- **Testing:** Vitest, React Testing Library, `fake-indexeddb`

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in a mobile viewport (`390 × 844` recommended).

## Verification Commands

```bash
npm run typecheck
npm run test
npm run build
```

## Core Principles

- **Privacy by Design:** Zero API keys in client bundles, user-scoped data isolation, no sale of personal data, no ads.
- **Accessibility First:** WCAG 2.2 AA aligned, RTL/LTR support, screen-reader landmarks, large text up to 200%, high-contrast mode, reduced-motion mode, and zero strikethroughs on completed/selected items.
- **Subscription:** \$2 USD / month (annual pricing undecided). Accessibility features are always included.
- **Smart Trust:** External data always declares its source, retrieval time, and verification status (`Verified`, `Requires confirmation`, `Estimated`, `Cached`, `Unavailable`).

---
© 2026 WASSEL AI. All rights reserved.
