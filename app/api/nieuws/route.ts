import { NextResponse } from "next/server";
import { loadConfig } from "@/lib/config";

export const dynamic = "force-dynamic";

interface NewsArticle {
  title: string;
  description: string;
  url: string;
  source: string;
  publishedAt: string;
}

function parseRSS(xml: string): NewsArticle[] {
  const items: NewsArticle[] = [];
  const itemMatches = xml.match(/<item>([\s\S]*?)<\/item>/g) || [];

  for (const item of itemMatches) {
    const title = item.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>|<title>(.*?)<\/title>/)?.[1] ||
                  item.match(/<title>(.*?)<\/title>/)?.[1] || "";
    const description = item.match(/<description><!\[CDATA\[(.*?)\]\]><\/description>|<description>(.*?)<\/description>/)?.[1] ||
                        item.match(/<description>(.*?)<\/description>/)?.[1] || "";
    const link = item.match(/<link>(.*?)<\/link>/)?.[1] || "";
    const pubDate = item.match(/<pubDate>(.*?)<\/pubDate>/)?.[1] || "";
    const source = item.match(/<source[^>]*>(.*?)<\/source>/)?.[1] || "Onbekend";

    if (title && link) {
      const cleanDesc = description.replace(/<[^>]+>/g, "").trim().slice(0, 200);
      items.push({
        title: title.trim(),
        description: cleanDesc,
        url: link.trim(),
        source: source.trim(),
        publishedAt: pubDate.trim(),
      });
    }
  }

  return items;
}

const DEFAULT_FEEDS = [
  "https://news.google.com/rss/search?q=LinkedIn+marketing&hl=nl&gl=NL&ceid=NL:nl",
];

export async function GET() {
  const config = loadConfig();
  const feeds = config.newsFeeds.length > 0 ? config.newsFeeds : DEFAULT_FEEDS;

  try {
    const results = await Promise.allSettled(
      feeds.map((url) =>
        fetch(url, {
          headers: { "User-Agent": "Mozilla/5.0 (compatible; RSS reader)" },
          next: { revalidate: 1800 },
        }).then((r) => r.text())
      )
    );

    const allArticles: NewsArticle[] = [];

    for (const result of results) {
      if (result.status === "fulfilled") {
        const articles = parseRSS(result.value);
        allArticles.push(...articles);
      }
    }

    const seen = new Set<string>();
    const unique = allArticles.filter((a) => {
      if (seen.has(a.url)) return false;
      seen.add(a.url);
      return true;
    });

    unique.sort((a, b) => {
      const da = new Date(a.publishedAt).getTime() || 0;
      const db = new Date(b.publishedAt).getTime() || 0;
      return db - da;
    });

    return NextResponse.json({ articles: unique.slice(0, 20) });
  } catch (err) {
    console.error("Nieuws fetch error:", err);
    return NextResponse.json({ error: "Kon nieuws niet ophalen" }, { status: 500 });
  }
}
