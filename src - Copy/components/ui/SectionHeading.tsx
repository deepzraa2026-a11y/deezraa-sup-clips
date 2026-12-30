import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export function SectionHeading({
  eyebrow,
  title,
  linkTo,
  linkLabel = "View all",
  children,
}: {
  eyebrow: string;
  title: string;
  linkTo?: string;
  linkLabel?: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">{title}</h2>
        {children}
      </div>
      {linkTo && (
        <Link to={linkTo} className="group flex items-center gap-2 text-sm font-medium text-white/60 transition-colors hover:text-gold">
          {linkLabel} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}
