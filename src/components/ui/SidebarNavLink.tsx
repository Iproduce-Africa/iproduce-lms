import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface SidebarNavLinkProps {
  href: string;
  label: string;
  icon: ReactNode;
  active: boolean;
  collapsed?: boolean;
}

export function SidebarNavLink({
  href,
  label,
  icon,
  active,
  collapsed = false,
}: SidebarNavLinkProps) {
  return (
    <Link
      href={href}
      title={collapsed ? label : undefined}
      className={cn(
        "flex items-center rounded-md py-2.5 text-sm transition-colors",
        collapsed ? "justify-center px-2" : "gap-3 px-4",
        active
          ? cn(
            "bg-[#e8efe6] font-semibold text-primary",
            !collapsed && "border-r-[5px] border-r-primary",
          )
          : "font-medium text-outline hover:bg-surface-container-low hover:text-on-surface-variant",
      )}
    >
      <span className={cn("shrink-0", active ? "text-primary" : "text-inherit")}>
        {icon}
      </span>
      {!collapsed && <span className="min-w-0 flex-1">{label}</span>}
    </Link>
  );
}
