import { NextRequest, NextResponse } from "next/server";
import { getTopPosts, formatPostsForPrompt } from "@/lib/posts";
import { loadToneOfVoice, loadBestPosts } from "@/lib/markdown";
import { generatePosts } from "@/lib/ai/client";

export async function POST(req: NextRequest) {
  try {
    const { briefing, count = 3 } = await req.json();

    if (!briefing || typeof briefing !== "string") {
      return NextResponse.json({ error: "briefing is verplicht" }, { status: 400 });
    }

    const [toneOfVoice, bestPosts] = await Promise.all([
      loadToneOfVoice(),
      loadBestPosts(),
    ]);
    const topPosts = getTopPosts(10);
    const topContext = formatPostsForPrompt(topPosts);

    const drafts = await generatePosts(
      toneOfVoice,
      bestPosts,
      topContext,
      briefing,
      Math.min(Math.max(1, count), 3),
    );

    return NextResponse.json({ drafts });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Onbekende fout";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
