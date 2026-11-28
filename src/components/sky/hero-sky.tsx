"use client";

import dynamic from "next/dynamic";
import { PauseIcon, PlayIcon, RotateCcwIcon } from "lucide-react";
import {
  type FormEvent,
  type ReactNode,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { LogoMark } from "@/components/landing/logo";
import { SceneBoundary } from "./scene-boundary";
import {
  type BodyKey,
  moonPhase,
  moonSignsOnDay,
  skyAt,
} from "@/lib/astro/sky";
import { useClientNow } from "@/hooks/use-client-now";

const SkyScene = dynamic(() => import("./sky-scene"), {
  ssr: false,
  loading: () => <SceneLoading />,
});

const DAY_MS = 86_400_000;
const RANGE = 365;
const DAYS_PER_SECOND = 12;

/** Placeholder until the client clock is read; never rendered as text. */
const PRERENDER_DATE = new Date("2026-01-01T12:00:00Z");
function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** True while the element is at least partly in the viewport. */
function useOnScreen(el: Element | null) {
  return useSyncExternalStore(
    (cb) => {
      if (!el) return () => {};
      const io = new IntersectionObserver(([entry]) => {
        visible.set(el, entry.isIntersecting);
        cb();
      });
      io.observe(el);
      return () => io.disconnect();
    },
    () => (el ? (visible.get(el) ?? true) : true),
    () => true,
  );
}
const visible = new WeakMap<Element, boolean>();

const fmtDate = (d: Date) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);

const listJoin = (items: string[]) =>
  new Intl.ListFormat("en-GB", { type: "conjunction" }).format(items);

type Birth = { date: Date; timeKnown: boolean };

