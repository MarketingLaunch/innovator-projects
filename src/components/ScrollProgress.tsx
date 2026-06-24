"use client";

import { useEffect, useState } from "react";

/**
 * ScrollProgress — hairline bar at top of viewport that fills as the
 * user scrolls down the page. Pure white, blends with the brand.
 *
 * Cinematic-site convention; gives the page a sense of length + motion.
 */
export function ScrollProgress() {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    function update() {
      const h = document.documentElement;
      const scrolled = h.scrollTop;
      const total = h.scrollHeight - h.clientHeight;
      setPct(total > 0 ? (scrolled / total) * 100 : 0);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div className="fixed inset-x-0 top-0 z-50 h-px bg-white/5 pointer-events-none">
      <div
        className="h-full bg-white transition-[width] duration-150 ease-out"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
