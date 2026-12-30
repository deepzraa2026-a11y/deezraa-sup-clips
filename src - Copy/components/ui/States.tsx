import type { ReactNode } from "react";
import { AlertTriangle, Inbox } from "lucide-react";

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
