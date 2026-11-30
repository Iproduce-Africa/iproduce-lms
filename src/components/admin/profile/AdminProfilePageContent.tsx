"use client";

import Link from "next/link";
import type { ComponentType } from "react";
import { BeakerIcon } from "@/components/icons/admin";
import { AdminCard } from "@/components/admin/AdminCard";
import {
  BriefcaseIcon,
  CertificatesIcon,
  ChartIcon,
  ChevronRightIcon,
  ClockIcon,
  CoursesIcon,
  DocumentIcon,
  DownloadIcon,
  UsersIcon,
} from "@/components/icons/learner";
import { Button } from "@/components/ui/Button";
import { downloadTextFile } from "@/lib/admin/invite";
import type {
  AdminDepartmentStatus,
  AdminProfileData,
} from "@/lib/admin/profile-data";
import { cn } from "@/lib/cn";
import { createClient } from "@/lib/supabase/client";

const statIconMap = {
  courses: CoursesIcon,
  students: UsersIcon,
  certifications: CertificatesIcon,
} as const;

const departmentIconMap = {
  science: BeakerIcon,
  business: BriefcaseIcon,
  humanities: DocumentIcon,
  engineering: ChartIcon,
} as const;

function PlatformHealthGauge({
  percent,
  label,
}: {
  percent: number;
  label: string;
}) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <AdminCard className="flex flex-col items-center gap-4 p-5 sm:p-6">
      <div className="relative flex size-32 items-center justify-center">
        <svg className="size-full -rotate-90" viewBox="0 0 100 100" aria-hidden>
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-surface-container"
          />
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="text-secondary transition-[stroke-dashoffset] duration-500"
          />
        </svg>
        <span className="absolute text-2xl font-bold text-on-surface">
          {percent}%
        </span>
      </div>
      <span className="rounded-full bg-secondary-container px-3 py-1 text-xs font-semibold text-on-secondary-container">
        {label}
      </span>
    </AdminCard>
  );
}

function DepartmentStatusBadge({ status }: { status: AdminDepartmentStatus }) {
  const isActive = status === "active";

  return (
    <span
      className={cn(
        "rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-[0.12em] uppercase",
        isActive
          ? "bg-secondary-container text-on-secondary-container"
          : "bg-surface-container text-on-surface-variant",
      )}
    >
      {isActive ? "Active" : "Maintenance"}
    </span>
  );
}

function DepartmentCard({
  icon: Icon,
  name,
  courses,
  instructors,
  utilization,
  status,
}: {
  icon: ComponentType<{ className?: string }>;
  name: string;
  courses: number;
  instructors: number;
  utilization: number;
  status: AdminDepartmentStatus;
}) {
  return (
    <AdminCard className="flex h-full flex-col gap-4 p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <span className="flex size-10 items-center justify-center rounded-xl bg-secondary-container/40 text-secondary">
          <Icon className="size-5" />
        </span>
        <DepartmentStatusBadge status={status} />
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="text-base font-semibold text-on-surface">{name}</h3>
        <p className="text-sm text-on-surface-variant">
          {courses} Courses • {instructors} Instructors
        </p>
      </div>
      <div className="mt-auto flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-on-surface-variant">
            Capacity: {utilization}% Utilization
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-surface-container">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${utilization}%` }}
          />
        </div>
      </div>
    </AdminCard>
  );
}

async function exportAuditLogs(filename: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("audit_logs")
    .select("id, user_label, event_type, status, created_at")
    .order("created_at", { ascending: false })
    .limit(1000);

  if (error) {
    throw new Error(error.message);
  }

  const header = "id,user,event,status,created_at";
  const rows = (data ?? []).map((row) =>
    [
      String(row.id),
      row.user_label,
      row.event_type,
      row.status,
      row.created_at,
    ]
      .map((cell) => {
        const value = String(cell);
        return /[",\n\r]/.test(value)
          ? `"${value.replace(/"/g, '""')}"`
          : value;
      })
      .join(","),
  );

  downloadTextFile(filename, [header, ...rows].join("\n"));
}

export function AdminProfilePageContent({ data }: { data: AdminProfileData }) {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 pb-8 lg:gap-8 lg:p-6">
      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_16rem] lg:items-start xl:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-bold text-primary md:text-[1.75rem] md:leading-9">
              {data.adminName}
            </h1>
            <p className="text-sm font-semibold text-secondary">
              {data.roleLabel}
            </p>
            <p className="max-w-3xl text-sm leading-relaxed text-on-surface-variant md:text-base">
              {data.description}
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link
              href="/admin/admin-management#permission-matrix"
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 text-base font-semibold text-on-primary transition-colors hover:bg-primary-container sm:w-auto"
            >
              Edit Global Permissions
            </Link>
            <Button
              variant="secondary"
              className="w-full gap-2 sm:w-auto"
              onClick={() => {
                void exportAuditLogs(
                  `audit-report-${new Date().toISOString().slice(0, 10)}.csv`,
                );
              }}
            >
              <DownloadIcon className="size-5" />
              Download Audit Report
            </Button>
          </div>
        </div>

        <div className="w-full lg:max-w-none">
          <PlatformHealthGauge
            percent={data.healthPercent}
            label={data.healthLabel}
          />
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {data.stats.map((stat) => {
          const Icon = statIconMap[stat.icon];

          return (
            <AdminCard key={stat.id} className="flex items-center gap-4 p-4 sm:p-5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary-container/40 text-secondary">
                <Icon className="size-5" />
              </span>
              <div className="min-w-0 flex flex-col gap-0.5">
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

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-primary">
              Managed Departments
            </h2>
            <Link
              href="/admin/admin-management"
              className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-primary-container"
            >
              View All
              <ChevronRightIcon className="size-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {data.departments.map((department) => {
              const Icon = departmentIconMap[department.icon];

              return (
                <DepartmentCard
                  key={department.id}
                  icon={Icon}
                  name={department.name}
                  courses={department.courses}
                  instructors={department.instructors}
                  utilization={department.utilization}
                  status={department.status}
                />
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <ClockIcon className="size-5 text-secondary" />
            <h2 className="text-lg font-semibold text-primary">
              Administrative Log
            </h2>
          </div>

          <AdminCard className="flex flex-col gap-5 p-4 sm:p-5">
            <ul className="flex flex-col gap-5">
              {data.activityLog.length === 0 && (
                <li className="text-sm text-on-surface-variant">
                  No administrative activity recorded yet.
                </li>
              )}
              {data.activityLog.map((entry) => (
                <li key={entry.id} className="relative pl-4">
                  <span
                    aria-hidden
                    className="absolute top-1 bottom-0 left-0 w-0.5 rounded-full bg-secondary/70"
                  />
                  <div className="flex flex-col gap-1">
                    <p className="text-sm font-semibold text-on-surface">
                      {entry.title}
                    </p>
                    <p className="text-sm leading-relaxed text-on-surface-variant">
                      {entry.description}
                    </p>
                    <p className="text-xs text-outline">{entry.timestamp}</p>
                  </div>
                </li>
              ))}
            </ul>

            <button
              type="button"
              className="text-left text-sm font-semibold text-primary hover:text-primary-container"
              onClick={() => {
                void exportAuditLogs(
                  `activity-log-${new Date().toISOString().slice(0, 10)}.csv`,
                );
              }}
            >
              Export Full Activity Log
            </button>
          </AdminCard>

          <div className="rounded-2xl border border-secondary/25 bg-secondary-container/20 p-4 sm:p-5">
            <p className="text-sm font-semibold text-primary">
              {data.statusCard.title}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">
              {data.statusCard.message}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
