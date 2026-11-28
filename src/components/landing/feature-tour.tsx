"use client";

import { NatalWheel, sampleBodies } from "@/components/chart/natal-wheel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MoonMonth } from "./moon-month";

const ordinal = (n: number) =>
  `${n}${n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th"}`;

const tabs = [
  {
    value: "chart",
    title: "Your natal chart",
    blurb: "Wheel, placements and aspects, in Whole Sign, Placidus or Equal houses.",
  },
  {
    value: "today",
    title: "Today, against your chart",
    blurb: "Current planets ranked by how exactly they touch your own.",
  },
  {
    value: "ask",
    title: "Ask your chart",
    blurb: "Follow-up questions answered only from positions we computed.",
  },
  {
    value: "moon",
    title: "Moon calendar",
    blurb: "Phases in your own time zone. This one is live.",
  },
] as const;

const transits = [
  { what: "Venus trine your Moon", when: "Exact today", strength: 100, note: "Easy company and small comforts land well. A good evening to say yes." },
  { what: "Mars square your Sun", when: "Exact in 2 days", strength: 82, note: "Friction around who sets the pace. Pick one battle, not three." },
  { what: "Saturn conjunct your Venus", when: "Separating, 3 weeks", strength: 41, note: "Commitments are being tested for whether they're worth the effort." },
];

export function FeatureTour() {
  return (
    <section id="features" className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
      <h2 className="font-display max-w-2xl text-[clamp(2rem,4vw,3rem)] leading-tight font-medium text-balance">
        Built for people who want to see the working.
      </h2>

      <Tabs defaultValue="chart" orientation="vertical" className="mt-12 grid gap-6 lg:grid-cols-[20rem_1fr] lg:gap-10">
        <TabsList className="h-fit w-full flex-col items-stretch gap-1 bg-transparent p-0">
          {tabs.map((t) => (
            <TabsTrigger
              key={t.value}
              value={t.value}
              className="h-auto flex-col items-start gap-1 rounded-lg border-0 px-4 py-3 text-left whitespace-normal text-foreground/70 after:hidden hover:bg-secondary data-active:bg-card data-active:text-foreground data-active:shadow-none data-active:ring-1 data-active:ring-border"
            >
              <span className="font-display text-lg font-medium">{t.title}</span>
              <span className="text-sm font-normal text-muted-foreground">{t.blurb}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        <div className="min-h-[26rem] rounded-xl border border-border bg-card p-5 sm:p-7">
          <TabsContent value="chart" className="grid items-center gap-6 md:grid-cols-[1fr_1.1fr]">
            <NatalWheel className="mx-auto h-auto w-full max-w-xs" />
            <table className="w-full text-sm">
              <caption className="mb-2 text-left text-xs text-muted-foreground">Sample chart, equal houses</caption>
              <thead className="text-left text-muted-foreground">
                <tr className="border-b border-border">
                  <th scope="col" className="py-2 font-normal">Body</th>
                  <th scope="col" className="py-2 font-normal">Sign</th>
                  <th scope="col" className="py-2 text-right font-normal">House</th>
                </tr>
              </thead>
              <tbody>
                {sampleBodies.map((b) => (
                  <tr key={b.key} className="border-b border-border/60 last:border-0">
                    <td className="py-1.5">
                      <span className="glyph mr-2 text-primary" aria-hidden>{b.glyph}</span>
                      {b.name}
                    </td>
                    <td className="py-1.5">{b.sign} {b.deg}°</td>
                    <td className="py-1.5 text-right tabular-nums">{ordinal(b.house)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TabsContent>

          <TabsContent value="today">
            <p className="text-xs text-muted-foreground">Sample day</p>
            <ul className="mt-3 divide-y divide-border">
              {transits.map((t) => (
                <li key={t.what} className="grid gap-2 py-4 sm:grid-cols-[1fr_9rem] sm:gap-6">
                  <div>
                    <p className="font-display text-lg font-medium">{t.what}</p>
                    <p className="mt-1 text-muted-foreground">{t.note}</p>
                  </div>
                  <div className="sm:text-right">
                    <p className="text-sm">{t.when}</p>
                    <div className="mt-2 h-1.5 rounded-full bg-muted" role="meter" aria-valuenow={t.strength} aria-valuemin={0} aria-valuemax={100} aria-label="How exact">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${t.strength}%` }} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </TabsContent>

          <TabsContent value="ask" className="flex flex-col gap-4">
            <p className="text-xs text-muted-foreground">Sample conversation</p>
            <p className="max-w-[85%] self-end rounded-2xl rounded-br-sm bg-primary px-4 py-3 text-primary-foreground">
              Why do I need so much time alone after a busy week?
            </p>
            <div className="max-w-[92%] rounded-2xl rounded-bl-sm bg-secondary px-4 py-3">
              <p>
                Your Moon is in Taurus in the 8th house: you refuel through quiet, physical routine, and you
                open up only once you feel secure. A crowded week spends that security faster than it builds it.
              </p>
              <p className="mt-3 flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-accent px-2.5 py-1 text-accent-foreground">Moon in Taurus</span>
                <span className="rounded-full bg-accent px-2.5 py-1 text-accent-foreground">8th house</span>
              </p>
            </div>
          </TabsContent>

          <TabsContent value="moon">
            <MoonMonth />
          </TabsContent>
        </div>
      </Tabs>

      <p className="mt-8 max-w-2xl text-sm text-muted-foreground">
        Compatibility between two charts is coming next. Your birth details stay out of analytics and are
        deleted for good when you delete your account.
      </p>
    </section>
  );
}
