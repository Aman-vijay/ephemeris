const three = [
  {
    glyph: "☉︎",
    label: "Sun",
    placement: "Capricorn",
    what: "Core drive and identity. The part of you that keeps showing up.",
    how: "Set by your birth date alone. The one placement you can find without a birth time.",
  },
  {
    glyph: "☽︎",
    label: "Moon",
    placement: "Taurus",
    what: "How you feel safe, what you need when stressed, your private emotional weather.",
    how: "Changes sign every 2–3 days, so it needs your date and, ideally, your time.",
  },
  {
    glyph: "↑",
    label: "Rising",
    placement: "Libra",
    what: "The first impression and the lens you meet new situations through.",
    how: "Changes sign about every two hours. This is why an accurate birth time matters.",
  },
];

export function BigThree() {
  return (
    <section
      id="big-three"
      className="mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8 lg:pb-28"
    >
      <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <h2 className="font-display text-[clamp(2rem,4vw,3rem)] leading-tight font-medium text-balance">
            Your big three, and why each needs different data.
          </h2>
          <p className="mt-5 leading-relaxed text-muted-foreground text-pretty">
            Most people know only their Sun sign. Your Moon and Rising say far
            more about how you actually move through a day, and they depend on
            how precisely we know your birth time. The examples below use the
            sample chart from the tour above.
          </p>
        </div>

        <dl className="divide-y divide-border rounded-2xl border border-border bg-card">
          {three.map((t) => (
            <div
              key={t.label}
              className="grid gap-4 p-6 sm:grid-cols-[9rem_1fr] sm:gap-6"
            >
              <dt className="flex items-center gap-3">
                <span
                  className="glyph grid size-12 place-items-center rounded-full bg-accent text-2xl text-accent-foreground"
                  aria-hidden
                >
                  {t.glyph}
                </span>
                <span>
                  <span className="block text-xs text-muted-foreground">
                    {t.label}
                  </span>
                  <span className="font-display block text-lg font-medium">
                    {t.placement}
                  </span>
                </span>
              </dt>
              <dd className="space-y-2">
                <p>{t.what}</p>
                <p className="text-sm text-muted-foreground">{t.how}</p>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
