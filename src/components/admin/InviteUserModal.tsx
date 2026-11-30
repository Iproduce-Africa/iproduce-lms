"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { XIcon } from "@/components/icons/learner";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { DropdownSelect } from "@/components/ui/DropdownSelect";
import { settingsInputClassName } from "@/components/admin/settings/settings-ui";
import type { InviteRole } from "@/lib/admin/invite";
import {
  defaultPermissionsForRole,
  getAssignablePermissionsForRole,
  type AdminPermissionId,
} from "@/lib/admin/permissions";
import { cn } from "@/lib/cn";

export interface InviteUserModalProps {
  open: boolean;
  title: string;
  description: string;
  submitLabel: string;
  /** Roles the caller may assign in this dialog. */
  roleOptions: { value: InviteRole; label: string }[];
  defaultRole: InviteRole;
  showDepartment?: boolean;
  /** Show permission checkboxes for staff invites. */
  showPermissions?: boolean;
  departmentOptions?: { value: string; label: string }[];
  onClose: () => void;
  onSuccess: (message: string) => void;
}

function buildPermissionState(
  role: InviteRole,
  selected?: AdminPermissionId[],
): Record<AdminPermissionId, boolean> {
  const defaults = new Set(selected ?? defaultPermissionsForRole(role));
  return Object.fromEntries(
    getAssignablePermissionsForRole(role).map((option) => [
      option.id,
      defaults.has(option.id),
    ]),
  ) as Record<AdminPermissionId, boolean>;
}

export function InviteUserModal({
  open,
  ...props
}: InviteUserModalProps) {
  if (!open) return null;

  return <InviteUserModalContent {...props} />;
}

function InviteUserModalContent({
  title,
  description,
  submitLabel,
  roleOptions,
  defaultRole,
  showDepartment = false,
  showPermissions = false,
  departmentOptions = [],
  onClose,
  onSuccess,
}: Omit<InviteUserModalProps, "open">) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<InviteRole>(defaultRole);
  const [department, setDepartment] = useState("");
  const [permissions, setPermissions] = useState(() =>
    buildPermissionState(defaultRole),
  );
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const permissionOptions = useMemo(
    () => getAssignablePermissionsForRole(role),
    [role],
  );

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  function handleRoleChange(nextRole: InviteRole) {
    setRole(nextRole);
    setPermissions(buildPermissionState(nextRole));
  }

  function togglePermission(id: AdminPermissionId) {
    setPermissions((current) => ({
      ...current,
      [id]: !current[id],
    }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);

    const selectedPermissions = permissionOptions
      .filter((option) => permissions[option.id])
      .map((option) => option.id);

    try {
      const response = await fetch("/api/admin/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          role,
          department: department || undefined,
          permissions: showPermissions ? selectedPermissions : undefined,
        }),
      });

      const payload = (await response.json().catch(() => null)) as {
        error?: string;
        action?: string;
        email?: string;
      } | null;

      if (!response.ok) {
        setError(payload?.error ?? "Could not send invite. Try again.");
        setPending(false);
        return;
      }

      const actionMessage =
        payload?.action === "promoted"
          ? `Updated ${payload.email ?? email} to ${role}.`
          : payload?.action === "updated"
            ? `Updated profile for ${payload.email ?? email}.`
            : `Invite sent to ${payload?.email ?? email}.`;

      onSuccess(actionMessage);
      onClose();
    } catch {
      setError("Network error. Check your connection and try again.");
      setPending(false);
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={() => {
          if (!pending) onClose();
        }}
        className="absolute inset-0 cursor-default bg-inverse-surface/40 backdrop-blur-[2px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="invite-user-title"
        onClick={(event) => event.stopPropagation()}
        className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-surface-container-lowest shadow-modal"
      >
        <div className="flex items-start justify-between gap-4 border-b border-card-border p-5 sm:px-6">
          <div className="flex flex-col gap-1">
            <h2
              id="invite-user-title"
              className="text-lg font-bold text-on-surface sm:text-xl"
            >
              {title}
            </h2>
            <p className="text-sm text-on-surface-variant">{description}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            className="flex size-9 shrink-0 items-center justify-center rounded-lg text-outline hover:bg-surface-container-low hover:text-on-surface-variant disabled:opacity-40"
            aria-label="Close"
          >
            <XIcon className="size-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-5 sm:p-6">
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-on-surface-variant">
                Full name
              </span>
              <input
                required
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                className={cn(
                  settingsInputClassName,
                  "h-11 border border-card-border",
                )}
                placeholder="Jane Doe"
                autoComplete="name"
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-on-surface-variant">
                Email
              </span>
              <input
                required
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={cn(
                  settingsInputClassName,
                  "h-11 border border-card-border",
                )}
                placeholder="jane@example.com"
                autoComplete="email"
              />
            </label>

            {roleOptions.length > 1 ? (
              <div className="flex flex-col gap-2">
                <span className="text-sm font-medium text-on-surface-variant">
                  Role
                </span>
                <DropdownSelect
                  value={role}
                  onChange={(value) => handleRoleChange(value as InviteRole)}
                  options={roleOptions}
                  ariaLabel="Invite role"
                />
              </div>
            ) : null}

            {showDepartment ? (
              departmentOptions.length > 0 ? (
                <div className="flex flex-col gap-2">
                  <span className="text-sm font-medium text-on-surface-variant">
                    Department
                  </span>
                  <DropdownSelect
                    value={department || "none"}
                    onChange={(value) =>
                      setDepartment(value === "none" ? "" : value)
                    }
                    options={[
                      { value: "none", label: "No department" },
                      ...departmentOptions,
                    ]}
                    ariaLabel="Department"
                  />
                </div>
              ) : (
                <label className="flex flex-col gap-2">
                  <span className="text-sm font-medium text-on-surface-variant">
                    Department
                  </span>
                  <input
                    value={department}
                    onChange={(event) => setDepartment(event.target.value)}
                    className={cn(
                      settingsInputClassName,
                      "h-11 border border-card-border",
                    )}
                    placeholder="e.g. Engineering"
                  />
                </label>
              )
            ) : null}

            {showPermissions && permissionOptions.length > 0 ? (
              <fieldset className="flex flex-col gap-3 rounded-xl border border-card-border bg-surface-container-low/40 p-4">
                <legend className="px-1 text-sm font-semibold text-on-surface">
                  Permissions
                </legend>
                <p className="text-xs text-on-surface-variant">
                  Choose what this administrator can access. Dashboard access is
                  always included for staff.
                </p>
                <div className="flex flex-col gap-3">
                  {permissionOptions.map((option) => (
                    <Checkbox
                      key={option.id}
                      id={`invite-perm-${option.id}`}
                      label={
                        <span className="flex flex-col gap-0.5">
                          <span className="font-medium text-on-surface">
                            {option.label}
                          </span>
                          <span className="text-xs text-on-surface-variant">
                            {option.description}
                          </span>
                        </span>
                      }
                      checked={permissions[option.id] ?? false}
                      onChange={() => togglePermission(option.id)}
                      className="items-start"
                    />
                  ))}
                </div>
              </fieldset>
            ) : null}

            {error ? (
              <p role="alert" className="text-sm text-error">
                {error}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-2 border-t border-card-border p-5 sm:flex-row sm:justify-end sm:px-6">
            <Button
              type="button"
              variant="outline"
              className="w-full sm:w-auto"
              onClick={onClose}
              disabled={pending}
            >
              Cancel
            </Button>
            <Button type="submit" className="w-full sm:w-auto" disabled={pending}>
              {pending ? "Sending…" : submitLabel}
            </Button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
