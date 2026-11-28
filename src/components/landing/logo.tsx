"use client";

import { useEffect, useRef } from "react";
import { site } from "@/lib/site";

const CX = 14;
const CY = 14;
const ORBIT = 11;
const REST = -0.5; // radians, upper right: where the dot sits before the cursor moves

/**
 * The brand mark: a ring, a centre point, and a gold dot that orbits the ring
 * to face the cursor wherever it is on the page. Near the mark, the dot swells
 * and steps out toward the pointer. rAF writes straight to the SVG, so React
 * never re-renders.
 */
export function LogoMark({
  className = "size-7",
  tone = "light",
}: {
  className?: string;
  tone?: "light" | "dark";
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const dot = dotRef.current;
    if (!svg || !dot) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let target = REST;
    let angle = REST;
    let near = false;
    let raf = 0;
    let last = 0;
    // Cache the mark's centre; reading layout on every pointermove causes frame spikes.
    let cx = 0;
    let cy = 0;
    let size = 28;
    const measure = () => {
      const box = svg.getBoundingClientRect();
      cx = box.left + box.width / 2;
      cy = box.top + box.height / 2;
      size = box.width;
    };

    const place = (a: number) => {
      const r = near ? ORBIT + 1.5 : ORBIT;
      dot.setAttribute("cx", (CX + r * Math.cos(a)).toFixed(2));
      dot.setAttribute("cy", (CY + r * Math.sin(a)).toFixed(2));
      dot.setAttribute("r", near ? "2.6" : "2");
    };

    const step = (t: number) => {
      const dt = Math.min((t - (last || t)) / 1000, 1 / 30) || 1 / 60;
      last = t;
      // shortest way round the circle, damped the same at 60 Hz and 120 Hz
      let d = target - angle;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      const alpha = reduce ? 1 : 1 - Math.pow(1 - 0.14, dt * 60);
      angle += d * alpha;
      place(angle);
      if (Math.abs(d) > 0.002) {
        raf = requestAnimationFrame(step);
      } else {
        raf = 0;
        last = 0;
      }
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const x = e.clientX - cx;
      const y = e.clientY - cy;
      near = Math.hypot(x, y) < size * 1.2;
      target = Math.atan2(y, x);
      kick();
    };
    const onLeave = () => {
      near = false;
      target = REST;
      kick();
    };

    measure();
    place(angle);
    const ro = new ResizeObserver(measure);
    ro.observe(svg);
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  const dark = tone === "dark";

  return (
    <svg ref={svgRef} viewBox="0 0 28 28" className={`overflow-visible ${className}`} aria-hidden>
      <circle
        cx={CX}
        cy={CY}
        r={ORBIT}
        fill="none"
        className={dark ? "stroke-[#d9cff5]/70" : "stroke-primary"}
        strokeWidth={1.4}
      />
      <circle cx={CX} cy={CY} r="2.5" className={dark ? "fill-[#d9cff5]" : "fill-primary"} />
      <circle
        ref={dotRef}
        cx={(CX + ORBIT * Math.cos(REST)).toFixed(2)}
        cy={(CY + ORBIT * Math.sin(REST)).toFixed(2)}
        r="2"
        className="fill-gold"
      />
    </svg>
  );
}

export function Logo({
  className,
  markClassName = "size-10",
}: {
  className?: string;
  markClassName?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-3 ${className ?? ""}`}>
      <LogoMark className={markClassName} />
      <span className="font-display text-xl font-medium">{site.name}</span>
    </span>
  );
}
