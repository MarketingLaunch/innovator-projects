import Link from "next/link";
import { Card, Pill } from "@/components/Card";
import { VENTURES } from "@/lib/content";

export default function VenturesPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12 space-y-10">
      <section>
        <div className="font-mono text-[10px] uppercase tracking-[0.4em] text-white/30 mb-3">
          Portfolio
        </div>
        <h1 className="display-xl text-white text-[clamp(2.2rem,5vw,4rem)]">
          Active Ventures.
        </h1>
        <p className="mt-4 text-white/55 max-w-2xl text-base leading-relaxed">
          Companies the studio is currently building, operating, or scaling.
          Each venture sits inside a portfolio tier with a specific role in the
          studio&apos;s pipeline.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {VENTURES.map((c) => (
          <Link key={c.slug} href={`/ventures/${c.slug}`} className="block group">
            <Card className="h-full transition group-hover:border-white/20">
              <div className="flex items-start justify-between gap-3 mb-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">
                  {c.role}
                </span>
                <Pill
                  tone={c.tier === 1 ? "accent" : c.tier === 2 ? "good" : "warn"}
                >
                  Tier {c.tier}
                </Pill>
              </div>
              <h3 className="text-xl text-white font-semibold">{c.name}</h3>
              {c.status && (
                <p className="text-white/45 text-xs mt-3 font-mono">
                  STATUS · {c.status}
                </p>
              )}
            </Card>
          </Link>
        ))}
      </section>
    </div>
  );
}
