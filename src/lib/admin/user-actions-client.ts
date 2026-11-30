import type { AdminPermissionId } from "@/lib/admin/permissions";

async function readError(response: Response) {
  try {
    const payload = (await response.json()) as { error?: string };
    if (payload?.error) return payload.error;
  } catch {
    // ignore
  }
  return `Request failed (${response.status}).`;
}

export async function patchAdminUser(
  userId: string,
  body:
    | { permissions: AdminPermissionId[] }
    | { suspended: boolean }
    | { flagged: boolean },
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const response = await fetch(`/api/admin/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      return { ok: false, error: await readError(response) };
    }

    return { ok: true };
  } catch {
    return { ok: false, error: "Network error. Try again." };
  }
}

export async function deleteAdminUser(
  userId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const response = await fetch(`/api/admin/users/${userId}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      return { ok: false, error: await readError(response) };
    }

    return { ok: true };
  } catch {
    return { ok: false, error: "Network error. Try again." };
  }
}
