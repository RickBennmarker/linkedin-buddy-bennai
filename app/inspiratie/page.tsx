"use client";

import { useState, useEffect } from "react";
import { Lightbulb, Search, Sparkles, Copy, Check, ThumbsUp, MessageCircle, Repeat2, ExternalLink, BookmarkCheck, Bookmark, Star, Trash2, Clock, TrendingUp } from "lucide-react";
import { addDraft, loadInspiratieProfiles, saveInspiratieProfiles } from "@/lib/storage";

interface InspiratiePost {
  text: string;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  postedAt: string;
  postUrl: string;
}

interface SchrijfResult {
  hook: string;
  content: string;
}

interface SavedProfile {
  profileUrl: string;
  name: string;
  posts: InspiratiePost[];
  savedAt: string;
}

function engagementScore(post: InspiratiePost) {
  return post.likesCount + post.commentsCount * 3 + post.sharesCount * 5;
}

function extractName(url: string) {
  const match = url.match(/linkedin\.com\/in\/([^/?#]+)/);
  return match ? match[1].replace(/-/g, " ") : url;
}

function formatDate(dateStr: string) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("nl-NL", { day: "numeric", month: "short", year: "numeric" });
}

export default function InspiratiePage() {
  const [profileUrl, setProfileUrl] = useState("");
  const [posts, setPosts] = useState<InspiratiePost[]>([]);
  const [currentProfileUrl, setCurrentProfileUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [schrijven, setSchrijven] = useState<Record<number, boolean>>({});
  const [drafts, setDrafts] = useState<Record<number, SchrijfResult>>({});
  const [copied, setCopied] = useState<number | null>(null);
  const [saved, setSaved] = useState<number | null>(null);
  const [savedProfiles, setSavedProfiles] = useState<SavedProfile[]>([]);
  const [sortBy, setSortBy] = useState<"engagement" | "date">("engagement");
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    setSavedProfiles(loadInspiratieProfiles() as SavedProfile[]);
  }, []);

  async function fetchPosts(urlOverride?: string) {
    const url = (urlOverride ?? profileUrl).trim();
    if (!url) return;
    setLoading(true);
    setError("");
    setPosts([]);
    setDrafts({});
    setProfileSaved(false);

    try {
      const res = await fetch("/api/inspiratie", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileUrl: url }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      const fetched: InspiratiePost[] = data.posts || [];
      setPosts(fetched);
      setCurrentProfileUrl(url);
      if (fetched.length === 0) setError("Geen posts gevonden voor dit profiel.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Kon posts niet ophalen.");
    } finally {
      setLoading(false);
    }
  }

  function saveProfile() {
    const profiles = loadInspiratieProfiles() as SavedProfile[];
    const existing = profiles.findIndex((p) => p.profileUrl === currentProfileUrl);
    const entry: SavedProfile = {
      profileUrl: currentProfileUrl,
      name: extractName(currentProfileUrl),
      posts,
      savedAt: new Date().toISOString(),
    };
    const updated = existing >= 0
      ? profiles.map((p, i) => (i === existing ? entry : p))
      : [entry, ...profiles];
    saveInspiratieProfiles(updated);
    setSavedProfiles(updated);
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  }

  function deleteSavedProfile(profileUrl: string) {
    const updated = savedProfiles.filter((p) => p.profileUrl !== profileUrl);
    saveInspiratieProfiles(updated);
    setSavedProfiles(updated);
  }

  function loadFromSaved(profile: SavedProfile) {
    setPosts(profile.posts);
    setCurrentProfileUrl(profile.profileUrl);
    setProfileUrl(profile.profileUrl);
    setDrafts({});
    setError("");
    setProfileSaved(true);
  }

  async function schrijfPost(post: InspiratiePost, index: number) {
    setSchrijven((prev) => ({ ...prev, [index]: true }));
    try {
      const res = await fetch("/api/inspiratie-schrijf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postText: post.text,
          likesCount: post.likesCount,
          commentsCount: post.commentsCount,
          sharesCount: post.sharesCount,
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setDrafts((prev) => ({ ...prev, [index]: data }));
    } catch {
      // Error handled by UI state
    } finally {
      setSchrijven((prev) => ({ ...prev, [index]: false }));
    }
  }

  function copyDraft(text: string, index: number) {
    navigator.clipboard.writeText(text);
    setCopied(index);
    setTimeout(() => setCopied(null), 2000);
  }

  function saveDraft(post: InspiratiePost, index: number) {
    addDraft({
      content: drafts[index].content,
      sourceText: post.text,
      sourceProfile: currentProfileUrl,
    });
    setSaved(index);
    setTimeout(() => setSaved(null), 2500);
  }

  const sortedPosts = [...posts].sort((a, b) => {
    if (sortBy === "engagement") return engagementScore(b) - engagementScore(a);
    return (b.postedAt || "").localeCompare(a.postedAt || "");
  });

  return (
    <div style={{ padding: "32px 32px 48px" }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
          <Lightbulb size={22} color="var(--blue)" />
          <h1 className="font-display" style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--text-primary)", margin: 0 }}>
            Inspiratie
          </h1>
        </div>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem", margin: 0 }}>
          Plak een LinkedIn profiel-URL → zie hun posts → laat Claude een soortgelijke post schrijven in jouw stijl
        </p>
      </div>

      {/* Saved profiles */}
      {savedProfiles.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <div style={{
            fontSize: "0.65rem", color: "var(--text-muted)",
            letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: 700,
            marginBottom: 8,
          }}>
            Opgeslagen profielen
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {savedProfiles.map((p) => {
              const isActive = currentProfileUrl === p.profileUrl;
              return (
                <div
                  key={p.profileUrl}
                  style={{
                    display: "flex", alignItems: "center", gap: 0,
                    border: `1px solid ${isActive ? "rgba(10,102,194,0.4)" : "var(--border-c)"}`,
                    borderRadius: 8,
                    background: isActive ? "var(--blue-glow)" : "var(--bg-surface)",
                    overflow: "hidden",
                  }}
                >
                  <button
                    onClick={() => loadFromSaved(p)}
                    style={{
                      display: "flex", alignItems: "center", gap: 6,
                      padding: "6px 10px",
                      background: "transparent", border: "none",
                      color: isActive ? "var(--blue-bright)" : "var(--text-secondary)",
                      fontSize: "0.8rem", fontWeight: isActive ? 600 : 500,
                      cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
                    }}
                  >
                    <Star size={11} fill={isActive ? "currentColor" : "none"} />
                    <span style={{ maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {p.name}
                    </span>
                    <span style={{ fontSize: "0.68rem", color: "var(--text-muted)" }}>
                      {p.posts.length} posts
                    </span>
                  </button>
                  <button
                    onClick={() => deleteSavedProfile(p.profileUrl)}
                    style={{
                      padding: "6px 8px", background: "transparent", border: "none",
                      color: "var(--text-muted)", cursor: "pointer",
                      borderLeft: "1px solid var(--border-c)",
                      display: "flex", alignItems: "center",
                    }}
                    title="Verwijder profiel"
                  >
                    <Trash2 size={11} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Search input */}
      <div className="card-dark" style={{ padding: 20, marginBottom: 24 }}>
        <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-secondary)", display: "block", marginBottom: 8 }}>
          LinkedIn Profiel URL
        </label>
        <div style={{ display: "flex", gap: 10 }}>
          <input
            type="url"
            className="input-dark"
            placeholder="https://www.linkedin.com/in/gebruikersnaam/"
            value={profileUrl}
            onChange={(e) => setProfileUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchPosts()}
            style={{ flex: 1 }}
          />
          <button
            onClick={() => fetchPosts()}
            disabled={loading || !profileUrl.trim()}
            className="btn-primary"
            style={{ display: "flex", alignItems: "center", gap: 7, whiteSpace: "nowrap" }}
          >
            {loading ? (
              <>
                <div className="spinner" style={{ width: 14, height: 14 }} />
                Ophalen...
              </>
            ) : (
              <>
                <Search size={14} />
                Haal posts op
              </>
            )}
          </button>
        </div>
        {loading && (
          <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: 10, marginBottom: 0 }}>
            Posts ophalen via Apify... Dit kan 15-30 seconden duren.
          </p>
        )}
      </div>

      {/* Error */}
      {error && (
        <div style={{ padding: "12px 16px", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 8, marginBottom: 20 }}>
          <p style={{ color: "var(--c-red)", fontSize: "0.875rem", margin: 0 }}>{error}</p>
        </div>
      )}

      {/* Posts toolbar */}
      {posts.length > 0 && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
              {posts.length} posts van{" "}
              <span style={{ color: "var(--text-secondary)", fontWeight: 600 }}>
                {extractName(currentProfileUrl)}
              </span>
            </span>
            <button
              onClick={saveProfile}
              className="btn-ghost"
              style={{ display: "flex", alignItems: "center", gap: 5, fontSize: "0.78rem", color: profileSaved ? "var(--c-green)" : undefined }}
            >
              {profileSaved
                ? <><Star size={12} fill="currentColor" /> Bewaard!</>
                : <><Star size={12} /> Bewaar profiel</>
              }
            </button>
          </div>

          <div style={{ display: "flex", gap: 6 }}>
            <button
              onClick={() => setSortBy("engagement")}
              style={{
                display: "flex", alignItems: "center", gap: 5,
                padding: "5px 12px", borderRadius: 7, fontSize: "0.78rem",
                border: `1px solid ${sortBy === "engagement" ? "rgba(10,102,194,0.4)" : "var(--border-c)"}`,
                background: sortBy === "engagement" ? "var(--blue-glow)" : "transparent",
                color: sortBy === "engagement" ? "var(--blue-bright)" : "var(--text-muted)",
                fontWeight: sortBy === "engagement" ? 600 : 500,
                cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
              }}
            >
              <TrendingUp size={12} /> Beste eerst
            </button>
            <button
              onClick={() => setSortBy("date")}
              style={{
                display: "flex", alignItems: "center", gap: 5,
                padding: "5px 12px", borderRadius: 7, fontSize: "0.78rem",
                border: `1px solid ${sortBy === "date" ? "rgba(10,102,194,0.4)" : "var(--border-c)"}`,
                background: sortBy === "date" ? "var(--blue-glow)" : "transparent",
                color: sortBy === "date" ? "var(--blue-bright)" : "var(--text-muted)",
                fontWeight: sortBy === "date" ? 600 : 500,
                cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
              }}
            >
              <Clock size={12} /> Nieuwste eerst
            </button>
          </div>
        </div>
      )}

      {/* Posts */}
      {posts.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {sortedPosts.map((post) => {
            const origIdx = posts.indexOf(post);
            return (
              <div key={origIdx} className="card-dark" style={{ padding: 20 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 5, color: "var(--text-muted)", fontSize: "0.78rem" }}>
                    <ThumbsUp size={12} />
                    {post.likesCount.toLocaleString("nl-NL")}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 5, color: "var(--text-muted)", fontSize: "0.78rem" }}>
                    <MessageCircle size={12} />
                    {post.commentsCount.toLocaleString("nl-NL")}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 5, color: "var(--text-muted)", fontSize: "0.78rem" }}>
                    <Repeat2 size={12} />
                    {post.sharesCount.toLocaleString("nl-NL")}
                  </div>
                  <div style={{
                    display: "flex", alignItems: "center", gap: 4,
                    fontSize: "0.7rem", fontWeight: 700,
                    color: "var(--blue-bright)",
                    background: "var(--blue-glow)",
                    padding: "2px 7px", borderRadius: 4,
                  }}>
                    <TrendingUp size={10} />
                    {engagementScore(post).toLocaleString("nl-NL")}
                  </div>
                  {post.postedAt && (
                    <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginLeft: "auto" }}>
                      {formatDate(post.postedAt)}
                    </span>
                  )}
                  {post.postUrl && (
                    <a href={post.postUrl} target="_blank" rel="noopener noreferrer" style={{ color: "var(--text-muted)" }}>
                      <ExternalLink size={13} />
                    </a>
                  )}
                </div>

                <pre style={{
                  fontFamily: "inherit",
                  fontSize: "0.845rem",
                  color: "var(--text-secondary)",
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-word",
                  margin: "0 0 14px",
                  lineHeight: 1.6,
                  maxHeight: 180,
                  overflow: "hidden",
                  maskImage: "linear-gradient(to bottom, black 70%, transparent 100%)",
                }}>
                  {post.text}
                </pre>

                {drafts[origIdx] && (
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
                        Jouw versie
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
                      {drafts[origIdx].content}
                    </pre>
                    <div style={{ marginTop: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <button
                        onClick={() => copyDraft(drafts[origIdx].content, origIdx)}
                        className="btn-ghost"
                        style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.8rem" }}
                      >
                        {copied === origIdx ? <Check size={13} color="var(--c-green)" /> : <Copy size={13} />}
                        {copied === origIdx ? "Gekopieerd!" : "Kopieer post"}
                      </button>
                      <button
                        onClick={() => saveDraft(post, origIdx)}
                        className="btn-ghost"
                        style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.8rem", color: saved === origIdx ? "var(--c-green)" : undefined }}
                      >
                        {saved === origIdx ? <BookmarkCheck size={13} color="var(--c-green)" /> : <Bookmark size={13} />}
                        {saved === origIdx ? "Opgeslagen!" : "Opslaan als draft"}
                      </button>
                    </div>
                  </div>
                )}

                <button
                  onClick={() => schrijfPost(post, origIdx)}
                  disabled={schrijven[origIdx]}
                  className="btn-primary"
                  style={{ display: "flex", alignItems: "center", gap: 7, fontSize: "0.82rem", padding: "7px 14px" }}
                >
                  {schrijven[origIdx] ? (
                    <>
                      <div className="spinner" style={{ width: 13, height: 13 }} />
                      Schrijven...
                    </>
                  ) : (
                    <>
                      <Sparkles size={13} />
                      {drafts[origIdx] ? "Herschrijf in mijn stijl" : "Schrijf in mijn stijl"}
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
