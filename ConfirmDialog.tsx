import { Loader2, TriangleAlert } from "lucide-react";

interface Props {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({ open, title, message, confirmLabel = "Confirm", busy, onConfirm, onCancel }: Props) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] grid place-items-center px-4" role="dialog" aria-modal="true" aria-label={title}>
      <button aria-label="Cancel" className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={busy ? undefined : onCancel} />
      <div className="glass-strong reveal relative w-full max-w-md rounded-3xl p-7">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/15 text-red-400">
          <TriangleAlert className="h-6 w-6" />
        </div>
        <h2 className="font-display text-xl font-semibold text-white">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-white/60">{message}</p>
        <div className="mt-7 flex justify-end gap-3">
          <button onClick={onCancel} disabled={busy} className="btn btn-glass btn-sm">Cancel</button>
          <button onClick={onConfirm} disabled={busy} className="btn btn-danger btn-sm">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />} {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
