# Ephemeris: Product Requirements Document (PRD)

| | |
|---|---|
| **Product** | Ephemeris (working title) |
| **Document owner** | Product |
| **Status** | Draft v1.0, for review |
| **Last updated** | 27 November 2026 |
| **Companion docs** | [FRD.md](FRD.md) (functional detail), [../PLAN.md](../PLAN.md) (engineering plan) |

---

## 1. Summary

Ephemeris is a web app that calculates a person's birth chart from their birth date, time and place, and explains it in plain language. Every sentence of a reading cites the planet, sign, house or aspect it comes from, so readers can check the reasoning instead of taking it on faith.

The first release is a marketing site with a working "birth sky" demo: visitors enter a birth date and see where every planet was that day. It is live in this repository. The product behind it (accounts, full charts, daily guidance and chart-grounded questions) is specified here and in the FRD.

## 2. Problem

People interested in astrology have two common options, and both leave a gap.

1. **Sun-sign horoscopes** are free and everywhere, but they are written for one-twelfth of the population at once. Readers learn quickly that they could fit anyone.
2. **Professional readings and chart software** are specific, but expensive, jargon-heavy, or both. Desktop chart tools assume the user already reads chart notation.

Between those sits a large group who know their Sun sign, have heard of their Moon and Rising, and want something personal and understandable that doesn't ask them to switch off their judgment.

## 3. Target users

| Persona | Who they are | What they want | What puts them off |
|---|---|---|---|
| **The curious reader** (primary) | 22–40, reads horoscopes casually, knows their Sun sign | A reading that feels personal, explained without jargon | Vague copy, paywalls before any value, fortune-telling tone |
| **The returning learner** | Has used chart apps, knows some placements | To understand *why* a reading says what it says; daily guidance tied to their chart | Generic content, inaccurate rising signs, notification spam |
| **The skeptical friend** | Arrives through a shared link | To see what the fuss is about in under a minute | Being asked for an email before seeing anything |

## 4. Goals and non-goals

### Goals

| # | Goal | How we'll know |
|---|---|---|
| G1 | Show value before asking for anything | A visitor sees a real result (their birth sky) with no sign-up |
| G2 | Earn trust through visible reasoning | Every reading sentence carries at least one source citation |
| G3 | Be astronomically correct | Computed positions agree with a reference ephemeris to within 0.05° |
| G4 | Convert interest into an account | Birth-sky users who go on to create an account (target in §8) |
| G5 | Build a sustainable paid tier | Free-to-Plus conversion (target in §8) |

### Non-goals (this year)

- Predictions about health, money, legal matters or specific life events.
- A social network, friend feeds or public profiles.
- Human astrologer marketplace or live consultations.
- Native mobile apps (the web app must work well on phones instead).
- Vedic/Jyotish interpretation systems beyond a sidereal zodiac setting.

## 5. Product principles

1. **Show the working.** Interpretations link to the placement they rest on.
2. **Reflection, not prediction.** Astrology is framed as a reflective tradition, and the product says so plainly (see the FAQ "Is astrology scientific?").
3. **Accurate first.** Historical time zones, daylight saving and house maths are done properly; when data is missing (no birth time), the product says what it can't know instead of guessing.
4. **Calm by default.** No countdowns, no fear-based notifications, one focus theme per day.
5. **Private by default.** Birth data is personal data: kept out of analytics and deletable in one action.

## 6. Scope and release plan

| Phase | Name | Contents | Status |
|---|---|---|---|
| 0 | **Landing and birth-sky demo** | Marketing page; interactive 3D sky with real planet positions for any date 1800–2100; feature tour with live moon calendar; pricing (indicative); FAQ | **Built** |
| 1 | **Engine** | Chart calculation module (planets, nodes, houses, aspects), birthplace search, historical time-zone resolution, accuracy test suite | Planned |
| 2 | **Accounts and profile** | Sign-up (email link, Google), birth profile with "time unknown" mode, settings | Planned |
| 3 | **Chart and Today** | Natal chart (wheel, placements, aspects); daily transits against the natal chart | Planned |
| 4 | **Ask your chart** | Conversational readings grounded in computed chart data, with citations and monthly quotas | Planned |
| 5 | **Billing and launch** | Plus subscription, account deletion/export, legal pages, SEO sign and placement pages | Planned |
| Later | Compatibility | Two-chart comparison (synastry) | Backlog |

