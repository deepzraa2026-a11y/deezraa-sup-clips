import { SOCIAL_LINKS } from "@/lib/social";
import { InstagramIcon, TelegramIcon, YouTubeIcon } from "@/components/ui/Icons";

export function SocialLinks({ className = "" }: { className?: string }) {
  const items = [
    ...(SOCIAL_LINKS.telegram ? [{ label: "Telegram", href: SOCIAL_LINKS.telegram, Icon: TelegramIcon }] : []),
    { label: "Instagram", href: SOCIAL_LINKS.instagram, Icon: InstagramIcon },
    { label: "YouTube", href: SOCIAL_LINKS.youtube, Icon: YouTubeIcon },
  ];
  return (
    <ul className={`flex items-center gap-3 ${className}`}>
      {items.map(({ label, href, Icon }) => (
        <li key={label}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`DEEZRAA on ${label}`}
            className="glass group flex h-11 w-11 items-center justify-center rounded-full text-white/70 transition-all duration-300 hover:-translate-y-1 hover:border-gold/50 hover:text-gold"
          >
            <Icon className="h-5 w-5" />
          </a>
        </li>
      ))}
    </ul>
  );
}
