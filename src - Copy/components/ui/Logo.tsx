import { Link } from "react-router-dom";

export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="dz-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff4d6" />
          <stop offset="0.55" stopColor="#e6c27a" />
          <stop offset="1" stopColor="#c8923a" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="62" height="62" rx="16" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.16)" strokeWidth="2" />
      <path d="M19 15h13c10 0 17 7 17 17s-7 17-17 17H19z" fill="none" stroke="url(#dz-g)" strokeWidth="5" strokeLinejoin="round" />
      <path d="M28 24l12 8-12 8z" fill="url(#dz-g)" />
    </svg>
  );
}

export function Logo({ to = "/", size = "md" }: { to?: string; size?: "md" | "lg" }) {
  const lg = size === "lg";
  return (
    <Link to={to} className="group inline-flex items-center gap-3" aria-label="DEEZRAA SCENE PACK — home">
      <LogoMark className={`${lg ? "h-14 w-14" : "h-9 w-9"} transition-transform duration-500 group-hover:rotate-[-6deg] group-hover:scale-105`} />
      <span className="flex flex-col leading-none">
        <span className={`font-display font-extrabold tracking-[0.14em] text-white ${lg ? "text-3xl" : "text-lg"}`}>DEEZRAA</span>
        <span className={`mt-1 font-medium tracking-[0.42em] text-gold ${lg ? "text-xs" : "text-[0.6rem]"}`}>SCENE PACK</span>
      </span>
    </Link>
  );
}
