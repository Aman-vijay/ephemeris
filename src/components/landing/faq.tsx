import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    q: "Is astrology scientific?",
    a: "No. There is no scientific evidence that planetary positions predict personality or events. We treat astrology as a reflective framework with a long tradition, closer to a journaling prompt than a forecast. The astronomy is computed accurately; the interpretations are tradition, and we say so.",
  },
  {
    q: "Do I need my exact birth time?",
    a: "For Sun and most planets, no. For your Rising sign and houses, yes, and to the nearest few minutes if you can. If you don't know it, choose “time unknown” and we'll show everything that doesn't depend on it instead of guessing. Your birth certificate usually has it.",
  },
  {
    q: "Which house system and zodiac do you use?",
    a: "Tropical zodiac and Whole Sign houses by default. You can switch to Placidus or Equal houses, or to the sidereal zodiac, in your profile. The chart recalculates immediately.",
  },
  {
    q: "Can the AI make things up?",
    a: "It never calculates positions; it only receives the chart we computed and is instructed to cite from it. That prevents invented placements. Interpretation is still interpretation, so treat it as a perspective to test against your own experience.",
  },
  {
    q: "What happens to my birth details?",
    a: "They're stored to build your chart, kept out of analytics, and deleted for good when you delete your account. We don't sell or share them.",
  },
];

export function Faq() {
  return (
    <section
      id="faq"
      className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 lg:py-28"
    >
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <h2 className="font-display text-[clamp(2rem,4vw,3rem)] leading-tight font-medium text-balance">
          Common questions
        </h2>
        <Accordion className="border-y border-border">
          {faqs.map((f) => (
            <AccordionItem key={f.q} value={f.q}>
              <AccordionTrigger className="py-5 text-left text-base font-medium">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="text-[0.95rem] leading-relaxed text-muted-foreground">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
