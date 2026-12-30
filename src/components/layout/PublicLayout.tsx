import { Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export function PublicLayout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0 });
  }, [pathname]);

  return (
    <div className="film-grain relative min-h-screen">
      {/* ambient cinematic glow */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-40 top-[-10%] h-[520px] w-[520px] animate-float rounded-full bg-[#e6c27a]/[0.07] blur-[120px]" />
        <div className="absolute -right-40 top-[35%] h-[560px] w-[560px] animate-float rounded-full bg-[#6b5cff]/[0.06] blur-[140px] [animation-delay:-6s]" />
        <div className="absolute bottom-[-10%] left-[25%] h-[420px] w-[420px] animate-float rounded-full bg-[#ff6a3d]/[0.05] blur-[120px] [animation-delay:-3s]" />
      </div>
      <Navbar />
      <main className="pt-28">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
