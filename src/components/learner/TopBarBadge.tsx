import { cn } from "@/lib/cn";

interface TopBarBadgeProps {
  count: number;
  className?: string;
}

export function TopBarBadge({ count, className }: TopBarBadgeProps) {
  if (count <= 0) return null;

  return (
    <span
      className={cn(
        "absolute top-1.5 right-1.5 flex min-w-4 items-center justify-center rounded-full bg-error px-1 text-[10px] font-bold leading-4 text-on-error",
        className,
      )}
    >
      {count > 9 ? "9+" : count}
    </span>
  );
}
