import { NextRequest, NextResponse } from "next/server";
import { loadToneOfVoice, loadBestPosts } from "@/lib/markdown";
import { client, AI_MODEL } from "@/lib/ai/client";
import { TEMPERATURES } from "@/lib/constants";
import { buildBasePrompt, getUserName } from "@/lib/ai/prompts";
import { parseAIResponse, extractText } from "@/lib/ai/parse-response";

export async function POST(req: NextRequest) {
  try {
    const { title, description, url } = await req.json();

    if (!title) {
      return NextResponse.json({ error: "Artikel titel ontbreekt" }, { status: 400 });
    }

    const [toneOfVoice, bestPosts] = await Promise.all([
      loadToneOfVoice(),
      loadBestPosts(),
    ]);
    const name = getUserName();
    const system = buildBasePrompt(toneOfVoice, bestPosts);

    const userMessage = `Op basis van dit nieuwsartikel, schrijf een LinkedIn post-idee voor ${name}.

Artikel titel: ${title}
Beschrijving: ${description || ""}
Bron: ${url}

Instructies:
- Gebruik het nieuws als opstap/haak, maar schrijf een post die ${name}'s eigen perspectief en mening geeft
- Schrijf in ${name}'s stijl en stem
- Sterke eerste zin (hook) die triggert zonder clickbait te zijn
- Post mag provocerend, kwetsbaar of verrassend zijn
- Klaar om direct te kopiëren

Return ALLEEN valide JSON (geen uitleg, geen markdown code block):
{
  "hook": "de exacte eerste zin van de post",
  "angle": "één zin die de unieke invalshoek beschrijft",
  "draft": "de volledige post, klaar om te kopiëren"
}`;

    const response = await client.messages.create({
      model: AI_MODEL,
      max_tokens: 1500,
      temperature: TEMPERATURES.creative,
      system,
      messages: [{ role: "user", content: userMessage }],
    });

    const result = parseAIResponse<{ hook: string; angle: string; draft: string }>(extractText(response));
    return NextResponse.json(result);
  } catch (err) {
    console.error("Nieuws-idee error:", err);
    return NextResponse.json({ error: "Kon geen post-idee genereren" }, { status: 500 });
  }
}
