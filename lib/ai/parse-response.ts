/**
 * Robust JSON extractor for AI responses.
 * Handles markdown code fences, leading/trailing text, and partial JSON.
 */
export function parseAIResponse<T>(text: string): T {
  const cleaned = text.replace(/```json\s*/gi, "").replace(/```\s*/g, "").trim();

  try { return JSON.parse(cleaned) as T; } catch { /* continue */ }

  const arrMatch = cleaned.match(/(\[[\s\S]*\])/);
  if (arrMatch) try { return JSON.parse(arrMatch[1]) as T; } catch { /* continue */ }

  const objMatch = cleaned.match(/(\{[\s\S]*\})/);
  if (objMatch) try { return JSON.parse(objMatch[1]) as T; } catch { /* continue */ }

  throw new Error(`Kon JSON niet parsen: ${cleaned.slice(0, 200)}`);
}

/** Extract plain text from an AI response content block */
export function extractText(response: { content: { type: string; text?: string }[] }): string {
  return response.content[0]?.type === "text" ? response.content[0].text ?? "" : "";
}
