"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarIcon,
  CopyIcon,
  InfoCircleIcon,
  PlusIcon,
} from "@/components/icons/admin";
import { MailIcon } from "@/components/icons";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  DownloadIcon,
  LockIcon,
  ProfileIcon,
  ShieldIcon,
  SlidersIcon,
  TrashIcon,
  TrendUpIcon,
  UploadIcon,
  UsersIcon,
} from "@/components/icons/learner";
import { AdminCard } from "@/components/admin/AdminCard";
import { InviteUserModal } from "@/components/admin/InviteUserModal";
import {
  RowActionsMenu,
  rowAction,
} from "@/components/admin/RowActionsMenu";
import { EmailLearnersModal } from "@/components/admin/user-management/EmailLearnersModal";
import { ImportCsvModal } from "@/components/admin/user-management/ImportCsvModal";
import { settingsInputClassName } from "@/components/admin/settings/settings-ui";
import { Button } from "@/components/ui/Button";
import { DropdownSelect } from "@/components/ui/DropdownSelect";
import { UserAvatar } from "@/components/ui/UserAvatar";
import {
  downloadTextFile,
  managedUsersToCsv,
} from "@/lib/admin/invite";
import {
  deleteAdminUser,
  patchAdminUser,
} from "@/lib/admin/user-actions-client";
import {
  buildDepartmentFilterOptions,
  buildRoleFilterOptions,
  filterManagedUsers,
  getProgressBarColor,
  getUserAvatarStyles,
  getUserStatusStyles,
  paginateManagedUsers,
  userDateRangeFilters,
  userManagementPageSizeOptions,
  type ManagedUser,
  type UserDateRangeFilter,
  type UserManagementData,
} from "@/lib/admin/user-management-data";
import { cn } from "@/lib/cn";

const statIconMap = {
  users: UsersIcon,
  trend: TrendUpIcon,
  shield: ShieldIcon,
  alert: InfoCircleIcon,
} as const;

const dateRangeFilterOptions = userDateRangeFilters.map((option) => ({
  value: option.value,
  label: option.label,
}));

const pageSizeOptions = userManagementPageSizeOptions.map((size) => ({
  value: String(size),
  label: String(size),
}));

