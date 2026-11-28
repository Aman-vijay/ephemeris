# Ephemeris: Functional Requirements Document (FRD)

| | |
|---|---|
| **Product** | Ephemeris (working title) |
| **Status** | Draft v1.0, for review |
| **Last updated** | 27 November 2026 |
| **Source of goals** | [PRD.md](PRD.md) |
| **Engineering plan** | [../PLAN.md](../PLAN.md) |

## 1. Purpose and conventions

This document lists what the system must do, written so that each requirement can be built and tested on its own.

- **ID format:** `FR-<AREA>-<number>` for functional and `NFR-<number>` for non-functional requirements.
- **Priority:** Must / Should / Could.
- **Status:** **Built** (in this repository and verified in a browser) or **Planned**.
- **Phase:** see PRD §6.

| Area code | Area |
|---|---|
| GLB | Global layout and brand |
| LND | Landing page |
| SKY | Birth-sky demo (hero) |
| ENG | Astrology engine |
| AUTH | Accounts and sign-in |
| PRF | Birth profile |
| CHT | Natal chart |
| TDY | Today (transits) |
| ASK | Ask your chart |
| MOON | Moon calendar |
| BIL | Billing |
| ACC | Account and privacy |
| SEO | Search pages |

## 2. System context

```
Browser (Next.js App Router, React 19)
  ├─ Landing page (static, prerendered)
  │    └─ Birth-sky demo (client-only: three.js + astronomy-engine)
  ├─ App pages (/app/*, signed-in)
  └─ Route handlers / server actions
        ├─ Astrology engine (pure TypeScript module)
        ├─ Postgres (Drizzle ORM)
        ├─ Auth (Better Auth)
        ├─ Claude API (chart-grounded readings)
        ├─ Geocoding + time-zone lookup
        └─ Stripe (checkout, portal, webhooks)
```

## 3. Functional requirements

### 3.1 Global layout and brand (GLB)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| FR-GLB-01 | A sticky header shows the logo, links to the page sections (How it works, Features, Your big three, Pricing, FAQ) and one primary action, "Show my birth sky". | Must | Built |
| FR-GLB-02 | Below 768px the section links move into a slide-out menu opened by an accessible menu button; the primary action is inside the menu. Below 640px the header action is hidden to avoid crowding the logo. | Must | Built |
| FR-GLB-03 | The logo mark is a ring with a centre point and a gold orbiting dot. The dot turns to face the mouse pointer anywhere on the page, eases into position, and grows and steps outward when the pointer is within about one mark-width. It returns to its rest position when the pointer leaves the window. | Should | Built |
| FR-GLB-04 | FR-GLB-03 ignores touch input, updates without re-rendering React, caches the mark's position (re-measured on scroll, resize and size change) and jumps without easing when reduced motion is requested. | Should | Built |
| FR-GLB-05 | Every "start" action ("Show my birth sky" in the header, the mobile menu and the Free plan) scrolls the hero form into view and places focus in the birth-date field. Without JavaScript it links to the hero. | Must | Built |
| FR-GLB-06 | A footer shows the logo, the section links and the disclaimer "For reflection and entertainment. Not medical, financial or legal advice." | Must | Built |
| FR-GLB-07 | Design tokens (colour, radius, type) are defined once in `globals.css` and consumed through Tailwind/shadcn tokens; no hard-coded colours in components except inside the 3D scene. | Should | Built |

