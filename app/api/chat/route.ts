import { NextRequest } from "next/server";
import { loadToneOfVoice, loadBestPosts } from "@/lib/markdown";
import { getTopPosts, formatPostsForPrompt } from "@/lib/posts";
import { client, AI_MODEL } from "@/lib/ai/client";
import { TEMPERATURES } from "@/lib/constants";
import { buildChatPrompt } from "@/lib/ai/prompts";

export const dynamic = "force-dynamic";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export async function POST(req: NextRequest) {
  try {
    const { messages }: { messages: ChatMessage[] } = await req.json();

    if (!messages || messages.length === 0) {
      return new Response("Geen berichten", { status: 400 });
    }

    const [toneOfVoice, bestPosts] = await Promise.all([
      loadToneOfVoice(),
      loadBestPosts(),
    ]);
    const topPosts = getTopPosts(5);
    const topPostsContext = formatPostsForPrompt(topPosts);
    const system = buildChatPrompt(toneOfVoice, bestPosts, topPostsContext);

    const trimmedMessages = messages.slice(-20);

    const stream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();

        try {
          const claudeStream = await client.messages.stream({
            model: AI_MODEL,
            max_tokens: 2000,
            temperature: TEMPERATURES.chat,
            system,
            messages: trimmedMessages,
          });

          for await (const chunk of claudeStream) {
            if (
              chunk.type === "content_block_delta" &&
              chunk.delta.type === "text_delta"
            ) {
              controller.enqueue(encoder.encode(chunk.delta.text));
            }
          }
        } catch (err) {
          console.error("Streaming error:", err);
          controller.enqueue(encoder.encode("\n[Fout bij genereren]"));
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    console.error("Chat API error:", err);
    return new Response("Er ging iets mis", { status: 500 });
  }
}
