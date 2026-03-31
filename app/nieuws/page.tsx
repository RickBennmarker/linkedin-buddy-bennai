"use client";

import { useEffect, useState } from "react";
import { Newspaper, ExternalLink, Sparkles, Copy, Check, RefreshCw, Bookmark, BookmarkCheck } from "lucide-react";
import { addDraft } from "@/lib/storage";

interface Article {
  title: string;
  description: string;
  url: string;
  source: string;
  publishedAt: string;
}

interface PostIdee {
  hook: string;
  angle: string;
  draft: string;
}

function timeAgo(dateStr: string): string {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return "";
  const diff = Date.now() - date.getTime();
  const hours = Math.floor(diff / 3600000);
  if (hours < 1) return "Zojuist";
  if (hours < 24) return `${hours}u geleden`;
  const days = Math.floor(hours / 24);
  return `${days}d geleden`;
}

export default function NieuwsPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [idees, setIdees] = useState<Record<number, PostIdee>>({});
  const [generating, setGenerating] = useState<Record<number, boolean>>({});
  const [copied, setCopied] = useState<number | null>(null);
  const [saved, setSaved] = useState<number | null>(null);

  async function fetchNews() {
    setLoading(true);
    setError("");
    setArticles([]);
    setIdees({});
    try {
      const res = await fetch("/api/nieuws");
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setArticles(data.articles || []);
    } catch {
      setError("Kon nieuws niet laden. Probeer het opnieuw.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchNews();
  }, []);

  async function generateIdee(article: Article, index: number) {
    setGenerating((prev) => ({ ...prev, [index]: true }));
    try {
      const res = await fetch("/api/nieuws-idee", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: article.title,
          description: article.description,
          url: article.url,
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setIdees((prev) => ({ ...prev, [index]: data }));
    } catch {
      // silently fail
    } finally {
      setGenerating((prev) => ({ ...prev, [index]: false }));
    }
  }

  function copyDraft(text: string, index: number) {
    navigator.clipboard.writeText(text);
    setCopied(index);
    setTimeout(() => setCopied(null), 2000);
  }

  function saveDraft(article: Article, index: number) {
    addDraft({
      content: idees[index].draft,
      sourceText: article.title + (article.description ? "\n\n" + article.description : ""),
      sourceProfile: article.url,
    });
    setSaved(index);
    setTimeout(() => setSaved(null), 2500);
  }

  return (
    <div style={{ padding: "32px 32px 48px" }}>
      {/* Header */}
      <div style={{ marginBottom: 28, display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <Newspaper size={22} color="var(--blue)" />
            <h1 className="font-display" style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--text-primary)", margin: 0 }}>
              Branche Nieuws
            </h1>
          </div>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem", margin: 0 }}>
            Actueel nieuws uit jouw sector — laat Claude er een post-idee van maken
          </p>
        </div>
        <button
          onClick={fetchNews}
          className="btn-ghost"
          style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.8rem" }}
        >
          <RefreshCw size={14} />
          Vernieuwen
        </button>
      </div>

      {loading && (
        <div style={{ textAlign: "center", padding: "80px 0" }}>
          <div className="spinner" style={{ margin: "0 auto 12px" }} />
          <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>Nieuws ophalen...</p>
        </div>
      )}

      {error && !loading && (
        <div className="card-dark" style={{ textAlign: "center", padding: 40 }}>
          <p style={{ color: "var(--c-red)", marginBottom: 12 }}>{error}</p>
          <button onClick={fetchNews} className="btn-primary">Opnieuw proberen</button>
        </div>
      )}

      {!loading && !error && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {articles.map((article, i) => (
            <div key={i} className="card-dark" style={{ padding: 20 }}>
              <div style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 6 }}>
                  <h3 style={{
                    fontSize: "0.95rem",
                    fontWeight: 600,
                    color: "var(--text-primary)",
                    margin: 0,
                    lineHeight: 1.4,
                    flex: 1,
                  }}>
                    {article.title}
                  </h3>
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: "var(--text-muted)", flexShrink: 0, marginTop: 2 }}
                  >
                    <ExternalLink size={14} />
                  </a>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {article.source && (
                    <span style={{
                      fontSize: "0.72rem",
                      color: "var(--blue)",
                      background: "var(--blue-glow)",
                      padding: "2px 8px",
                      borderRadius: 4,
                      fontWeight: 600,
                    }}>
                      {article.source}
                    </span>
                  )}
                  {article.publishedAt && (
                    <span style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
                      {timeAgo(article.publishedAt)}
                    </span>
                  )}
                </div>
                {article.description && (
                  <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)", margin: "8px 0 0", lineHeight: 1.5 }}>
                    {article.description.slice(0, 180)}{article.description.length > 180 ? "…" : ""}
                  </p>
                )}
              </div>

              {idees[i] && (
                <div style={{
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border-light)",
                  borderRadius: 8,
                  padding: 16,
                  marginBottom: 12,
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
                    <Sparkles size={13} color="var(--blue)" />
                    <span style={{ fontSize: "0.72rem", color: "var(--blue)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                      Post idee
                    </span>
                    <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginLeft: 4 }}>
                      · {idees[i].angle}
                    </span>
                  </div>
                  <pre style={{
                    fontFamily: "inherit",
                    fontSize: "0.845rem",
                    color: "var(--text-primary)",
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                    margin: 0,
                    lineHeight: 1.6,
                  }}>
                    {idees[i].draft}
                  </pre>
                  <div style={{ marginTop: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button
                      onClick={() => copyDraft(idees[i].draft, i)}
                      className="btn-ghost"
                      style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.8rem" }}
                    >
                      {copied === i ? <Check size={13} color="var(--c-green)" /> : <Copy size={13} />}
                      {copied === i ? "Gekopieerd!" : "Kopieer post"}
                    </button>
                    <button
                      onClick={() => saveDraft(article, i)}
                      className="btn-ghost"
                      style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.8rem", color: saved === i ? "var(--c-green)" : undefined }}
                    >
                      {saved === i ? <BookmarkCheck size={13} color="var(--c-green)" /> : <Bookmark size={13} />}
                      {saved === i ? "Opgeslagen!" : "Opslaan als draft"}
                    </button>
                  </div>
                </div>
              )}

              <button
                onClick={() => generateIdee(article, i)}
                disabled={generating[i]}
                className="btn-primary"
                style={{ display: "flex", alignItems: "center", gap: 7, fontSize: "0.82rem", padding: "7px 14px" }}
              >
                {generating[i] ? (
                  <>
                    <div className="spinner" style={{ width: 13, height: 13 }} />
                    Genereren...
                  </>
                ) : (
                  <>
                    <Sparkles size={13} />
                    {idees[i] ? "Regenereer post-idee" : "Genereer post-idee"}
                  </>
                )}
              </button>
            </div>
          ))}

          {articles.length === 0 && (
            <div className="card-dark" style={{ textAlign: "center", padding: 48 }}>
              <Newspaper size={32} color="var(--text-muted)" style={{ margin: "0 auto 12px" }} />
              <p style={{ color: "var(--text-muted)" }}>Geen nieuwsartikelen gevonden. Stel je newsFeeds in via config.json.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
