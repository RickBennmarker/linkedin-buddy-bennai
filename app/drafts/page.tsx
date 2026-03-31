"use client";

import { useEffect, useState } from "react";
import { FileText, Copy, Check, Trash2, Send, Clock, Sparkles } from "lucide-react";
import { loadDrafts, saveDrafts, type PostDraft } from "@/lib/storage";

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("nl-NL", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default function DraftsPage() {
  const [drafts, setDrafts] = useState<PostDraft[]>([]);
  const [copied, setCopied] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [filter, setFilter] = useState<"all" | "draft" | "posted">("all");

  useEffect(() => {
    setDrafts(loadDrafts());
  }, []);

  function deleteDraft(id: string) {
    const updated = drafts.filter((d) => d.id !== id);
    setDrafts(updated);
    saveDrafts(updated);
  }

  function markPosted(id: string) {
    const updated = drafts.map((d) =>
      d.id === id ? { ...d, status: "posted" as const } : d
    );
    setDrafts(updated);
    saveDrafts(updated);
  }

  function copyDraft(content: string, id: string) {
    navigator.clipboard.writeText(content);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  }

  function startEdit(draft: PostDraft) {
    setEditing(draft.id);
    setEditText(draft.content);
  }

  function saveEdit(id: string) {
    const updated = drafts.map((d) =>
      d.id === id ? { ...d, content: editText } : d
    );
    setDrafts(updated);
    saveDrafts(updated);
    setEditing(null);
  }

  const filtered = drafts.filter((d) => filter === "all" || d.status === filter);
  const draftCount = drafts.filter((d) => d.status === "draft").length;
  const postedCount = drafts.filter((d) => d.status === "posted").length;

  return (
    <div style={{ padding: "32px 32px 48px", maxWidth: 820 }}>
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
          <FileText size={22} color="var(--blue)" />
          <h1 className="font-display" style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--text-primary)", margin: 0 }}>
            Post Drafts
          </h1>
        </div>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem", margin: 0 }}>
          Opgeslagen posts vanuit Inspiratie — klaar om te plaatsen op LinkedIn
        </p>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <div style={{ display: "flex", gap: 8 }}>
          {(["all", "draft", "posted"] as const).map((f) => {
            const label = f === "all" ? `Alle (${drafts.length})` : f === "draft" ? `Drafts (${draftCount})` : `Geplaatst (${postedCount})`;
            const active = filter === f;
            return (
              <button
                key={f}
                onClick={() => setFilter(f)}
                style={{
                  padding: "5px 14px",
                  borderRadius: 7,
                  fontSize: "0.8rem",
                  fontWeight: active ? 600 : 500,
                  border: `1px solid ${active ? "rgba(10,102,194,0.4)" : "var(--border-c)"}`,
                  background: active ? "var(--blue-glow)" : "transparent",
                  color: active ? "var(--blue-bright)" : "var(--text-muted)",
                  cursor: "pointer",
                  fontFamily: "'DM Sans', sans-serif",
                  transition: "all 0.12s",
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 && (
        <div className="card-dark" style={{ textAlign: "center", padding: "60px 24px" }}>
          <FileText size={32} color="var(--text-muted)" style={{ margin: "0 auto 12px" }} />
          <p style={{ color: "var(--text-muted)", marginBottom: 6 }}>
            {drafts.length === 0
              ? "Nog geen drafts opgeslagen"
              : "Geen posts in deze categorie"}
          </p>
          {drafts.length === 0 && (
            <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", margin: 0 }}>
              Ga naar <strong>Inspiratie</strong>, haal posts op en klik op &quot;Opslaan als draft&quot; na het genereren.
            </p>
          )}
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {filtered
          .slice()
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .map((draft) => (
            <div
              key={draft.id}
              className="card-dark"
              style={{
                padding: 20,
                borderColor: draft.status === "posted" ? "rgba(34,197,94,0.2)" : undefined,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Sparkles size={13} color="var(--blue)" />
                  <span style={{ fontSize: "0.72rem", color: "var(--blue)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                    {draft.status === "posted" ? "Geplaatst" : "Draft"}
                  </span>
                  {draft.sourceProfile && (
                    <span style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
                      · gebaseerd op{" "}
                      <a
                        href={draft.sourceProfile}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: "var(--text-muted)", textDecoration: "underline" }}
                      >
                        {draft.sourceProfile.replace("https://www.linkedin.com/in/", "").replace(/\/$/, "")}
                      </a>
                    </span>
                  )}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 4, color: "var(--text-muted)", fontSize: "0.72rem" }}>
                  <Clock size={11} />
                  {formatDate(draft.createdAt)}
                </div>
              </div>

              {editing === draft.id ? (
                <div style={{ marginBottom: 12 }}>
                  <textarea
                    className="input-dark"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    rows={10}
                    style={{ marginBottom: 10, fontSize: "0.875rem", lineHeight: 1.6 }}
                  />
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="btn-primary" onClick={() => saveEdit(draft.id)} style={{ fontSize: "0.8rem", padding: "6px 14px" }}>
                      Opslaan
                    </button>
                    <button className="btn-ghost" onClick={() => setEditing(null)} style={{ fontSize: "0.8rem", padding: "6px 14px" }}>
                      Annuleren
                    </button>
                  </div>
                </div>
              ) : (
                <pre
                  style={{
                    fontFamily: "inherit",
                    fontSize: "0.875rem",
                    color: "var(--text-primary)",
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                    margin: "0 0 14px",
                    lineHeight: 1.65,
                    opacity: draft.status === "posted" ? 0.6 : 1,
                  }}
                >
                  {draft.content}
                </pre>
              )}

              {draft.sourceText && editing !== draft.id && (
                <details style={{ marginBottom: 14 }}>
                  <summary style={{ fontSize: "0.75rem", color: "var(--text-muted)", cursor: "pointer", userSelect: "none" }}>
                    Originele inspiratie-post bekijken
                  </summary>
                  <pre style={{
                    fontFamily: "inherit",
                    fontSize: "0.78rem",
                    color: "var(--text-muted)",
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                    marginTop: 8,
                    lineHeight: 1.5,
                    maxHeight: 120,
                    overflow: "hidden",
                    maskImage: "linear-gradient(to bottom, black 60%, transparent 100%)",
                  }}>
                    {draft.sourceText}
                  </pre>
                </details>
              )}

              {editing !== draft.id && (
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <button
                    onClick={() => copyDraft(draft.content, draft.id)}
                    className="btn-primary"
                    style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.8rem", padding: "6px 14px" }}
                  >
                    {copied === draft.id ? <><Check size={12} color="white" /> Gekopieerd!</> : <><Copy size={12} /> Kopieer post</>}
                  </button>

                  {draft.status === "draft" && (
                    <>
                      <button
                        onClick={() => startEdit(draft)}
                        className="btn-ghost"
                        style={{ fontSize: "0.8rem", padding: "6px 14px" }}
                      >
                        Bewerken
                      </button>
                      <button
                        onClick={() => markPosted(draft.id)}
                        className="btn-ghost"
                        style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.8rem", padding: "6px 14px" }}
                      >
                        <Send size={12} />
                        Markeer als geplaatst
                      </button>
                    </>
                  )}

                  <button
                    onClick={() => deleteDraft(draft.id)}
                    className="btn-ghost"
                    style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.8rem", padding: "6px 14px", marginLeft: "auto", color: "var(--c-red)" }}
                  >
                    <Trash2 size={12} />
                    Verwijderen
                  </button>
                </div>
              )}
            </div>
          ))}
      </div>
    </div>
  );
}
