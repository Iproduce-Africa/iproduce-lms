"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState, type ReactNode } from "react";
import {
  CalendarIcon,
  CopyIcon,
  PencilIcon,
  ShieldIcon,
  UserPlusIcon,
} from "@/components/icons/admin";
import { EyeIcon } from "@/components/icons";
import {
  ChartIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CoursesIcon,
  LockIcon,
  ProfileIcon,
  ShieldCheckIcon,
  SlidersIcon,
  TrashIcon,
  UsersIcon,
} from "@/components/icons/learner";
import { AdminCard } from "@/components/admin/AdminCard";
import { EditPermissionsModal } from "@/components/admin/EditPermissionsModal";
import { InviteUserModal } from "@/components/admin/InviteUserModal";
import {
  RowActionsMenu,
  rowAction,
} from "@/components/admin/RowActionsMenu";
import { settingsInputClassName } from "@/components/admin/settings/settings-ui";
import { Button } from "@/components/ui/Button";
import { DropdownSelect } from "@/components/ui/DropdownSelect";
import { FieldTabs } from "@/components/ui/FieldTabs";
import { UserAvatar } from "@/components/ui/UserAvatar";
import {
  adminActivityFilters,
  adminManagementPageSizeOptions,
  adminRoleDefinitions,
  adminRoleFilters,
  adminStatusFilters,
  filterAdministrators,
  getAdminRoleBadgeStyles,
  getAdministratorAvatarStyles,
  getCapabilityById,
  permissionMatrixGroups,
  roleCapabilities,
  type ActiveAdministrator,
  type AdminActivityFilter,
  type AdministratorsData,
  type AdminRoleFilter,
  type AdminStatusFilter,
  type PermissionMatrixView,
} from "@/lib/admin/admin-management-data";
import { adminPermissionOptions } from "@/lib/admin/permissions";
import {
  deleteAdminUser,
  patchAdminUser,
} from "@/lib/admin/user-actions-client";
import { paginateManagedUsers } from "@/lib/admin/user-management-data";
import { useAuth } from "@/lib/auth/auth-context";
import { isSuperAdmin } from "@/lib/auth/types";
import { cn } from "@/lib/cn";
import { createClient } from "@/lib/supabase/client";
import type { UserRole } from "@/lib/supabase/database.types";

const adminRoleFilterOptions = adminRoleFilters.map((option) => ({
  value: option.value,
  label: option.label,
}));

const adminStatusFilterOptions = adminStatusFilters.map((option) => ({
  value: option.value,
  label: option.label,
}));

const adminActivityFilterOptions = adminActivityFilters.map((option) => ({
  value: option.value,
  label: option.label,
}));

const adminPageSizeOptions = adminManagementPageSizeOptions.map((size) => ({
  value: String(size),
  label: String(size),
}));

const roleDefinitionIconMap = {
  shield: ShieldIcon,
  pencil: PencilIcon,
  eye: EyeIcon,
} as const;

const roleDefinitionToneMap = {
  success: "bg-secondary-container/40 text-secondary",
  warning: "bg-tertiary-fixed/50 text-on-tertiary-container",
  neutral: "bg-surface-container text-on-surface-variant",
} as const;

const permissionGroupIconMap = {
  profile: ProfileIcon,
  courses: CoursesIcon,
  chart: ChartIcon,
} as const;

const staffRoleOptions = [
  { value: "admin" as const, label: "Admin" },
  { value: "superadmin" as const, label: "Super Admin" },
];