### 3.2 Landing page (LND)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| FR-LND-01 | The page is statically prerendered. Nothing that depends on the current time is rendered on the server. | Must | Built |
| FR-LND-02 | The hero headline reads "The sky on the day you were born, explained line by line." Its words rise in sequence once on load (0.8s each, 0.07s stagger) and appear without animation when reduced motion is requested. | Should | Built |
| FR-LND-03 | "How a reading is made" explains the three steps (tell us when and where; we calculate the chart; read it, then question it) as an ordered list. | Must | Built |
| FR-LND-04 | The feature tour shows four tabs: natal chart (sample wheel plus placements table), today against your chart (sample transits with an exactness meter), ask your chart (sample conversation with citation tags), and moon calendar (live). Tabs are keyboard operable. Sample content is labelled as a sample. | Must | Built |
| FR-LND-05 | "Your big three" explains Sun, Moon and Rising, what each describes and what data each needs, using the sample chart. | Should | Built |
| FR-LND-06 | The sample reading shows a headline, three sentences and three source tags. Pointing at, focusing or tapping a tag highlights the sentences that depend on it and dims the rest. | Must | Built |
| FR-LND-07 | Pricing shows Free and Plus with their contents and states "Indicative pricing, subject to change before launch." The Free action starts the birth-sky flow; Plus shows "Plus opens at launch" and offers no purchase. | Must | Built |
| FR-LND-08 | The FAQ is an accordion with five questions, including an honest answer to "Is astrology scientific?". | Must | Built |
| FR-LND-09 | Page metadata includes a title template, description and Open Graph title/description. | Must | Built |
| FR-LND-10 | No testimonials, customer logos, ratings or usage numbers appear until they are real and verifiable. | Must | Built |

### 3.3 Birth-sky demo (SKY)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| FR-SKY-01 | The form takes a birth date (required, 1800-01-01 to 2100-12-31) and a birth time (optional). | Must | Built |
| FR-SKY-02 | Submitting without a date shows "Choose your birth date to move the sky." next to the form; a date outside the range shows "Pick a date between 1800 and 2100." The date field is marked invalid and linked to the message. | Must | Built |
| FR-SKY-03 | Without a time, the sky is shown for 12:00 local time on that date. | Must | Built |
| FR-SKY-04 | After submission a live-region sentence states the Sun's sign and degree and the Moon's sign on that date. If no time was given and the Moon changed sign that day, both signs are named ("…in Leo or Virgo, depending on your birth time"). | Must | Built |
| FR-SKY-05 | The result explains that rising sign and houses need birth time and place, and offers "Compare plans" (to Pricing) and "Back to today's sky". | Must | Built |
| FR-SKY-06 | Before any submission the sentence describes today's sky: Sun sign, Moon sign, moon phase name and percent lit, and which planets are retrograde. | Should | Built |
| FR-SKY-07 | The 3D scene shows Earth at the centre, each of ten bodies (Moon, Mercury, Venus, Sun, Mars, Jupiter, Saturn, Uranus, Neptune, Pluto) on its own circular track at its geocentric ecliptic longitude, and a 12-segment zodiac ring with sign glyphs. | Must | Built |
| FR-SKY-08 | Hovering a body (or its list entry) enlarges it, shows "<Body> in <Sign> <degree>°" (plus "retrograde" if applicable), draws a dashed line from Earth through the body to the ring, and highlights that sign. | Must | Built |
| FR-SKY-09 | Desktop users can drag to rotate the scene (zoom and pan disabled, tilt limited). On touch devices drag-rotation is off so the page scrolls normally; tapping a list entry still focuses a body. | Must | Built |
| FR-SKY-10 | The scene rotates slowly by itself unless reduced motion is requested or a body is focused. | Could | Built |
| FR-SKY-11 | A list below the scene shows every body's sign, degree and a ℞ marker when retrograde. Entries are buttons that focus the body on hover, keyboard focus or tap. This list is the accessible equivalent of the scene. | Must | Built |
| FR-SKY-12 | A time control offers play/pause and a slider from −365 to +365 days around the selected date, with the offset shown ("+42 days") and a reset button when the offset isn't zero. Play advances 12 days per second and stops at +365; playing from the end restarts at 0. | Should | Built |
| FR-SKY-13 | The panel header shows the context ("The sky right now", "Your birth sky" or "Moving through time") and the displayed date. | Must | Built |
| FR-SKY-14 | The 3D bundle loads only in the browser, after the page, with a placeholder until it's ready. Rendering stops while the panel is off screen or the tab is hidden. | Must | Built |
| FR-SKY-15 | On screens 1024px and wider the panel fills the right half of the first viewport, bleeding to the edge; on smaller screens it stacks below the form with the list beneath the scene. | Must | Built |

