"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { XIcon } from "@/components/icons/learner";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { patchAdminUser } from "@/lib/admin/user-actions-client";
import {
  getAssignablePermissionsForRole,
  type AdminPermissionId,
} from "@/lib/admin/permissions";
import type { UserRole } from "@/lib/supabase/database.types";

interface EditPermissionsModalProps {
  open: boolean;
  userId: string;
  userName: string;
  role: UserRole;
  initialPermissions: AdminPermissionId[];
  onClose: () => void;
  onSuccess: (message: string) => void;
}

function buildState(
  role: UserRole,
  selected: AdminPermissionId[],
): Record<AdminPermissionId, boolean> {
  const selectedSet = new Set(selected);
  return Object.fromEntries(
    getAssignablePermissionsForRole(role).map((option) => [
      option.id,
      selectedSet.has(option.id),
    ]),
  ) as Record<AdminPermissionId, boolean>;
}

export function EditPermissionsModal({
  open,
  userId,
  userName,
  role,
  initialPermissions,
  onClose,
  onSuccess,
}: EditPermissionsModalProps) {
  if (!open) return null;

  return (
    <EditPermissionsModalContent
      userId={userId}
      userName={userName}
      role={role}
      initialPermissions={initialPermissions}
      onClose={onClose}
      onSuccess={onSuccess}
    />
  );
}

function EditPermissionsModalContent({
  userId,
  userName,
  role,
  initialPermissions,
  onClose,
  onSuccess,
}: Omit<EditPermissionsModalProps, "open">) {
  const [permissions, setPermissions] = useState(() =>
    buildState(role, initialPermissions),
  );
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const permissionOptions = useMemo(
    () => getAssignablePermissionsForRole(role),
    [role],
  );

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !pending) onClose();
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [onClose, pending]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;

    setPending(true);
    setError(null);

    const selected = permissionOptions
      .filter((option) => permissions[option.id])
      .map((option) => option.id);

    const result = await patchAdminUser(userId, { permissions: selected });
    setPending(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    onSuccess(`Updated permissions for ${userName}.`);
    onClose();
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close dialog"
        disabled={pending}
        onClick={() => {
          if (!pending) onClose();
        }}
        className="absolute inset-0 cursor-default bg-inverse-surface/40 backdrop-blur-[2px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-permissions-title"
        className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-surface-container-lowest shadow-modal"
      >
        <div className="flex items-start justify-between gap-3 border-b border-card-border p-5 sm:p-6">
          <div className="flex flex-col gap-1">
            <h2
              id="edit-permissions-title"
              className="text-lg font-bold text-on-surface"
            >
              Edit permissions
            </h2>
            <p className="text-sm text-on-surface-variant">
              Choose which modules {userName} can access.
            </p>
          </div>
          <button
            type="button"
            disabled={pending}
            onClick={onClose}
            className="flex size-9 shrink-0 items-center justify-center rounded-lg text-outline hover:bg-surface-container-low"
            aria-label="Close"
          >
            <XIcon className="size-5" />
          </button>
        </div>

        <form onSubmit={(event) => void handleSubmit(event)} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 overflow-y-auto p-5 sm:p-6">
            {role === "superadmin" ? (
              <p className="mb-4 rounded-xl bg-secondary-container/30 px-3 py-2 text-sm text-on-surface">
                Super admins effectively have all permissions. Grants below are
                stored for reference when their role changes.
              </p>
            ) : null}

            <div className="flex flex-col gap-3">
              {permissionOptions.map((option) => (
                <Checkbox
                  key={option.id}
                  id={`edit-perm-${option.id}`}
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
                  onChange={() =>
                    setPermissions((current) => ({
                      ...current,
                      [option.id]: !current[option.id],
                    }))
                  }
                  className="items-start"
                />
              ))}
            </div>

            {error ? (
              <p role="alert" className="mt-4 text-sm text-error">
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
              {pending ? "Saving…" : "Save permissions"}
            </Button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
