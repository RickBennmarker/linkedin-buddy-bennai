import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

interface ApifyPost {
  text?: string;
  commentary?: string;
  // supreme_coder/linkedin-post format
  numLikes?: number;
  numComments?: number;
  numShares?: number;
  postedAtISO?: string;
  url?: string;
  // harvestapi fallback format
  likesCount?: number;
  commentsCount?: number;
  sharesCount?: number;
  repostsCount?: number;
  postedAt?: string;
  postUrl?: string;
  timestamp?: string;
}

export async function POST(req: NextRequest) {
  try {
    const { profileUrl } = await req.json();

    if (!profileUrl || !profileUrl.includes("linkedin.com")) {
      return NextResponse.json({ error: "Ongeldige LinkedIn URL" }, { status: 400 });
    }

    const token = process.env.APIFY_API_TOKEN;
    if (!token) {
      return NextResponse.json({ error: "APIFY_API_TOKEN niet geconfigureerd" }, { status: 500 });
    }

    // Run Apify actor sync (wacht op resultaat, max 60 sec)
    const apifyRes = await fetch(
      `https://api.apify.com/v2/acts/supreme_coder~linkedin-post/run-sync-get-dataset-items?token=${token}&timeout=55`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          urls: [profileUrl],
          maxPosts: 10,
        }),
      }
    );

    if (!apifyRes.ok) {
      const errText = await apifyRes.text();
      console.error("Apify error:", errText);
      return NextResponse.json({ error: "Apify kon posts niet ophalen" }, { status: 502 });
    }

    const rawPosts: ApifyPost[] = await apifyRes.json();

    // Normalize — handles both supreme_coder and harvestapi field names
    const posts = rawPosts
      .filter((p) => p.text || p.commentary)
      .map((p) => ({
        text: (p.text || p.commentary || "").trim(),
        likesCount: p.numLikes ?? p.likesCount ?? 0,
        commentsCount: p.numComments ?? p.commentsCount ?? 0,
        sharesCount: p.numShares ?? p.sharesCount ?? p.repostsCount ?? 0,
        postedAt: (p.postedAtISO ?? p.postedAt ?? p.timestamp ?? "").slice(0, 10),
        postUrl: p.url ?? p.postUrl ?? "",
      }))
      .filter((p) => p.text.length > 30);

    return NextResponse.json({ posts });
  } catch (err) {
    console.error("Inspiratie API error:", err);
    return NextResponse.json({ error: "Er ging iets mis bij het ophalen van posts" }, { status: 500 });
  }
}
