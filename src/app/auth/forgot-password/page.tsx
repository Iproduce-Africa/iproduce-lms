import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Forgot Password | iProduce",
  description: "Request a password reset link for your iProduce account",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
