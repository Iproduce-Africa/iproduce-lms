import Image from "next/image";
import { cn } from "@/lib/cn";

interface AuthLogoProps {
  className?: string;
}

export function AuthLogo({ className }: AuthLogoProps) {
  return (
    <div
      className={cn(
        "relative mx-auto flex size-16 items-center justify-center rounded-xl border border-card-border bg-surface-container-lowest shadow-card sm:size-[72px]",
        className,
      )}
    >
      <div className="relative size-10 sm:size-12">
        <Image
          src="/images/logo-no-bg.png"
          alt="iProduce"
          fill
          sizes="48px"
          className="object-contain"
          priority
        />
      </div>
    </div>
  );
}
