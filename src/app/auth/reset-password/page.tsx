import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { PageLoader } from "@/components/ui/PageLoader";

export const metadata: Metadata = {
  title: "Reset Password | iProduce",
  description: "Set a new password for your iProduce account",
};

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
