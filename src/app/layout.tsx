import type { Metadata } from "next";

import { Providers } from "@/app/providers";
import { env } from "@/lib/env";

import "./globals.css";

export const metadata: Metadata = {
  title: `${env.appName} | Phase 1`,
  description: "Enterprise-grade multi-institute LMS administration portal frontend.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
