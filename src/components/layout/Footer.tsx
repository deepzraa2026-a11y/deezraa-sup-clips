import { Link } from "react-router-dom";
import { Logo } from "@/components/ui/Logo";
import { SocialLinks } from "@/components/ui/SocialLinks";

export function Footer() {
  return (
    <footer className="relative mt-24 border-t border-white/[0.07] bg-gradient-to-b from-transparent to-black/60">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/50">
            Premium cinematic scene packs for your edits. Curated, organised and free to download.
          </p>
        </div>

        <nav aria-label="Footer">
          <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-white/40">Explore</h4>
          <ul className="space-y-3 text-sm">
            <li><Link className="text-white/65 transition-colors hover:text-gold" to="/">Home</Link></li>
            <li><Link className="text-white/65 transition-colors hover:text-gold" to="/browse">Browse Scene Packs</Link></li>
            <li><Link className="text-white/65 transition-colors hover:text-gold" to="/about">About</Link></li>
          </ul>
        </nav>

        <div>
          <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-white/40">Follow DEEZRAA</h4>
          <SocialLinks />
        </div>
      </div>
      <div className="border-t border-white/[0.06] px-5 py-6 text-center text-xs text-white/35 sm:px-8">
        © {new Date().getFullYear()} DEEZRAA SCENE PACK. All rights reserved. All movie and series names belong to their respective owners.
      </div>
    </footer>
  );
}
