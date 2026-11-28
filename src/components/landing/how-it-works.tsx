const steps = [
  {
    title: "Tell us when and where",
    body: "Date, time and birthplace. We look up the historical time zone for that exact place and year, daylight saving included, because a one-hour error can change your rising sign. Don't know your time? We skip houses and rising rather than guess.",
  },
  {
    title: "We calculate the chart",
    body: "Positions for the Sun through Pluto, house cusps and the angles between planets, all computed from ephemeris data. Retrograde is flagged from the planet's actual motion, not a lookup table.",
  },
  {
    title: "Read it, then question it",
    body: "Every interpretation cites its source, such as “Moon in Taurus, 8th house, trine Sun”. Ask follow-ups and the answer stays tied to your chart instead of drifting into horoscope filler.",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how"
      className="border-y border-border bg-secondary/60 py-20 lg:py-28"
    >
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-[clamp(2rem,4vw,3rem)] leading-tight font-medium text-balance">
            How a reading is made
          </h2>
        </div>

        <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
          {steps.map((s, i) => (
            <li key={s.title} className="relative border-t border-foreground/20 pt-6">
              <span
                className="font-display text-5xl text-primary/80"
                aria-hidden
              >
                {i + 1}
              </span>
              <h3 className="font-display mt-4 text-2xl font-medium">
                {s.title}
              </h3>
              <p className="mt-3 leading-relaxed text-muted-foreground">
                {s.body}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
