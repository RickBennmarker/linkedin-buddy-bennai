"use client";

import { useState } from "react";
import { Sparkles, Copy, Check, RefreshCw, ChevronDown, ChevronUp } from "lucide-react";

interface Draft {
  hook: string;
  content: string;
  topic: string;
}

function DraftCard({ draft, index }: { draft: Draft; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(draft.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={`card-dark animate-fade-up delay-${index + 1}`}
      style={{ marginBottom: 14, overflow: "hidden" }}
    >
      {/* Header */}
      <div
        style={{
          padding: "16px 20px",
          borderBottom: expanded ? "1px solid var(--border-c)" : "none",
          cursor: "pointer",
        }}
        onClick={() => setExpanded(!expanded)}
      >
        <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
          <div
            style={{
              width: 28, height: 28, borderRadius: 7, flexShrink: 0,
              background: "var(--blue-glow)", border: "1px solid rgba(10,102,194,0.25)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: "DM Mono, monospace", fontSize: "0.75rem", fontWeight: 600,
              color: "var(--blue-bright)",
            }}
          >
            {index + 1}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <span className="badge-blue" style={{ marginBottom: 6, display: "inline-block" }}>
              {draft.topic}
            </span>
            <p
              style={{
                color: "var(--text-primary)",
                fontSize: "0.9rem",
                fontWeight: 500,
                lineHeight: 1.5,
                margin: 0,
              }}
            >
              {draft.hook}
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
            <button
              onClick={e => { e.stopPropagation(); copy(); }}
              className="btn-ghost"
              style={{ padding: "6px 12px", fontSize: "0.8rem", gap: 5 }}
            >
              {copied ? <><Check size={13} color="var(--c-green)" /> Gekopieerd</> : <><Copy size={13} /> Kopieer</>}
            </button>
            {expanded ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
          </div>
        </div>
      </div>

      {/* Expanded content */}
      {expanded && (
        <div style={{ padding: "16px 20px 20px" }}>
          <p className="post-content" style={{ marginBottom: 16 }}>
            {draft.content}
          </p>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={copy} className="btn-primary" style={{ fontSize: "0.82rem", padding: "8px 16px" }}>
              {copied ? <><Check size={13} /> Gekopieerd!</> : <><Copy size={13} /> Kopieer volledige post</>}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function GenereerPage() {
  const [briefing, setBriefing] = useState("");
  const [count, setCount] = useState(3);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const generate = async () => {
    if (!briefing.trim()) return;
    setLoading(true);
    setError(null);
    setSubmitted(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ briefing: briefing.trim(), count }),
      });
      const json = await res.json();
      if (json.error) throw new Error(json.error);
      setDrafts(json.drafts);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Fout bij genereren");
      setSubmitted(false);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setDrafts([]);
    setSubmitted(false);
    setBriefing("");
  };

  return (
    <div style={{ maxWidth: 820 }}>
      {/* Header */}
      <div className="animate-fade-up" style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", gap: 8, marginBottom: 6 }}>
          <span className="badge-blue">AI Schrijver</span>
        </div>
        <h2 className="font-display" style={{ fontSize: "1.4rem", fontWeight: 700, color: "var(--text-primary)" }}>
          Post Genereren
        </h2>
        <p style={{ color: "var(--text-muted)", fontSize: "0.875rem", marginTop: 4 }}>
          Beschrijf het onderwerp — Claude schrijft in jouw exacte stijl op basis van je beste posts.
        </p>
      </div>

      {/* Form */}
      <div className="animate-fade-up delay-1 card-dark" style={{ padding: "22px 24px", marginBottom: 24 }}>
        <label style={{ display: "block", fontSize: "0.8rem", color: "var(--text-muted)", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 8 }}>
          Onderwerp / Briefing
        </label>
        <textarea
          className="input-dark"
          placeholder="Bijv: schrijf iets over waarom de meeste bedrijven de plank misslaan bij [onderwerp], vanuit mijn directe perspectief als ondernemer..."
          value={briefing}
          onChange={e => setBriefing(e.target.value)}
          rows={4}
          style={{ marginBottom: 16 }}
          onKeyDown={e => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) generate(); }}
        />

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Aantal posts:</span>
            {[1, 2, 3].map(n => (
              <button
                key={n}
                onClick={() => setCount(n)}
                style={{
                  width: 32, height: 32, borderRadius: 6,
                  background: count === n ? "var(--blue)" : "var(--bg-surface)",
                  border: `1px solid ${count === n ? "var(--blue)" : "var(--border-c)"}`,
                  color: count === n ? "white" : "var(--text-muted)",
                  fontSize: "0.85rem", fontWeight: 600, cursor: "pointer",
                  transition: "all 0.12s",
                }}
              >
                {n}
              </button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {submitted && !loading && (
              <button className="btn-ghost" onClick={reset}>
                Nieuwe briefing
              </button>
            )}
            <button
              className="btn-primary"
              onClick={generate}
              disabled={loading || !briefing.trim()}
              style={{ minWidth: 140 }}
            >
              {loading ? (
                <><div className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> Genereren...</>
              ) : (
                <><Sparkles size={14} /> Genereer Posts</>
              )}
            </button>
          </div>
        </div>
        <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: 10 }}>
          Tip: ⌘+Enter om te genereren
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="card-dark" style={{ padding: "14px 18px", marginBottom: 16, borderColor: "rgba(239,68,68,0.3)" }}>
          <p style={{ color: "var(--c-red)", fontSize: "0.875rem" }}>⚠ {error}</p>
        </div>
      )}

      {/* Results */}
      {drafts.length > 0 && (
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <span className="badge-green">{drafts.length} posts gegenereerd</span>
            <button className="btn-ghost" onClick={generate} style={{ padding: "5px 10px", fontSize: "0.78rem" }}>
              <RefreshCw size={12} /> Regenereer
            </button>
          </div>
          {drafts.map((d, i) => (
            <DraftCard key={i} draft={d} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
