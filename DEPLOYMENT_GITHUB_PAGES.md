# Hosting WASSEL AI on GitHub Pages

WASSEL AI is ready for static hosting on **GitHub Pages**. Because the core application (IndexedDB offline persistence, AI deterministic planner, Finance Engine, Calendar, Smart Context Engine, and PWA shell) runs locally in the browser, the static export works cleanly on GitHub Pages.

> [!NOTE]
> GitHub Pages is a static host and does not run server-side API routes (`/api/ai/agent`, `/api/billing/webhook`). Those endpoints remain in `src/app/api/` for Node/Cloud Run deployments and are excluded automatically during `npm run build:pages`.

## Steps to Publish on GitHub Pages

1. **Create a GitHub repository** (e.g., `wassel-ai`) and push `main`:
   ```bash
   git remote add origin https://github.com/<YOUR_USERNAME>/wassel-ai.git
   git push -u origin main
   ```
2. **Enable GitHub Pages via GitHub Actions:**
   - Open your repository on GitHub → **Settings** → **Pages**.
   - Under **Build and deployment → Source**, select **GitHub Actions**.
3. **Automatic Deployment:**
   - Every push to `main` (or manual run via **Actions → Deploy WASSEL AI to GitHub Pages**) runs `npm run build:pages` and deploys `./out` automatically with the correct subpath (`NEXT_PUBLIC_BASE_PATH`) and `.nojekyll`.

## Local Preview of the Static Export

```bash
npm run build:pages
npx serve out
```
