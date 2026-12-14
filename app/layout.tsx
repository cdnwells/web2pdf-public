import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Paperframe",
  description:
    "Browse component-driven documents, view page-sized layouts, and export them as PDF.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
