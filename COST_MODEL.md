# COST_MODEL.md

## Official Subscription Pricing

- **Price:** **\$2.00 USD / month** (locked; cannot be changed without explicit owner approval).
- **Annual Plan:** Undecided.
- **Accessibility Guarantee:** All accessibility modes and voice/screen-reader features are included at no extra cost.

## Cost Control Architecture

1. **Deterministic-First Execution:**
   - Local rule-based intent parsing, CRUD operations, budget math, calendar conflict detection, and Smart Context rules run deterministically on-device (`\$0.00` AI cost).
2. **Tiered AI Model Routing (when cloud AI is connected):**
   - Classification & simple entity extraction → lightweight low-cost tier.
   - Complex multi-step reasoning / document synthesis → capable tier only when justified.
3. **Telemetry & Budget Caps:**
   - `usage_records` tracks local & API token counts, request counts, and estimated provider USD cost per user.
   - Admin Center surfaces estimated monthly gross margin after payment processing fees, infrastructure, and AI costs.
4. **Shared Public Cache:**
   - Weather, country pack metadata, and public holiday calendars are cache-eligible where provider licenses permit, reducing redundant API calls.
5. **Disabled Modules = Zero Cost:**
   - Disabled modules do not schedule notifications, poll APIs, or allocate background sync work.
