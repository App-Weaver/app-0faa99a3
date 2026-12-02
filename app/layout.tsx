import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "MedTrack — Medicine schedule",
  description: "Add your medicines and set a schedule for taking them.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="topbar">
          <Link href="/" className="brand">💊 MedTrack</Link>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
