import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { ExternalLink, FolderKanban, Layers, LayoutDashboard, LogOut, Menu, PlusCircle, ShieldCheck, X } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { useAuth } from "@/context/AuthContext";

const NAV = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/packs", label: "Scene Packs", icon: Layers, end: false },
  { to: "/admin/packs/new", label: "Add New", icon: PlusCircle, end: true },
  { to: "/admin/categories", label: "Categories", icon: FolderKanban, end: true },
];

export default function AdminLayout() {
  const { user, adminProfile, signOut } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    await signOut();
    navigate("/admin/login", { replace: true });
  };

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="px-2 pb-6 pt-1"><Logo to="/admin/dashboard" /></div>
      <p className="mb-2 px-3 text-[0.65rem] font-semibold uppercase tracking-[0.25em] text-white/30">Admin</p>
      <nav className="flex flex-col gap-1" aria-label="Admin">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-medium transition-all ${
                isActive ? "bg-white/10 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]" : "text-white/55 hover:bg-white/5 hover:text-white"
              }`
            }
          >
            <Icon className="h-4 w-4" /> {label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto space-y-2 pt-8">
        <Link to="/" target="_blank" className="flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm text-white/55 hover:bg-white/5 hover:text-white">
          <ExternalLink className="h-4 w-4" /> View public site
        </Link>
        <div className="glass rounded-2xl p-3">
          <div className="mb-1.5 flex items-center gap-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-gold/90">
            <ShieldCheck className="h-3.5 w-3.5" /> Role: {adminProfile?.role ?? "admin"}
          </div>
          <p className="truncate text-xs text-white/55" title={user?.email ?? ""}>{user?.email}</p>
          <button onClick={handleLogout} className="btn btn-glass btn-sm mt-3 w-full">
            <LogOut className="h-4 w-4" /> Log out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_left,rgba(230,194,122,0.06),transparent_50%),#050506]">
      {/* desktop sidebar */}
      <aside className="glass fixed inset-y-3 left-3 z-40 hidden w-64 rounded-3xl p-4 lg:block">{sidebar}</aside>

      {/* mobile top bar */}
      <header className="glass sticky top-0 z-40 flex items-center justify-between px-4 py-3 lg:hidden">
        <Logo to="/admin/dashboard" />
        <button className="btn btn-glass !h-10 !w-10 !p-0" aria-label="Menu" onClick={() => setOpen(true)}>
          <Menu className="h-5 w-5" />
        </button>
      </header>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button aria-label="Close menu" className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="glass-strong absolute inset-y-0 right-0 w-72 max-w-[85vw] p-4">
            <button className="btn btn-glass mb-3 !h-10 !w-10 !p-0" aria-label="Close" onClick={() => setOpen(false)}>
              <X className="h-5 w-5" />
            </button>
            {sidebar}
          </div>
        </div>
      )}

      <main className="px-4 py-8 sm:px-8 lg:ml-72 lg:px-10">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
