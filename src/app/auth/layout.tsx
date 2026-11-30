import type { ReactNode } from "react";
import { AuthBackground } from "@/components/auth/AuthBackground";
import { AuthFooter } from "@/components/auth/AuthFooter";
import { AuthGate } from "@/components/auth/AuthGate";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <AuthBackground>
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-10 sm:px-6 md:py-16">
        <div className="flex w-full max-w-[480px] flex-col gap-6">
          <AuthGate>{children}</AuthGate>
        </div>
      </main>
      <div className="relative pb-8">
        <AuthFooter />
      </div>
    </AuthBackground>
  );
}
