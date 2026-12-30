import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown, Layers, Sparkles } from "lucide-react";
import { fetchHome } from "@/lib/api";
import { useAsync } from "@/lib/useAsync";
import { useSeo } from "@/lib/seo";
import { formatNumber } from "@/lib/format";
import { LogoMark } from "@/components/ui/Logo";
import { SceneCard } from "@/components/ui/SceneCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CardSkeletonGrid, EmptyState, ErrorState, SetupNotice } from "@/components/ui/States";
import { isSupabaseConfigured } from "@/lib/supabase";

export default function Home() {
  useSeo({});
  const { data, loading, error, reload } = useAsync(fetchHome, []);

  return (
    <>
      {/* ------------------------------ HERO ------------------------------ */}
      <section className="relative -mt-28 flex min-h-[100svh] items-center justify-center overflow-hidden px-5 pb-16 pt-36 sm:px-8">
        <div aria-hidden className="grid-lines absolute inset-0 opacity-70" />
        <div aria-hidden className="absolute left-1/2 top-1/2 h-[640px] w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(230,194,122,0.16),transparent_65%)] blur-2xl" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[#050506] to-transparent" />
        {/* cinematic letterbox lines */}
        <div aria-hidden className="absolute inset-x-0 top-24 hidden h-px bg-gradient-to-r from-transparent via-white/15 to-transparent sm:block" />

        <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center text-center">
          <div className="reveal glass mb-8 flex items-center gap-3 rounded-full py-2 pl-2 pr-5">
            <LogoMark className="h-9 w-9" />
            <span className="text-xs font-semibold uppercase tracking-[0.3em] text-white/80">DEEZRAA SCENE PACK</span>
          </div>

          <h1 className="reveal font-display text-[clamp(2.6rem,8.5vw,6.5rem)] font-extrabold uppercase leading-[0.95] tracking-tight [animation-delay:120ms]">
            <span className="text-gradient">Discover your</span>
            <br />
            <span className="text-gold-gradient">next scene</span>
          </h1>

          <p className="reveal mt-7 max-w-xl text-base leading-relaxed text-white/60 [animation-delay:240ms] sm:text-lg">
            Explore premium cinematic scene packs for your edits.
          </p>

          <div className="reveal mt-10 flex flex-col items-center gap-4 [animation-delay:360ms] sm:flex-row">
            <Link to="/browse" className="btn btn-primary btn-lg group">
              Browse Scene Packs <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link to="/about" className="btn btn-glass btn-lg">About DEEZRAA</Link>
          </div>

          {isSupabaseConfigured && data && data.totalPacks > 0 && (
            <dl className="reveal glass mt-14 grid w-full max-w-lg grid-cols-3 divide-x divide-white/10 rounded-3xl py-5 [animation-delay:480ms]">
              {[
                ["Scene packs", data.totalPacks],
                ["Downloads", data.totalDownloads],
                ["Categories", data.totalCategories],
              ].map(([label, value]) => (
                <div key={label as string} className="px-3">
                  <dd className="font-display text-2xl font-bold text-white sm:text-3xl">{formatNumber(value as number)}</dd>
                  <dt className="mt-1 text-[0.65rem] uppercase tracking-[0.2em] text-white/45 sm:text-xs">{label}</dt>
                </div>
              ))}
            </dl>
          )}
        </div>

        <a href="#featured" aria-label="Scroll down" className="absolute bottom-8 left-1/2 z-10 hidden -translate-x-1/2 text-white/40 transition-colors hover:text-gold sm:block">
          <ChevronDown className="h-6 w-6 animate-bounce" />
        </a>
      </section>

      {/* --------------------------- CONTENT ------------------------------ */}
      <div id="featured" className="mx-auto max-w-7xl space-y-24 px-5 sm:px-8">
        <SetupNotice />

        {loading && isSupabaseConfigured && <CardSkeletonGrid count={4} />}
        {error && isSupabaseConfigured && <ErrorState message={error} onRetry={reload} />}

        {data && data.totalPacks === 0 && (
          <EmptyState
            title="New scene packs are on the way"
            text="No scene packs have been published yet. Check back very soon."
            action={<Link to="/about" className="btn btn-glass btn-sm">About DEEZRAA</Link>}
          />
        )}

        {data && data.featured.length > 0 && (
          <section aria-labelledby="featured-title">
            <SectionHeading eyebrow="Handpicked" title="Featured scene packs" linkTo="/browse" />
            <h2 id="featured-title" className="sr-only">Featured scene packs</h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {data.featured.map((p, i) => <SceneCard key={p.id} pack={p} large index={i} />)}
            </div>
          </section>
        )}

        {data && data.latest.length > 0 && (
          <section>
            <SectionHeading eyebrow="Fresh drops" title="Latest uploads" linkTo="/browse?sort=latest" />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {data.latest.map((p, i) => <SceneCard key={p.id} pack={p} index={i} />)}
            </div>
          </section>
        )}

        {data && data.popular.length > 0 && (
          <section>
            <SectionHeading eyebrow="Most downloaded" title="Popular scene packs" linkTo="/browse?sort=popular" />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {data.popular.map((p, i) => <SceneCard key={p.id} pack={p} rank={i + 1} index={i} />)}
            </div>
          </section>
        )}

        {/* CTA */}
        <section className="glass-strong relative overflow-hidden rounded-[2rem] px-6 py-14 text-center sm:px-12 sm:py-20">
          <div aria-hidden className="absolute -top-24 left-1/2 h-64 w-96 -translate-x-1/2 rounded-full bg-gold/20 blur-[100px]" />
          <div className="relative">
            <Sparkles className="mx-auto mb-5 h-7 w-7 text-gold" />
            <h2 className="font-display text-3xl font-bold text-white sm:text-5xl">Ready to level up your edits?</h2>
            <p className="mx-auto mt-4 max-w-lg text-white/55">
              Search by movie or series, filter by category and download in seconds.
            </p>
            <Link to="/browse" className="btn btn-primary btn-lg mt-8">
              <Layers className="h-5 w-5" /> Browse Scene Packs
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
