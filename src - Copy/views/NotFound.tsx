import { Link } from "react-router-dom";
import { useSeo } from "@/lib/seo";

export default function NotFound({ title = "Page not found", text = "The page you’re looking for doesn’t exist or has moved." }: { title?: string; text?: string }) {
  useSeo({ title: "Not found", noindex: true });
  return (
    <div className="mx-auto flex min-h-[55vh] max-w-xl flex-col items-center justify-center px-6 text-center">
      <p className="text-gold-gradient font-display text-8xl font-extrabold">404</p>
      <h1 className="mt-4 font-display text-2xl font-bold text-white">{title}</h1>
      <p className="mt-2 text-white/55">{text}</p>
      <div className="mt-8 flex gap-3">
        <Link to="/" className="btn btn-glass">Go home</Link>
        <Link to="/browse" className="btn btn-primary">Browse Scene Packs</Link>
      </div>
    </div>
  );
}
