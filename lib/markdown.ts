import { getDataDir } from "@/lib/config";
import path from "path";
import fs from "fs";

export function loadToneOfVoice(): string {
  const filePath = path.join(getDataDir(), "tone-of-voice.md");
  if (!fs.existsSync(filePath)) return "";
  const content = fs.readFileSync(filePath, "utf-8");
  if (content.trim().startsWith("# Tone of Voice") && !content.includes("## Over jou\n\n")) {
    return "";
  }
  return content;
}

export function loadBestPosts(): string {
  const candidates = ["beste-posts.md", "best-posts.md"];
  for (const name of candidates) {
    const filePath = path.join(getDataDir(), name);
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, "utf-8");
      if (content.includes("<!-- Voorbeeld format:")) return "";
      return content;
    }
  }
  return "";
}
