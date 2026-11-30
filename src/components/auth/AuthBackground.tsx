import type { ReactNode } from "react";

interface AuthBackgroundProps {
  children: ReactNode;
}

export function AuthBackground({ children }: AuthBackgroundProps) {
  return (
    <div className="relative flex min-h-full flex-1 flex-col overflow-hidden bg-surface-container-lowest">
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden
      >
        <div className="absolute -top-24 -left-24 size-[28rem] rounded-full bg-secondary-container/35 blur-3xl" />
        <div className="absolute top-1/4 -right-32 size-80 rounded-full bg-tertiary-fixed/30 blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 size-96 rounded-full bg-primary-fixed/25 blur-3xl" />
        <div className="absolute top-2/3 left-0 size-64 rounded-full bg-tertiary-fixed-dim/20 blur-3xl" />
      </div>
      <div className="relative flex min-h-full flex-1 flex-col">{children}</div>
    </div>
  );
}
