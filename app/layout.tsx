import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HKUST Housing Hunter",
  description: "Find rentals near HKUST — 4 sites, one search, real commute times.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
