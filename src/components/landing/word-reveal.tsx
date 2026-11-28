import type { CSSProperties } from "react";

/**
 * Splits a headline into words that rise in sequence on first paint.
 * Pure CSS: the text is in the HTML, readable without JS, and static under reduced motion.
 */
export function WordReveal({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((w, i) => (
        <span key={i}>
          <span className="word-rise" style={{ "--i": i } as CSSProperties}>
            {w}
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </>
  );
}
