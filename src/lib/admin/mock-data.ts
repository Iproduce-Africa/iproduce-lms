/**
 * Static admin UI configuration (navigation shortcuts and display
 * fallbacks). Live dashboard data comes from Supabase via
 * `@/lib/admin/dashboard-server`.
 */

/** Display fallback while the authenticated profile loads. */
export const adminUser = {
  name: "Admin User",
  role: "System Administrator",
  avatarInitials: "AU",
} as const;

export const adminQuickLinks = [
  { id: "audit", label: "Audit Logs", icon: "shield" as const, href: "/admin/audit-logs" },
  { id: "messages", label: "Messages", icon: "messages" as const, href: "/admin/messages" },
  { id: "revenue", label: "Revenue", icon: "revenue" as const, href: "/admin/revenue" },
  { id: "support", label: "Support", icon: "support" as const, href: "/support?from=admin" },
] as const;

/** Static status display; there is no live infrastructure-health source yet. */
export const platformHealth = [
  { id: "server", label: "Main Server", status: "operational" as const },
  { id: "api", label: "API Gateway", status: "operational" as const },
  { id: "db", label: "Database Cluster", status: "operational" as const },
] as const;
