import { NextRequest, NextResponse } from "next/server";
import { getTopPosts, formatPostsForPrompt } from "@/lib/posts";
import { loadToneOfVoice, loadBestPosts } from "@/lib/markdown";
import { improvePost } from "@/lib/ai/client";

export async function POST(req: NextRequest) {
  try {
    const { post } = await req.json();

    if (!post || typeof post !== "string") {
      return NextResponse.json({ error: "post is verplicht" }, { status: 400 });
    }

    const [toneOfVoice, bestPosts] = await Promise.all([
      loadToneOfVoice(),
      loadBestPosts(),
    ]);
    const topPosts = getTopPosts(10);
    const topContext = formatPostsForPrompt(topPosts);

    const result = await improvePost(toneOfVoice, bestPosts, topContext, post);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Onbekende fout";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
