import type { ReactNode } from "react";
import { AlertTriangle, DatabaseZap, Inbox } from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabase";

export function CardSkeletonGrid({ count = 8, className = "" }: { count?: number; className?: string }) {
  return (
    <div className={`grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${className}`}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="glass overflow-hidden rounded-3xl">
          <div className="skeleton aspect-video !rounded-none" />
          <div className="space-y-3 p-5">
            <div className="skeleton h-5 w-3/4" />
            <div className="skeleton h-4 w-1/2" />
            <div className="skeleton h-10 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="glass mx-auto flex max-w-xl flex-col items-center rounded-3xl px-8 py-14 text-center">
      <div className="glass mb-5 flex h-14 w-14 items-center justify-center rounded-2xl text-gold">
        <Inbox className="h-6 w-6" />
      </div>
      <h3 className="font-display text-xl font-semibold text-white">{title}</h3>
      {text && <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/55">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <div className="glass mx-auto flex max-w-xl flex-col items-center rounded-3xl px-8 py-12 text-center" role="alert">
      <AlertTriangle className="mb-4 h-8 w-8 text-red-400" />
      <h3 className="font-display text-xl font-semibold text-white">Couldn’t load this content</h3>
      <p className="mt-2 text-sm text-white/55">{message || "Please check your connection and try again."}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn btn-glass btn-sm mt-6">Try again</button>
      )}
    </div>
  );
}

/** Shown on public pages when Supabase env vars are missing (setup incomplete). */
export function SetupNotice() {
  if (isSupabaseConfigured) return null;
  return (
    <div className="glass mx-auto my-8 flex max-w-2xl items-start gap-4 rounded-3xl p-6" role="alert">
      <DatabaseZap className="mt-1 h-6 w-6 shrink-0 text-gold" />
      <div>
        <h3 className="font-display text-lg font-semibold text-white">Backend not connected yet</h3>
        <p className="mt-1 text-sm leading-relaxed text-white/60">
          Set <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-white">VITE_SUPABASE_URL</code> and{" "}
          <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-white">VITE_SUPABASE_ANON_KEY</code> in your environment,
          then redeploy. See the README for the 5-minute setup.
        </p>
      </div>
    </div>
  );
}

export function Spinner({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <span
      className={`inline-block animate-spin rounded-full border-2 border-white/15 border-t-gold ${className}`}
      role="status"
      aria-label="Loading"
    />
  );
}

export function FullPageSpinner() {
  return (
    <div className="grid min-h-[60vh] place-items-center">
      <Spinner className="h-9 w-9" />
    </div>
  );
}
