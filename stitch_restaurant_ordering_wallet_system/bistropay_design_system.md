---
name: "BistroPay — Restaurant Ordering & Digital Wallet"
description: "Warm, appetizing, contemporary restaurant ordering and digital wallet design system with terracotta-orange accents, crisp white cards on warm off-white canvas, and tabular financial typography."
---

## Overview

BistroPay is a modern, responsive Restaurant Food Ordering & Digital Wallet System designed to feel appetizing, trustworthy, and effortless for both hungry guests and busy kitchen/restaurant staff. Inspired by contemporary food-tech leaders like DoorDash and Toast, the interface pairs warm culinary hospitality with crisp fintech clarity.

- **Brand Personality:** Warm, appetizing, reliable, and uncluttered.
- **Target Audience:** Restaurant diners browsing menus, managing orders, and paying via digital wallet cards; restaurant owners and staff managing live orders, dishes, and categories.
- **Design Style:** Contemporary Minimalism with warm tactile surfaces—pure white elevated cards (`#FFFFFF`) resting on a warm off-white canvas (`#FAF9F7`), anchored by a vibrant terracotta-orange primary accent (`#EA580C` / `#C2410C` for accessible button fills) and clear semantic status badges.

## Colors

The palette balances warm culinary neutrals with high-contrast semantic accents so food photography pops and financial balances remain immediately scannable.

- **Primary & Terracotta Accent:** Warm terracotta-orange (`#EA580C` for icons, focus rings, and accents; `#C2410C` for filled primary buttons with white text to guarantee WCAG AA 4.5:1 contrast).
- **Canvas & Surfaces:** Warm off-white (`#FAF9F7`) page background with pure white (`#FFFFFF`) cards and subtle `#E5E7EB` hairline borders.
- **Typography Ink:** Deep charcoal (`#18181B`) for primary headings, dish titles, and prices; muted slate (`#64748B`) for descriptions, timestamps, and secondary metadata.
- **Semantic Statuses:** Emerald (`#10B981`) for paid/ready states, soft red (`#EF4444`) for canceled/delete states, amber (`#F59E0B`) for preparing states, and sky blue (`#3B82F6`) for new/arriving states.

```yaml
colors:
  terracotta-accent: "#EA580C"
  success: "#0B835C"
  success-container: "#ECFDF5"
  on-success-container: "#065F46"
  danger: "#D13C3C"
  danger-container: "#FEF2F2"
  on-danger-container: "#991B1B"
  warning: "#9F6707"
  warning-container: "#FFFBEB"
  on-warning-container: "#92400E"
  info: "#3370D5"
  info-container: "#EFF6FF"
  on-info-container: "#1E40AF"
  light:
    primary: "#C2410C"
    on-primary: "#FFFFFF"
    primary-container: "#FFF7ED"
    on-primary-container: "#9A3412"
    secondary: "#18181B"
    on-secondary: "#FFFFFF"
    secondary-container: "#F4F4F5"
    on-secondary-container: "#27272A"
    error: "#DC2626"
    on-error: "#FFFFFF"
    error-container: "#FEF2F2"
    on-error-container: "#991B1B"
    background: "#FAF9F7"
    on-background: "#18181B"
    surface: "#FAF9F7"
    surface-dim: "#F0EEEA"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F5F4F1"
    surface-container: "#F0EEEA"
    surface-container-high: "#E7E5E0"
    surface-container-highest: "#DCD9D2"
    on-surface: "#18181B"
    on-surface-variant: "#64748B"
    outline: "#64748B"
    outline-variant: "#E5E7EB"
    inverse-surface: "#18181B"
    inverse-on-surface: "#FAF9F7"
```

## Typography

A dual-font pairing separates expressive culinary headlines from ultra-legible UI body copy and tabular financial figures:

- **Headings (`Plus Jakarta Sans`):** Geometric yet warm, used for page titles, dish names, modal headers, and KPI numbers.
- **Body & Numbers (`Inter`):** Crisp neutral sans-serif used for descriptions, form inputs, table cells, badges, and prices. All currency amounts, card numbers, balances, order IDs, and timestamps must use `tabular-nums` so columns and totals align cleanly.

```yaml
typography:
  display-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  display-md-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.2px
  headline-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
```

## Layout & Spacing

BistroPay uses a **Fixed-Max-Width Container** (`max-w-7xl`, ~1280px) for customer-facing views (Menu, My Orders, My Cards) and a **Fluid Sidebar + Content Shell** (`240px` left sidebar + fluid main workspace) for the Restaurant Owner / Admin Dashboard.

- **Grid System:** 3-column responsive grid (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`) for dish cards and virtual payment cards, with `24px` (`gap-6`) gutters.
- **Spacing Rhythm:** Built on a strict `4px` / `8px` base unit (`4px`, `8px`, `12px`, `16px`, `24px`, `32px`, `48px`). Internal card padding is `20px–24px`; section spacing is `32px`.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Surfaces rely on **Subtle Hairline Borders + Soft Ambient Shadows** rather than heavy drop shadows or dark outlines:

- **Cards & Modals:** Pure white (`#FFFFFF`) with a `1px` `#E5E7EB` border and soft ambient shadow (`0 1px 3px rgba(24,24,27,0.05), 0 4px 12px rgba(24,24,27,0.03)`). Hovering interactive dish cards gently lifts the shadow without shifting layout.
- **Sticky Navigation & Drawers:** Solid white (`#FFFFFF`) with a crisp `1px` bottom or left `#E5E7EB` border—no glassmorphism blur over food photography.
- **Overlays & Drawers:** Scrim uses `rgba(24, 24, 27, 0.40)` behind centered modals and the right slide-over cart drawer.

## Shapes

Friendly, modern, approachable geometry with two primary corner radii:

- **Cards & Containers (`16px` / `rounded-lg`):** Applied to dish cards, order cards, virtual wallet cards, KPI summary cards, auth cards, and modals.
- **Buttons, Inputs & Selects (`10px` / `rounded-md`):** Applied to all primary/secondary buttons, text inputs, search bars, and dropdowns.
- **Pills & Badges (`9999px` / `rounded-full`):** Applied to category filter pills, status badges (`new`, `preparing`, `ready`, `arriving`, `canceled`), payment badges (`Paid`, `Unpaid`), and cart count indicators.

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 10px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, responsive, and restrained—supporting tactile feedback without delaying ordering workflows:

- **Interactive States:** Buttons, filter pills, and toggle switches transition background and border colors in `120ms ease-out`.
- **Modals & Slide-Over Cart:** The cart drawer and modals enter in `220ms cubic-bezier(0.2, 0, 0, 1)` and exit in `150ms cubic-bezier(0.3, 0, 1, 1)`.
- **Restraint:** Only animate `transform`, `opacity`, and `color`/`background-color`. Never animate layout dimensions (`width`, `height`).

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Friendly, clear, appetizing, and concise. Avoid corporate jargon or robotic system phrasing.
- **Capitalization:** Title Case for main navigation items, page headings, and dish names; Sentence case for descriptions, helper text, and validation messages.
- **Action Labels:** Specific verb-first CTAs (`Add to Cart`, `Place Order`, `Pay with Card`, `Top Up Balance`, `Confirm Payment`, `Cancel Order`).
- **Numbers & Currency:** Always format prices and balances with a leading dollar sign and two decimal places (`$14.50`, `$125.50`) using `tabular-nums`. Mask card numbers as `XXXX XXXX XXXX 5678`. Format order IDs as `#1042`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
