import { useState } from "react";
import { Clapperboard } from "lucide-react";

interface Props {
  src: string | null | undefined;
  alt: string;
  className?: string;
  priority?: boolean;
}

/** Thumbnail with graceful fallback when the image is missing or fails to load. */
export function Thumbnail({ src, alt, className = "", priority = false }: Props) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = !!src && failedSrc !== src;

  return (
    <div className={`relative overflow-hidden bg-[#0c0c0f] ${className}`}>
      {showImage ? (
        <img
          src={src!}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          onError={() => setFailedSrc(src!)}
          className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_30%_20%,rgba(230,194,122,0.18),transparent_60%),linear-gradient(135deg,#15151a,#08080a)]">
          <Clapperboard className="h-10 w-10 text-white/20" strokeWidth={1.2} />
        </div>
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
    </div>
  );
}
