import type { Metadata } from "next";
import { Suspense } from "react";
import { SignupForm } from "@/components/auth/SignupForm";
import { PageLoader } from "@/components/ui/PageLoader";

export const metadata: Metadata = {
  title: "Sign Up | iProduce",
  description: "Create your iProduce account as a learner or course creator",
};

export default function SignupPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <SignupForm />
    </Suspense>
  );
}
