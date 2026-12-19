# CHANGELOG.md

## [0.1.0] — 2026-12-19

### Added
- Initialized WASSEL AI mobile-first Next.js 15 + React 19 + TypeScript + Tailwind CSS PWA architecture.
- Authored full project documentation suite (14 documents).
- Implemented Dark Emerald design system, RTL/LTR multilingual support (16 languages), and 5 accessibility modes.
- Built IndexedDB persistence layer (`idb`), persistent offline sync queue, Service Worker (`public/sw.js`), and Web App Manifest.
- Implemented accessible 10-step onboarding, optional Demo Mode (Nour / Tangier / French / MAD / Sara / Lina / Simba), and 3 interface modes (Simple, Intelligent, Expert).
- Implemented core modules: Context-aware Home Dashboard, Smart Action Center, Tasks, Reminders, Calendar (conflict + Friday prayer rules), Personal Finance, Family & Pet profiles, Health/Medications, Garage, Travel, Weather, Reading, Sport, News, Documents, Privacy Center, Subscription (\$2/mo), and Admin Center.
- Implemented Personal AI Agent with allowlisted Zod tool registry, 3 autonomy levels, approval queue, Smart Context Engine, Smart Trust Engine, and Country Packs.
- Added `Dockerfile`, `.dockerignore`, and `DEPLOYMENT_AI_STUDIO.md` for Google AI Studio / Cloud Run hosting.
- Added static export pipeline (`npm run build:pages`, `scripts/build-pages.mjs`, `.github/workflows/deploy-pages.yml`, `public/.nojekyll`, and `DEPLOYMENT_GITHUB_PAGES.md`) for GitHub Pages hosting.
- Refined modern mobile consumer UI (removed generic AI sparkles/JSON clutter), added full category grid cards & localized labels, and implemented dual-engine live microphone capture (`getUserMedia` audio meter + `SpeechRecognition` + `MediaRecorder` fallback + visible permission/error notices) wired directly to the bottom navigation mic button.
