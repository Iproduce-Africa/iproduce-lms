"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { AdminBottomNav } from "@/components/admin/AdminBottomNav";
import { AdminMobileHeader } from "@/components/admin/AdminMobileHeader";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminTopBar } from "@/components/admin/AdminTopBar";
import { cn } from "@/lib/cn";

interface AdminShellProps {
  children: ReactNode;
}

export function AdminShell({ children }: AdminShellProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex min-h-full flex-1 bg-background">
      <AdminSidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((prev) => !prev)}
      />
      <div
        className={cn(
          "flex min-h-full min-w-0 flex-1 flex-col transition-[padding] duration-300 ease-in-out",
          collapsed ? "lg:pl-[72px]" : "lg:pl-[260px]",
        )}
      >
        <AdminTopBar />
        <AdminMobileHeader />
        <main className="flex-1 overflow-y-auto pb-28 lg:pb-6">{children}</main>
        <AdminBottomNav />
      </div>
    </div>
  );
}
