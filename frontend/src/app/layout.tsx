import type { Metadata } from "next";

import { QueryProvider } from "@/providers/query-provider";
import { AppShell } from "@/components/layout/app-shell";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "PaperTrail",
    template: "%s | PaperTrail",
  },

  description:
    "AI-powered self-updating documentation and intelligent compliance monitoring.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <QueryProvider>
          <AppShell>
            {children}
          </AppShell>
        </QueryProvider>
      </body>
    </html>
  );
}