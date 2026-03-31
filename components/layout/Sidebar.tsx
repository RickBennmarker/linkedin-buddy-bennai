"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Linkedin,
  Plus,
  BarChart3,
  Newspaper,
  Lightbulb,
  MessageSquare,
  Trash2,
  FileText,
  Sun,
  Moon,
} from "lucide-react";
import { useTheme } from "./ThemeProvider";
import {
  loadSessions,
  deleteSession as deleteSessionFromStorage,
  getDraftCount,
  type ChatSession,
} from "@/lib/storage";
import { EVENTS } from "@/lib/constants";

interface UserConfigPublic {
  name: string;
  firstName: string;
  initials: string;
  sector: string;
  isConfigured: boolean;
}

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeSessionId = searchParams.get("s");

  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [draftCount, setDraftCount] = useState(0);
  const [config, setConfig] = useState<UserConfigPublic | null>(null);
  const { theme, toggle } = useTheme();

  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then(setConfig)
      .catch(() => {});
  }, []);

  useEffect(() => {
    function refreshSessions() {
      setSessions(loadSessions());
    }
    function refreshDraftCount() {
      setDraftCount(getDraftCount());
    }
    refreshSessions();
    refreshDraftCount();
    window.addEventListener(EVENTS.sessionsUpdated, refreshSessions);
    window.addEventListener(EVENTS.draftsUpdated, refreshDraftCount);
    return () => {
      window.removeEventListener(EVENTS.sessionsUpdated, refreshSessions);
      window.removeEventListener(EVENTS.draftsUpdated, refreshDraftCount);
    };
  }, []);

  function deleteSession(id: string, e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const updated = deleteSessionFromStorage(id);
    setSessions(updated);
    if (activeSessionId === id) router.push("/chat");
  }

  const toolItems = [
    { href: "/analytics",  label: "Analytics",   icon: BarChart3,  badge: 0 },
    { href: "/nieuws",     label: "Nieuws",       icon: Newspaper,  badge: 0 },
    { href: "/inspiratie", label: "Inspiratie",   icon: Lightbulb,  badge: 0 },
    { href: "/drafts",     label: "Post Drafts",  icon: FileText,   badge: draftCount },
  ];

  const displayName = config?.firstName || "Gebruiker";
  const initials = config?.initials || "?";
  const fullName = config?.name || "Gebruiker";

  return (
    <aside style={{
      width: 260,
      minHeight: "100vh",
      background: "var(--bg-surface)",
      borderRight: "1px solid var(--border-c)",
      display: "flex",
      flexDirection: "column",
      position: "fixed",
      left: 0, top: 0, bottom: 0,
      zIndex: 50,
    }}>
      {/* Logo */}
      <div style={{ padding: "18px 16px 14px", borderBottom: "1px solid var(--border-c)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 34, height: 34,
            background: "var(--blue)",
            borderRadius: 8,
            display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0,
          }}>
            <Linkedin size={18} color="white" />
          </div>
          <div>
            <div className="font-display" style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--text-primary)", lineHeight: 1.2 }}>
              {displayName}&apos;s AI
            </div>
            <div style={{ fontSize: "0.68rem", color: "var(--text-muted)", letterSpacing: "0.08em", textTransform: "uppercase", fontWeight: 600 }}>
              LinkedIn Partner
            </div>
          </div>
        </div>
      </div>

      {/* New Chat button */}
      <div style={{ padding: "12px 12px 8px" }}>
        <button
          onClick={() => router.push("/chat")}
          style={{
            width: "100%",
            display: "flex", alignItems: "center", gap: 8,
            padding: "9px 12px",
            background: "var(--blue)",
            border: "none", borderRadius: 8,
            color: "white",
            fontSize: "0.875rem", fontWeight: 600,
            cursor: "pointer", transition: "all 0.15s",
            fontFamily: "'DM Sans', sans-serif",
          }}
          onMouseEnter={e => (e.currentTarget.style.background = "var(--blue-bright)")}
          onMouseLeave={e => (e.currentTarget.style.background = "var(--blue)")}
        >
          <Plus size={15} />
          Nieuwe chat
        </button>
      </div>

      {/* Chat history */}
      <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
        {sessions.length > 0 && (
          <div style={{
            fontSize: "0.65rem", color: "var(--text-muted)",
            letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: 700,
            padding: "8px 16px 4px",
          }}>
            Gesprekken
          </div>
        )}
        <div style={{ flex: 1, overflowY: "auto", padding: "0 8px" }}>
          {sessions.length === 0 && (
            <div style={{ padding: "16px 8px", textAlign: "center" }}>
              <MessageSquare size={20} color="var(--text-muted)" style={{ margin: "0 auto 6px" }} />
              <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", margin: 0 }}>
                Nog geen gesprekken
              </p>
            </div>
          )}
          {sessions.slice().reverse().map((session) => {
            const isActive = activeSessionId === session.id;
            return (
              <div key={session.id} style={{ position: "relative" }} className="chat-history-item">
                <Link
                  href={`/chat?s=${session.id}`}
                  style={{
                    display: "flex", alignItems: "center", gap: 8,
                    padding: "7px 28px 7px 10px",
                    borderRadius: 7,
                    color: isActive ? "var(--blue-bright)" : "var(--text-muted)",
                    background: isActive ? "var(--blue-glow)" : "transparent",
                    border: `1px solid ${isActive ? "rgba(10,102,194,0.2)" : "transparent"}`,
                    fontSize: "0.82rem", fontWeight: 500,
                    textDecoration: "none",
                    transition: "all 0.12s",
                    overflow: "hidden",
                    whiteSpace: "nowrap",
                    textOverflow: "ellipsis",
                    marginBottom: 1,
                  }}
                >
                  <MessageSquare size={12} style={{ flexShrink: 0 }} />
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                    {session.title}
                  </span>
                </Link>
                <button
                  onClick={(e) => deleteSession(session.id, e)}
                  className="chat-delete-btn"
                  title="Verwijder"
                >
                  <Trash2 size={11} />
                </button>
              </div>
            );
          })}
        </div>

        {/* Tools section */}
        <div style={{ borderTop: "1px solid var(--border-c)", padding: "10px 8px 4px" }}>
          <div style={{
            fontSize: "0.65rem", color: "var(--text-muted)",
            letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: 700,
            padding: "0 6px", marginBottom: 4,
          }}>
            Tools
          </div>
          {toolItems.map(({ href, label, icon: Icon, badge }) => {
            const active = pathname === href || pathname.startsWith(href + "/");
            return (
              <Link
                key={href}
                href={href}
                className={`nav-item ${active ? "active" : ""}`}
                style={{ marginBottom: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}
              >
                <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Icon size={15} style={{ flexShrink: 0 }} />
                  {label}
                </span>
                {badge > 0 && (
                  <span style={{
                    minWidth: 18, height: 18, borderRadius: 9,
                    background: "var(--blue)",
                    color: "white",
                    fontSize: "0.62rem", fontWeight: 700,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    padding: "0 5px",
                    flexShrink: 0,
                  }}>
                    {badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Footer */}
      <div style={{ padding: "10px 14px 12px", borderTop: "1px solid var(--border-c)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{
            width: 28, height: 28, borderRadius: "50%",
            background: "var(--blue-glow)",
            border: "1px solid rgba(10,102,194,0.3)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "0.72rem", fontWeight: 700, color: "var(--blue-bright)",
            flexShrink: 0,
          }}>
            {initials}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-primary)" }}>{fullName}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <span className="pulse-dot" />
              <span style={{ fontSize: "0.68rem", color: "var(--text-muted)" }}>Actief</span>
            </div>
          </div>
          <button
            onClick={toggle}
            title={theme === "dark" ? "Light mode" : "Dark mode"}
            style={{
              width: 28, height: 28,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: "var(--bg-hover)",
              border: "1px solid var(--border-c)",
              borderRadius: 7,
              color: "var(--text-muted)",
              cursor: "pointer",
              transition: "all 0.15s",
              flexShrink: 0,
              padding: 0,
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = "var(--border-c)";
              e.currentTarget.style.color = "var(--text-primary)";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = "var(--bg-hover)";
              e.currentTarget.style.color = "var(--text-muted)";
            }}
          >
            {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
          </button>
        </div>
      </div>
    </aside>
  );
}
