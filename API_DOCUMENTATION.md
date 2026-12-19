# API_DOCUMENTATION.md

All server endpoints run inside Next.js Route Handlers (`src/app/api/**`) with Zod validation and zero client-exposed secrets.

## Endpoints

### `GET /api/health`
Returns service health, storage readiness, and configured provider availability statuses.

### `POST /api/ai/agent`
Executes the structured 14-step AI agent pipeline:
- **Body:** `{ input: string, userId: string, autonomyLevel: 'manual'|'assisted'|'controlled_automatic', automationPaused: boolean, context: { language, assistantName, currency, city, enabledModules } }`
- **Response:** `{ languageDetected, intent, entities, planSteps, toolCalls, requiresConfirmation, explanation, reply, trustStatus, providerUsed, estimatedCostUsd }`
- Never executes unvalidated queries; untrusted external snippets are sanitized.

### `GET /api/providers/status`
Returns all external provider adapters (AI, Weather, Transport/Flights, Maps, News, Sports, Messaging, Banking, Payments) with `availability`, `mode` (`mock` | `live`), `rateLimit`, and `cachePolicy`.

### `POST /api/billing/webhook`
Idempotent billing webhook contract for subscription entitlements (`\$2.00 USD / month`). Rejects duplicate `eventId` deliveries and never accepts raw card numbers.
