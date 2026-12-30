import { useEffect } from "react";

const SITE = "DEEZRAA SCENE PACK";

function setMeta(selector: string, attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

/** Lightweight per-page SEO (title, description, Open Graph, canonical). */
export function useSeo(opts: { title?: string; description?: string; image?: string | null; noindex?: boolean }) {
  const { title, description, image, noindex } = opts;
  useEffect(() => {
    const fullTitle = title ? `${title} — ${SITE}` : `${SITE} — Premium cinematic scene packs for your edits`;
    document.title = fullTitle;
    const desc = description || "Explore premium cinematic scene packs for your edits.";
    setMeta('meta[name="description"]', "name", "description", desc);
    setMeta('meta[property="og:title"]', "property", "og:title", fullTitle);
    setMeta('meta[property="og:description"]', "property", "og:description", desc);
    setMeta('meta[property="og:image"]', "property", "og:image", image || `${window.location.origin}/og-image.svg`);
    setMeta('meta[name="robots"]', "name", "robots", noindex ? "noindex, nofollow" : "index, follow");

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = window.location.origin + window.location.pathname;
  }, [title, description, image, noindex]);
}
