import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "./course.css";

export const metadata: Metadata = { title: "Grundlegend" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