export function AdminManagementPageContent({
  data,
  embedded = false,
}: {
  data: AdministratorsData;
  embedded?: boolean;
}) {
  const router = useRouter();
  const { user } = useAuth();
  const canInviteAdmins = Boolean(user && isSuperAdmin(user.role));
  const [matrixView, setMatrixView] = useState<PermissionMatrixView>("by-role");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [auditPending, setAuditPending] = useState(false);
  const matrixRef = useRef<HTMLDivElement>(null);

  function scrollToMatrix() {
    matrixRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function handleStartAudit() {
    setAuditPending(true);
    setStatusMessage(null);
    try {
      const response = await fetch("/api/admin/security-audit", {
        method: "POST",
      });
      const payload = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (!response.ok) {
        setStatusMessage(payload?.error ?? "Could not start security audit.");
      } else {
        setStatusMessage("Security audit recorded.");
        router.refresh();
      }
    } catch {
      setStatusMessage("Network error while starting audit.");
    } finally {
      setAuditPending(false);
    }
  }

  return (
    <div
      className={cn(
        "flex flex-col gap-6",
        !embedded && "p-4 lg:gap-8 lg:p-6",
      )}
    >
      {embedded ? (
        <div className="flex justify-end">
          <Button
            className="w-full shrink-0 sm:w-auto"
            onClick={() => setInviteOpen(true)}
            disabled={!canInviteAdmins}
            title={
              canInviteAdmins
                ? undefined
                : "Only super admins can invite administrators"
            }
          >
            <UserPlusIcon className="size-5" />
            Invite Admin
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-bold text-primary md:text-[1.75rem] md:leading-9">
              System Governance
            </h1>
            <p className="max-w-2xl text-sm text-on-surface-variant md:text-base">
              Manage personnel access and review institutional permissions.
            </p>
          </div>
          <Button
            className="w-full shrink-0 lg:w-auto"
            onClick={() => setInviteOpen(true)}
            disabled={!canInviteAdmins}
            title={
              canInviteAdmins
                ? undefined
                : "Only super admins can invite administrators"
            }
          >
            <UserPlusIcon className="size-5" />
            Invite Admin
          </Button>
        </div>
      )}

      {statusMessage ? (
        <p
          role="status"
          className="rounded-xl border border-card-border bg-surface-container-low px-4 py-3 text-sm text-on-surface"
        >
          {statusMessage}
        </p>
      ) : null}

      {!canInviteAdmins ? (
        <p className="text-sm text-on-surface-variant">
          Inviting administrators requires a super admin account. You can still
          review the staff roster and permission matrix.
        </p>
      ) : null}

      <ActiveAdministratorsCard
        data={data}
        currentUserId={user?.id ?? null}
        canManageRoles={canInviteAdmins}
        onActionMessage={(message) => {
          setStatusMessage(message);
          router.refresh();
        }}
      />

      <div className="grid items-stretch gap-4 lg:grid-cols-2">
        <RoleDefinitionsCard onManagePermissions={scrollToMatrix} />
        <SecurityAuditCard
          message={data.lastSecurityAuditLabel}
          pending={auditPending}
          onStartAudit={handleStartAudit}
        />
      </div>

      <div ref={matrixRef} id="permission-matrix">
        <AdminCard className="flex flex-col gap-6 p-4 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex flex-col gap-1">
              <h2 className="text-lg font-semibold text-primary">
                Permission Matrix
              </h2>
              <p className="text-sm text-on-surface-variant">
                Capabilities by platform role. Access is enforced by role —
                change assignments in{" "}
                <Link
                  href="/admin/settings"
                  className="font-semibold text-primary hover:text-primary-container"
                >
                  Settings → Role Management
                </Link>
                .
              </p>
            </div>
            <FieldTabs
              value={matrixView}
              onChange={setMatrixView}
              options={[
                { value: "by-role", label: "By Role" },
                { value: "by-feature", label: "By Feature" },
              ]}
              ariaLabel="Permission matrix view"
              className="w-full sm:w-auto sm:min-w-[14rem]"
            />
          </div>

          {matrixView === "by-role" ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {adminRoleDefinitions.map((role) => {
                const Icon = roleDefinitionIconMap[role.icon];
                const caps = roleCapabilities.filter((capability) =>
                  capability.roles.includes(role.id),
                );

                return (
                  <div
                    key={role.id}
                    className="flex flex-col gap-4 rounded-2xl border border-card-border bg-surface-container-low/40 p-4 sm:p-5"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "flex size-8 items-center justify-center rounded-lg",
                          roleDefinitionToneMap[role.iconTone],
                        )}
                      >
                        <Icon className="size-4" />
                      </span>
                      <h3 className="text-sm font-semibold text-on-surface">
                        {role.name}
                      </h3>
                    </div>
                    <ul className="flex flex-col gap-2">
                      {caps.map((capability) => (
                        <li
                          key={capability.id}
                          className="flex items-start gap-2 text-sm text-on-surface-variant"
                        >
                          <CheckIcon className="mt-0.5 size-4 shrink-0 text-secondary" />
                          {capability.label}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-3">
              {permissionMatrixGroups.map((group) => {
                const Icon = permissionGroupIconMap[group.icon];

                return (
                  <div
                    key={group.id}
                    className="flex flex-col gap-4 rounded-2xl border border-card-border bg-surface-container-low/40 p-4 sm:p-5"
                  >
                    <div className="flex items-center gap-2">
                      <span className="flex size-8 items-center justify-center rounded-lg bg-surface-container text-secondary">
                        <Icon className="size-4" />
                      </span>
                      <h3 className="text-sm font-semibold text-on-surface">
                        {group.title}
                      </h3>
                    </div>
                    <ul className="flex flex-col gap-3">
                      {group.capabilityIds.map((capabilityId) => {
                        const capability = getCapabilityById(capabilityId);
                        if (!capability) return null;

                        return (
                          <li
                            key={capability.id}
                            className="flex flex-col gap-1"
                          >
                            <span className="text-sm font-medium text-on-surface">
                              {capability.label}
                            </span>
                            <span className="text-xs text-on-surface-variant">
                              {capability.roles
                                .map(
                                  (role) => getAdminRoleBadgeStyles(role).label,
                                )
                                .join(" · ")}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}
        </AdminCard>
      </div>

      <InviteUserModal
        open={inviteOpen}
        title="Invite Admin"
        description="Send an invite email, choose their role, and select which modules they can access."
        submitLabel="Send invite"
        roleOptions={staffRoleOptions}
        defaultRole="admin"
        showPermissions
        onClose={() => setInviteOpen(false)}
        onSuccess={(message) => {
          setStatusMessage(message);
          router.refresh();
        }}
      />
    </div>
  );
}

function ActiveAdministratorsCard({
  data,
  currentUserId,
  canManageRoles,
  onActionMessage,
}: {
  data: AdministratorsData;
  currentUserId: string | null;
  canManageRoles: boolean;
  onActionMessage: (message: string) => void;
}) {
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [editTarget, setEditTarget] = useState<ActiveAdministrator | null>(
    null,
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<AdminRoleFilter>("all");
  const [statusFilter, setStatusFilter] = useState<AdminStatusFilter>("all");
  const [activityFilter, setActivityFilter] =
    useState<AdminActivityFilter>("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filtersKey = `${roleFilter}|${statusFilter}|${activityFilter}|${pageSize}|${searchQuery}`;
  const [prevFiltersKey, setPrevFiltersKey] = useState(filtersKey);
  if (filtersKey !== prevFiltersKey) {
    setPrevFiltersKey(filtersKey);
    setPage(1);
  }

  const filteredAdministrators = useMemo(
    () =>
      filterAdministrators(data.administrators, {
        role: roleFilter,
        status: statusFilter,
        activity: activityFilter,
        query: searchQuery,
      }),
    [
      data.administrators,
      roleFilter,
      statusFilter,
      activityFilter,
      searchQuery,
    ],
  );

  const pagination = useMemo(
    () => paginateManagedUsers(filteredAdministrators, page, pageSize),
    [filteredAdministrators, page, pageSize],
  );

  async function handleRoleChange(adminId: string, newRole: UserRole) {
    setPendingId(adminId);
    setMenuOpenId(null);
    const supabase = createClient();
    const { error } = await supabase.rpc("admin_set_user_role", {
      target_id: adminId,
      new_role: newRole,
    });
    setPendingId(null);

    if (error) {
      onActionMessage(error.message);
      return;
    }

    onActionMessage("Role updated.");
  }

  async function handleSuspend(admin: ActiveAdministrator) {
    const next = !admin.suspended;
    const confirmed = window.confirm(
      next
        ? `Suspend ${admin.name}? They will be signed out and blocked from the platform.`
        : `Restore access for ${admin.name}?`,
    );
    if (!confirmed) return;

    setPendingId(admin.id);
    setMenuOpenId(null);
    const result = await patchAdminUser(admin.id, { suspended: next });
    setPendingId(null);

    if (!result.ok) {
      onActionMessage(result.error);
      return;
    }

    onActionMessage(next ? `${admin.name} suspended.` : `${admin.name} restored.`);
  }

  async function handleDelete(admin: ActiveAdministrator) {
    const confirmed = window.confirm(
      `Permanently delete ${admin.name}? This cannot be undone.`,
    );
    if (!confirmed) return;

    setPendingId(admin.id);
    setMenuOpenId(null);
    const result = await deleteAdminUser(admin.id);
    setPendingId(null);

    if (!result.ok) {
      onActionMessage(result.error);
      return;
    }

    onActionMessage(`${admin.name} deleted.`);
  }

  return (
    <>
      <AdminCard className="overflow-hidden">
        <div className="flex flex-col gap-2.5 border-b border-card-border px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:gap-2">
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search name, email, or ID…"
            aria-label="Search administrators"
            className={cn(
              settingsInputClassName,
              "h-9 w-full shrink-0 border border-card-border lg:w-72 lg:max-w-xs",
            )}
          />
          <div className="grid min-w-0 flex-1 grid-cols-1 gap-2 sm:grid-cols-3">
            <div className="flex h-9 min-w-0 items-center gap-1.5 rounded-lg border border-card-border bg-surface-container-lowest px-2.5">
              <ProfileIcon className="size-3.5 shrink-0 text-outline" />
              <DropdownSelect
                value={roleFilter}
                onChange={(value) => setRoleFilter(value as AdminRoleFilter)}
                options={adminRoleFilterOptions}
                ariaLabel="Filter by role"
                size="compact"
                className="min-w-0 flex-1"
              />
            </div>
            <div className="flex h-9 min-w-0 items-center gap-1.5 rounded-lg border border-card-border bg-surface-container-lowest px-2.5">
              <SlidersIcon className="size-3.5 shrink-0 text-outline" />
              <DropdownSelect
                value={statusFilter}
                onChange={(value) =>
                  setStatusFilter(value as AdminStatusFilter)
                }
                options={adminStatusFilterOptions}
                ariaLabel="Filter by status"
                size="compact"
                className="min-w-0 flex-1"
              />
            </div>
            <div className="flex h-9 min-w-0 items-center gap-1.5 rounded-lg border border-card-border bg-surface-container-lowest px-2.5">
              <CalendarIcon className="size-3.5 shrink-0 text-outline" />
              <DropdownSelect
                value={activityFilter}
                onChange={(value) =>
                  setActivityFilter(value as AdminActivityFilter)
                }
                options={adminActivityFilterOptions}
                ariaLabel="Filter by activity"
                size="compact"
                className="min-w-0 flex-1"
              />
            </div>
          </div>
          <div className="flex shrink-0 items-center justify-end gap-1 lg:pl-1">
            <button
              type="button"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={pagination.currentPage === 1}
              className="flex size-8 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container-low disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Previous administrators"
            >
              <ChevronLeftIcon className="size-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                setPage((current) =>
                  Math.min(pagination.totalPages, current + 1),
                )
              }
              disabled={pagination.currentPage === pagination.totalPages}
              className="flex size-8 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container-low disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Next administrators"
            >
              <ChevronRightIcon className="size-4" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead>
              <tr className="border-b border-card-border bg-surface-container-low/50">
                <th className="px-4 py-3 text-[11px] font-semibold tracking-wider text-outline uppercase sm:px-6">
                  Name
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold tracking-wider text-outline uppercase sm:px-6">
                  ID
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold tracking-wider text-outline uppercase sm:px-6">
                  Email Address
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold tracking-wider text-outline uppercase sm:px-6">
                  Role
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold tracking-wider text-outline uppercase sm:px-6">
                  Status
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold tracking-wider text-outline uppercase sm:px-6">
                  Last Active
                </th>
                <th className="w-14 px-4 py-3 sm:px-6" aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {pagination.items.map((admin) => {
                const roleBadge = getAdminRoleBadgeStyles(admin.role);
                const isSelf = admin.id === currentUserId;
                const menuOpen = menuOpenId === admin.id;

                return (
                  <tr
                    key={admin.id}
                    className="border-b border-card-border last:border-b-0"
                  >
                    <td className="px-4 py-4 whitespace-nowrap sm:px-6">
                      <div className="flex items-center gap-3">
                        <UserAvatar
                          avatarUrl={admin.avatarUrl}
                          initials={admin.initials}
                          className="size-10 text-xs font-bold"
                          fallbackClassName={getAdministratorAvatarStyles(
                            admin.avatarTone,
                          )}
                        />
                        <div className="min-w-0">
                          <p className="font-semibold whitespace-nowrap text-on-surface">
                            {admin.name}
                            {isSelf ? (
                              <span className="ml-2 text-xs font-semibold text-secondary">
                                (You)
                              </span>
                            ) : null}
                          </p>
                          <p className="mt-0.5 max-w-[16rem] truncate text-[11px] text-outline">
                            {admin.role === "superadmin"
                              ? "All permissions"
                              : admin.permissions.length > 0
                                ? admin.permissions
                                    .map(
                                      (id) =>
                                        adminPermissionOptions.find(
                                          (option) => option.id === id,
                                        )?.label ?? id,
                                    )
                                    .join(" · ")
                                : "No module permissions"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 font-mono text-xs whitespace-nowrap text-on-surface-variant sm:px-6">
                      {admin.displayId}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-on-surface-variant sm:px-6">
                      {admin.email}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap sm:px-6">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
                          roleBadge.className,
                        )}
                      >
                        {roleBadge.label}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap sm:px-6">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
                          admin.suspended
                            ? "bg-tertiary-fixed/60 text-on-tertiary-container"
                            : "bg-secondary-container/50 text-on-secondary-container",
                        )}
                      >
                        <span
                          className={cn(
                            "size-1.5 rounded-full",
                            admin.suspended ? "bg-tertiary" : "bg-secondary",
                          )}
                          aria-hidden
                        />
                        {admin.suspended ? "Suspended" : "Active"}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-on-surface-variant sm:px-6">
                      {admin.lastActive}
                    </td>
                    <td className="px-4 py-4 sm:px-6">
                      <RowActionsMenu
                        label={`Actions for ${admin.name}`}
                        open={menuOpen}
                        disabled={pendingId === admin.id}
                        onOpenChange={(nextOpen) =>
                          setMenuOpenId(nextOpen ? admin.id : null)
                        }
                        items={[
                          rowAction("copy", "Copy email", CopyIcon, () => {
                            void navigator.clipboard
                              .writeText(admin.email)
                              .then(() =>
                                onActionMessage(`Copied ${admin.email}`),
                              );
                          }),
                          ...(canManageRoles && !isSelf
                            ? [
                                rowAction(
                                  "edit-perms",
                                  "Edit permissions",
                                  PencilIcon,
                                  () => setEditTarget(admin),
                                ),
                                ...(admin.role !== "admin"
                                  ? [
                                      rowAction(
                                        "set-admin",
                                        "Set as Admin",
                                        ShieldIcon,
                                        () =>
                                          void handleRoleChange(
                                            admin.id,
                                            "admin",
                                          ),
                                      ),
                                    ]
                                  : []),
                                ...(admin.role !== "superadmin"
                                  ? [
                                      rowAction(
                                        "set-superadmin",
                                        "Set as Super Admin",
                                        ShieldCheckIcon,
                                        () =>
                                          void handleRoleChange(
                                            admin.id,
                                            "superadmin",
                                          ),
                                      ),
                                    ]
                                  : []),
                                rowAction(
                                  "suspend",
                                  admin.suspended ? "Unsuspend" : "Suspend",
                                  LockIcon,
                                  () => void handleSuspend(admin),
                                ),
                                rowAction(
                                  "demote",
                                  "Demote to Learner",
                                  UsersIcon,
                                  () =>
                                    void handleRoleChange(admin.id, "learner"),
                                  true,
                                ),
                                rowAction(
                                  "delete",
                                  "Delete",
                                  TrashIcon,
                                  () => void handleDelete(admin),
                                  true,
                                ),
                              ]
                            : []),
                        ]}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {data.administrators.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-on-surface-variant sm:px-6">
            No administrators yet. Invite your first admin to get started.
          </div>
        ) : pagination.items.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-on-surface-variant sm:px-6">
            No administrators match your filters.
          </div>
        ) : (
          <AdminManagementTablePagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
          />
        )}
      </AdminCard>

      {editTarget ? (
        <EditPermissionsModal
          open
          userId={editTarget.id}
          userName={editTarget.name}
          role={editTarget.role}
          initialPermissions={editTarget.permissions}
          onClose={() => setEditTarget(null)}
          onSuccess={onActionMessage}
        />
      ) : null}
    </>
  );
}

function AdminManagementTablePagination({
  currentPage,
  totalPages,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}) {
  const visiblePages = getVisibleAdminPages(currentPage, totalPages);

  return (
    <div className="flex flex-col gap-4 border-t border-card-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <div className="flex items-center gap-2 text-sm text-on-surface-variant">
        <span>Items per page</span>
        <DropdownSelect
          value={String(pageSize)}
          onChange={(value) => onPageSizeChange(Number(value))}
          options={adminPageSizeOptions}
          ariaLabel="Items per page"
          size="compact"
          className="min-w-[4.5rem]"
        />
      </div>

      <nav
        className="flex flex-wrap items-center justify-center gap-1"
        aria-label="Administrators table pagination"
      >
        <AdminPaginationControl
          label="First page"
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
        >
          First
        </AdminPaginationControl>
        <AdminPaginationControl
          label="Previous page"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          Previous
        </AdminPaginationControl>

        {visiblePages.map((page, index) => {
          const previousPage = visiblePages[index - 1];
          const showEllipsis =
            previousPage !== undefined && page - previousPage > 1;

          return (
            <span key={page} className="flex items-center gap-1">
              {showEllipsis && (
                <span className="px-1 text-sm text-outline" aria-hidden>
                  …
                </span>
              )}
              <button
                type="button"
                onClick={() => onPageChange(page)}
                aria-current={page === currentPage ? "page" : undefined}
                className={cn(
                  "flex min-w-9 items-center justify-center rounded-lg px-2 py-1.5 text-sm font-medium transition-colors",
                  page === currentPage
                    ? "bg-primary text-on-primary"
                    : "text-on-surface-variant hover:bg-surface-container-low",
                )}
              >
                {page}
              </button>
            </span>
          );
        })}

        <AdminPaginationControl
          label="Next page"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          Next
        </AdminPaginationControl>
        <AdminPaginationControl
          label="Last page"
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage === totalPages}
        >
          Last
        </AdminPaginationControl>
      </nav>
    </div>
  );
}

function AdminPaginationControl({
  children,
  label,
  onClick,
  disabled,
}: {
  children: ReactNode;
  label: string;
  onClick: () => void;
  disabled: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="rounded-lg px-2.5 py-1.5 text-sm font-medium text-on-surface-variant transition-colors hover:bg-surface-container-low disabled:cursor-not-allowed disabled:opacity-40"
    >
      {children}
    </button>
  );
}

function getVisibleAdminPages(currentPage: number, totalPages: number) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = new Set<number>([
    1,
    totalPages,
    currentPage,
    currentPage - 1,
    currentPage + 1,
  ]);

  return [...pages]
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b);
}

function RoleDefinitionsCard({
  onManagePermissions,
}: {
  onManagePermissions: () => void;
}) {
  return (
    <AdminCard className="flex h-full flex-col gap-3 p-3.5 sm:p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-primary">Role Definitions</h2>
        <button
          type="button"
          onClick={onManagePermissions}
          className="text-xs font-semibold text-primary hover:text-primary-container"
        >
          Manage
        </button>
      </div>
      <ul className="flex flex-col gap-2.5">
        {adminRoleDefinitions.map((role) => {
          const Icon = roleDefinitionIconMap[role.icon];

          return (
            <li key={role.id} className="flex items-start gap-2.5">
              <span
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-lg",
                  roleDefinitionToneMap[role.iconTone],
                )}
              >
                <Icon className="size-3.5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold leading-tight text-on-surface">
                  {role.name}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-on-surface-variant">
                  {role.description}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </AdminCard>
  );
}

function SecurityAuditCard({
  message,
  pending,
  onStartAudit,
}: {
  message: string;
  pending: boolean;
  onStartAudit: () => void;
}) {
  return (
    <AdminCard className="relative flex h-full flex-col overflow-hidden border-0 bg-gradient-to-br from-primary via-[#1a4f16] to-primary-container p-3.5 text-on-primary shadow-card sm:p-4">
      <ShieldIcon
        className="pointer-events-none absolute -right-3 -bottom-3 size-20 text-on-primary/10"
        aria-hidden
      />
      <div className="relative flex min-h-0 flex-1 flex-col gap-3">
        <div className="flex items-start gap-2.5">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-on-primary/15">
            <ShieldIcon className="size-3.5" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold leading-tight">
              Security Audit
            </h2>
          </div>
        </div>
        <p className="min-h-0 flex-1 text-xs leading-relaxed text-on-primary/85 md:text-sm md:leading-relaxed">
          {message}
        </p>
        <div className="mt-auto flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            className="min-h-9 flex-1 border-on-primary/25 bg-on-primary/10 px-3 text-sm text-on-primary hover:bg-on-primary/20"
            onClick={onStartAudit}
            disabled={pending}
          >
            {pending ? "Recording…" : "Start Audit"}
          </Button>
          <Link
            href="/admin/analytics"
            className="px-1 text-xs font-semibold text-on-primary/80 underline-offset-2 hover:underline"
          >
            View logs
          </Link>
        </div>
      </div>
    </AdminCard>
  );
}