export function UserManagementPageContent({
  data,
  embedded = false,
}: {
  data: UserManagementData;
  embedded?: boolean;
}) {
  const router = useRouter();
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [dateRangeFilter, setDateRangeFilter] =
    useState<UserDateRangeFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);

  async function handleLearnerAction(
    user: ManagedUser,
    action: "flag" | "suspend" | "delete",
  ) {
    if (action === "delete") {
      const confirmed = window.confirm(
        `Permanently delete ${user.name}? This cannot be undone.`,
      );
      if (!confirmed) return;

      setPendingId(user.id);
      setMenuOpenId(null);
      const result = await deleteAdminUser(user.id);
      setPendingId(null);

      if (!result.ok) {
        setStatusMessage(result.error);
        return;
      }

      setStatusMessage(`${user.name} deleted.`);
      router.refresh();
      return;
    }

    if (action === "suspend") {
      const next = !user.suspended;
      const confirmed = window.confirm(
        next
          ? `Suspend ${user.name}? They will be blocked from the platform.`
          : `Restore access for ${user.name}?`,
      );
      if (!confirmed) return;

      setPendingId(user.id);
      setMenuOpenId(null);
      const result = await patchAdminUser(user.id, { suspended: next });
      setPendingId(null);

      if (!result.ok) {
        setStatusMessage(result.error);
        return;
      }

      setStatusMessage(
        next ? `${user.name} suspended.` : `${user.name} restored.`,
      );
      router.refresh();
      return;
    }

    const next = !user.flagged;
    setPendingId(user.id);
    setMenuOpenId(null);
    const result = await patchAdminUser(user.id, { flagged: next });
    setPendingId(null);

    if (!result.ok) {
      setStatusMessage(result.error);
      return;
    }

    setStatusMessage(
      next ? `${user.name} flagged for review.` : `${user.name} unflagged.`,
    );
    router.refresh();
  }

  // Reset pagination when filters change (state adjusted during render;
  // paginateManagedUsers clamps out-of-range pages).
  const filtersKey = `${departmentFilter}|${roleFilter}|${dateRangeFilter}|${pageSize}|${searchQuery}`;
  const [prevFiltersKey, setPrevFiltersKey] = useState(filtersKey);
  if (filtersKey !== prevFiltersKey) {
    setPrevFiltersKey(filtersKey);
    setPage(1);
  }

  const departmentFilterOptions = useMemo(
    () => buildDepartmentFilterOptions(data.users),
    [data.users],
  );
  const roleFilterOptions = useMemo(
    () => buildRoleFilterOptions(data.users),
    [data.users],
  );
  const departmentFieldOptions = useMemo(
    () =>
      departmentFilterOptions
        .filter((option) => option.value !== "all")
        .map((option) => ({ value: option.label, label: option.label })),
    [departmentFilterOptions],
  );

  const filteredUsers = useMemo(
    () =>
      filterManagedUsers(data.users, {
        department: departmentFilter,
        role: roleFilter,
        dateRange: dateRangeFilter,
        query: searchQuery,
      }),
    [data.users, departmentFilter, roleFilter, dateRangeFilter, searchQuery],
  );

  const activeLearners = useMemo(
    () => filteredUsers.filter((user) => user.status === "active"),
    [filteredUsers],
  );

  const pagination = useMemo(
    () => paginateManagedUsers(filteredUsers, page, pageSize),
    [filteredUsers, page, pageSize],
  );

  const tableTotalPages = pagination.totalPages;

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
          >
            <PlusIcon className="size-5" />
            Add New User
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-bold text-primary md:text-[1.75rem] md:leading-9">
              User Management
            </h1>
            <p className="max-w-2xl text-sm text-on-surface-variant md:text-base">
              Monitor learner activity, manage enrollments, and oversee platform
              access across your organization.
            </p>
          </div>
          <Button
            className="w-full shrink-0 lg:w-auto"
            onClick={() => setInviteOpen(true)}
          >
            <PlusIcon className="size-5" />
            Add New User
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

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {data.stats.map((stat) => {
          const Icon = statIconMap[stat.icon];

          return (
            <AdminCard key={stat.id} className="flex flex-col gap-4 p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-secondary-container/40 text-secondary">
                  <Icon className="size-5" />
                </span>
                {stat.change ? (
                  <span className="text-xs font-semibold text-secondary">
                    {stat.change}
                  </span>
                ) : stat.statusLabel ? (
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase",
                      stat.statusTone === "success"
                        ? "bg-secondary-container text-on-secondary-container"
                        : "bg-error-container text-on-error-container",
                    )}
                  >
                    {stat.statusLabel}
                  </span>
                ) : null}
              </div>
              <div className="flex flex-col gap-1">
                <p className="text-[11px] font-semibold tracking-wider text-outline uppercase">
                  {stat.label}
                </p>
                <p className="text-2xl font-bold tracking-tight text-on-surface sm:text-3xl">
                  {stat.value}
                </p>
              </div>
            </AdminCard>
          );
        })}
      </section>

      <AdminCard className="overflow-hidden">
        <div className="flex flex-col gap-2.5 border-b border-card-border px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:gap-2">
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search name, email, or ID…"
            aria-label="Search learners"
            className={cn(
              settingsInputClassName,
              "h-9 w-full shrink-0 border border-card-border lg:w-72 lg:max-w-xs",
            )}
          />
          <div className="grid min-w-0 flex-1 grid-cols-1 gap-2 sm:grid-cols-3">
            <div className="flex h-9 min-w-0 items-center gap-1.5 rounded-lg border border-card-border bg-surface-container-lowest px-2.5">
              <SlidersIcon className="size-3.5 shrink-0 text-outline" />
              <DropdownSelect
                value={departmentFilter}
                onChange={setDepartmentFilter}
                options={departmentFilterOptions}
                ariaLabel="Filter by department"
                size="compact"
                className="min-w-0 flex-1"
              />
            </div>
            <div className="flex h-9 min-w-0 items-center gap-1.5 rounded-lg border border-card-border bg-surface-container-lowest px-2.5">
              <ProfileIcon className="size-3.5 shrink-0 text-outline" />
              <DropdownSelect
                value={roleFilter}
                onChange={setRoleFilter}
                options={roleFilterOptions}
                ariaLabel="Filter by role"
                size="compact"
                className="min-w-0 flex-1"
              />
            </div>
            <div className="flex h-9 min-w-0 items-center gap-1.5 rounded-lg border border-card-border bg-surface-container-lowest px-2.5">
              <CalendarIcon className="size-3.5 shrink-0 text-outline" />
              <DropdownSelect
                value={dateRangeFilter}
                onChange={setDateRangeFilter}
                options={dateRangeFilterOptions}
                ariaLabel="Filter by date range"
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
              aria-label="Previous users"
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
              aria-label="Next users"
            >
              <ChevronRightIcon className="size-4" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1040px] text-left text-sm">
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
                  Department / Role
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold tracking-wider text-outline uppercase sm:px-6">
                  Courses
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold tracking-wider text-outline uppercase sm:px-6">
                  Progress
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold tracking-wider text-outline uppercase sm:px-6">
                  Status
                </th>
                <th className="w-14 px-4 py-3 sm:px-6" aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {pagination.items.map((user) => {
                const statusStyles = getUserStatusStyles(user.status);
                const menuOpen = menuOpenId === user.id;

                return (
                  <tr
                    key={user.id}
                    className="border-b border-card-border last:border-b-0"
                  >
                    <td className="px-4 py-4 whitespace-nowrap sm:px-6">
                      <div className="flex items-center gap-3">
                        <UserAvatar
                          avatarUrl={user.avatarUrl}
                          initials={user.initials}
                          className="size-10 text-xs font-bold"
                          fallbackClassName={getUserAvatarStyles(user.status)}
                        />
                        <p className="font-semibold whitespace-nowrap text-on-surface">
                          {user.name}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-4 font-mono text-xs whitespace-nowrap text-on-surface-variant sm:px-6">
                      {user.displayId}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-on-surface-variant sm:px-6">
                      {user.email}
                    </td>
                    <td className="px-4 py-4 sm:px-6">
                      <div className="flex flex-wrap gap-1.5">
                        <span className="rounded-full bg-surface-container px-2.5 py-0.5 text-xs font-medium text-on-surface-variant">
                          {user.department}
                        </span>
                        <span className="rounded-full bg-surface-container px-2.5 py-0.5 text-xs font-medium text-on-surface-variant">
                          {user.role}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 font-medium text-on-surface sm:px-6">
                      {user.courseCount} Course{user.courseCount === 1 ? "" : "s"}
                    </td>
                    <td className="px-4 py-4 sm:px-6">
                      <div className="flex min-w-[7rem] flex-col gap-1.5">
                        <span className="text-xs text-on-surface-variant">
                          Avg. {user.progress}%
                        </span>
                        <div className="h-2 overflow-hidden rounded-full bg-surface-container">
                          <div
                            className={cn(
                              "h-full rounded-full transition-all",
                              getProgressBarColor(user.progress),
                            )}
                            style={{ width: `${user.progress}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 sm:px-6">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
                          statusStyles.badgeClassName,
                        )}
                      >
                        <span
                          className={cn(
                            "size-1.5 rounded-full",
                            statusStyles.dotClassName,
                          )}
                          aria-hidden
                        />
                        {statusStyles.label}
                      </span>
                    </td>
                    <td className="px-4 py-4 sm:px-6">
                      <RowActionsMenu
                        label={`Actions for ${user.name}`}
                        open={menuOpen}
                        disabled={pendingId === user.id}
                        onOpenChange={(nextOpen) =>
                          setMenuOpenId(nextOpen ? user.id : null)
                        }
                        items={[
                          rowAction("copy", "Copy email", CopyIcon, () => {
                            void navigator.clipboard.writeText(user.email).then(
                              () => setStatusMessage(`Copied ${user.email}`),
                            );
                          }),
                          rowAction(
                            "flag",
                            user.flagged ? "Remove flag" : "Flag for review",
                            InfoCircleIcon,
                            () => void handleLearnerAction(user, "flag"),
                          ),
                          rowAction(
                            "suspend",
                            user.suspended ? "Unsuspend" : "Suspend",
                            LockIcon,
                            () => void handleLearnerAction(user, "suspend"),
                          ),
                          rowAction(
                            "delete",
                            "Delete",
                            TrashIcon,
                            () => void handleLearnerAction(user, "delete"),
                            true,
                          ),
                        ]}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <UserManagementTablePagination
          currentPage={pagination.currentPage}
          totalPages={tableTotalPages}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </AdminCard>

      <section className="grid gap-4 lg:grid-cols-2">
        <AdminCard className="flex flex-col gap-4 p-4 sm:p-6">
          <h2 className="text-base font-semibold text-primary">Bulk Actions</h2>
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <Button
              className="w-full gap-2 bg-secondary-container text-on-secondary-container hover:bg-secondary-container/80 sm:w-auto"
              onClick={() => setImportOpen(true)}
            >
              <UploadIcon className="size-4" />
              Import CSV
            </Button>
            <Button
              variant="outline"
              className="w-full gap-2 sm:w-auto"
              onClick={() => {
                const csv = managedUsersToCsv(filteredUsers);
                downloadTextFile(
                  `learner-registry-${new Date().toISOString().slice(0, 10)}.csv`,
                  csv,
                );
                setStatusMessage(
                  `Exported ${filteredUsers.length} learner${filteredUsers.length === 1 ? "" : "s"}.`,
                );
              }}
            >
              <DownloadIcon className="size-4" />
              Export Registry
            </Button>
            <Button
              variant="outline"
              className="w-full gap-2 sm:w-auto"
              onClick={() => setEmailOpen(true)}
            >
              <MailIcon className="size-4" />
              Email Active Learners
            </Button>
          </div>
        </AdminCard>

        <AdminCard className="flex flex-col gap-4 p-4 sm:p-6">
          <h2 className="text-base font-semibold text-primary">
            User Health Insights
          </h2>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="text-on-surface-variant">
                  User retention rate (30 days)
                </span>
                <span className="font-semibold text-on-surface">
                  {data.insights.retentionRate}%
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-surface-container">
                <div
                  className="h-full rounded-full bg-secondary"
                  style={{ width: `${data.insights.retentionRate}%` }}
                />
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="text-on-surface-variant">
                New registrations this week
              </span>
              <span className="font-semibold text-secondary">
                +{data.insights.newRegistrations}
              </span>
            </div>
          </div>
        </AdminCard>
      </section>

      <InviteUserModal
        open={inviteOpen}
        title="Add New User"
        description="Invite a learner by email. They will receive a link to set their password and join the platform."
        submitLabel="Send invite"
        roleOptions={[{ value: "learner", label: "Learner" }]}
        defaultRole="learner"
        showDepartment
        departmentOptions={departmentFieldOptions}
        onClose={() => setInviteOpen(false)}
        onSuccess={(message) => {
          setStatusMessage(message);
          router.refresh();
        }}
      />

      <ImportCsvModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onSuccess={(message) => {
          setStatusMessage(message);
          router.refresh();
        }}
      />

      <EmailLearnersModal
        open={emailOpen}
        recipients={activeLearners.map((user) => ({
          name: user.name,
          email: user.email,
        }))}
        onClose={() => setEmailOpen(false)}
        onStatus={setStatusMessage}
      />
    </div>
  );
}

function UserManagementTablePagination({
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
  const visiblePages = getVisiblePages(currentPage, totalPages);

  return (
    <div className="flex flex-col gap-4 border-t border-card-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <div className="flex items-center gap-2 text-sm text-on-surface-variant">
        <span>Items per page</span>
        <DropdownSelect
          value={String(pageSize)}
          onChange={(value) => onPageSizeChange(Number(value))}
          options={pageSizeOptions}
          ariaLabel="Items per page"
          size="compact"
          className="min-w-[4.5rem]"
        />
      </div>

      <nav
        className="flex flex-wrap items-center justify-center gap-1"
        aria-label="Table pagination"
      >
        <PaginationControl
          label="First page"
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
        >
          First
        </PaginationControl>
        <PaginationControl
          label="Previous page"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          Previous
        </PaginationControl>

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

        <PaginationControl
          label="Next page"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          Next
        </PaginationControl>
        <PaginationControl
          label="Last page"
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage === totalPages}
        >
          Last
        </PaginationControl>
      </nav>
    </div>
  );
}

function PaginationControl({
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

function getVisiblePages(currentPage: number, totalPages: number) {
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
