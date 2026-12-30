import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/ui/Logo";

const LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/browse", label: "Browse Scene Packs", end: false },
  { to: "/about", label: "About", end: true },
  { to: "/admin", label: "Admin", end: true },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 ${
      isActive ? "bg-white/10 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]" : "text-white/60 hover:bg-white/5 hover:text-white"
    }`;

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
      <nav
        aria-label="Main"
        className={`glass mx-auto flex max-w-7xl items-center justify-between rounded-full py-2.5 pl-5 pr-3 transition-all duration-500 ${
          scrolled ? "!bg-black/50" : ""
        }`}
      >
        <Logo />
        <div className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkCls}>
              {l.label}
            </NavLink>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <NavLink to="/browse" className="btn btn-primary btn-sm hidden sm:inline-flex md:hidden lg:inline-flex">
            Explore
          </NavLink>
          <button
            className="btn btn-glass !h-10 !w-10 !p-0 md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="glass-strong reveal mx-auto mt-2 max-w-7xl rounded-3xl p-3 md:hidden">
          <div className="flex flex-col gap-1">
            {LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => `${linkCls({ isActive })} !rounded-2xl !py-3 !text-base`}>
                {l.label}
              </NavLink>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
