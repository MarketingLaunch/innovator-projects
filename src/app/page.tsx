import Link from "next/link";
import { Card, CardHeader, Pill } from "@/components/Card";
import { Logo } from "@/components/Logo";
import { Reveal } from "@/components/Reveal";
import { PHASES, TIERS, VENTURES } from "@/lib/content";

export default function Home() {
  return (
    <div className="-mx-6 sm:-mx-0">
      {/* ═══════════════════════════════════════════ HERO ═══ */}
      <section className="atmosphere relative flex min-h-[100svh] flex-col items-center justify-center px-6">
        <Reveal duration={1400}>
          <Logo
            size="xl"
            className="drift-slow drop-shadow-[0_0_80px_rgba(255,255,255,0.18)]"
          />
        </Reveal>

        <Reveal delay={400} duration={1200} y={20}>
          <div className="mt-10 text-center">
            <div className="font-mono text-[10px] uppercase tracking-[0.5em] text-white/35 mb-6">
              The Innovator Projects
            </div>
            <h1 className="display-xxl text-white text-[clamp(3.5rem,9vw,8rem)]">
              Innovating
              <br />
              the&nbsp;Future.
            </h1>
          </div>
        </Reveal>

        <Reveal delay={900} duration={1200}>
          <p className="mt-12 max-w-2xl text-center text-white/55 text-base sm:text-lg leading-relaxed font-light">
            We don&apos;t invest in founders. We become them. An AI-native
            venture studio that conceives, builds, launches, and scales
            companies at the speed of software.
          </p>
        </Reveal>

        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
          <div className="scroll-hint font-mono text-[9px] uppercase tracking-[0.4em] text-white/40">
            Scroll
          </div>
          <div className="h-12 w-px bg-gradient-to-b from-white/40 to-transparent" />
        </div>
      </section>

      {/* ═══════════════════════════════════════════ MANIFESTO ═══ */}
      <section className="relative section-pad px-6">
        <div className="rule-hairline absolute inset-x-0 top-0" />
        <div className="mx-auto max-w-5xl">
          <Reveal>
            <div className="font-mono text-[10px] uppercase tracking-[0.4em] text-white/30 mb-10">
              01 — Doctrine
            </div>
          </Reveal>

          <Reveal delay={200}>
            <h2 className="display-xl text-white text-[clamp(2.5rem,6.5vw,5.5rem)] max-w-5xl">
              Most venture firms{" "}
              <span className="text-white/30">place bets.</span>
              <br />
              We build the companies{" "}
              <span className="text-white/30">they wish they had found first.</span>
            </h2>
          </Reveal>

          <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-16">
            {[
              {
                k: "Proprietary AI systems",
                v: "Our edge isn't capital. It's the systems we built to discover, validate, and ship.",
              },
              {
                k: "Founder-level execution",
                v: "We don't advise. We operate. Every venture in the portfolio has hands on the wheel.",
              },
              {
                k: "Continuous pipeline",
                v: "Idea → MVP → Launch → Capital. The studio doesn't sleep. The cycle runs every day at six.",
              },
            ].map((item, i) => (
              <Reveal key={item.k} delay={i * 150}>
                <div className="border-t border-white/15 pt-5">
                  <div className="font-mono text-[10px] uppercase tracking-[0.28em] text-white/40">
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <div className="mt-3 text-white text-lg font-medium tracking-tight">
                    {item.k}
                  </div>
                  <p className="mt-3 text-white/50 text-sm leading-relaxed">
                    {item.v}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════ PIPELINE ═══ */}
      <section className="relative section-pad px-6 bg-gradient-to-b from-black via-[#06060a] to-black">
        <div className="rule-hairline absolute inset-x-0 top-0" />
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <div className="flex items-baseline justify-between gap-6 mb-16 flex-wrap">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.4em] text-white/30 mb-3">
                  02 — Operating Model
                </div>
                <h2 className="display-xl text-white text-[clamp(2.2rem,5vw,4rem)]">
                  The Four-Phase Pipeline.
                </h2>
              </div>
              <div className="font-mono text-[10px] uppercase tracking-[0.32em] text-white/30 max-w-xs text-right">
                Every venture in the portfolio passes through these four phases.
              </div>
            </div>
          </Reveal>

          <div className="space-y-6">
            {PHASES.map((p, i) => (
              <Reveal key={p.key} delay={i * 100}>
                <div className="relative grid grid-cols-12 gap-6 border-t border-white/12 pt-8 pb-12">
                  <div className="col-span-12 sm:col-span-2 font-mono text-[10px] uppercase tracking-[0.3em] text-white/35">
                    Phase {p.phase} / 04
                  </div>
                  <div className="col-span-12 sm:col-span-10">
                    <h3 className="text-white text-3xl sm:text-5xl display-xl tracking-tight">
                      {p.name}
                    </h3>
                    <p className="mt-4 text-white/50 text-base sm:text-lg leading-relaxed max-w-xl">
                      {p.blurb}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════ TIERS ═══ */}
      <section className="relative section-pad px-6">
        <div className="rule-hairline absolute inset-x-0 top-0" />
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <div className="mb-16">
              <div className="font-mono text-[10px] uppercase tracking-[0.4em] text-white/30 mb-3">
                03 — Portfolio Philosophy
              </div>
              <h2 className="display-xl text-white text-[clamp(2.2rem,5vw,4rem)] max-w-3xl">
                Three tiers.
                <br />
                <span className="text-white/35">One engine.</span>
              </h2>
            </div>
          </Reveal>

          <div className="space-y-8">
            {TIERS.map((t, i) => (
              <Reveal key={t.n} delay={i * 120}>
                <div
                  className={`grid grid-cols-12 gap-6 border-t border-white/12 pt-10 pb-10 ${
                    i % 2 === 1 ? "md:pl-24" : ""
                  }`}
                >
                  <div className="col-span-12 md:col-span-3">
                    <div className="font-mono text-[10px] uppercase tracking-[0.32em] text-white/35">
                      Tier
                    </div>
                    <div className="mt-1 text-7xl display-xxl text-white tabular-nums">
                      {t.n}
                    </div>
                  </div>
                  <div className="col-span-12 md:col-span-6">
                    <h3 className="text-white text-2xl sm:text-3xl display-xl">
                      {t.label}
                    </h3>
                    <p className="mt-4 text-white/55 text-base leading-relaxed">
                      {t.blurb}
                    </p>
                  </div>
                  <div className="col-span-12 md:col-span-3 flex flex-wrap content-start gap-2">
                    {t.examples.map((e) => (
                      <span
                        key={e}
                        className="border border-white/15 rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-white/70"
                      >
                        {e}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════ VENTURES ═══ */}
      <section className="relative section-pad px-6 bg-gradient-to-b from-black via-[#06060a] to-black">
        <div className="rule-hairline absolute inset-x-0 top-0" />
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <div className="flex items-end justify-between mb-12 flex-wrap gap-6">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.4em] text-white/30 mb-3">
                  04 — Portfolio
                </div>
                <h2 className="display-xl text-white text-[clamp(2.2rem,5vw,4rem)]">
                  Active Ventures.
                </h2>
              </div>
              <Link
                href="/ventures"
                className="font-mono text-[11px] uppercase tracking-[0.32em] text-white/55 hover:text-white transition"
              >
                View all →
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-white/10 border border-white/10 overflow-hidden">
            {VENTURES.map((c, i) => (
              <Reveal key={c.slug} delay={i * 100}>
                <Link
                  href={`/ventures/${c.slug}`}
                  className="group block bg-black hover:bg-[#0a0a0d] transition p-8 sm:p-12 h-full"
                >
                  <div className="flex items-center justify-between mb-8">
                    <div className="font-mono text-[10px] uppercase tracking-[0.32em] text-white/35">
                      {c.role}
                    </div>
                    <Pill
                      tone={
                        c.tier === 1 ? "accent" : c.tier === 2 ? "good" : "warn"
                      }
                    >
                      T{c.tier}
                    </Pill>
                  </div>
                  <h3 className="text-white text-3xl sm:text-4xl display-xl">
                    {c.name}
                  </h3>
                  {c.status && (
                    <div className="mt-6 pt-6 border-t border-white/10 font-mono text-[10px] uppercase tracking-[0.22em] text-white/40">
                      Status · {c.status}
                    </div>
                  )}
                  <div className="mt-8 font-mono text-[11px] uppercase tracking-[0.22em] text-white/35 group-hover:text-white transition">
                    Learn more →
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════ STATUS ═══ */}
      <section className="relative section-pad px-6">
        <div className="rule-hairline absolute inset-x-0 top-0" />
        <div className="mx-auto max-w-6xl">
          <Reveal delay={300}>
            <div className="flex items-center gap-3 text-[10px] font-mono uppercase tracking-[0.4em] text-white/40">
              <span className="pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-white" />
              <span>The studio is operating</span>
              <span className="text-white/20">·</span>
              <span>Daily 6 AM autonomous cycle</span>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
