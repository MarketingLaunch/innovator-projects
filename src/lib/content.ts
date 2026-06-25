/**
 * Public marketing site content — all hardcoded.
 *
 * Unlike the internal studio console, this build runs on Vercel and
 * has no access to the operational filesystem (briefs, build-lab specs,
 * digests). Everything visible to the public lives in this file.
 *
 * To update: edit here, commit, push. Vercel auto-deploys.
 */

export type Venture = {
  slug: string;
  name: string;
  tier: 1 | 2 | 3;
  role: string;
  blurb: string;
  status?: string;
  /** Live platform / product URL. Renders as a CTA button on the venture page. */
  platformUrl?: string;
  platformCta?: string;
};

export type Phase = {
  key: string;
  name: string;
  phase: number;
  blurb: string;
};

export type Tier = {
  n: 1 | 2 | 3;
  label: string;
  blurb: string;
  examples: string[];
};

export const VENTURES: Venture[] = [
  {
    slug: "innovator-launch",
    name: "Innovator Launch",
    tier: 2,
    role: "Marketing automation engine",
    blurb:
      "The studio's distribution weapon. AI-powered campaign manager that turns a brief into ad copy, image concepts, scheduled posts — operator-approved, never autonomous.",
    status: "Operational v0.1",
  },
  {
    slug: "stratintel",
    name: "Stratintel",
    tier: 1,
    role: "Strategic intelligence platform",
    blurb:
      "Continuously-updated, structured intelligence for funds, corp-dev teams, and strategy groups. Shares signal infrastructure with our internal Idea Lab.",
    platformUrl: "https://stratintel.lovable.app",
    platformCta: "Enter Stratintel →",
  },
];

export const PHASES: Phase[] = [
  {
    key: "idea-lab",
    name: "Idea Lab",
    phase: 1,
    blurb: "Opportunity discovery and scoring. Autonomous daily cycle.",
  },
  {
    key: "build-lab",
    name: "Build Lab",
    phase: 2,
    blurb: "AI-generated MVPs in days, not months.",
  },
  {
    key: "growth-lab",
    name: "Growth Lab",
    phase: 3,
    blurb: "Automated launch and distribution.",
  },
  {
    key: "capital-lab",
    name: "Capital Lab",
    phase: 4,
    blurb: "Keep, spin out, or raise — informed by traction.",
  },
];

export const TIERS: Tier[] = [
  {
    n: 1,
    label: "High Conviction",
    blurb:
      "AI infrastructure, automation platforms, B2B SaaS with clear ROI, data and intelligence platforms.",
    examples: ["Stratintel"],
  },
  {
    n: 2,
    label: "Fast Cash, Distribution",
    blurb:
      "AI content tools, marketing tools, niche SaaS that ships in days and prints early cash flow.",
    examples: ["Innovator Launch"],
  },
  {
    n: 3,
    label: "Long Horizon",
    blurb:
      "Defense tech, space and AI infrastructure, advanced systems. Multi-year build, category-defining outcomes.",
    examples: ["CAD AI platform"],
  },
];

export function getVenture(slug: string): Venture | undefined {
  return VENTURES.find((v) => v.slug === slug);
}
