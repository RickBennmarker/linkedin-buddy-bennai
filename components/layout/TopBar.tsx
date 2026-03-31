"use client";

import { usePathname } from "next/navigation";

const pageTitles: Record<string, { title: string; sub: string }> = {
  "/dashboard":  { title: "Dashboard",   sub: "Overzicht van je LinkedIn aanwezigheid" },
  "/analyse":    { title: "Analyse",     sub: "Tone of voice & wat scoort voor jou" },
  "/genereer":   { title: "Genereer",    sub: "Schrijf nieuwe posts in jouw stijl" },
  "/verbeter":   { title: "Verbeter",    sub: "Verfijn een bestaande post op basis van je beste posts" },
  "/nieuws":     { title: "Nieuws",      sub: "Actueel recruitment & arbeidsmarkt nieuws → post-ideeën" },
  "/inspiratie": { title: "Inspiratie",  sub: "Haal posts op van andere accounts en schrijf ze in jouw stijl" },
};

export default function TopBar() {
  const pathname = usePathname();
  const page = Object.entries(pageTitles).find(([k]) => pathname === k || pathname.startsWith(k + "/"));
  const info = page?.[1] ?? { title: "LinkedIn Buddy", sub: "" };

  return (
    <header
      style={{
        height: 60,
        display: "flex",
        alignItems: "center",
        padding: "0 28px",
        borderBottom: "1px solid var(--border-c)",
        background: "var(--bg-surface)",
        position: "sticky",
        top: 0,
        zIndex: 40,
      }}
    >
      <div>
        <h1
          className="font-display"
          style={{
            fontSize: "1rem",
            fontWeight: 700,
            color: "var(--text-primary)",
            lineHeight: 1.2,
          }}
        >
          {info.title}
        </h1>
        <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: 1 }}>
          {info.sub}
        </p>
      </div>
    </header>
  );
}
