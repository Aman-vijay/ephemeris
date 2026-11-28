import { describe, expect, it } from "vitest";
import { signs } from "@/lib/site";
import { BODIES, moonPhase, moonSignsOnDay, phaseName, signFor, skyAt } from "./sky";

const J2000 = new Date("2000-01-01T12:00:00Z");
const at = (key: string, d = J2000) => skyAt(d).find((b) => b.key === key)!;

describe("signFor", () => {
  it("maps longitude to sign and whole degrees", () => {
    expect(signFor(0)).toEqual({ signIndex: 0, sign: "Aries", deg: 0 });
    expect(signFor(29.99)).toEqual({ signIndex: 0, sign: "Aries", deg: 29 });
    expect(signFor(30)).toEqual({ signIndex: 1, sign: "Taurus", deg: 0 });
    expect(signFor(359.9)).toEqual({ signIndex: 11, sign: "Pisces", deg: 29 });
  });

  it("wraps values outside [0, 360)", () => {
    expect(signFor(360).sign).toBe("Aries");
    expect(signFor(-1).sign).toBe("Pisces");
    expect(signFor(725).signIndex).toBe(0);
  });

  it("covers all twelve signs in order", () => {
    expect(Array.from({ length: 12 }, (_, i) => signFor(i * 30 + 15).sign)).toEqual(
      signs.map((s) => s.name),
    );
  });
});

describe("skyAt", () => {
  it("returns one position per body, in order", () => {
    expect(skyAt(J2000).map((p) => p.key)).toEqual(BODIES.map((b) => b.key));
  });

  it("puts the Sun at about 280.4° (Capricorn) at J2000", () => {
    const sun = at("sun");
    expect(sun.lon).toBeCloseTo(280.4, 0);
    expect(sun.sign).toBe("Capricorn");
  });

  it("puts the Moon at about 223° (Scorpio) at J2000", () => {
    const moon = at("moon");
    expect(moon.lon).toBeGreaterThan(222);
    expect(moon.lon).toBeLessThan(225);
    expect(moon.sign).toBe("Scorpio");
  });

  it("keeps every longitude in [0, 360) across the supported range", () => {
    for (const year of [1800, 1900, 2000, 2100]) {
      for (const p of skyAt(new Date(Date.UTC(year, 5, 15)))) {
        expect(p.lon).toBeGreaterThanOrEqual(0);
        expect(p.lon).toBeLessThan(360);
      }
    }
  });

  it("never reports the Sun or Moon as retrograde", () => {
    for (let d = 0; d < 400; d += 20) {
      const sky = skyAt(new Date(J2000.getTime() + d * 86_400_000));
      expect(sky.find((b) => b.key === "sun")!.retro).toBe(false);
      expect(sky.find((b) => b.key === "moon")!.retro).toBe(false);
    }
  });

  it("detects Mercury retrograde on 2024-04-10 and direct on 2024-05-10", () => {
    expect(at("mercury", new Date("2024-04-10T12:00:00Z")).retro).toBe(true);
    expect(at("mercury", new Date("2024-05-10T12:00:00Z")).retro).toBe(false);
  });
});

describe("moonSignsOnDay", () => {
  it("returns one or two distinct, adjacent signs", () => {
    for (let d = 0; d < 60; d++) {
      const out = moonSignsOnDay(new Date(Date.UTC(2024, 0, 1 + d, 12)));
      expect([1, 2]).toContain(out.length);
      if (out.length === 2) {
        const [a, b] = out.map((n) => signs.findIndex((s) => s.name === n));
        expect((a + 1) % 12).toBe(b);
      }
    }
  });
});

describe("moon phase", () => {
  it("names the eight phases at their boundaries", () => {
    expect(phaseName(0)).toBe("New moon");
    expect(phaseName(355)).toBe("New moon");
    expect(phaseName(45)).toBe("Waxing crescent");
    expect(phaseName(90)).toBe("First quarter");
    expect(phaseName(135)).toBe("Waxing gibbous");
    expect(phaseName(180)).toBe("Full moon");
    expect(phaseName(225)).toBe("Waning gibbous");
    expect(phaseName(270)).toBe("Last quarter");
    expect(phaseName(315)).toBe("Waning crescent");
  });

  it("finds a full moon on 2000-01-21 (lit fraction near 1)", () => {
    const m = moonPhase(new Date("2000-01-21T05:40:00Z"));
    expect(m.name).toBe("Full moon");
    expect(m.lit).toBeGreaterThan(0.98);
  });

  it("finds a new moon on 2000-01-06 (lit fraction near 0)", () => {
    const m = moonPhase(new Date("2000-01-06T18:14:00Z"));
    expect(m.name).toBe("New moon");
    expect(m.lit).toBeLessThan(0.02);
  });
});

describe("site data", () => {
  it("has twelve uniquely named signs", () => {
    expect(signs).toHaveLength(12);
    expect(new Set(signs.map((s) => s.name)).size).toBe(12);
  });
});
