# Hosting WASSEL AI in Google AI Studio & Cloud Run

Google AI Studio (`https://aistudio.google.com`) cannot be pushed to directly from an unauthenticated local shell, and publishing a public app requires your Google account approval. This repository is prepared for both **Google AI Studio Build Mode (Import from GitHub)** and **Google Cloud Run** (the managed backend AI Studio uses to host web apps).

---

## Option 1 — Host via Google AI Studio (Build Mode → Cloud Run)

1. **Push this project to GitHub** (private or public repository):
   ```bash
   git remote add origin https://github.com/<YOUR_USERNAME>/wassel-ai.git
   git push -u origin main
   ```
2. **Import into Google AI Studio**:
   - Open [Google AI Studio](https://aistudio.google.com) and switch to **Build** mode.
   - Click the **`+`** button in the prompt bar and select **Import from GitHub**.
   - Choose your `wassel-ai` repository.
3. **Configure Server Secrets (Optional for Live AI)**:
   - In AI Studio / Cloud Run environment variables, set `GEMINI_API_KEY` (never use `NEXT_PUBLIC_` for API keys).
4. **Publish**:
   - Click **Publish / Deploy to Cloud Run** inside AI Studio to receive a live hosted URL.

---

## Option 2 — Deploy Directly to Google Cloud Run (CLI)

If you have the Google Cloud CLI (`gcloud`) installed and authenticated:

```bash
gcloud run deploy wassel-ai --source . --port 8080 --allow-unauthenticated
```

Or build with the included `Dockerfile` (`next build` + `next start` on port `8080`).