export function HeroSky({ intro }: { intro: ReactNode }) {
  const clientNow = useClientNow();
  const mounted = clientNow !== null;
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const coarsePointer = useMediaQuery("(pointer: coarse)");
  const wide = useMediaQuery("(min-width: 1024px)");

  const now = clientNow ?? PRERENDER_DATE;
  const [birth, setBirth] = useState<Birth | null>(null);
  const [offset, setOffset] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [focus, setFocus] = useState<BodyKey | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [panel, setPanel] = useState<HTMLDivElement | null>(null);
  const onScreen = useOnScreen(panel);
  const pageVisible = useSyncExternalStore(
    (cb) => {
      document.addEventListener("visibilitychange", cb);
      return () => document.removeEventListener("visibilitychange", cb);
    },
    () => document.visibilityState === "visible",
    () => true,
  );

  const base = birth?.date ?? now;
  const date = useMemo(
    () => new Date(base.getTime() + Math.round(offset * 24) * (DAY_MS / 24)),
    [base, offset],
  );
  const sky = useMemo(() => skyAt(date), [date]);
  const baseSky = useMemo(() => skyAt(base), [base]);
  const phase = useMemo(() => moonPhase(base), [base]);

  const atEnd = offset >= RANGE;
  const isPlaying = playing && !atEnd;

  useEffect(() => {
    if (!isPlaying) return;
    let raf = 0;
    let last = performance.now();
    const tick = (t: number) => {
      const dt = Math.min((t - last) / 1000, 0.1);
      last = t;
      setOffset((o) => Math.min(o + dt * DAYS_PER_SECOND, RANGE));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const day = String(data.get("birth-date") ?? "");
    const time = String(data.get("birth-time") ?? "");
    if (!day) {
      setError("Choose your birth date to move the sky.");
      return;
    }
    const d = new Date(`${day}T${time || "12:00"}`);
    const year = d.getFullYear();
    if (Number.isNaN(d.getTime()) || year < 1800 || year > 2100) {
      setError("Pick a date between 1800 and 2100.");
      return;
    }
    setError(null);
    setBirth({ date: d, timeKnown: Boolean(time) });
    setOffset(0);
    setPlaying(false);
  }

  function resetToToday() {
    setBirth(null);
    setOffset(0);
    setPlaying(false);
  }

  const sun = baseSky.find((b) => b.key === "sun")!;
  const moon = baseSky.find((b) => b.key === "moon")!;
  const retro = baseSky.filter((b) => b.retro).map((b) => b.name);

  let summary: ReactNode = null;
  if (mounted && birth) {
    const moonSigns = birth.timeKnown ? [moon.sign] : moonSignsOnDay(birth.date);
    summary = (
      <>
        <p className="font-display text-xl leading-snug font-medium text-balance">
          On {fmtDate(birth.date)}, the Sun was in {sun.sign} {sun.deg}° and the
          Moon in{" "}
          {moonSigns.length === 1
            ? `${moonSigns[0]}.`
            : `${moonSigns[0]} or ${moonSigns[1]}, depending on your birth time.`}
        </p>
        <p className="mt-2 text-muted-foreground">
          Your rising sign and houses need your birth time and place. That is
          where the full reading starts.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <a href="#pricing" className={buttonVariants({ className: "h-11 px-5 text-base" })}>
            Compare plans
          </a>
          <Button variant="ghost" className="h-11 px-4 text-base" onClick={resetToToday}>
            Back to today&rsquo;s sky
          </Button>
        </div>
      </>
    );
  } else if (mounted) {
    summary = (
      <p className="text-muted-foreground">
        Right now the Sun is in {sun.sign}, the Moon is in {moon.sign} (
        {phase.name.toLowerCase()}, {Math.round(phase.lit * 100)}% lit)
        {retro.length
          ? `, and ${listJoin(retro)} ${retro.length === 1 ? "is" : "are"} retrograde.`
          : "."}
      </p>
    );
  }

  const panelLabel = birth && offset === 0 ? "Your birth sky" : offset === 0 ? "The sky right now" : "Moving through time";
  const offsetLabel = `${offset > 0 ? "+" : ""}${Math.round(offset)} days`;

  return (
    <section
      id="top"
      className="grid border-b border-border lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)]"
    >
      <div className="relative flex flex-col justify-center px-5 py-14 sm:px-8 lg:py-16 lg:pr-14 lg:pl-[max(2rem,calc((100vw-72rem)/2+2rem))]">
        {/* Fills the empty right side while the hero is stacked (tablet widths); on desktop the sky panel takes that role. */}
        <LogoMark className="pointer-events-none absolute top-14 right-8 hidden size-32 md:block lg:hidden" />
        {intro}

        <form onSubmit={onSubmit} noValidate className="mt-9 max-w-xl">
          <div className="grid gap-3 sm:grid-cols-[1.3fr_1fr_auto] sm:items-end">
            <div className="grid gap-1.5">
              <Label htmlFor="birth-date">Birth date</Label>
              <Input
                id="birth-date"
                name="birth-date"
                type="date"
                min="1800-01-01"
                max="2100-12-31"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "birth-error" : undefined}
                className="h-11 bg-card text-base"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="birth-time">
                Time <span className="font-normal text-muted-foreground">(optional)</span>
              </Label>
              <Input
                id="birth-time"
                name="birth-time"
                type="time"
                className="h-11 bg-card text-base"
              />
            </div>
            <Button type="submit" className="h-11 px-5 text-base">
              Show my birth sky
            </Button>
          </div>
          {error ? (
            <p id="birth-error" className="mt-2 text-sm text-destructive">
              {error}
            </p>
          ) : null}
        </form>

        <div aria-live="polite" className="mt-7 min-h-24 max-w-xl">
          {summary}
        </div>
      </div>

      <div ref={setPanel} className="relative isolate flex flex-col overflow-hidden bg-night text-night-foreground lg:min-h-0">
        <div className="relative z-10 flex items-start justify-between gap-4 p-5 sm:p-7">
          <div>
            <p className="text-sm text-night-foreground/60">{panelLabel}</p>
            <p className="font-display mt-0.5 text-2xl font-medium" suppressHydrationWarning>
              {mounted ? fmtDate(date) : "\u00a0"}
            </p>
            <p className="mt-1 text-sm text-night-foreground/50">
              {coarsePointer ? "Tap a planet to see where it is." : "Drag to turn the sky. Hover a planet."}
            </p>
          </div>
        </div>

        <div
          className="relative -mt-16 h-[420px] sm:h-[480px] lg:absolute lg:inset-0 lg:mt-0 lg:h-auto"
          role="img"
          aria-label={`Three-dimensional sky for ${mounted ? fmtDate(date) : "today"}, showing each planet's position in the zodiac as seen from Earth. The planet list below has the same information.`}
        >
          {mounted ? (
            <SceneBoundary>
            <SkyScene
              positions={sky}
              focus={focus}
              onFocus={setFocus}
              reducedMotion={reducedMotion}
              coarsePointer={coarsePointer}
              lifted={wide}
              running={onScreen && pageVisible}
            />
            </SceneBoundary>
          ) : (
            <SceneLoading />
          )}
        </div>

        <div className="pointer-events-none relative z-10 mt-auto px-5 pb-5 sm:px-7 sm:pb-7 lg:bg-linear-to-t lg:from-night lg:via-night/85 lg:to-transparent lg:pt-24">
          <ul className="pointer-events-auto grid grid-cols-3 gap-1 sm:grid-cols-5" aria-label="Planet positions">
            {sky.map((p) => (
              <li key={p.key}>
                <button
                  type="button"
                  onMouseEnter={() => setFocus(p.key)}
                  onMouseLeave={() => setFocus(null)}
                  onFocus={() => setFocus(p.key)}
                  onBlur={() => setFocus(null)}
                  onClick={() => setFocus(p.key)}
                  className={`w-full rounded-md px-2 py-1.5 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                    focus === p.key ? "bg-white/12" : "hover:bg-white/6"
                  }`}
                >
                  <span className="flex items-center gap-1.5 text-sm">
                    <span className="glyph text-night-foreground/70" aria-hidden>
                      {p.glyph}
                    </span>
                    {p.name}
                    {p.retro ? (
                      <span className="text-xs text-gold" title="Retrograde">
                        <span aria-hidden>℞</span>
                        <span className="sr-only">, retrograde</span>
                      </span>
                    ) : null}
                  </span>
                  <span className="block text-xs text-night-foreground/60" suppressHydrationWarning>
                    {mounted ? `${p.sign} ${p.deg}°` : " "}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <div className="pointer-events-auto mt-4 flex items-center gap-3 border-t border-white/10 pt-4">
            <Button
              type="button"
              size="icon"
              variant="secondary"
              className="size-9 shrink-0"
              aria-label={isPlaying ? "Pause" : "Play a year forward"}
              onClick={() => {
                if (atEnd) setOffset(0);
                setPlaying(!isPlaying);
              }}
            >
              {isPlaying ? <PauseIcon /> : <PlayIcon />}
            </Button>
            <Slider
              aria-label="Days from the selected date"
              min={-RANGE}
              max={RANGE}
              step={1}
              value={[offset]}
              onValueChange={(v) => {
                setPlaying(false);
                setOffset(Array.isArray(v) ? v[0] : v);
              }}
              className="flex-1 [&_[data-slot=slider-track]]:bg-white/15 [&_[data-slot=slider-range]]:bg-gold"
            />
            <span className="w-20 shrink-0 text-right text-sm tabular-nums text-night-foreground/70">
              {offsetLabel}
            </span>
            {offset !== 0 ? (
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="size-9 shrink-0 text-night-foreground hover:bg-white/10 hover:text-night-foreground"
                aria-label="Back to the selected date"
                onClick={() => {
                  setPlaying(false);
                  setOffset(0);
                }}
              >
                <RotateCcwIcon />
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

function SceneLoading() {
  return (
    <div className="grid size-full place-items-center">
      <div className="size-64 animate-pulse rounded-full border border-white/10" />
    </div>
  );
}
