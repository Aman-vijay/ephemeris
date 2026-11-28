import { signs } from "@/lib/site";

/**
 * Server-rendered natal wheel. Pure SVG, zero client JS.
 * Convention: Ascendant on the left, ecliptic longitude increases counter-clockwise.
 * The data below is a SAMPLE chart, not a real person.
 */

const CX = 300;
const CY = 300;
const R_TICKS = 292;
const R_OUTER = 268;
const R_ZODIAC_IN = 218;
const R_HOUSE_IN = 160;
const R_ASPECT = 150;

const ASC = 186; // sample ascendant, ecliptic longitude in degrees

const bodies = [
  { key: "sun", glyph: "☉︎", name: "Sun", lon: 285 },
  { key: "moon", glyph: "☽︎", name: "Moon", lon: 52 },
  { key: "mercury", glyph: "☿︎", name: "Mercury", lon: 301 },
  { key: "venus", glyph: "♀︎", name: "Venus", lon: 330 },
  { key: "mars", glyph: "♂︎", name: "Mars", lon: 118 },
  { key: "jupiter", glyph: "♃︎", name: "Jupiter", lon: 78 },
  { key: "saturn", glyph: "♄︎", name: "Saturn", lon: 349 },
  { key: "uranus", glyph: "♅︎", name: "Uranus", lon: 215 },
  { key: "neptune", glyph: "♆︎", name: "Neptune", lon: 240 },
  { key: "pluto", glyph: "♇︎", name: "Pluto", lon: 160 },
] as const;

const aspectDefs = [
  { name: "conjunction", angle: 0, orb: 8, tense: false },
  { name: "sextile", angle: 60, orb: 5, tense: false },
  { name: "square", angle: 90, orb: 6, tense: true },
  { name: "trine", angle: 120, orb: 7, tense: false },
  { name: "opposition", angle: 180, orb: 8, tense: true },
] as const;

const toRad = (deg: number) => (deg * Math.PI) / 180;
/** Ecliptic longitude -> screen angle (math convention, CCW from +x). */
const screenAngle = (lon: number) => 180 + (lon - ASC);
const point = (lon: number, r: number) => {
  const a = toRad(screenAngle(lon));
  return { x: CX + r * Math.cos(a), y: CY - r * Math.sin(a) };
};
const f = (n: number) => n.toFixed(2);

function sector(startLon: number, endLon: number, rIn: number, rOut: number) {
  const a = point(startLon, rOut);
  const b = point(endLon, rOut);
  const c = point(endLon, rIn);
  const d = point(startLon, rIn);
  // longitude increases CCW on screen, which is sweep-flag 0 in SVG (y down)
  return `M${f(a.x)} ${f(a.y)} A${rOut} ${rOut} 0 0 0 ${f(b.x)} ${f(b.y)} L${f(c.x)} ${f(c.y)} A${rIn} ${rIn} 0 0 1 ${f(d.x)} ${f(d.y)}Z`;
}

function signOf(lon: number) {
  const idx = Math.floor((((lon % 360) + 360) % 360) / 30);
  return { sign: signs[idx].name, deg: Math.floor(lon % 30) };
}

const aspects = bodies.flatMap((a, i) =>
  bodies.slice(i + 1).flatMap((b) => {
    const diff = Math.abs(a.lon - b.lon);
    const sep = diff > 180 ? 360 - diff : diff;
    const hit = aspectDefs.find((d) => Math.abs(sep - d.angle) <= d.orb);
    return hit ? [{ a, b, ...hit }] : [];
  }),
);

