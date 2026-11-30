import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import { PageLoader } from "@/components/ui/PageLoader";

export const metadata: Metadata = {
  title: "Log In | iProduce",
  description: "Log in to continue your learning journey with iProduce",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <LoginForm />
    </Suspense>
  );
}
