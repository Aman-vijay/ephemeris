import { useSyncExternalStore } from "react";

let cached: Date | null = null;
const subscribe = () => () => {};
const getNow = () => (cached ??= new Date());
const getServerNow = () => null;

/**
 * The current time, read once on the client. Returns null during prerender so
 * time-dependent output is never baked into static HTML.
 */
export function useClientNow(): Date | null {
  return useSyncExternalStore(subscribe, getNow, getServerNow);
}
