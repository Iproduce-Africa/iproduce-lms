import { SocialPlatformIcon } from "@/components/icons/social";
import {
  socialLinkEntries,
  socialPlatformLabels,
  type SocialLinks,
} from "@/lib/social-links";
import { cn } from "@/lib/cn";

/**
 * Icon links for a creator's provided social profiles. Renders nothing when
 * no links are set.
 */
export function SocialLinksRow({
  links,
  className,
  iconClassName,
}: {
  links: SocialLinks;
  className?: string;
  iconClassName?: string;
}) {
  const entries = socialLinkEntries(links);
  if (entries.length === 0) return null;

  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {entries.map(({ platform, url }) => (
        <a
          key={platform}
          href={url}
          target="_blank"
          rel="noreferrer noopener"
          title={socialPlatformLabels[platform]}
          aria-label={`${socialPlatformLabels[platform]} profile`}
          className="flex size-8 items-center justify-center rounded-full bg-surface-container text-on-surface-variant transition-colors hover:bg-secondary-container hover:text-primary"
        >
          <SocialPlatformIcon
            platform={platform}
            className={cn("size-4", iconClassName)}
          />
        </a>
      ))}
    </div>
  );
}
