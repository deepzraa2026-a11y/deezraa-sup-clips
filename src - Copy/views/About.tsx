import { Link } from "react-router-dom";
import { ArrowRight, Download, FolderSearch, ShieldCheck, Sparkles } from "lucide-react";
import { useSeo } from "@/lib/seo";
import { SOCIAL_LINKS } from "@/lib/social";
import { InstagramIcon, YouTubeIcon } from "@/components/ui/Icons";
import { LogoMark } from "@/components/ui/Logo";

const STEPS = [
  { icon: FolderSearch, title: "Discover", text: "Browse a curated library of movie and web-series scene packs, or search for the exact title you need." },
  { icon: Sparkles, title: "Preview", text: "Every pack has a high-quality thumbnail, clip or image count and file size so you know what you’re getting." },
  { icon: Download, title: "Download", text: "One tap starts the download — direct ZIP files or secure Google Drive links, on desktop and mobile." },
];

export default function About() {
  useSeo({
    title: "About",
    description: "DEEZRAA SCENE PACK is a premium library of cinematic scene packs for video editors. Learn how it works and follow DEEZRAA on social media.",
  });

  return (
    <div className="mx-auto max-w-5xl px-5 sm:px-8">
      <header className="reveal text-center">
        <LogoMark className="mx-auto h-16 w-16" />
        <span className="eyebrow mt-8">About</span>
        <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
          Scenes built for <span className="text-gold-gradient">editors</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/60">
          DEEZRAA SCENE PACK is a home for premium cinematic scene packs. We organise high-quality scenes from movies and web series
          so creators can spend less time searching and more time editing.
        </p>
      </header>

      <section className="mt-20 grid gap-6 md:grid-cols-3">
        {STEPS.map(({ icon: Icon, title, text }, i) => (
          <div key={title} className="glass glass-hover reveal rounded-3xl p-7" style={{ animationDelay: `${i * 100}ms` }}>
            <div className="glass mb-5 flex h-12 w-12 items-center justify-center rounded-2xl text-gold">
              <Icon className="h-5 w-5" />
            </div>
            <h2 className="font-display text-xl font-semibold text-white">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-white/55">{text}</p>
          </div>
        ))}
      </section>

      <section className="glass-strong mt-10 grid gap-8 rounded-[2rem] p-8 sm:p-12 md:grid-cols-2">
        <div>
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">The platform</h2>
          <p className="mt-4 leading-relaxed text-white/60">
            The library is updated regularly. Packs are sorted by category, searchable by title or movie, and ranked by popularity so the
            best scenes are always easy to find. Every download link is checked and managed by the DEEZRAA team.
          </p>
        </div>
        <ul className="space-y-4">
          {[
            "Curated, cinematic-quality scene packs",
            "Fast search, categories and sorting",
            "Direct ZIP and Google Drive downloads",
            "Optimised for phones, tablets and desktops",
          ].map((t) => (
            <li key={t} className="flex items-start gap-3 text-white/75">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-gold" /> {t}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-20 text-center">
        <span className="eyebrow">Creator</span>
        <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">Follow DEEZRAA</h2>
        <p className="mx-auto mt-3 max-w-md text-white/55">Get news about new scene packs and see the edits made with them.</p>
        <div className="mx-auto mt-8 grid max-w-2xl gap-4 sm:grid-cols-2">
          {[
            { label: "Instagram", handle: "@deezraa_", href: SOCIAL_LINKS.instagram, Icon: InstagramIcon },
            { label: "YouTube", handle: "@Deezrra", href: SOCIAL_LINKS.youtube, Icon: YouTubeIcon },
          ].map(({ label, handle, href, Icon }) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="glass glass-hover group flex items-center gap-4 rounded-3xl p-5 text-left">
              <span className="glass flex h-14 w-14 items-center justify-center rounded-2xl text-gold transition-transform duration-500 group-hover:scale-110">
                <Icon className="h-6 w-6" />
              </span>
              <span className="flex-1">
                <span className="block font-display text-lg font-semibold text-white">{label}</span>
                <span className="text-sm text-white/50">{handle}</span>
              </span>
              <ArrowRight className="h-5 w-5 text-white/30 transition-all group-hover:translate-x-1 group-hover:text-gold" />
            </a>
          ))}
        </div>
        <Link to="/browse" className="btn btn-primary btn-lg mt-12">Browse Scene Packs</Link>
      </section>
    </div>
  );
}