### 3.4 Astrology engine (ENG)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| FR-ENG-01 | The engine is a pure TypeScript module with no UI or I/O. Input: UTC instant, latitude, longitude, house system, zodiac. Output: a typed chart object. | Must | Planned |
| FR-ENG-02 | Longitudes are tropical, measured on the true ecliptic of date. The demo uses `astronomy-engine` 2.1 (`SunPosition`, `EclipticGeoMoon`, `Ecliptic(GeoVector(...))`), which returns of-date coordinates (checked: identical to an explicit EQJ→ECT rotation). | Must | Built (demo), Planned (full) |
| FR-ENG-03 | Bodies: Sun through Pluto (built); Chiron, mean and true North Node, Black Moon Lilith (planned). | Must | Partly built |
| FR-ENG-04 | Retrograde is determined from the sign of the body's longitudinal motion over the next 24 hours. | Must | Built |
| FR-ENG-05 | Houses: Whole Sign, Equal and Placidus; Ascendant and Midheaven. Placidus above polar latitudes falls back to Whole Sign with a visible note. | Must | Planned |
| FR-ENG-06 | Aspects: conjunction (8°), sextile (5°), square (6°), trine (7°), opposition (8°) with orbs configurable per body class; each aspect records its exact orb and whether it is applying or separating. | Must | Planned |
| FR-ENG-07 | Sidereal zodiac (Lahiri ayanamsa) as a profile option. | Should | Planned |
| FR-ENG-08 | Unknown birth time: no houses, Ascendant or Midheaven are produced, and the Moon is reported as a range for the day. | Must | Planned |
| FR-ENG-09 | Results are cached per profile and engine version; a new engine version invalidates the cache. | Should | Planned |

### 3.5 Accounts and sign-in (AUTH)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| FR-AUTH-01 | Users can sign up and sign in with an email link or Google. | Must | Planned |
| FR-AUTH-02 | Birth details entered in the demo carry into sign-up so they aren't typed twice. | Should | Planned |
| FR-AUTH-03 | All `/app` routes require a session; unauthenticated requests redirect to sign-in and back afterwards. | Must | Planned |
| FR-AUTH-04 | Users can sign out on the current device and on all devices. | Should | Planned |

### 3.6 Birth profile (PRF)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| FR-PRF-01 | A profile stores name, birth date, birth time (or "time unknown"), birthplace (label, latitude, longitude) and the resolved IANA time zone. | Must | Planned |
| FR-PRF-02 | Birthplace search suggests places as the user types, by city and country. | Must | Planned |
| FR-PRF-03 | Local birth time is converted to UTC with the historical rules for that place and date, including daylight saving. The resolved UTC time and offset are shown back to the user for confirmation. | Must | Planned |
| FR-PRF-04 | Ambiguous or skipped local times (clock changes) prompt the user to choose. | Should | Planned |
| FR-PRF-05 | Users choose house system (default Whole Sign) and zodiac (default tropical). Changing either recalculates the chart immediately. | Should | Planned |
| FR-PRF-06 | Free users have one profile; Plus users up to five. | Should | Planned |

### 3.7 Natal chart (CHT)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| FR-CHT-01 | The chart page shows a wheel (signs, house cusps, bodies, aspect lines), a placements table (body, sign, degree, house, retrograde) and an aspect grid. | Must | Planned |
| FR-CHT-02 | Selecting a placement or aspect shows its interpretation, with source citations. | Must | Planned |
| FR-CHT-03 | The big three (Sun, Moon, Rising) are summarised at the top. | Must | Planned |
| FR-CHT-04 | The wheel has a text equivalent (the table) and a descriptive label. | Must | Planned |

### 3.8 Today (TDY)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| FR-TDY-01 | Today lists current transits to the user's natal positions, ranked by exactness, with when each is exact and whether it is applying or separating. | Must | Planned |
| FR-TDY-02 | One focus theme is written for the day from the most exact transit. | Must | Planned |
| FR-TDY-03 | Free users see the top transit; Plus users see the full report. | Must | Planned |
| FR-TDY-04 | Times are shown in the user's current time zone. | Must | Planned |

