# ACCESSIBILITY.md

WASSEL AI targets **WCAG 2.2 AA** compliance and is engineered so blind, low-vision, motor-impaired, and neurodivergent users can navigate every screen without visual-only interactions.

## Built-in Accessibility Modes (Free for All Users)

1. **Standard Mode** — Dark Emerald defaults, semantic headings, keyboard & screen-reader support.
2. **Low-Vision Mode** — High-visibility focus rings, elevated contrast borders, 125% base scale.
3. **Full Voice Mode** — Prominent voice capture triggers, Speech-to-Text (when browser supported) and Text-to-Speech readout controls (`aria-live="polite"` announcements + Web Speech API synthesis).
4. **High-Contrast Mode** — Pure `#000000` / `#FFFFFF` / `#48E5B4` high-contrast borders and maximum luminance separation.
5. **Large-Text Mode** — Scales typography up to `200%` with reflowing flex/grid layouts to avoid truncation.

## Engineering Requirements

- Every interactive control has an accessible `aria-label` or visible label and `min-height: 48px; min-width: 48px`.
- Semantic landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`) and heading hierarchy (`h1` → `h2` → `h3`).
- Screen reader live region (`aria-live="polite"` / `"assertive"`) announces state changes (task completed, reminder snoozed, offline state changed, AI action pending confirmation).
- Full RTL (`dir="rtl"`) and LTR (`dir="ltr"`) support for Arabic, Moroccan Darija (Arabic script), and Urdu.
- Reduced-motion mode disables non-essential transitions.
- Zero strikethrough text; completion status is communicated via icon + text + `aria-checked`/`aria-pressed`.
- Camera/AI visual aids explicitly include disclaimers that they never replace professional mobility aids.
