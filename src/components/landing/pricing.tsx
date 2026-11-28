import { CheckIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { StartLink } from "./start-link";

const plans = [
  {
    name: "Free",
    price: "$0",
    note: "Everything you need to understand your chart.",
    features: [
      "Natal chart, placements and aspects",
      "Your big three explained",
      "Today's top transit",
      "3 chart questions a month",
    ],
    cta: "Show my birth sky",
    featured: false,
  },
  {
    name: "Plus",
    price: "$7",
    note: "per month, cancel any time",
    features: [
      "Everything in Free",
      "Full daily transit report",
      "100 chart questions a month",
      "Up to 5 saved charts",
      "Choose house system and zodiac",
    ],
    cta: null,
    featured: true,
  },
];

export function Pricing() {
  return (
    <section
      id="pricing"
      className="border-t border-border bg-secondary/60 py-20 lg:py-28"
    >
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-[clamp(2rem,4vw,3rem)] leading-tight font-medium text-balance">
            Your chart is free. Plus adds the daily report and more questions.
          </h2>
          <p className="mt-4 text-sm text-muted-foreground">
            Indicative pricing, subject to change before launch.
          </p>
        </div>

        <div className="mt-12 grid max-w-4xl gap-5 md:grid-cols-2">
          {plans.map((p) => (
            <div
              key={p.name}
              className={
                p.featured
                  ? "rounded-2xl border border-primary bg-card p-7"
                  : "rounded-2xl border border-border bg-card p-7"
              }
            >
              <h3 className="font-display text-2xl font-medium">{p.name}</h3>
              <p className="mt-4 flex items-baseline gap-2">
                <span className="font-display text-5xl font-medium">
                  {p.price}
                </span>
                <span className="text-sm text-muted-foreground">{p.note}</span>
              </p>
              <ul className="mt-6 space-y-3">
                {p.features.map((feat) => (
                  <li key={feat} className="flex gap-3 text-[0.95rem]">
                    <CheckIcon
                      className="mt-0.5 size-4 shrink-0 text-primary"
                      aria-hidden
                    />
                    {feat}
                  </li>
                ))}
              </ul>
              {p.cta ? (
                <StartLink
                  className={buttonVariants({
                    className: "mt-8 h-11 w-full text-base",
                  })}
                >
                  {p.cta}
                </StartLink>
              ) : (
                <p className="mt-8 flex h-11 items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted-foreground">
                  Plus opens at launch
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
