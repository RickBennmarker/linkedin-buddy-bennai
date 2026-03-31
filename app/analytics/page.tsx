"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BarChart3, Heart, MessageSquare, FileText,
  Sparkles, ChevronDown, ThumbsUp, ThumbsDown,
  RefreshCw, Check,
} from "lucide-react";
import { ScoredPost } from "@/types";

type Post = ScoredPost;

// ─── Helpers ──────────────────────────────────────────────────────────────────

const TODAY = new Date().toISOString().slice(0, 10);

function addDays(dateStr: string, n: number): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

function formatDate(dateStr: string): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("nl-NL", { day: "numeric", month: "short", year: "numeric" });
}

const LEVEL_BG = [
  "rgba(255,255,255,0.05)",
  "rgba(10,102,194,0.2)",
  "rgba(10,102,194,0.42)",
  "rgba(10,102,194,0.68)",
  "rgba(10,102,194,0.95)",
];

function perfLabel(score: number) {
  if (score >= 1000) return { label: "Top", color: "var(--c-green)", bg: "rgba(34,197,94,0.1)", border: "rgba(34,197,94,0.25)" };
  if (score >= 300)  return { label: "Goed", color: "var(--blue-bright)", bg: "var(--blue-glow)", border: "rgba(10,102,194,0.3)" };
  if (score >= 80)   return { label: "Normaal", color: "var(--text-muted)", bg: "rgba(255,255,255,0.04)", border: "rgba(255,255,255,0.08)" };
  return                    { label: "Laag", color: "var(--c-amber)", bg: "rgba(245,158,11,0.08)", border: "rgba(245,158,11,0.2)" };
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AnalyticsPage() {
  const [showAll, setShowAll] = useState(false);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [firstName, setFirstName] = useState("Gebruiker");
  const [updating, setUpdating] = useState(false);
  const [updateResult, setUpdateResult] = useState<{ count: number; updatedAt: string } | null>(null);
  const [updateError, setUpdateError] = useState("");

  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((data) => { if (data.firstName) setFirstName(data.firstName); })
      .catch(() => {});
    loadPosts();
  }, []);

  async function loadPosts() {
    setLoading(true);
    try {
      const res = await fetch("/api/posts");
      const data = await res.json();
      setPosts(data.posts ?? []);
    } catch {
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }

  async function updateAnalytics() {
    setUpdating(true);
    setUpdateError("");
    setUpdateResult(null);
    try {
      const res = await fetch("/api/update-analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setUpdateResult(data);
      await loadPosts();
    } catch (err: unknown) {
      setUpdateError(err instanceof Error ? err.message : "Update mislukt. Probeer opnieuw.");
    } finally {
      setUpdating(false);
    }
  }

  // ── Computed stats ──
  const stats = useMemo(() => {
    if (posts.length === 0) return null;
    const total = posts.length;
    const avgLikes = Math.round(posts.reduce((s, p) => s + p.likesCount, 0) / total);
    const avgComments = Math.round(posts.reduce((s, p) => s + p.commentsCount, 0) / total);
    const topScore = Math.max(...posts.map((p) => p.engagementScore));
    const yearAgo = addDays(TODAY, -365);
    const pastYear = posts.filter((p) => p.postedAt >= yearAgo);
    const totalReactions = pastYear.reduce((s, p) => s + p.likesCount, 0);
    const postsThisYear = pastYear.length;
    const topPost = posts.reduce((b, p) => (p.engagementScore > b.engagementScore ? p : b), posts[0]);
    return { total, avgLikes, avgComments, topScore, totalReactions, postsThisYear, topPost };
  }, [posts]);

  // ── Heatmap ──
  const { heatmap, monthLabels } = useMemo(() => {
    const byDate: Record<string, number> = {};
    posts.forEach((p) => {
      if (p.postedAt && (!byDate[p.postedAt] || p.engagementScore > byDate[p.postedAt])) {
        byDate[p.postedAt] = p.engagementScore;
      }
    });
    const startDate = addDays(TODAY, -363);
    const startD = new Date(startDate);
    startD.setDate(startD.getDate() - startD.getDay());

    const weeks: { date: string; score: number; level: number }[][] = [];
    const cur = new Date(startD);
    for (let w = 0; w < 53; w++) {
      const week: { date: string; score: number; level: number }[] = [];
      for (let d = 0; d < 7; d++) {
        const dateStr = cur.toISOString().slice(0, 10);
        const score = byDate[dateStr] || 0;
        const level = score === 0 ? 0 : score < 100 ? 1 : score < 500 ? 2 : score < 1500 ? 3 : 4;
        week.push({ date: dateStr, score, level });
        cur.setDate(cur.getDate() + 1);
      }
      weeks.push(week);
    }
    const months: { weekIndex: number; label: string }[] = [];
    weeks.forEach((week, wi) => {
      const d = new Date(week[0].date);
      if (d.getDate() <= 7) {
        months.push({ weekIndex: wi, label: d.toLocaleString("nl-NL", { month: "short" }) });
      }
    });
    return { heatmap: weeks, monthLabels: months };
  }, [posts]);

  // ── Table ──
  const tableData = useMemo(
    () =>
      [...posts]
        .sort((a, b) => (b.postedAt ?? "").localeCompare(a.postedAt ?? ""))
        .map((p) => ({
          date: p.postedAt,
          text: p.text.replace(/[\n\r]+/g, " ").slice(0, 78),
          likes: p.likesCount,
          comments: p.commentsCount,
          score: p.engagementScore,
          perf: perfLabel(p.engagementScore),
        })),
    [posts]
  );

  const visibleRows = showAll ? tableData : tableData.slice(0, 15);

  if (loading) {
    return (
      <div style={{ padding: "28px 28px 60px", maxWidth: 1020, textAlign: "center" }}>
        <div className="spinner" style={{ margin: "80px auto 12px" }} />
        <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>Posts laden...</p>
      </div>
    );
  }

  if (!stats) {
    return (
      <div style={{ padding: "28px 28px 60px", maxWidth: 1020 }}>
        <p style={{ color: "var(--text-muted)" }}>Geen posts gevonden. Klik op &quot;Analytics updaten&quot; om je posts op te halen.</p>
        <button onClick={updateAnalytics} disabled={updating} className="btn-primary" style={{ marginTop: 12 }}>
          {updating ? "Updaten..." : "Analytics updaten"}
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: "28px 28px 60px", maxWidth: 1020 }}>

      {/* ── Header ── */}
      <div style={{ marginBottom: 22 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <h1 className="font-display" style={{ fontSize: "1.35rem", fontWeight: 700, color: "var(--text-primary)", margin: 0 }}>
            Overview
          </h1>
          <button
            onClick={updateAnalytics}
            disabled={updating}
            className="btn-primary"
            style={{ display: "flex", alignItems: "center", gap: 7, fontSize: "0.82rem", padding: "8px 16px" }}
          >
            {updating ? (
              <>
                <div className="spinner" style={{ width: 13, height: 13 }} />
                Updaten... (15-30 sec)
              </>
            ) : updateResult ? (
              <>
                <Check size={13} />
                Geupdatet ({updateResult.count} posts)
              </>
            ) : (
              <>
                <RefreshCw size={13} />
                Analytics updaten
              </>
            )}
          </button>
        </div>

        {updateError && (
          <div style={{
            marginTop: 10, padding: "8px 14px",
            background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 8,
          }}>
            <p style={{ color: "var(--c-red)", fontSize: "0.82rem", margin: 0 }}>{updateError}</p>
          </div>
        )}
        {updateResult && !updateError && (
          <div style={{
            marginTop: 10, padding: "8px 14px",
            background: "rgba(34,197,94,0.07)", border: "1px solid rgba(34,197,94,0.2)", borderRadius: 8,
          }}>
            <p style={{ color: "var(--c-green)", fontSize: "0.82rem", margin: 0 }}>
              {updateResult.count} posts opgehaald via LinkedIn · Analytics bijgewerkt
            </p>
          </div>
        )}
      </div>

      {/* ── Top row: insight + stats ── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 18 }}>

        <div className="card-glow" style={{ padding: "22px 24px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
            <div style={{
              width: 38, height: 38, borderRadius: "50%",
              background: "var(--blue)",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0,
            }}>
              <Sparkles size={17} color="white" />
            </div>
            <p style={{ fontSize: "0.92rem", color: "var(--text-primary)", lineHeight: 1.55, margin: 0 }}>
              {firstName}, je beste post behaalde <strong>{stats.topScore.toLocaleString("nl-NL")} punten</strong> engagement. Gebruik je top posts als template voor nieuwe content.
            </p>
          </div>
          <div style={{ marginTop: 14, display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {["#content", "#linkedin", "#groei"].map((tag) => (
                <span key={tag} className="badge-blue" style={{ fontSize: "0.72rem" }}>{tag}</span>
              ))}
            </div>
            <span style={{ fontSize: "0.8rem", color: "var(--blue-bright)", cursor: "pointer", marginLeft: "auto", whiteSpace: "nowrap" }}>
              Bekijk inzichten ↓
            </span>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {[
            { label: "Totaal posts", value: stats.total, icon: FileText },
            { label: "Gem. likes", value: stats.avgLikes, icon: Heart },
            { label: "Likes (jaar)", value: stats.totalReactions.toLocaleString("nl-NL"), icon: BarChart3, raw: true },
            { label: "Gem. comments", value: stats.avgComments, icon: MessageSquare },
          ].map(({ label, value, icon: Icon, raw }) => (
            <div key={label} className="card-dark" style={{ padding: "14px 16px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: "0.67rem", color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  {label}
                </span>
                <Icon size={13} color="var(--blue-bright)" />
              </div>
              <div className="stat-num" style={{ fontSize: "1.6rem" }}>
                {raw ? value : typeof value === "number" ? value.toLocaleString("nl-NL") : value}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Top Performer ── */}
      <div className="card-dark" style={{ padding: "14px 18px", marginBottom: 18, display: "flex", alignItems: "center", gap: 14 }}>
        <div>
          <span style={{ fontSize: "0.67rem", color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>
            Top Performer
          </span>
          <p style={{ fontSize: "0.88rem", color: "var(--text-primary)", margin: "4px 0 0", lineHeight: 1.4 }}>
            {stats.topPost.text.replace(/[\n\r]+/g, " ").slice(0, 90)}…
          </p>
        </div>
        <div style={{ flexShrink: 0, textAlign: "right", marginLeft: "auto" }}>
          <div className="stat-num" style={{ fontSize: "1.4rem" }}>{stats.topPost.engagementScore.toLocaleString("nl-NL")}</div>
          <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>
            {stats.topPost.likesCount} likes · {stats.topPost.commentsCount} comments
          </div>
        </div>
      </div>

      {/* ── Heatmap ── */}
      <div className="card-dark" style={{ padding: "20px 22px", marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 14 }}>
          <span className="font-display" style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--text-primary)" }}>
            Activiteit
          </span>
          <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
            {stats.postsThisYear} posts · afgelopen jaar
          </span>
        </div>

        <div style={{ overflowX: "auto", paddingBottom: 4 }}>
          <div style={{ display: "flex", marginLeft: 28, marginBottom: 3 }}>
            {Array.from({ length: 53 }, (_, wi) => {
              const m = monthLabels.find((x) => x.weekIndex === wi);
              return (
                <div key={wi} style={{ width: 13, flexShrink: 0, marginRight: 2, fontSize: "0.62rem", color: "var(--text-muted)" }}>
                  {m ? m.label : ""}
                </div>
              );
            })}
          </div>

          <div style={{ display: "flex", gap: 0 }}>
            <div style={{ display: "flex", flexDirection: "column", marginRight: 4, paddingTop: 1 }}>
              {["", "Ma", "", "Wo", "", "Vr", ""].map((d, i) => (
                <div key={i} style={{ height: 13, marginBottom: 2, fontSize: "0.6rem", color: "var(--text-muted)", lineHeight: "13px", width: 20 }}>
                  {d}
                </div>
              ))}
            </div>

            <div style={{ display: "flex", gap: 2 }}>
              {heatmap.map((week, wi) => (
                <div key={wi} style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  {week.map((day, di) => (
                    <div
                      key={di}
                      title={day.score > 0 ? `${day.date}: ${day.score} pts` : day.date}
                      style={{
                        width: 11,
                        height: 11,
                        borderRadius: 2,
                        background: LEVEL_BG[day.level],
                        border: "1px solid rgba(255,255,255,0.03)",
                        cursor: day.score > 0 ? "pointer" : "default",
                        transition: "transform 0.1s",
                      }}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 10, justifyContent: "flex-end" }}>
            <span style={{ fontSize: "0.63rem", color: "var(--text-muted)", marginRight: 2 }}>Minder</span>
            {LEVEL_BG.map((bg, i) => (
              <div key={i} style={{ width: 11, height: 11, borderRadius: 2, background: bg, border: "1px solid rgba(255,255,255,0.05)" }} />
            ))}
            <span style={{ fontSize: "0.63rem", color: "var(--text-muted)", marginLeft: 2 }}>Meer</span>
          </div>
        </div>
      </div>

      {/* ── Post Breakdown ── */}
      <div className="card-dark" style={{ padding: "20px 22px", marginBottom: 40 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 16 }}>
          <span className="font-display" style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--text-primary)" }}>
            Post Breakdown
          </span>
          <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{stats.total} posts</span>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 620 }}>
            <thead>
              <tr>
                {["Datum", "Post", "Likes", "Comments", "Score", "Prestatie"].map((h) => (
                  <th
                    key={h}
                    style={{
                      textAlign: h === "Likes" || h === "Comments" || h === "Score" ? "right" : "left",
                      fontSize: "0.68rem",
                      color: "var(--text-muted)",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      padding: "0 10px 10px 0",
                      borderBottom: "1px solid var(--border-c)",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row, i) => (
                <tr key={i}>
                  <td style={{ padding: "9px 10px 9px 0", fontSize: "0.76rem", color: "var(--text-muted)", whiteSpace: "nowrap", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                    {formatDate(row.date)}
                  </td>
                  <td style={{ padding: "9px 16px 9px 0", maxWidth: 340, borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                    <span style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: "0.82rem", color: "var(--text-primary)" }}>
                      {row.text}
                    </span>
                  </td>
                  <td style={{ padding: "9px 10px 9px 0", fontSize: "0.82rem", color: "var(--text-secondary)", textAlign: "right", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                    {row.likes}
                  </td>
                  <td style={{ padding: "9px 10px 9px 0", fontSize: "0.82rem", color: "var(--text-secondary)", textAlign: "right", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                    {row.comments}
                  </td>
                  <td style={{ padding: "9px 10px 9px 0", fontSize: "0.82rem", color: "var(--text-secondary)", textAlign: "right", fontFamily: "'DM Mono', monospace", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                    {row.score}
                  </td>
                  <td style={{ padding: "9px 0 9px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                    <span style={{
                      fontSize: "0.7rem", fontWeight: 600, padding: "2px 9px", borderRadius: 5,
                      color: row.perf.color, background: row.perf.bg,
                      border: `1px solid ${row.perf.border}`,
                    }}>
                      {row.perf.label}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!showAll && tableData.length > 15 && (
          <button
            onClick={() => setShowAll(true)}
            style={{
              marginTop: 14, display: "flex", alignItems: "center", gap: 6,
              fontSize: "0.82rem", color: "var(--blue-bright)",
              background: "var(--blue-glow)", border: "1px solid rgba(10,102,194,0.2)",
              borderRadius: 7, padding: "7px 16px", cursor: "pointer",
              fontFamily: "'DM Sans', sans-serif",
            }}
          >
            <ChevronDown size={14} />
            Toon alle {stats.total} posts
          </button>
        )}
      </div>

      {/* ── Inzichten section ── */}
      <div style={{ borderTop: "2px solid var(--border-c)", paddingTop: 32 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
          <Sparkles size={16} color="var(--blue)" />
          <h2 className="font-display" style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--text-primary)", margin: 0 }}>
            Wat werkt voor jou
          </h2>
        </div>

        <div className="card-dark" style={{ padding: "18px 20px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
            <ThumbsUp size={13} color="var(--c-green)" />
            <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--c-green)", textTransform: "uppercase", letterSpacing: "0.07em" }}>
              Analyse beschikbaar via AI Chat
            </span>
          </div>
          <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", lineHeight: 1.55, margin: 0 }}>
            Open de AI Chat en typ <strong>&quot;Analyseer mijn posts&quot;</strong> voor een diepgaande analyse van jouw content-patronen, hook-stijlen en wat het beste werkt voor jouw publiek.
          </p>
          <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 6 }}>
            <ThumbsDown size={13} color="var(--c-amber)" />
            <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
              Top {Math.min(5, posts.filter(p => p.engagementScore >= 1000).length)} posts scoren 1000+ punten ·{" "}
              {posts.filter(p => p.engagementScore < 80).length} posts scoren laag
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
