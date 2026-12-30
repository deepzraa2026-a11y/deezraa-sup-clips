import { useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Logo } from "@/components/ui/Logo";
import { FullPageSpinner } from "@/components/ui/States";
import { isSupabaseConfigured } from "@/lib/supabase";

export default function Login() {
  const { isAdmin, loading, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (loading && !busy) return <div className="min-h-screen bg-[#050506]"><FullPageSpinner /></div>;
  if (isAdmin) return <Navigate to={from && from.startsWith("/admin") && from !== "/admin/login" ? from : "/admin/dashboard"} replace />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await signIn(email, password);
      navigate(from && from.startsWith("/admin") && from !== "/admin/login" ? from : "/admin/dashboard", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed.");
      setBusy(false);
    }
  }

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-[#050506] px-4 py-12">
      <div aria-hidden className="grid-lines absolute inset-0" />
      <div aria-hidden className="absolute left-1/2 top-1/3 h-[480px] w-[480px] -translate-x-1/2 rounded-full bg-gold/10 blur-[120px]" />
      <div className="glass-strong reveal relative w-full max-w-md rounded-[2rem] p-8 sm:p-10">
        <div className="mb-8 flex justify-center"><Logo to="/" /></div>
        <h1 className="text-center font-display text-2xl font-bold text-white">Admin sign in</h1>
        <p className="mt-1 text-center text-sm text-white/50">Authorized administrators only.</p>

        {!isSupabaseConfigured && (
          <p className="mt-6 rounded-2xl border border-amber-400/30 bg-amber-400/10 p-3 text-sm text-amber-200">
            Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.
          </p>
        )}

        <form onSubmit={onSubmit} className="mt-8 space-y-5" noValidate>
          <div>
            <label htmlFor="email" className="label">Email</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
              <input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className="input !pl-11" placeholder="you@example.com" />
            </div>
          </div>
          <div>
            <label htmlFor="password" className="label">Password</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
              <input id="password" type={show ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="input !px-11" placeholder="••••••••" />
              <button type="button" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-white/40 hover:text-white">
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && <p role="alert" className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}

          <button type="submit" disabled={busy || !email || !password || !isSupabaseConfigured} className="btn btn-primary btn-lg w-full">
            {busy ? <><Loader2 className="h-5 w-5 animate-spin" /> Signing in…</> : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
