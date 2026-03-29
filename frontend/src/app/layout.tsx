import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ScoutLens — AI Football Talent Discovery",
  description: "Upload match videos, get AI-powered performance scores, and be discovered by scouts. Every talent deserves to be seen.",
  keywords: ["football", "soccer", "scouting", "AI", "youth football", "talent", "analytics"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
