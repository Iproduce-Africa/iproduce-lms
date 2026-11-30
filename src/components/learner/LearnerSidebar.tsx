"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronLeftIcon,
  LearnerNavIcon,
  LogoutIcon,
  PlayIcon,
  SupportIcon,
} from "@/components/icons/learner";
import { Button } from "@/components/ui/Button";
import { SidebarNavLink } from "@/components/ui/SidebarNavLink";
import { useAuth } from "@/lib/auth/auth-context";
import { isLearnerNavActive, learnerNavItems } from "@/lib/learner/navigation";
import { cn } from "@/lib/cn";

interface LearnerSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function LearnerSidebar({ collapsed, onToggle }: LearnerSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();

  async function handleLogout() {
    await logout();
    router.replace("/auth/login");
  }

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-30 hidden h-screen flex-col border-r border-card-border bg-surface-container-lowest py-6 transition-[width,padding] duration-300 ease-in-out lg:flex",
        collapsed ? "w-[72px] px-2" : "w-[260px] px-4",
      )}
    >
      <div
        className={cn(
          "mb-6 flex items-center",
          collapsed ? "flex-col gap-3" : "justify-between gap-2 px-1",
        )}
      >
        <Link
          href="/learner/dashboard"
          className={cn(
            "min-w-0",
            collapsed && "flex shrink-0 justify-center",
          )}
        >
          {collapsed ? (
            <div className="relative size-10 shrink-0">
              <Image
                src="/images/logo-no-bg.png"
                alt="iProduce"
                fill
                sizes="40px"
                className="object-contain"
                priority
              />
            </div>
          ) : (
            <div className="relative h-14 w-[13.75rem] max-w-full">
              <Image
                src="/images/full-logo-row-no-bg.png"
                alt="iProduce"
                fill
                sizes="220px"
                className="object-contain object-left"
                priority
              />
            </div>
          )}
        </Link>
        <button
          type="button"
          onClick={onToggle}
          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-outline transition-colors hover:bg-surface-container-low hover:text-on-surface-variant"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <ChevronLeftIcon
            className={cn(
              "size-5 transition-transform duration-300",
              collapsed && "rotate-180",
            )}
          />
        </button>
      </div>

      <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto">
        {learnerNavItems.map((item) => (
          <SidebarNavLink
            key={item.href}
            href={item.href}
            label={item.label}
            active={isLearnerNavActive(pathname, item.href)}
            collapsed={collapsed}
            icon={<LearnerNavIcon name={item.icon} className="size-5" />}
          />
        ))}
      </nav>

      <div className="mt-4 flex flex-col gap-2">
        <Button
          fullWidth={!collapsed}
          className={cn("min-h-10 text-sm", collapsed && "px-0")}
          title={collapsed ? "Start Learning" : undefined}
        >
          {collapsed ? (
            <PlayIcon className="size-5" />
          ) : (
            "Start Learning"
          )}
        </Button>
        <Link
          href="/support"
          title={collapsed ? "Support" : undefined}
          className={cn(
            "flex items-center text-sm font-medium text-on-surface-variant transition-colors hover:bg-surface-container-low",
            collapsed
              ? "mx-auto size-10 justify-center rounded-full"
              : "gap-3 rounded-xl px-3 py-1.5",
          )}
        >
          <SupportIcon className="size-5 shrink-0" />
          {!collapsed && "Support"}
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          title={collapsed ? "Logout" : undefined}
          className={cn(
            "flex w-full items-center rounded-xl py-1.5 text-sm font-medium text-on-surface-variant transition-colors hover:bg-surface-container-low",
            collapsed ? "justify-center px-2" : "gap-3 px-3",
          )}
        >
          <LogoutIcon className="size-5 shrink-0" />
          {!collapsed && "Logout"}
        </button>
      </div>
    </aside>
  );
}
