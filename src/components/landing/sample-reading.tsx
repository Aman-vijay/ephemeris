"use client";

import { useState } from "react";

const sources = [
  { id: "moon", glyph: "☽︎", text: "Moon in Taurus, 22°" },
  { id: "house", glyph: "⌂", text: "8th house" },
  { id: "trine", glyph: "△", text: "Trine Sun, 7° orb" },
] as const;

type SourceId = (typeof sources)[number]["id"];

const sentences: { text: string; from: SourceId[] }[] = [
  { text: "A Taurus Moon finds comfort in the physical: routine, good food, a quiet room.", from: ["moon"] },
  { text: "Placed in the 8th house, that need for steadiness is tested by closeness and shared resources, so trust is built slowly.", from: ["moon", "house"] },
  { text: "The supportive angle to your Sun suggests this is a strength you can lean on rather than a flaw to manage.", from: ["trine"] },
];

export function SampleReading() {
  const [active, setActive] = useState<SourceId | null>(null);

  return (
    <section id="sample" className="bg-night py-20 text-night-foreground lg:py-28">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 className="font-display text-[clamp(2rem,4vw,3rem)] leading-tight font-medium text-balance">
            Every sentence cites its source.
          </h2>
          <p className="mt-5 max-w-lg leading-relaxed text-night-foreground/75 text-pretty">
            Each reading is written from your computed chart, and each claim carries the placement it
            rests on. Point at a source to see
            which sentences depend on it.
          </p>
        </div>

        <article className="rounded-2xl bg-card p-6 text-card-foreground sm:p-8">
          <p className="text-sm text-muted-foreground">Sample reading: emotional needs</p>
          <p className="font-display mt-3 text-2xl leading-snug font-medium text-balance">
            You recover through steadiness, and you tend to need privacy before you can open up.
          </p>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            {sentences.map((s, i) => {
              const lit = active !== null && s.from.includes(active);
              return (
                <span key={i}>
                  <span
                    className={`rounded-sm transition-colors duration-200 ${
                      lit ? "bg-accent text-accent-foreground" : active ? "opacity-50" : ""
                    }`}
                  >
                    {s.text}
                  </span>{" "}
                </span>
              );
            })}
          </p>
          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Sources">
            {sources.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(s.id)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(s.id)}
                  onBlur={() => setActive(null)}
                  onClick={() => setActive(s.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm transition-colors ${
                    active === s.id ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground hover:bg-primary/15"
                  }`}
                >
                  <span className="glyph" aria-hidden>{s.glyph}</span>
                  {s.text}
                </button>
              </li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
}
