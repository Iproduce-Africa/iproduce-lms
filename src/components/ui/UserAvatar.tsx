import { cn } from "@/lib/cn";

/**
 * Circular user avatar: shows the uploaded photo when available and
 * falls back to the user's initials. Size and text styles come from
 * `className` (e.g. "size-11 text-sm"). Optional `fallbackClassName`
 * customizes the initials background when no photo is set.
 */
export function UserAvatar({
  avatarUrl,
  initials,
  className,
  fallbackClassName,
}: {
  avatarUrl?: string | null;
  initials: string;
  className?: string;
  fallbackClassName?: string;
}) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold",
        avatarUrl
          ? "bg-surface-container"
          : (fallbackClassName ?? "bg-primary-container text-on-primary"),
        className,
      )}
    >
      {avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={avatarUrl} alt="" className="size-full object-cover" />
      ) : (
        initials
      )}
    </span>
  );
}
