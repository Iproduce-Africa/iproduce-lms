import Link from "next/link";
import { MailIcon } from "@/components/icons";
import {
  HeadsetIcon,
  ShieldIcon,
  WalletIcon,
} from "@/components/icons/admin";
import { AdminCard } from "@/components/admin/AdminCard";
import { adminQuickLinks } from "@/lib/admin/mock-data";

const quickLinkIcons = {
  shield: ShieldIcon,
  messages: MailIcon,
  revenue: WalletIcon,
  support: HeadsetIcon,
} as const;

export function AdminMobileQuickManagement() {
  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-base font-semibold text-on-surface">Quick Management</h2>
      <div className="grid grid-cols-2 gap-3">
        {adminQuickLinks.map((link) => {
          const Icon = quickLinkIcons[link.icon];
          return (
            <Link key={link.id} href={link.href}>
              <AdminCard
                interactive
                className="flex flex-col items-center gap-3 p-5 text-center"
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-secondary-container/35 text-primary">
                  <Icon className="size-5" />
                </span>
                <span className="text-sm font-semibold text-on-surface">
                  {link.label}
                </span>
              </AdminCard>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
