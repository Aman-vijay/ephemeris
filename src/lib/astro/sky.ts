import * as Astronomy from "astronomy-engine";
import { signs } from "@/lib/site";

/**
 * Geocentric ecliptic positions for the landing-page sky.
 * Pure functions, no React. Longitudes are degrees in [0, 360).
 */

export const BODIES = [
  { key: "moon", name: "Moon", glyph: "☽︎", body: Astronomy.Body.Moon, orbit: 0.95, size: 0.12, color: "#efe8da" },
  { key: "mercury", name: "Mercury", glyph: "☿︎", body: Astronomy.Body.Mercury, orbit: 1.25, size: 0.07, color: "#c9bbef" },
  { key: "venus", name: "Venus", glyph: "♀︎", body: Astronomy.Body.Venus, orbit: 1.55, size: 0.1, color: "#f0d9c4" },
  { key: "sun", name: "Sun", glyph: "☉︎", body: Astronomy.Body.Sun, orbit: 1.88, size: 0.2, color: "#f2c46d" },
  { key: "mars", name: "Mars", glyph: "♂︎", body: Astronomy.Body.Mars, orbit: 2.18, size: 0.09, color: "#d98e7a" },
  { key: "jupiter", name: "Jupiter", glyph: "♃︎", body: Astronomy.Body.Jupiter, orbit: 2.48, size: 0.16, color: "#e3cfae" },
  { key: "saturn", name: "Saturn", glyph: "♄︎", body: Astronomy.Body.Saturn, orbit: 2.76, size: 0.14, color: "#d8c79a" },
  { key: "uranus", name: "Uranus", glyph: "♅︎", body: Astronomy.Body.Uranus, orbit: 3.0, size: 0.1, color: "#a9d4dc" },
  { key: "neptune", name: "Neptune", glyph: "♆︎", body: Astronomy.Body.Neptune, orbit: 3.2, size: 0.1, color: "#8fa3e6" },
  { key: "pluto", name: "Pluto", glyph: "♇︎", body: Astronomy.Body.Pluto, orbit: 3.38, size: 0.06, color: "#b6a6c9" },
] as const;

export type BodyKey = (typeof BODIES)[number]["key"];

export type BodyPosition = {
  key: BodyKey;
  name: string;
  glyph: string;
  lon: number;
  signIndex: number;
  sign: string;
  deg: number;
  retro: boolean;
};

const DAY_MS = 86_400_000;
const norm = (d: number) => ((d % 360) + 360) % 360;

export function longitude(body: Astronomy.Body, date: Date): number {
  if (body === Astronomy.Body.Sun) return norm(Astronomy.SunPosition(date).elon);
  if (body === Astronomy.Body.Moon) return norm(Astronomy.EclipticGeoMoon(date).lon);
  return norm(Astronomy.Ecliptic(Astronomy.GeoVector(body, date, true)).elon);
}

export function signFor(lon: number) {
  const signIndex = Math.floor(norm(lon) / 30);
  return { signIndex, sign: signs[signIndex].name, deg: Math.floor(norm(lon) % 30) };
}

export function skyAt(date: Date): BodyPosition[] {
  const next = new Date(date.getTime() + DAY_MS);
  return BODIES.map((b) => {
    const lon = longitude(b.body, date);
    let motion = longitude(b.body, next) - lon;
    if (motion > 180) motion -= 360;
    if (motion < -180) motion += 360;
    return {
      key: b.key,
      name: b.name,
      glyph: b.glyph,
      lon,
      ...signFor(lon),
      retro: motion < 0,
    };
  });
}

/** Moon sign at the start and end of a local calendar day; differs when it changes sign that day. */
export function moonSignsOnDay(date: Date) {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start.getTime() + DAY_MS - 60_000);
  const a = signFor(longitude(Astronomy.Body.Moon, start)).sign;
  const b = signFor(longitude(Astronomy.Body.Moon, end)).sign;
  return a === b ? [a] : [a, b];
}

export function moonPhase(date: Date) {
  const angle = Astronomy.MoonPhase(date);
  const lit = Astronomy.Illumination(Astronomy.Body.Moon, date).phase_fraction;
  return { angle, lit, name: phaseName(angle) };
}

export function phaseName(angle: number) {
  if (angle < 10 || angle >= 350) return "New moon";
  if (angle < 80) return "Waxing crescent";
  if (angle < 100) return "First quarter";
  if (angle < 170) return "Waxing gibbous";
  if (angle < 190) return "Full moon";
  if (angle < 260) return "Waning gibbous";
  if (angle < 280) return "Last quarter";
  return "Waning crescent";
}

export function nextPhase(targetAngle: 0 | 180, from: Date) {
  return Astronomy.SearchMoonPhase(targetAngle, from, 40)?.date ?? null;
}
