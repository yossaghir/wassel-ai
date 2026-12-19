# DESIGN_SYSTEM.md — Dark Emerald Design System

## Official Color Palette

| Token | Hex | Role |
|---|---|---|
| `--bg-primary` | `#090F14` | Primary background |
| `--bg-card` | `#162229` | Card & surface background |
| `--accent-primary` | `#48E5B4` | Primary emerald accent, active states, checkmarks |
| `--bg-selected` | `#103C32` | Selected item & active card tint |
| `--text-primary` | `#FFFFFF` | Primary text |
| `--text-secondary` | `#91A1AB` | Secondary text & metadata |
| `--border-default` | `#304047` | Subtle dividers & card borders |
| `--status-warning` | `#FBBF24` | Warning / Requires confirmation |
| `--status-error` | `#EF4444` | Error / Critical alert |

Light theme and High-Contrast variants preserve semantic tokens and WCAG AA/AAA contrast ratios.

## Typography

- Primary font: `Inter` with system fallbacks and `Noto Sans Arabic` / `Noto Sans` for multilingual & RTL rendering.
- Supports dynamic scaling from `100%` up to `200%` (Large-Text Mode) without clipping or horizontal overflow.

## Official Selection & Completion Pattern

- **Selected / Completed:** Circular emerald checkmark badge (`#48E5B4`), `#103C32` tint, crisp readable text, and explicit accessible state label (`Completed`, `Selected`, `Active`).
- **Unselected / Pending:** Neutral circular outline (`#304047`), `#162229` card background.
- **Forbidden:** `text-decoration: line-through` is strictly forbidden everywhere in the UI.

## Navigation & Layout

- Reference viewport: `390 × 844` (scales down to `320px` and up to tablet/desktop centered shell or responsive layout).
- Safe area padding (`env(safe-area-inset-top)`, `env(safe-area-inset-bottom)`).
- 5 Bottom Tabs: **Home**, **Messages**, **Assistant** (central elevated emerald mic button), **Calendar**, **More**.
- Minimum interactive target size: `48px × 48px`.
- Respects `prefers-reduced-motion` and explicit Reduced Motion toggle.
