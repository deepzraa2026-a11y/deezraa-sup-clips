import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import type { AdminProfile } from "@/lib/types";

interface AuthState {
  user: User | null;
  session: Session | null;
  adminProfile: AdminProfile | null;
  isAdmin: boolean;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [sessionReady, setSessionReady] = useState(!isSupabaseConfigured);
  const [adminFor, setAdminFor] = useState<{ id: string; ok: boolean; profile: AdminProfile | null } | null>(null);

  // 1) Track the Supabase session securely.
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setSessionReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next); // never await supabase calls inside this callback
      if (!next) setAdminFor(null);
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // 2) Verify the signed-in user exists in admin_profiles with role = 'admin' (enforced again by RLS on the server).
  const userId = session?.user.id ?? null;
  useEffect(() => {
    if (!userId) return;
    let active = true;
    supabase
      .from("admin_profiles")
      .select("id, email, display_name, role")
      .eq("id", userId)
      .eq("role", "admin")
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return;
        const ok = !error && !!data && data.role === "admin";
        setAdminFor({ id: userId, ok, profile: ok ? (data as AdminProfile) : null });
        if (!ok) void supabase.auth.signOut();
      });
    return () => {
      active = false;
    };
  }, [userId]);

  const isAdmin = !!userId && adminFor?.id === userId && adminFor.ok;
  const adminProfile = isAdmin ? adminFor?.profile ?? null : null;
  const loading = !sessionReady || (!!userId && adminFor?.id !== userId);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!isSupabaseConfigured) throw new Error("Supabase is not configured for this deployment.");
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error || !data.user) throw new Error("Invalid email or password.");

    const { data: profile, error: pErr } = await supabase
      .from("admin_profiles")
      .select("id, email, display_name, role")
      .eq("id", data.user.id)
      .eq("role", "admin")
      .maybeSingle();

    if (pErr || !profile || profile.role !== "admin") {
      await supabase.auth.signOut();
      setAdminFor(null);
      throw new Error("This account is not authorized to access the admin dashboard.");
    }

    setAdminFor({ id: data.user.id, ok: true, profile: profile as AdminProfile });
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setAdminFor(null);
    setSession(null);
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      user: session?.user ?? null,
      session,
      adminProfile,
      isAdmin,
      loading,
      signIn,
      signOut,
    }),
    [session, adminProfile, isAdmin, loading, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
