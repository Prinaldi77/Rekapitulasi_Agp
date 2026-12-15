# DESIGN.md — AGP IV 2027 (SMKN 1 Soreang)

## Direction
**West Java Scout Championship Identity** derived directly from the official *Brand Guidelines AGP IV 2027* (SMKN 1 Soreang, Gugus Depan 04.105–04.106). Replaces generic dark SaaS/terminal chrome with the real materials of the event: regal deep navy banners, sweeping tri-color championship ribbons, oversized subtle Maung & Kujang watermarks, geometric Poppins typography, and crisp paper-white sections for scannable regulations and schedules.

## Color System (60 / 30 / 10)
| Role | Token | Hex | Usage |
|---|---|---|---|
| Deep Navy Ground | `--agp-navy` | `#0B1930` | Hero, header, footer, official arena scoreboard canvas |
| Recessed Navy | `--agp-navy-deep` | `#071121` | Stat bands, table headers, input wells on dark |
| Elevated Navy Surface | `--agp-navy-surface` | `#112340` | Highlighted dark panels and admin cards |
| Navy Hairline | `--agp-navy-border` | `#1E3A63` | Structural rules and subtle dividers on dark |
| Editorial Paper | `--agp-paper` | `#F6F7FA` | Alternating light editorial bands (Layanan, FAQ & Kontak) |
| Pure White | `--agp-white` | `#FFFFFF` | Primary text on dark, clean light editorial sections (3 Periode) |
| Golden Amber (Action) | `--agp-amber` | `#E89B00` | Primary CTAs, active tabs, champion callouts (paired with `#0B1930` text) |
| Crimson Red (Signal) | `--agp-red` | `#D61A13` | Tri-color ribbon wave, Periode I marker, penalty/danger cues |
| Forest Green (Signal) | `--agp-green` | `#09540C` | Tri-color ribbon wave, Periode II marker, confirmed status |

## Typography
- **Primary & Display (`--font-sans`)**: `Poppins` (400, 500, 600, 700, 800, 900) via `next/font/google`, matching *Brand Guidelines* page 9.
- **Tabular Numeric (`--font-mono`)**: `JetBrains Mono` reserved strictly for live countdown clocks, score columns, participant bib numbers (`A-01`), and bank account digits (`tabular-nums`). Never used for decorative eyebrow labels.
- **Heading Rule**: Clear sentence-case or title-case hierarchy without trailing periods, without one-word painted highlight clichés, and without uppercase tracked eyebrow chrome on every section.

## Signature Motifs
1. **Maung & Kujang Watermark**: Large low-opacity (`/images/agp-iv-2027-mark-white.png`, ~5% opacity) placed asymmetrically behind dark hero/banner zones, referencing the official AGP IV jersey and Juklak folder cover.
2. **Sweeping Tri-Color Ribbon Wave**: Vector curves combining `#D61A13`, `#E89B00`, and `#09540C` anchored at section corners, referencing the official stage backdrop and ID card lanyard.
3. **Alternating Rhythm**: Dark Navy (`#0B1930`) Hero & Fact Strip -> Light Editorial (`#F6F7FA` / `#FFFFFF`) Services & 3 Periods -> Dark Navy Timeline -> Light Contacts & FAQ -> Deep Navy Footer.

## Motion & Accessibility
- Respect `prefers-reduced-motion` globally.
- Clear `:focus-visible` outline (`2px solid #E89B00`, `outline-offset: 2px`) on all interactive controls.
- Maintain WCAG AA (>= 4.5:1) text contrast on both dark (`#0B1930` / `#C8D6EA` / `#FFFFFF`) and light (`#F6F7FA` / `#0B1930` / `#3B4D6B`) grounds.
