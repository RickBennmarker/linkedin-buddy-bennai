import { NextResponse } from "next/server";
import { loadConfig, getDataDir } from "@/lib/config";
import path from "path";
import fs from "fs";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

interface ApifyPost {
  text?: string;
  commentary?: string;
  numLikes?: number;
  numComments?: number;
  numShares?: number;
  postedAtISO?: string;
  url?: string;
  likesCount?: number;
  commentsCount?: number;
  sharesCount?: number;
  repostsCount?: number;
  postedAt?: string;
  postUrl?: string;
  timestamp?: string;
}

export async function POST() {
  try {
    const config = loadConfig();

    if (!config.linkedinUrl || config.linkedinUrl === "") {
      return NextResponse.json({ error: "Vul eerst je LinkedIn URL in config.json" }, { status: 400 });
    }

    const token = process.env.APIFY_API_TOKEN;
    if (!token) {
      return NextResponse.json({ error: "APIFY_API_TOKEN niet geconfigureerd in .env.local" }, { status: 500 });
    }

    const apifyRes = await fetch(
      `https://api.apify.com/v2/acts/supreme_coder~linkedin-post/run-sync-get-dataset-items?token=${token}&timeout=55`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          urls: [config.linkedinUrl],
          maxPosts: 100,
        }),
      }
    );

    if (!apifyRes.ok) {
      const errText = await apifyRes.text();
      console.error("Apify error:", errText);
      return NextResponse.json({ error: "Apify kon posts niet ophalen" }, { status: 502 });
    }

    const rawPosts: ApifyPost[] = await apifyRes.json();

    const posts = rawPosts
      .filter((p) => p.text || p.commentary)
      .map((p) => {
        const text = (p.text || p.commentary || "").trim();
        const likes = p.numLikes ?? p.likesCount ?? 0;
        const comments = p.numComments ?? p.commentsCount ?? 0;
        const shares = p.numShares ?? p.sharesCount ?? p.repostsCount ?? 0;
        return {
          text,
          likesCount: likes,
          commentsCount: comments,
          sharesCount: shares,
          postedAt: (p.postedAtISO ?? p.postedAt ?? p.timestamp ?? "").slice(0, 10),
          postUrl: p.url ?? p.postUrl ?? "",
          engagementScore: likes + comments * 3 + shares * 5,
        };
      })
      .filter((p) => p.text.length > 30)
      .sort((a, b) => b.engagementScore - a.engagementScore);

    const dataDir = getDataDir();
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
    const outputPath = path.join(dataDir, "posts.json");
    fs.writeFileSync(outputPath, JSON.stringify(posts, null, 2), "utf-8");

    return NextResponse.json({ count: posts.length, updatedAt: new Date().toISOString() });
  } catch (err) {
    console.error("Update analytics error:", err);
    return NextResponse.json({ error: "Er ging iets mis bij het updaten" }, { status: 500 });
  }
}
