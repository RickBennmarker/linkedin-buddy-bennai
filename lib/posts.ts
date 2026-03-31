import { ScoredPost, DashboardStats } from "@/types";
import { getDataDir } from "@/lib/config";
import path from "path";
import fs from "fs";

interface RawPost {
  rank?: number;
  date?: string;
  postedAt?: string;
  postedAtISO?: string;
  likes?: number;
  likesCount?: number;
  numLikes?: number;
  comments?: number | unknown[];
  commentsCount?: number;
  numComments?: number;
  shares?: number;
  sharesCount?: number;
  numShares?: number;
  engagement?: number;
  text: string;
  url?: string;
  postUrl?: string;
  has_images?: boolean;
}

function normalizePost(p: RawPost): ScoredPost {
  const likes = (typeof p.likes === "number" ? p.likes : null) ?? p.likesCount ?? p.numLikes ?? 0;
  const comments = (typeof p.comments === "number" ? p.comments : null) ?? p.commentsCount ?? p.numComments ?? 0;
  const shares = (typeof p.shares === "number" ? p.shares : null) ?? p.sharesCount ?? p.numShares ?? 0;
  return {
    text: p.text,
    likesCount: likes,
    commentsCount: comments,
    sharesCount: shares,
    postedAt: (p.date ?? p.postedAt ?? p.postedAtISO ?? "").slice(0, 10),
    postUrl: p.url ?? p.postUrl,
    engagementScore: p.engagement ?? (likes + comments * 3 + shares * 5),
  };
}

export function loadPosts(): ScoredPost[] {
  const dataDir = getDataDir();

  const knownNames = ["posts.json"];
  let raw: string | null = null;

  for (const name of knownNames) {
    const fp = path.join(dataDir, name);
    if (fs.existsSync(fp)) { raw = fs.readFileSync(fp, "utf-8"); break; }
  }

  if (!raw && fs.existsSync(dataDir)) {
    const files = fs.readdirSync(dataDir).filter(f => f.endsWith(".json"));
    if (files.length > 0) {
      raw = fs.readFileSync(path.join(dataDir, files[0]), "utf-8");
    }
  }

  if (!raw) return [];

  const parsed: RawPost[] = JSON.parse(raw);
  return parsed
    .filter(p => p.text && typeof p.text === "string" && p.text.trim().length > 0)
    .map(normalizePost)
    .sort((a, b) => b.engagementScore - a.engagementScore);
}

export function getTopPosts(n = 10): ScoredPost[] {
  return loadPosts().slice(0, n);
}

export function getBottomPosts(n = 5): ScoredPost[] {
  const posts = loadPosts();
  return posts.slice(-n).reverse();
}

export function getDashboardStats(): DashboardStats {
  const posts = loadPosts();
  if (posts.length === 0) {
    return { totalPosts: 0, avgLikes: 0, avgComments: 0, topScore: 0, topPost: null };
  }

  const avgLikes = Math.round(
    posts.reduce((s, p) => s + p.likesCount, 0) / posts.length
  );
  const avgComments = Math.round(
    posts.reduce((s, p) => s + p.commentsCount, 0) / posts.length
  );

  return {
    totalPosts: posts.length,
    avgLikes,
    avgComments,
    topScore: posts[0].engagementScore,
    topPost: posts[0],
  };
}

export function formatPostsForPrompt(posts: ScoredPost[]): string {
  return posts
    .map(
      (p, i) =>
        `[Post ${i + 1}] (Score: ${p.engagementScore}, Likes: ${p.likesCount}, Comments: ${p.commentsCount})\n${p.text}`
    )
    .join("\n\n---\n\n");
}
