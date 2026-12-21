import Link from "next/link";

export function LogoMark({ className = "h-9 w-9", light = false }: { className?: string; light?: boolean }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="12" className={light ? "fill-white/10" : "fill-ink"} />
      <g className="stroke-mint" strokeWidth="3" strokeLinecap="round">
        <path d="M20 10v20M10 20h20" />
        <path d="M13 13l14 14M27 13L13 27" className="stroke-white/35" strokeWidth="2" />
      </g>
      <circle cx="20" cy="20" r="3.2" className="fill-mint" />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="group inline-flex items-center gap-2.5" aria-label="Aster Medical Clinic, home">
      <LogoMark light={light} />
      <span className="flex flex-col leading-none">
        <span className={`font-display text-xl font-extrabold tracking-tight ${light ? "text-white" : "text-ink"}`}>
          Aster
        </span>
        <span className={`text-[10px] font-medium uppercase tracking-[0.22em] ${light ? "text-white/55" : "text-mist"}`}>
          Medical Clinic
        </span>
      </span>
    </Link>
  );
}
