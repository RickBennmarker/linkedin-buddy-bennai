"use client";

import { useState } from "react";
import { Wand2, Copy, Check, ArrowRight, AlertCircle } from "lucide-react";

interface ImproveResult {
  improved: string;
  changes: string[];
}

export default function VerbeterPage() {
  const [originalPost, setOriginalPost] = useState("");
  const [result, setResult] = useState<ImproveResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const improve = async () => {
    if (!originalPost.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/improve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ post: originalPost.trim() }),
      });
      const json = await res.json();
      if (json.error) throw new Error(json.error);
      setResult(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Fout bij verbeteren");
    } finally {
      setLoading(false);
    }
  };

  const copy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.improved);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const reset = () => {
    setResult(null);
    setOriginalPost("");
    setError(null);
  };

  return (
    <div style={{ maxWidth: 980 }}>
      {/* Header */}
      <div className="animate-fade-up" style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", gap: 8, marginBottom: 6 }}>
          <span className="badge-blue">AI Editor</span>
        </div>
        <h2 className="font-display" style={{ fontSize: "1.4rem", fontWeight: 700, color: "var(--text-primary)" }}>
          Post Verbeteren
        </h2>
        <p style={{ color: "var(--text-muted)", fontSize: "0.875rem", marginTop: 4 }}>
          Plak een ruwe draft. Claude verbetert hem op basis van jouw tone of voice en best scorende posts.
        </p>
      </div>

      {!result ? (
        /* Input state */
        <div className="animate-fade-up delay-1">
          <div className="card-dark" style={{ padding: "22px 24px", marginBottom: 16 }}>
            <label style={{ display: "block", fontSize: "0.8rem", color: "var(--text-muted)", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 8 }}>
              Jouw ruwe post
            </label>
            <textarea
              className="input-dark"
              placeholder="Plak hier je ruwe LinkedIn post of draft. Het hoeft niet perfect te zijn — geef Claude de kern-boodschap en hij zorgt voor de rest..."
              value={originalPost}
              onChange={e => setOriginalPost(e.target.value)}
              rows={10}
              style={{ marginBottom: 16 }}
              onKeyDown={e => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) improve(); }}
            />
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                {originalPost.length} tekens · ⌘+Enter om te verbeteren
              </span>
              <button
                className="btn-primary"
                onClick={improve}
                disabled={loading || !originalPost.trim()}
                style={{ minWidth: 160 }}
              >
                {loading ? (
                  <><div className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> Verbeteren...</>
                ) : (
                  <><Wand2 size={14} /> Verbeter Post</>
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="card-dark" style={{ padding: "14px 18px", borderColor: "rgba(239,68,68,0.3)", display: "flex", gap: 8, alignItems: "flex-start" }}>
              <AlertCircle size={15} color="var(--c-red)" style={{ flexShrink: 0, marginTop: 2 }} />
              <p style={{ color: "var(--c-red)", fontSize: "0.875rem" }}>{error}</p>
            </div>
          )}
        </div>
      ) : (
        /* Result state */
        <div>
          {/* Side-by-side */}
          <div className="animate-fade-up" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 20 }}>
            {/* Original */}
            <div className="card-dark" style={{ padding: "20px 22px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                <span className="badge-amber">Origineel</span>
              </div>
              <p className="post-content">
                {originalPost}
              </p>
            </div>

            {/* Improved */}
            <div className="card-glow" style={{ padding: "20px 22px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                <span className="badge-green">Verbeterd</span>
                <button
                  className="btn-ghost"
                  onClick={copy}
                  style={{ padding: "5px 12px", fontSize: "0.8rem", gap: 5 }}
                >
                  {copied ? <><Check size={12} color="var(--c-green)" /> Gekopieerd!</> : <><Copy size={12} /> Kopieer</>}
                </button>
              </div>
              <p className="post-content" style={{ color: "var(--text-primary)" }}>
                {result.improved}
              </p>
            </div>
          </div>

          {/* Arrow between + changes */}
          <div className="animate-fade-up delay-1 card-dark" style={{ padding: "20px 24px", marginBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
              <ArrowRight size={14} color="var(--blue-bright)" />
              <span style={{ fontSize: "0.75rem", color: "var(--blue-bright)", fontWeight: 700, letterSpacing: "0.07em", textTransform: "uppercase" }}>
                Wat Claude veranderd heeft
              </span>
            </div>
            <ul style={{ margin: 0, padding: 0, listStyle: "none" }}>
              {result.changes.map((change, i) => (
                <li key={i} style={{ display: "flex", gap: 10, marginBottom: 10, alignItems: "flex-start" }}>
                  <span
                    style={{
                      width: 20, height: 20, borderRadius: 4, flexShrink: 0,
                      background: "var(--blue-glow)", border: "1px solid rgba(10,102,194,0.25)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontFamily: "DM Mono, monospace", fontSize: "0.65rem", fontWeight: 700,
                      color: "var(--blue-bright)",
                    }}
                  >
                    {i + 1}
                  </span>
                  <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)", lineHeight: 1.55 }}>
                    {change}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Actions */}
          <div className="animate-fade-up delay-2" style={{ display: "flex", gap: 10 }}>
            <button className="btn-primary" onClick={copy}>
              {copied ? <><Check size={13} /> Gekopieerd!</> : <><Copy size={13} /> Kopieer Verbeterde Post</>}
            </button>
            <button className="btn-ghost" onClick={improve} disabled={loading}>
              {loading ? <><div className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> Verbeteren...</> : <><Wand2 size={13} /> Opnieuw verbeteren</>}
            </button>
            <button className="btn-ghost" onClick={reset}>
              Nieuwe post
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
