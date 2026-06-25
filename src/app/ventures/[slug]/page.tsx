import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, Pill } from "@/components/Card";
import { getVenture, VENTURES } from "@/lib/content";

export async function generateStaticParams() {
  return VENTURES.map((v) => ({ slug: v.slug }));
}

export default async function VenturePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const venture = getVenture(slug);
  if (!venture) notFound();

  return (
    <div className="mx-auto max-w-4xl px-6 py-12 space-y-8">
      <div>
        <Link
          href="/ventures"
          className="font-mono text-[11px] uppercase tracking-[0.4em] text-white/40 hover:text-white"
        >
          ← Ventures
        </Link>
      </div>

      <Card>
        <div className="mb-6 flex items-center gap-2">
          <Pill
            tone={
              venture.tier === 1
                ? "accent"
                : venture.tier === 2
                  ? "good"
                  : "warn"
            }
          >
            Tier {venture.tier}
          </Pill>
          <Pill tone="neutral">{venture.role}</Pill>
        </div>

        <h1 className="display-xl text-white text-[clamp(2rem,5vw,3.5rem)] mb-6">
          {venture.name}
        </h1>

        <p className="text-white/65 text-lg leading-relaxed mb-8">
          {venture.blurb}
        </p>

        {venture.platformUrl && (
          <a
            href={venture.platformUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-md bg-white text-black px-6 py-3 text-sm font-medium tracking-tight hover:bg-white/85 transition mb-8"
          >
            {venture.platformCta ?? "Visit platform →"}
          </a>
        )}

        {venture.status && (
          <div className="border-t border-white/10 pt-6">
            <div className="font-mono text-[10px] uppercase tracking-[0.32em] text-white/40 mb-2">
              Status
            </div>
            <div className="text-white">{venture.status}</div>
          </div>
        )}
      </Card>

      <div className="text-center">
        <Link
          href="/ventures"
          className="inline-block font-mono text-[11px] uppercase tracking-[0.32em] text-white/55 hover:text-white transition"
        >
          ← Back to all ventures
        </Link>
      </div>
    </div>
  );
}
