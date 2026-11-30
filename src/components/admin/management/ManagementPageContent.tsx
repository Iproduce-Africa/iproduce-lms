"use client";

import { useState } from "react";
import Link from "next/link";
import { AdminManagementPageContent } from "@/components/admin/admin-management/AdminManagementPageContent";
import { UserManagementPageContent } from "@/components/admin/user-management/UserManagementPageContent";
import { FieldTabs } from "@/components/ui/FieldTabs";
import type { AdministratorsData } from "@/lib/admin/admin-management-data";
import type { UserManagementData } from "@/lib/admin/user-management-data";

type ManagementTab = "users" | "admins";

export function ManagementPageContent({
  users,
  admins,
}: {
  users: UserManagementData;
  admins: AdministratorsData;
}) {
  const [activeTab, setActiveTab] = useState<ManagementTab>("users");

  return (
    <div className="flex flex-col gap-4 p-4 lg:gap-6 lg:p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-primary md:text-[1.75rem] md:leading-9">
          Management
        </h1>
        <p className="max-w-2xl text-sm text-on-surface-variant md:text-base">
          Manage learners and administrators from one place. Review independent
          course creators from{" "}
          <Link
            href="/admin/creators"
            className="font-medium text-primary hover:text-primary-container"
          >
            Creators
          </Link>
          .
        </p>
      </div>

      <FieldTabs
        value={activeTab}
        onChange={setActiveTab}
        options={[
          { value: "users", label: "Manage Users" },
          { value: "admins", label: "Manage Admins" },
        ]}
        ariaLabel="Management sections"
      />

      {activeTab === "users" ? (
        <UserManagementPageContent data={users} embedded />
      ) : (
        <AdminManagementPageContent data={admins} embedded />
      )}
    </div>
  );
}
