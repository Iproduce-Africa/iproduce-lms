import {
  normalizeAdminPermissions,
  type AdminPermissionId,
} from "@/lib/admin/permissions";
import type { UserRole } from "@/lib/supabase/database.types";

export type InviteRole = Extract<UserRole, "learner" | "admin" | "superadmin">;

export interface InviteUserInput {
  email: string;
  fullName: string;
  role: InviteRole;
  department?: string;
  /** Selected capability grants for staff invites. */
  permissions?: AdminPermissionId[];
}

export interface InviteUserResult {
  ok: true;
  action: "invited" | "promoted" | "updated";
  userId: string;
  email: string;
  role: InviteRole;
}

export interface InviteUserFailure {
  ok: false;
  error: string;
  email?: string;
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeInviteEmail(email: string) {
  return email.trim().toLowerCase();
}

export function validateInviteInput(
  input: Partial<InviteUserInput>,
): InviteUserInput | string {
  const email = normalizeInviteEmail(input.email ?? "");
  const fullName = (input.fullName ?? "").trim();
  const role = input.role;
  const department = (input.department ?? "").trim();

  if (!email || !emailPattern.test(email)) {
    return "Enter a valid email address.";
  }
  if (!fullName) {
    return "Enter a full name.";
  }
  if (role !== "learner" && role !== "admin" && role !== "superadmin") {
    return "Select a valid role.";
  }

  const permissions =
    role === "learner"
      ? []
      : normalizeAdminPermissions(input.permissions, role);

  if (role === "admin" && permissions.length === 0) {
    return "Select at least one permission for this admin.";
  }

  return {
    email,
    fullName,
    role,
    department: department || undefined,
    permissions,
  };
}

export function parseInviteCsv(text: string): {
  rows: InviteUserInput[];
  errors: string[];
} {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { rows: [], errors: ["CSV is empty."] };
  }

  const headerCells = splitCsvLine(lines[0]).map((cell) =>
    cell.trim().toLowerCase(),
  );
  const hasHeader =
    headerCells.includes("email") ||
    headerCells.includes("full_name") ||
    headerCells.includes("name");

  const dataLines = hasHeader ? lines.slice(1) : lines;
  const emailIndex = hasHeader ? headerCells.indexOf("email") : 0;
  const nameIndex = hasHeader
    ? Math.max(headerCells.indexOf("full_name"), headerCells.indexOf("name"))
    : 1;
  const roleIndex = hasHeader ? headerCells.indexOf("role") : 2;
  const departmentIndex = hasHeader ? headerCells.indexOf("department") : 3;

  const rows: InviteUserInput[] = [];
  const errors: string[] = [];

  dataLines.forEach((line, index) => {
    const cells = splitCsvLine(line);
    const lineNumber = hasHeader ? index + 2 : index + 1;
    const email = cells[emailIndex >= 0 ? emailIndex : 0] ?? "";
    const fullName =
      cells[nameIndex >= 0 ? nameIndex : 1] ?? email.split("@")[0] ?? "";
    const roleRaw = (
      cells[roleIndex >= 0 ? roleIndex : 2] ?? "learner"
    ).toLowerCase();
    const role: InviteRole =
      roleRaw === "admin" || roleRaw === "superadmin" ? roleRaw : "learner";
    const department =
      cells[departmentIndex >= 0 ? departmentIndex : 3]?.trim() || undefined;

    const validated = validateInviteInput({
      email,
      fullName,
      role,
      department,
    });

    if (typeof validated === "string") {
      errors.push(`Row ${lineNumber}: ${validated}`);
      return;
    }

    rows.push(validated);
  });

  return { rows, errors };
}

function splitCsvLine(line: string) {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }
    if (char === "," && !inQuotes) {
      cells.push(current.trim());
      current = "";
      continue;
    }
    current += char;
  }

  cells.push(current.trim());
  return cells;
}

export function managedUsersToCsv(
  users: {
    displayId: string;
    name: string;
    email: string;
    department: string;
    role: string;
    courseCount: number;
    progress: number;
    status: string;
    joinedAt: string;
  }[],
) {
  const header = [
    "id",
    "name",
    "email",
    "department",
    "role",
    "course_count",
    "progress",
    "status",
    "joined_at",
  ];

  const rows = users.map((user) =>
    [
      user.displayId,
      user.name,
      user.email,
      user.department,
      user.role,
      String(user.courseCount),
      String(user.progress),
      user.status,
      user.joinedAt,
    ]
      .map(escapeCsvCell)
      .join(","),
  );

  return [header.join(","), ...rows].join("\n");
}

function escapeCsvCell(value: string) {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function downloadTextFile(
  filename: string,
  content: string,
  mimeType = "text/csv;charset=utf-8",
) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}
