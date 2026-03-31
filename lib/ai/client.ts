import Anthropic from "@anthropic-ai/sdk";
import { GeneratedDraft, ImproveResult, AnalysisResult } from "@/types";
import { AI_MODEL, TEMPERATURES } from "@/lib/constants";
import { buildBasePrompt, getUserName } from "@/lib/ai/prompts";
import { parseAIResponse, extractText } from "@/lib/ai/parse-response";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export { client, AI_MODEL };

export async function generatePosts(
  toneOfVoice: string,
  bestPosts: string,
  topPostsContext: string,
  briefing: string,
  count: number,
): Promise<GeneratedDraft[]> {
  const name = getUserName();
  const system = buildBasePrompt(toneOfVoice, bestPosts);

  const userMessage = `${name}'s top posts op basis van engagement (gebruik als extra stijlreferentie):

${topPostsContext}

---

Schrijf ${count} LinkedIn post${count > 1 ? "s" : ""} over het volgende onderwerp: ${briefing}

Vereisten:
- Schrijf in ${name}'s exacte stem (zie tone of voice + referentie posts)
- Gebruik dezelfde structuur als de best scorende posts
- Sterke hook als EERSTE zin — dit bepaalt of iemand verder leest
- Geen corporate jargon
- Klaar om direct te kopiëren en plakken op LinkedIn
- Elke post moet een andere invalshoek of structuur hebben

Return ALLEEN valide JSON (geen uitleg, geen markdown code block):
[
  {
    "hook": "de exacte eerste zin",
    "content": "volledige post inclusief hook, klaar om te kopiëren",
    "topic": "één zin beschrijving van het onderwerp/invalshoek"
  }
]`;

  const response = await client.messages.create({
    model: AI_MODEL,
    max_tokens: 4000,
    temperature: TEMPERATURES.generate,
    system,
    messages: [{ role: "user", content: userMessage }],
  });

  return parseAIResponse<GeneratedDraft[]>(extractText(response));
}

export async function improvePost(
  toneOfVoice: string,
  bestPosts: string,
  topPostsContext: string,
  originalPost: string,
): Promise<ImproveResult> {
  const name = getUserName();
  const system = buildBasePrompt(toneOfVoice, bestPosts);

  const userMessage = `${name}'s top posts voor stijlreferentie:

${topPostsContext}

---

Verbeter de volgende LinkedIn post van ${name}.
Behoud de kern-boodschap maar maak hem significant sterker.

Focus op:
1. Sterkere hook (eerste zin)
2. Betere structuur en flow
3. ${name}'s authentieke stem (geen jargon)
4. Duidelijkere boodschap of CTA

Originele post:
${originalPost}

Return ALLEEN valide JSON (geen uitleg, geen markdown code block):
{
  "improved": "de volledige verbeterde post, klaar om te kopiëren",
  "changes": [
    "Concrete omschrijving van wijziging 1 + waarom",
    "Concrete omschrijving van wijziging 2 + waarom"
  ]
}`;

  const response = await client.messages.create({
    model: AI_MODEL,
    max_tokens: 2000,
    temperature: TEMPERATURES.improve,
    system,
    messages: [{ role: "user", content: userMessage }],
  });

  return parseAIResponse<ImproveResult>(extractText(response));
}

export async function analyzePostPerformance(
  toneOfVoice: string,
  topPostsContext: string,
  bottomPostsContext: string,
): Promise<AnalysisResult> {
  const name = getUserName();

  const userMessage = `Analyseer de LinkedIn posts van ${name} en geef diepgaande inzichten over wat werkt en wat niet.

## ${name}'s Tone of Voice Profiel
${toneOfVoice}

## Top Posts (hoogste engagement)
${topPostsContext}

## Underperformers (laagste engagement)
${bottomPostsContext}

Analyseer patronen, structuren, hooks en onderwerpen. Vergelijk de top posts met de underperformers.

Return ALLEEN valide JSON (geen uitleg, geen markdown code block):
{
  "whatWorks": [
    "Specifiek patroon/element dat terugkomt in goed scorende posts",
    "..."
  ],
  "whatDoesntWork": [
    "Specifiek patroon/element dat terugkomt in slecht scorende posts",
    "..."
  ],
  "hookPatterns": [
    "Type hook dat goed scoort bij ${name}'s publiek",
    "..."
  ],
  "structureInsights": "Paragraaf over welke poststructuren het beste werken voor ${name}",
  "topicInsights": "Paragraaf over welke onderwerpen het beste aanslaan bij het publiek"
}`;

  const response = await client.messages.create({
    model: AI_MODEL,
    max_tokens: 4000,
    temperature: TEMPERATURES.analyze,
    system: `Je bent een expert LinkedIn content analist. Analyseer posts objectief en geef concrete, actionable inzichten.`,
    messages: [{ role: "user", content: userMessage }],
  });

  return parseAIResponse<AnalysisResult>(extractText(response));
}
