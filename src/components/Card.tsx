import { ReactNode } from "react";

/**
 * Card — the surface primitive.
 *
 * Monochrome aesthetic: subtle white-edged border, near-black fill, faint
 * inner glow on hover (handled by callers via `group-hover` utilities).
 */
export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`relative rounded-xl border border-[var(--line)] bg-[var(--color-card)]/85 p-5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] backdrop-blur-sm transition ${className}`}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  eyebrow,
  title,
  right,
}: {
  eyebrow?: string;
  title: string;
  right?: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 mb-3">
      <div>
        {eyebrow && (
          <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/40">
            {eyebrow}
          </div>
        )}
        <h3 className="text-base font-semibold text-white mt-0.5 tracking-tight">
          {title}
        </h3>
      </div>
      {right}
    </div>
  );
}

/**
 * Pill — small status / category chip.
 *
 * All tones now monochrome (no color tints). Differentiation is by
 * border + fill intensity. Keeps the brand pure black-and-white.
 *
 * The semantic names are preserved (good/warn/accent/muted) so the rest
 * of the app doesn't need to change — just the *look* shifts.
 */
export function Pill({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "good" | "warn" | "muted" | "accent";
}) {
  const tones: Record<string, string> = {
    // Strongest: bright on dark — the "live / good" feel without color
    good: "bg-white text-black border-white",
    // Accent: outlined high-contrast
    accent: "bg-white/[0.04] text-white border-white/40",
    // Neutral: balanced default
    neutral: "bg-white/[0.04] text-white/80 border-white/15",
    // Warn: just dimmer + outlined
    warn: "bg-white/[0.02] text-white/60 border-white/25",
    // Muted: barely there
    muted: "bg-white/[0.02] text-white/30 border-white/8",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-[0.18em] ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
