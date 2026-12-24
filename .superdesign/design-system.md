# Fruit-Pack Design System — "Orchard" (fresh look for the mobile app AND the admin dashboard)

## Product context
Fruit-Pack is a fresh-produce ordering and delivery platform (South Africa, currency is Rand, shown `R123.45`).
- **Customers** order fruit and veg in a mobile app and follow the delivery live.
- **Drivers** use the same app: they claim an order, collect the goods from one or more **suppliers**, then deliver to the customer, confirming with a 5-digit delivery code.
- **Admins** use a web dashboard to manage products, suppliers (with pickup locations), drivers, orders, driver pay (per delivery), and to watch **live deliveries** on a map.

Key jobs to be done: customer "when will my order arrive?"; driver "where do I go next and what do I collect?"; admin "which deliveries are in progress, where are they, who is late?".

## Brand personality
Fresh, warm, trustworthy, calm. Orchard greens with a juicy citrus accent on a warm cream canvas. Friendly but operational: data-dense screens must stay quiet and readable. Not corporate blue, not neon.

## Color tokens (light)
- Canvas `#FAF7F0` (page background, warm cream). Surface `#FFFFFF`. Surface-2 `#F4F0E6` (inset areas, table headers).
- Ink `#15221B` (primary text), Ink-2 `#4B5A51`, Ink-3 `#7F8B83` (captions).
- Line `#E9E3D3` (hairlines, card borders), Line-strong `#D8D0BC`.
- **Primary — Orchard green** `#1E7B4F`, hover `#176540`, soft `#E2F1E8`, deep `#0E3B27` (dark hero panels, admin sidebar).
- **Accent — Citrus** `#FF8A1F`, soft `#FFEFD9`, text-on-soft `#9A4A00` (pickup stops, "collecting", highlights).
- **Berry** `#E0475B`, soft `#FDE7EA` (drop-off / destination, errors, out-of-date warnings).
- Info `#2F7DD1`, soft `#E4EFFB`.
- Status mapping: pending = Ink-3 on Surface-2; collecting/pickup = Citrus; on the way = Primary; delivered = Primary solid; stale/late/error = Berry.
## Color tokens (dark, admin only)
Canvas `#0F1713`, Surface `#16211B`, Surface-2 `#1C2A23`, Line `#27372E`, Ink `#EEF3EF`, Ink-2 `#AAB9B0`; Primary on dark `#4CC38A`; Citrus `#FFA24D`; Berry `#FF7A8A`.

## Typography
Font: **Inter** only (system sans fallback). Use tabular numerals for times, distances and money.
Scale: Display 32/36 weight 800 (ETA numbers) · H1 24/30 weight 800 · H2 18/24 weight 700 · Body 15/22 weight 400-500 · Small 13/18 · Caption 12/16 weight 600 uppercase-free. Letter-spacing -0.02em on Display/H1.

## Shape, spacing, depth
- Radius: 12 (inputs, chips-square), 16 (cards), 24 (hero panels, bottom sheets), 999 (pills, progress).
- 4pt spacing grid; card padding 16-20; list gap 12.
- Shadow (cards): `0 1px 2px rgba(60,45,10,.06), 0 8px 24px -8px rgba(60,45,10,.12)`. Borders are 1px Line.
- Focus ring: 3px Primary at 25% opacity.

## Core components
- **Card**: Surface, 1px Line, radius 16, soft shadow.
- **Chip / status pill**: radius 999, 12px weight 600, soft background + strong text, optional 6px dot.
- **Button**: primary = solid Primary, white 15px/700 text, radius 12, height 44-48; secondary = Surface with Line-strong border; destructive = Berry.
- **Progress track**: 8px tall pill, Line background, fill = Primary (gradient to `#2FA36B`), animates width 300ms ease-out. Often paired with "2 of 3 stops" caption.
- **Stop timeline**: vertical list; each stop has a numbered circle (done = Primary check, current = Citrus ring, upcoming = Line), a connector line between stops, title, address, items, and a right-aligned time-to-arrive.
- **ETA hero**: deep green (`#0E3B27`) panel, radius 24, white Display ETA ("12 min") + clock arrival time ("arrives 14:32") in Citrus, small caption "Estimate".
- **Map overlays**: floating white cards with the soft shadow over the map; driver marker = Primary circle with white ring and a gentle pulse; pickup marker = Citrus; drop-off marker = Berry; completed stops grey.
- **Tables (admin)**: Surface-2 header, 13px Ink-2 header text, 56px rows, hairline separators.
- **Admin shell**: left sidebar in deep green `#0E3B27` with cream text, active item = Citrus pill with deep text; header on Canvas with search, theme toggle, notifications and user menu; content max-width 1536px.
- **Mobile shell**: Canvas background, bottom tab bar (white, top hairline, active tab = Primary icon + label with soft Primary pill), safe-area aware, 16px page gutters.

## Motion
150-250ms ease-out for hover/press; progress fills 300ms; live driver marker pulses (scale 1 -> 1.8, fade, 2s loop); lists fade/slide 8px on first render. Respect reduced motion.

## Rules
- Use ONLY these fonts, colors, radii, shadows and component styles. Do not introduce other colors or fonts.
- Always keep the real data on screen: order numbers, customer, driver, stops with items, distances, ETAs, "location updated N min ago".
- Estimates must be labelled as estimates (they are straight-line based).
- Accessible contrast (4.5:1 text), 44px minimum touch targets on mobile, never rely on color alone for status.
