import Image from "next/image";
import Link from "next/link";
import { AdminCard } from "@/components/admin/AdminCard";
import {
  uploadStatusStyles,
  type MobileRecentUpload,
} from "@/lib/admin/dashboard-data";
import { cn } from "@/lib/cn";

export function AdminMobileRecentUploads({
  uploads,
}: {
  uploads: MobileRecentUpload[];
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-on-surface">Recent Uploads</h2>
        <Link
          href="/admin/courses"
          className="text-sm font-medium text-primary hover:text-primary-container"
        >
          View All &gt;
        </Link>
      </div>

      <AdminCard className="divide-y divide-card-border">
        {uploads.map((upload) => {
          const status = uploadStatusStyles[upload.status];
          return (
            <div key={upload.id} className="flex items-center gap-3 p-4">
              <div className="relative size-14 shrink-0 overflow-hidden rounded-xl">
                <Image
                  src={upload.image}
                  alt=""
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-on-surface">
                  {upload.title}
                </p>
                <p className="mt-0.5 truncate text-xs text-on-surface-variant">
                  {upload.meta}
                </p>
              </div>
              <span
                className={cn(
                  "shrink-0 rounded-full px-2 py-1 text-[10px] font-bold tracking-wide uppercase",
                  status.className,
                )}
              >
                {status.label}
              </span>
            </div>
          );
        })}
      </AdminCard>
    </div>
  );
}
