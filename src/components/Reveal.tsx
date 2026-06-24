"use client";

import { ReactNode, useEffect, useRef, useState } from "react";

/**
 * Reveal — scroll-triggered fade + rise animation.
 *
 * Uses IntersectionObserver to detect when the element enters the
 * viewport, then animates it in once. Runs only on the client.
 *
 * Props:
 *   delay   — ms to wait after entry before animating in
 *   as      — element tag (defaults to div)
 *   y       — translate-Y distance in px (default 32)
 *   duration — animation duration in ms (default 900)
 */
export function Reveal({
  children,
  delay = 0,
  y = 32,
  duration = 900,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        const e = entries[0];
        if (e.isIntersecting) {
          if (delay > 0) setTimeout(() => setVisible(true), delay);
          else setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -10% 0px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [delay]);

  return (
    <div
      ref={ref}
      style={{
        transitionDuration: `${duration}ms`,
        transform: visible ? "translateY(0)" : `translateY(${y}px)`,
        opacity: visible ? 1 : 0,
      }}
      className={`transition-all ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}
