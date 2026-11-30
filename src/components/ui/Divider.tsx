import { cn } from "@/lib/cn";

interface DividerProps {
  label: string;
  className?: string;
}

export function Divider({ label, className }: DividerProps) {
  return (
    <div className={cn("relative flex items-center", className)}>
      <div className="flex-1 border-t border-outline-variant/60" />
      <span className="px-4 text-xs font-semibold tracking-wide text-outline uppercase">
        {label}
      </span>
      <div className="flex-1 border-t border-outline-variant/60" />
    </div>
  );
}
