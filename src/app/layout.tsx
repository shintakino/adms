import type { Metadata } from "next";
import "./globals.css";
import Shell from "@/components/Shell";

export const metadata: Metadata = {
  title: "CAAP Aircraft Movement Daily Monitoring System (ADMS)",
  description: "Davao Airport (DVO) centric daily tracking, flight radar verification, and reporting system for CAAP",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
