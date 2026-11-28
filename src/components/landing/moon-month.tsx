"use client";

import { useMemo, useState } from "react";
import { useClientNow } from "@/hooks/use-client-now";
import { moonPhase, nextPhase } from "@/lib/astro/sky";


/** Lit portion of the Moon as an SVG path. angle: 0 new, 180 full. */
function litPath(angle: number, r: number) {
  const a = ((angle % 360) + 360) % 360;
  const waxing = a < 180;
  const k = Math.abs(Math.cos((a * Math.PI) / 180)) * r;
  const top = `${r} 0`;
  const bottom = `${r} ${2 * r}`;
  // outer limb on the lit side, then the terminator ellipse back to the top
  const outerSweep = waxing ? 1 : 0;
  const crescent = waxing ? a < 90 : a > 270;
  const termSweep = waxing ? (crescent ? 0 : 1) : crescent ? 1 : 0;
  return `M${top} A${r} ${r} 0 0 ${outerSweep} ${bottom} A${k.toFixed(2)} ${r} 0 0 ${termSweep} ${top}Z`;
}

const dayFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric" });
const longFmt = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" });

export function MoonMonth() {
  const now = useClientNow();
  const start = useMemo(() => {
    if (!now) return null;
    const d = new Date(now);
    d.setHours(21, 0, 0, 0);
    return d;
  }, [now]);
  const [picked, setPicked] = useState(0);

  const days = useMemo(
    () =>
      start
        ? Array.from({ length: 28 }, (_, i) => {
            const date = new Date(start.getTime() + i * 86_400_000);
            return { date, ...moonPhase(date) };
          })
        : [],
    [start],
  );
  const full = useMemo(() => (start ? nextPhase(180, start) : null), [start]);
  const fresh = useMemo(() => (start ? nextPhase(0, start) : null), [start]);

  if (!start) return <div className="h-72" />;
  const sel = days[picked];

  return (
    <div>
      <div className="grid grid-cols-7 gap-1.5" role="group" aria-label="Moon phase for the next 28 days">
        {days.map((d, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setPicked(i)}
            aria-pressed={picked === i}
            aria-label={`${longFmt.format(d.date)}: ${d.name}, ${Math.round(d.lit * 100)}% lit`}
            className={`flex flex-col items-center gap-1 rounded-md py-2 text-xs transition-colors ${
              picked === i ? "bg-accent text-accent-foreground" : "hover:bg-muted"
            }`}
          >
            <svg viewBox="0 0 20 20" className="size-6" aria-hidden>
              <circle cx="10" cy="10" r="10" className="fill-night/85" />
              <path d={litPath(d.angle, 10)} className="fill-[#efe8da]" />
            </svg>
            <span className="tabular-nums">{dayFmt.format(d.date)}</span>
          </button>
        ))}
      </div>
      <p className="mt-4 text-sm">
        <span className="font-medium">{longFmt.format(sel.date)}:</span> {sel.name.toLowerCase()},{" "}
        {Math.round(sel.lit * 100)}% lit.
      </p>
      <p className="mt-1 text-sm text-muted-foreground">
        {full ? `Next full moon ${longFmt.format(full)}. ` : ""}
        {fresh ? `Next new moon ${longFmt.format(fresh)}.` : ""}
      </p>
    </div>
  );
}
