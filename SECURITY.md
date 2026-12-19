# SECURITY.md

## Security & Privacy Architecture

1. **Privacy by Design & Least Privilege:**
   - Local-first IndexedDB storage scopes every record to `userId`.
   - Zero third-party ad trackers, zero data resale, zero use of health/family/financial records for advertising.
2. **No Client-Side Secrets:**
   - External AI, weather, flight, or payment keys are strictly server-side (`process.env.*` in Next.js Route Handlers only) and never bundled into `NEXT_PUBLIC_*` variables.
3. **Prompt Injection Defense:**
   - The AI agent validates all tool arguments with Zod schemas.
   - Untrusted external text (emails, scraped pages, uploaded documents) is marked untrusted and cannot execute system actions or override user approval gates.
4. **Human-in-the-Loop Controls:**
   - Autonomy levels (`Manual`, `Assisted`, `Controlled Automatic`) + Global Automation Pause switch.
   - High-risk categories (messages, financial transactions, deletions, medical reminders/changes, sharing) always generate an `approval_request` requiring explicit user confirmation.
5. **Auditability & User Control:**
   - Every AI action and permission grant writes an immutable entry to `audit_logs`.
   - Built-in JSON **Data Export** and explicit **Permanent Account Deletion** workflows.
6. **PWA & Browser Reality:**
   - Browser IndexedDB relies on OS/browser storage isolation; sensitive vault entries can use Web Crypto API (`AES-GCM`) client-side encryption when a user passphrase is configured. No false claims of hardware Keystore are made in the browser PWA.
