import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Margraph — Autonomous Marketing Intelligence",
  description: "AI-powered autonomous marketing agency",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
