"use client";

import type { ComponentProps, MouseEvent } from "react";

/**
 * The one entry action on the page: brings the hero form into view and puts
 * the cursor in the birth-date field. Without JS it still jumps to the hero.
 */
export function StartLink({ onClick, ...props }: ComponentProps<"a">) {
  function handle(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e);
    const input = document.getElementById("birth-date");
    if (!input || e.defaultPrevented) return;
    e.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    input.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    input.focus({ preventScroll: true });
  }
  return <a href="#top" {...props} onClick={handle} />;
}