### 3.9 Ask your chart (ASK)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| FR-ASK-01 | Users ask free-text questions about their chart; answers stream in. | Must | Planned |
| FR-ASK-02 | The model receives only the computed chart object, the question and the conversation; it never calculates positions. | Must | Planned |
| FR-ASK-03 | Each answer returns citations as structured data. A citation that doesn't match the computed chart is removed before display, and the answer is regenerated if none remain. | Must | Planned |
| FR-ASK-04 | Questions about health diagnosis, legal outcomes, financial decisions or predicting specific events receive a respectful refusal with a reflective alternative. | Must | Planned |
| FR-ASK-05 | Monthly quotas: Free 3, Plus 100. Remaining count is visible; reaching the limit explains the reset date and the upgrade option. | Must | Planned |

### 3.10 Moon calendar (MOON)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| FR-MOON-01 | Shows the next 28 days, each with a drawn phase, date and an accessible label ("<weekday date>: <phase>, <n>% lit"). | Must | Built (landing) |
| FR-MOON-02 | Selecting a day shows its phase and illumination; the next full and new moon dates are listed. | Must | Built (landing) |
| FR-MOON-03 | Calculations use the viewer's local time zone, at 21:00 local each day. | Should | Built (landing) |
| FR-MOON-04 | Retrograde periods and void-of-course Moon windows. | Could | Planned |

### 3.11 Billing (BIL)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| FR-BIL-01 | Users upgrade to Plus through Stripe Checkout and manage it through the Stripe Customer Portal. | Must | Planned |
| FR-BIL-02 | Subscription state is updated only from verified Stripe webhooks. | Must | Planned |
| FR-BIL-03 | On cancellation, Plus features remain until the end of the paid period; extra profiles become read-only, not deleted. | Must | Planned |

### 3.12 Account and privacy (ACC)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| FR-ACC-01 | Users can export their data (profile, readings, questions) as JSON. | Must | Planned |
| FR-ACC-02 | Users can delete their account in one confirmed action; all personal data is hard-deleted, and the subscription is cancelled. | Must | Planned |
| FR-ACC-03 | Birth data never appears in analytics events, logs or error reports. | Must | Planned |
| FR-ACC-04 | No third-party tracking runs before consent where consent is required. | Must | Planned |

### 3.13 Search pages (SEO)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| FR-SEO-01 | Twelve sign pages (`/signs/[sign]`) generated at build time. | Should | Planned |
| FR-SEO-02 | Placement pages (`/placements/[body]/[sign]`, 120 pages) generated at build time, each linking back to the birth-sky demo. | Should | Planned |
| FR-SEO-03 | Sitemap, canonical URLs and structured data (FAQ, Article). | Should | Planned |

## 4. Data requirements

| Entity | Key fields | Notes |
|---|---|---|
| user | id, email, name, created_at | Managed by Better Auth |
| profile | id, user_id, name, birth_local, birth_utc, tz, lat, lon, place_label, time_known, house_system, zodiac | Personal data: encrypted at rest |
| chart_cache | profile_id, engine_version, chart_json, computed_at | Rebuilt on engine version change |
| reading | id, profile_id, kind, body, citations_json, model, created_at | |
| question | id, profile_id, prompt, answer, citations_json, created_at | Counts toward quota |
| subscription | user_id, stripe_customer_id, stripe_subscription_id, status, period_end | Webhook-driven |
| usage | user_id, period, ask_count | Monthly quota |

## 5. External interfaces

| Interface | Used for | Requirement |
|---|---|---|
| astronomy-engine (npm, MIT) | Planet and moon positions, phases | Pinned version; accuracy test suite on upgrade |
| Geocoding API | Birthplace search | Debounced requests; no birth date or time sent |
| Time-zone lookup | Coordinates → IANA zone | Offline database preferred |
| Claude API | Readings and answers | Structured chart input, structured citation output |
| Stripe | Payments | Webhook signature verification |
| Email provider | Sign-in links, receipts | |

