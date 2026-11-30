import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { SupportChatBubble } from "@/components/support/SupportChatBubble";
import { AuthProvider } from "@/lib/auth/auth-context";
import {
  AnalyticsConsentProvider,
  PostHogIdentity,
} from "@/components/analytics/AnalyticsConsent";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "iProduce",
  description: "Learning Management System",
  icons: {
    icon: "/images/logo.jpeg",
    apple: "/images/logo.jpeg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <AuthProvider>
          <AnalyticsConsentProvider>
            <PostHogIdentity />
            {children}
            <SupportChatBubble />
          </AnalyticsConsentProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
