import { NextResponse } from "next/server";
import { loadPosts } from "@/lib/posts";

export async function GET() {
  try {
    const posts = loadPosts();
    return NextResponse.json({ posts });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Onbekende fout";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