## 7. Key user journeys

1. **First visit to birth sky (Phase 0, built).** Visitor lands, enters a birth date (time optional) and sees the planets move to that day. A sentence confirms Sun and Moon signs. If the Moon changed sign that day and no time was given, both possible signs are shown. Visitor can scrub ±1 year, hover planets and compare plans.
2. **Birth sky to account (Phase 2).** From the birth-sky result, the visitor adds birth time and place and creates an account; their profile is pre-filled from what they already entered.
3. **Reading the chart (Phase 3).** User opens their chart, reads their big three, explores placements; every interpretation shows its sources.
4. **Daily return (Phase 3).** User opens Today and sees the most exact transits to their chart, with one focus theme.
5. **Asking a question (Phase 4).** User asks a follow-up ("Why do I need so much time alone?"); the answer cites placements from their computed chart only.
6. **Upgrade (Phase 5).** User hits the Free question quota or wants the full daily report, compares plans, subscribes.
7. **Leaving (Phase 5).** User deletes their account; all birth data and readings are removed.

## 8. Success metrics

Targets are proposals for the first 90 days after public launch and should be revisited once baseline data exists.

| Metric | Definition | Proposed target |
|---|---|---|
| Birth-sky activation | Landing visitors who submit a birth date | ≥ 25% |
| Account conversion | Birth-sky users who create an account within 7 days | ≥ 15% |
| Chart completion | New accounts that save a birth time and place | ≥ 70% |
| Week-4 retention | Accounts active in week 4 | ≥ 25% |
| Free → Plus | Active accounts on Plus at day 60 | ≥ 4% |
| Citation coverage | Reading sentences with ≥ 1 valid source citation | 100% (hard requirement) |
| Accuracy | Positions within 0.05° of reference charts in the test suite | 100% of test cases |
| Landing performance | Lighthouse performance / accessibility on mobile | ≥ 90 / 100 |

## 9. Monetisation

Indicative pricing, as shown on the landing page; to be validated before launch.

| Plan | Price | Includes |
|---|---|---|
| Free | $0 | Natal chart, placements and aspects; big three explained; today's top transit; 3 chart questions a month |
| Plus | $7 per month | Everything in Free; full daily transit report; 100 chart questions a month; up to 5 saved charts; house system and zodiac choice |

The landing page currently states that Plus "opens at launch", and offers no way to buy it yet.

## 10. Dependencies

- **Planetary positions:** `astronomy-engine` (MIT) is used for the demo and is the recommended engine. Swiss Ephemeris would need a commercial licence for a closed-source product (it is AGPL otherwise).
- **Birthplace search and time zones:** a geocoding API plus an IANA time-zone lookup.
- **AI readings:** the Claude API, receiving computed chart data as structured input.
- **Payments:** Stripe. **Email:** a transactional provider (e.g. Resend).
- **Hosting:** Vercel with a managed Postgres database (e.g. Neon).

## 11. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Wrong rising sign from bad time-zone data | Users lose trust immediately | Historical tz database; show the resolved UTC time back to the user; accuracy tests |
| AI states placements the user doesn't have | Trust and credibility | AI receives only computed chart JSON; citations validated against it before display |
| Content drifts into predictions (health, money) | User harm, reputational and legal risk | Content policy in prompts; blocked topics; disclaimer in footer and FAQ |
| Ephemeris licensing | Legal exposure | Use MIT-licensed engine or buy licence before launch |
| 3D hero weight on low-end phones | Slow first load | 3D loads after the page; pauses off screen; text list carries the same data |
| Birth data breach | Severe privacy harm | Minimal collection, encryption at rest, no birth data in analytics, one-click deletion |

## 12. Open questions

1. Final product name and domain.
2. Ephemeris choice: `astronomy-engine` plus our own house maths, or a Swiss Ephemeris licence.
3. Default house system: Whole Sign (current copy) or Placidus.
4. Pricing validation: is $7 per month right, and is 3 free questions a month enough to show value?
5. Should Free users keep reading history, or only Plus?
6. Which markets launch first, given GDPR/CCPA obligations for birth data?
