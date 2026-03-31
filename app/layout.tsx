import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/layout/Sidebar";
import ThemeProvider from "@/components/layout/ThemeProvider";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "LinkedIn Buddy — Jouw AI Content Partner",
  description: "AI-aangedreven LinkedIn content systeem",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="nl" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <div className="grid-texture" style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }} />
          <div
            style={{
              position: "fixed", top: -300, left: -200,
              width: 700, height: 700,
              background: "radial-gradient(circle, rgba(10,102,194,0.07) 0%, transparent 70%)",
              pointerEvents: "none", zIndex: 0,
            }}
          />
          <div style={{ display: "flex", position: "relative", zIndex: 1 }}>
            <Suspense>
              <Sidebar />
            </Suspense>
            <main style={{ marginLeft: 260, flex: 1, minHeight: "100vh" }}>
              {children}
            </main>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
