"use client";

import { Component, type ReactNode } from "react";

/** If WebGL is unavailable or the scene throws, keep the hero usable: the planet list and time control still work. */
export class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="grid size-full place-items-center px-8 text-center text-sm text-night-foreground/60">
          The 3D sky can&rsquo;t run in this browser. The positions below are the same data.
        </div>
      );
    }
    return this.props.children;
  }
}
