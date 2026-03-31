import { NextResponse } from "next/server";
import { loadPosts, getTopPosts, getBottomPosts, getDashboardStats, formatPostsForPrompt } from "@/lib/posts";
import { loadToneOfVoice } from "@/lib/markdown";
import { analyzePostPerformance } from "@/lib/ai/client";

export async function GET() {
  try {
    const stats = getDashboardStats();
    const topPosts = getTopPosts(10);
    const bottomPosts = getBottomPosts(5);
    const toneOfVoice = loadToneOfVoice();

    const topContext = formatPostsForPrompt(topPosts);
    const bottomContext = formatPostsForPrompt(bottomPosts);

    const analysis = await analyzePostPerformance(toneOfVoice, topContext, bottomContext);

    return NextResponse.json({
      stats,
      topPosts: topPosts.slice(0, 5),
      bottomPosts: bottomPosts.slice(0, 5),
      totalPosts: loadPosts().length,
      analysis,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Onbekende fout";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
