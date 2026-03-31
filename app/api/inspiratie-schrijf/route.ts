import { NextRequest, NextResponse } from "next/server";
import { loadToneOfVoice, loadBestPosts } from "@/lib/markdown";
import { client, AI_MODEL } from "@/lib/ai/client";
import { TEMPERATURES } from "@/lib/constants";
import { buildBasePrompt, getUserName } from "@/lib/ai/prompts";
import { extractText } from "@/lib/ai/parse-response";

export async function POST(req: NextRequest) {
  try {
    const { postText, likesCount, commentsCount, sharesCount } = await req.json();

    if (!postText) {
      return NextResponse.json({ error: "Post tekst ontbreekt" }, { status: 400 });
    }

    const [toneOfVoice, bestPosts] = await Promise.all([
      loadToneOfVoice(),
      loadBestPosts(),
    ]);
    const name = getUserName();
    const system = buildBasePrompt(toneOfVoice, bestPosts);

    const engagement = `${likesCount ?? 0} likes · ${commentsCount ?? 0} reacties · ${sharesCount ?? 0} shares`;

    const userMessage = `Hier is een LinkedIn post van een ander persoon (${engagement}):

---
${postText}
---

Schrijf een soortgelijke post in ${name}'s exacte stijl.

Instructies:
- Gebruik hetzelfde onderwerp of dezelfde invalshoek als inspiratie
- Maar schrijf het VOLLEDIG in ${name}'s stem, structuur en woordkeuze
- Schrijf vanuit ${name}'s perspectief en expertise
- Sterke eerste zin die triggert
- Geen copy-paste van de originele post — ${name}'s eigen versie
- Klaar om direct te kopiëren

Return ALLEEN de post zelf, zonder uitleg, zonder label, zonder aanhalingstekens eromheen.`;

    const response = await client.messages.create({
      model: AI_MODEL,
      max_tokens: 1500,
      temperature: TEMPERATURES.creative,
      system,
      messages: [{ role: "user", content: userMessage }],
    });

    const content = extractText(response).trim();
    return NextResponse.json({ hook: content.split("\n")[0], content });
  } catch (err) {
    console.error("Inspiratie-schrijf error:", err);
    return NextResponse.json({ error: "Kon geen post schrijven" }, { status: 500 });
  }
}
