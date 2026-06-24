import Link from "next/link";
import { Logo } from "./Logo";

const links = [
  { href: "/", label: "Overview" },
  { href: "/ventures", label: "Ventures" },
];

export function Nav() {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-black/60 backdrop-blur supports-[backdrop-filter]:bg-black/40">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-3 group">
          <Logo size="sm" />
          <span className="font-mono text-sm tracking-wider text-white/90">
            THE INNOVATOR PROJECTS
          </span>
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-md px-3 py-1.5 text-white/70 transition hover:bg-white/5 hover:text-white"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