## 6. Non-functional requirements

| ID | Requirement | Status |
|---|---|---|
| NFR-01 | WCAG 2.2 AA: keyboard access to every control, visible focus, text contrast ≥ 4.5:1 (lowest measured on the dark hero panel: 4.66:1), labelled form fields, live-region results. | Built (landing) |
| NFR-02 | Reduced motion: no autonomous motion (headline reveal, sky rotation, logo easing) when the user requests it; the page is complete without animation. | Built |
| NFR-03 | No horizontal scrolling at 390px width; layout verified at 390px and 1440px. | Built |
| NFR-04 | Landing page: Lighthouse mobile performance ≥ 90, accessibility 100; largest contentful paint < 2.5s on 4G. | To measure |
| NFR-05 | 3D code (three.js, React Three Fiber, drei, ~250 KB compressed) is excluded from the initial bundle and loaded after first paint. | Built |
| NFR-06 | Engine accuracy within 0.05° of reference charts (Rodden AA-rated birth data). | Planned |
| NFR-07 | No console errors on load or during the tested interactions. | Built (verified) |
| NFR-08 | Supported browsers: current and previous major versions of Chrome, Safari, Firefox and Edge; iOS Safari 16+. If WebGL is unavailable or the scene fails, an error boundary shows a short note in place of the scene; the planet list and time control keep working. | Built (not yet tested on a WebGL-less browser) |

## 7. Acceptance criteria for built features

These were run against the production build in Chrome (desktop 1440×900 and mobile 390×844).

| ID | Given / when / then | Result |
|---|---|---|
| AC-01 | Given an empty date, when "Show my birth sky" is pressed, then "Choose your birth date to move the sky." appears. | Pass |
| AC-02 | Given 1994-03-14 with no time, when submitted, then the sentence reads "the Sun was in Pisces 23°" and the list shows Jupiter retrograde in Scorpio. | Pass |
| AC-03 | Given the page scrolled to Pricing, when the Free plan's "Show my birth sky" is pressed, then the birth-date field has focus. | Pass |
| AC-04 | Given the page scrolled down, when the header "Show my birth sky" is pressed, then the birth-date field has focus. | Pass |
| AC-05 | When "Mars" in the planet list is hovered, then the scene shows "Mars in Virgo 0°", the dashed line and Virgo highlighted (27 Nov 2026). | Pass |
| AC-06 | When the "8th house" source tag is pressed, then only the sentence "Placed in the 8th house…" is highlighted. | Pass |
| AC-07 | When the pointer moves to the bottom-left and then the top-right of the window, the logo dot moves to the lower-left and then the right of its ring. | Pass |
| AC-08 | At 390px width, the document is no wider than the viewport. | Pass |
| AC-09 | The moon calendar for 27 Nov 2026 lists the next new moon on Wednesday 9 December and the next full moon on Thursday 24 December. | Pass |

## 8. Traceability

| PRD goal | Requirements |
|---|---|
| G1 Value before asking | FR-SKY-01 to FR-SKY-15, FR-GLB-05, FR-LND-04 |
| G2 Visible reasoning | FR-LND-06, FR-CHT-02, FR-ASK-02, FR-ASK-03 |
| G3 Correctness | FR-ENG-01 to FR-ENG-08, FR-PRF-03, NFR-06 |
| G4 Account conversion | FR-SKY-05, FR-AUTH-01, FR-AUTH-02 |
| G5 Paid tier | FR-LND-07, FR-TDY-03, FR-ASK-05, FR-BIL-01 to FR-BIL-03 |

## 9. Known gaps on the current landing page

1. There is no sign-up yet, so "Compare plans" is the furthest the demo can take a visitor.
2. The birth-sky demo uses noon local time when no time is given and does not take a birthplace; it never claims a rising sign.
3. The WebGL fallback (error boundary) has not yet been tested on a browser without WebGL.
4. Feature-tour content other than the moon calendar is sample data and is labelled as such.
