# TEST_PLAN.md

## Release Quality Gate

Automated tests run via `npm run test` (Vitest + React Testing Library + `fake-indexeddb`) and static verification via `npm run typecheck` and `npm run build`.

### Test Suites
1. **Persistence & Sync Queue (`src/__tests__/db.test.ts`):**
   - CRUD isolation per `userId`, soft-delete & permanent deletion, sync queue idempotency keys, JSON export integrity, and Demo dataset separation.
2. **Financial & Domain Logic (`src/__tests__/finance-and-calendar.test.ts`):**
   - Transfers excluded from income totals, multi-currency budget calculations, Demo budget (6,500 MAD / 375 MAD spent), calendar conflict detection, and Friday prayer 30-min-before / 90-min-after block rule.
3. **AI Agent & Safety (`src/__tests__/ai-agent.test.ts`):**
   - Natural language intent parsing (French, English, Darija/Arabic), Zod schema validation, allowlisted tool execution, prompt-injection rejection, Manual/Assisted/Controlled Automatic approval gates, global pause behavior, and audit logging.
4. **Smart Context & Notifications (`src/__tests__/engines.test.ts`):**
   - Trip, rain, child birthday, mechanic, and low-medication context rules with human-readable *why* explanations; quiet hours, snooze, duplicate prevention, and reliability monitor checks.
5. **Accessibility & UI (`src/__tests__/ui-accessibility.test.tsx`):**
   - Zero `line-through` classes on completed tasks, ARIA selection states, RTL switching, 5-tab navigation landmarks, and Smart Action Center complete/postpone/undo workflows.

*All test results reported in `PROJECT_STATUS.md` reflect actual executed runs only.*