export function NatalWheel({ className }: { className?: string }) {
  const label = `Sample natal chart wheel. ${bodies
    .map((b) => {
      const s = signOf(b.lon);
      return `${b.name} in ${s.sign} ${s.deg} degrees`;
    })
    .join(", ")}.`;

  return (
    <svg
      viewBox="0 0 600 600"
      role="img"
      aria-label={label}
      className={className}
    >
      {/* ambient degree ticks: the only moving part, purely ornamental */}
      <g className="wheel-turn" aria-hidden>
        {Array.from({ length: 120 }, (_, i) => {
          const major = i % 10 === 0;
          const mid = i % 5 === 0;
          const a = toRad(i * 3);
          const r1 = R_TICKS;
          const r2 = R_TICKS - (major ? 12 : mid ? 8 : 4);
          return (
            <line
              key={i}
              x1={f(CX + r1 * Math.cos(a))}
              y1={f(CY - r1 * Math.sin(a))}
              x2={f(CX + r2 * Math.cos(a))}
              y2={f(CY - r2 * Math.sin(a))}
              className={major ? "stroke-gold" : "stroke-foreground/25"}
              strokeWidth={major ? 1.5 : 1}
            />
          );
        })}
      </g>

      {/* zodiac ring */}
      {signs.map((s, i) => (
        <path
          key={s.name}
          d={sector(i * 30, (i + 1) * 30, R_ZODIAC_IN, R_OUTER)}
          className={
            i % 2 === 0
              ? "fill-card stroke-border"
              : "fill-secondary stroke-border"
          }
          strokeWidth={1}
        />
      ))}
      {signs.map((s, i) => {
        const p = point(i * 30 + 15, (R_OUTER + R_ZODIAC_IN) / 2);
        return (
          <text
            key={s.name}
            x={f(p.x)}
            y={f(p.y)}
            textAnchor="middle"
            dominantBaseline="central"
            className="glyph fill-secondary-foreground"
            fontSize={22}
            aria-hidden
          >
            {s.glyph}
          </text>
        );
      })}

      {/* house ring (equal houses from the ascendant) */}
      <circle
        cx={CX}
        cy={CY}
        r={R_ZODIAC_IN}
        className="fill-background stroke-border"
      />
      <circle cx={CX} cy={CY} r={R_HOUSE_IN} className="fill-card stroke-border" />
      {Array.from({ length: 12 }, (_, i) => {
        const lon = ASC + i * 30;
        const axis = i === 0 || i === 6;
        const o = point(lon, R_ZODIAC_IN);
        const n = point(lon, R_HOUSE_IN);
        const num = point(lon + 15, R_HOUSE_IN + 11);
        return (
          <g key={i} aria-hidden>
            <line
              x1={f(o.x)}
              y1={f(o.y)}
              x2={f(n.x)}
              y2={f(n.y)}
              className={axis ? "stroke-primary" : "stroke-border"}
              strokeWidth={axis ? 2 : 1}
            />
            <text
              x={f(num.x)}
              y={f(num.y)}
              textAnchor="middle"
              dominantBaseline="central"
              className="fill-muted-foreground"
              fontSize={10}
            >
              {i + 1}
            </text>
          </g>
        );
      })}

      {/* ASC / DSC labels */}
      <text
        x={CX - R_OUTER - 2}
        y={CY - 10}
        textAnchor="end"
        className="fill-primary font-medium"
        fontSize={12}
        letterSpacing={1}
        aria-hidden
      >
        ASC
      </text>

      {/* aspect lines */}
      <g aria-hidden>
        {aspects.map(({ a, b, tense, name }) => {
          const p = point(a.lon, R_ASPECT);
          const q = point(b.lon, R_ASPECT);
          return (
            <line
              key={`${a.key}-${b.key}-${name}`}
              x1={f(p.x)}
              y1={f(p.y)}
              x2={f(q.x)}
              y2={f(q.y)}
              className={tense ? "stroke-chart-4" : "stroke-primary"}
              strokeWidth={1.25}
              strokeOpacity={tense ? 0.7 : 0.55}
              strokeDasharray={tense ? "4 3" : undefined}
            />
          );
        })}
      </g>

      {/* planets */}
      {bodies.map((b) => {
        const tick = point(b.lon, R_ZODIAC_IN);
        const tickIn = point(b.lon, R_ZODIAC_IN + 8);
        const p = point(b.lon, R_ZODIAC_IN - 24);
        const dot = point(b.lon, R_ASPECT);
        return (
          <g key={b.key} aria-hidden>
            <line
              x1={f(tick.x)}
              y1={f(tick.y)}
              x2={f(tickIn.x)}
              y2={f(tickIn.y)}
              className="stroke-primary"
              strokeWidth={1.5}
            />
            <circle cx={f(dot.x)} cy={f(dot.y)} r={3} className="fill-primary" />
            <text
              x={f(p.x)}
              y={f(p.y)}
              textAnchor="middle"
              dominantBaseline="central"
              className="glyph fill-foreground"
              fontSize={22}
            >
              {b.glyph}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export const sampleBodies = bodies.map((b) => ({
  ...b,
  ...signOf(b.lon),
  house: Math.floor((((b.lon - ASC) % 360) + 360) % 360 / 30) + 1,
}));
