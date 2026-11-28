import { BigThree } from "@/components/landing/big-three";
import { SiteFooter } from "@/components/landing/site-footer";
import { Faq } from "@/components/landing/faq";
import { FeatureTour } from "@/components/landing/feature-tour";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Pricing } from "@/components/landing/pricing";
import { SampleReading } from "@/components/landing/sample-reading";
import { SiteHeader } from "@/components/landing/site-header";
import { HeroSky } from "@/components/sky/hero-sky";
import { WordReveal } from "@/components/landing/word-reveal";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <HeroSky
          intro={
            <>
              <h1 className="font-display text-[clamp(2.4rem,4.3vw,3.7rem)] leading-[1.05] font-medium text-balance">
                <WordReveal text="The sky on the day you were born, explained line by line." />
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground text-pretty">
                Enter your birth date to see where every planet was. A full reading adds your birth time
                and place, then explains each placement and names the planet, sign and house behind
                every line.
              </p>
            </>
          }
        />
        <HowItWorks />
        <FeatureTour />
        <BigThree />
        <SampleReading />
        <Pricing />
        <Faq />
      </main>
      <SiteFooter />
    </>
  );
}
