# Ephemeris — Product & Engineering Plan

Working title: **Ephemeris** (an ephemeris is the table of planetary positions every astrologer works from). The name lives in one place, `src/lib/site.ts`, so renaming is a one-line change.

## 1. Product

**One-liner:** Birth-chart readings and daily transit guidance that show their working — every sentence traces back to a real planetary position.

**Who it's for:** Curious-to-committed astrology users (25–40) who are tired of generic sun-sign horoscopes but find professional readings expensive and opaque.

**Principles**
1. *Show the working.* Every interpretation links to the placement, house and aspect it comes from.
2. *Reflection, not prediction.* Language frames astrology as a lens for self-reflection. No health, money or relationship "fate" claims.
3. *Accurate first.* Correct time zones (historical, incl. DST), correct house systems, correct retrograde states. A wrong rising sign kills trust.
4. *Calm product.* No countdown timers, no fear-based push notifications.

**MVP scope**
| Area | In MVP | Later |
|---|---|---|
| Landing + SEO sign/placement pages | ✅ | |
| Auth (email magic link + Google) | ✅ | Apple |
| Birth profile (date, time, place, time-unknown mode) | ✅ | Multiple profiles |
| Natal chart (wheel + table, aspects) | ✅ | Composite, progressed |
| Daily transits to your chart | ✅ | Push / email digest |
| Chart-grounded AI reading ("Ask your chart") | ✅ (quota'd) | Voice, journaling prompts |
| Compatibility (synastry) | | ✅ v1.1 |
| Billing (Free / Plus) | ✅ | Annual, gifting |

## 2. Information architecture

```
/                       Landing
/pricing                Plans
/signs/[sign]           Static SEO pages (12) — generated at build
/placements/[body]/[sign]  Static SEO pages (e.g. Moon in Scorpio)
/login · /signup        Auth
/app                    Authenticated shell
  /app/chart            Natal wheel, placements table, aspect grid
  /app/today            Transits to natal, moon phase, one focus theme
  /app/ask              Conversational reading grounded in chart data
  /app/profile          Birth details, house system, units
  /app/billing          Stripe customer portal
/legal/{privacy,terms}
```

## 3. Stack

| Concern | Choice | Why |
|---|---|---|
| Framework | **Next.js 16, App Router, React 19, TypeScript strict** | RSC for content pages, route handlers + server actions for the app |
| Styling | **Tailwind CSS v4** (CSS-first `@theme`) | Tokens live in `globals.css`, no config file |
| Components | **shadcn/ui** (`base-nova` style, Base UI primitives) | Owned source, accessible primitives, tokens map 1:1 |
| Icons | lucide-react | Already wired by shadcn |
| Fonts | Fraunces (display) + Geist (UI) via `next/font` | Self-hosted, no layout shift |
| DB | **Postgres (Neon) + Drizzle ORM** | Typed schema, cheap serverless Postgres |
| Auth | **Better Auth** | Self-hosted, Drizzle adapter, magic link + OAuth |
| Validation | **Zod** at every boundary (forms, route handlers, env) | One schema → types + runtime checks |
| Forms | react-hook-form + Zod resolver, shadcn `Field` | |
| Server state | Server Components + `use cache`; TanStack Query only for client-driven views (Ask) | |
| Ephemeris | See §4 | Licensing matters |
| Geocoding + TZ | Place search via Mapbox/Geoapify → IANA tz via `tz-lookup`; wall-clock → UTC via `Temporal`/`@js-temporal/polyfill` | Historic DST correctness |
| AI readings | **Claude API** (Sonnet tier), structured chart JSON in, constrained prose out | Grounded, no hallucinated placements |
| Billing | Stripe Checkout + Customer Portal + webhooks | |
| Email | Resend | Magic links, receipts |
| Observability | Sentry + Vercel Analytics, PostHog (cookieless) | |
| Testing | Vitest (calc + units), Playwright (e2e + a11y via axe) | |
| Hosting | Vercel + Neon; env validated with `@t3-oss/env-nextjs` | |

## 4. Astrology engine (the part that must be right)

- Isolated package-style module: `src/lib/astro/` — **pure TypeScript, no React, no I/O**. Input: `{ utc: Date, lat, lon }`. Output: typed `Chart` object.
- **Licensing decision (needs a call before build):** Swiss Ephemeris is AGPL (or paid commercial licence). For a closed SaaS either buy the licence or use **`astronomy-engine`** (MIT, ~1 arcminute accuracy, ample for astrology) for bodies and implement houses (Whole Sign, Placidus, Equal) ourselves. *Recommendation: astronomy-engine + own houses.*
- Bodies: Sun–Pluto, Chiron, Mean/True Node, Lilith. Retrograde detected from longitudinal speed.
- Aspects: conjunction, sextile, square, trine, opposition, with orb table per body class.
- Unknown birth time → no houses/rising, Moon shown as a range. UI must say so.
- **Test oracle:** snapshot against published charts of known public figures with documented birth times (Rodden AA) and tolerance ≤ 0.05°.
- AI never computes positions. It receives the computed `Chart` JSON and may only cite what's in it.

## 5. Data model (Drizzle)

`user` · `session` · `account` (Better Auth) · `profile` (user_id, name, birth_utc, birth_local, tz, lat, lon, place_label, time_known, house_system) · `chart_cache` (profile_id, engine_version, json) · `reading` (profile_id, kind, prompt_hash, body, model, created_at) · `subscription` (user_id, stripe ids, status, period_end) · `usage` (user_id, period, ask_count).

Birth data is personal data: encrypted at rest at the provider, excluded from analytics events, deletable in one click (hard delete cascade).

## 6. Frontend architecture

```
src/
  app/
    (marketing)/page.tsx, pricing/, signs/, placements/
    (app)/app/...            auth-gated layout
    api/                     webhooks (stripe), ask (streaming)
  components/
    ui/                      shadcn primitives (generated)
    landing/                 section components, one per section
    chart/                   NatalWheel (SVG), PlacementTable, AspectGrid
  lib/
    astro/                   engine (pure)
    site.ts                  name, nav, copy constants
    env.ts  db/  auth.ts  utils.ts
```
Conventions: Server Components by default; `"use client"` only for interaction leaves. No barrel files. One component per file, named exports. Copy lives next to the section that uses it until a second consumer appears.

## 7. Design system

**Direction:** warm, editorial, quiet. Printed-almanac feeling rather than neon-galaxy. No stock star-field gradients, no glassmorphism, no emoji sparkles.

**One bold moment:** the hero's night panel, a three.js geocentric sky (React Three Fiber + drei) with every planet at its real ecliptic longitude from `astronomy-engine`. Birth-date input, drag to turn, hover for a ray to the sign, scrub or play through a year. Everything else stays quiet; motion elsewhere only answers user actions (feature tabs, citation chips, moon calendar, logo dot that tracks the cursor).

**Base palette (hex):** Parchment `#F3ECDF` · Sand `#E6DAC4` · Ink `#221A33` · Violet `#5B3BB5` · Lilac `#E4DCF5` · Night `#1B1433`. OKLCH equivalents below are the source of truth.

**Avoided on purpose:** accent-coloured words in headlines, labels above every heading, arrows on buttons, identical card grids, decorative gradients and glows.

**Agent skills:** project-scoped copies of Meng To's skills (MIT) live in `.claude/skills/` (`no-ai-design-slop`, `audit-ai-design-slop`, `landing-page`, `pricing-page`, `threejs`, `add-mouse-driven-orbit`, `staggered-word-reveal`, `clean-minimal-beige-light-mode`). They are excluded from ESLint.

**Colour (OKLCH, defined as CSS variables, mapped to shadcn tokens)**
| Role | Token | Value | Use |
|---|---|---|---|
| Background | `--background` | `oklch(0.965 0.014 82)` | Page — warm beige/parchment |
| Surface | `--card` | `oklch(0.985 0.008 85)` | Cards, raised |
| Secondary | `--secondary` | `oklch(0.925 0.025 78)` | Sand panels, chips |
| Ink | `--foreground` | `oklch(0.22 0.045 292)` | Text — violet-tinted near-black, never pure black |
| Primary | `--primary` | `oklch(0.46 0.185 293)` | Deep violet — CTAs, links, chart accents |
| Primary tint | `--accent` | `oklch(0.93 0.04 300)` | Hover/selected, soft violet wash |
| Night | `--night` | `oklch(0.2 0.07 293)` | One dark band per page for rhythm |
| Gold | `--gold` | `oklch(0.74 0.11 82)` | Hairline details only (≤ 2% of surface) |

Contrast: ink on background ≈ 14:1, primary-foreground on primary ≥ 7:1, muted text ≥ 4.5:1 (checked, not assumed).

**Type:** Fraunces for headings (soft optical size, tight tracking), Geist for UI and body, 16–18px body, fluid `clamp()` headings. **Shape:** 12px radius cards, 999px pills only for badges. **Motion:** one slow ambient rotation on the chart wheel, 150–250ms transitions elsewhere, everything disabled under `prefers-reduced-motion`.

## 8. Non-functional targets
- Lighthouse ≥ 95 performance / 100 accessibility on landing; LCP < 2s on 4G.
- Landing ships ≤ ~1 client component per interactive leaf; hero chart is server-rendered SVG, zero JS.
- WCAG 2.2 AA: focus rings, keyboard navigation, semantic landmarks, SVGs with `role="img"` + labels.
- Privacy: GDPR/CCPA deletion + export, no third-party trackers before consent.

## 9. Phases
1. **Foundation (done in this commit):** Next 16, Tailwind v4, shadcn, tokens, fonts, landing page.
2. **Engine:** `lib/astro` + test oracle, geocoding/tz pipeline.
3. **Auth + profile:** Better Auth, Drizzle schema, birth-details form.
4. **Chart + Today:** NatalWheel (reuse hero SVG logic), placements, transits.
5. **Ask your chart:** streaming route, grounding schema, quotas.
6. **Billing + launch:** Stripe, legal pages, SEO sign/placement pages, analytics, a11y/perf pass.

## 10. Open decisions
1. Ephemeris licence vs `astronomy-engine` (see §4).
2. Final product name and domain.
3. Pricing: indicative Free / Plus $7 per month on the landing page.
4. Tropical vs sidereal default (plan assumes tropical, sidereal as a profile setting).
