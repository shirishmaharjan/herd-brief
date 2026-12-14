import Parser from "rss-parser";
import { adminDb } from "./supabase";

const parser = new Parser({
  timeout: 15000,
  headers: { "User-Agent": "HERDBrief/0.3 (internal research digest)" },
});

const clean = (s = "") =>
  s.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

const isLatin = (s: string) => /^[\x00-\x7F]+$/.test(s);
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Turns one keyword into a test function.
function makeTest(raw: string): (text: string) => boolean {
  const kw = raw.toLowerCase().trim();
  if (isLatin(kw)) {
    // English: match the start of a word ("nutrition" also matches "nutritional").
    // Very short words like "ai" or "tax" must match as whole words.
    const end = kw.length <= 4 ? "($|[^a-z0-9])" : "";
    const re = new RegExp(`(^|[^a-z0-9])${esc(kw)}${end}`, "i");
    return (t) => re.test(t);
  }
  // Nepali: plain substring, because suffixes attach to words (पोषणको, पोषणमा).
  return (t) => t.includes(kw);
}

type ThemeMatcher = { themeId: number; test: (text: string) => boolean };
type RegionMatcher = { region: string; test: (text: string) => boolean };

// Title matches count double. Returns the best matching theme, or null.
function classifyTheme(title: string, excerpt: string, matchers: ThemeMatcher[]): number | null {
  const t = title.toLowerCase();
  const e = excerpt.toLowerCase();
  const scores = new Map<number, number>();
  for (const m of matchers) {
    const s = (m.test(t) ? 2 : 0) + (m.test(e) ? 1 : 0);
    if (s) scores.set(m.themeId, (scores.get(m.themeId) ?? 0) + s);
  }
  let best: number | null = null;
  let top = 0;
  for (const [id, s] of scores) if (s > top) { top = s; best = id; }
  return best;
}

// Nepal beats South Asia; if the story names neither, use the source's default region.
function detectRegion(title: string, excerpt: string, matchers: RegionMatcher[], fallback: string): string {
  const text = `${title} ${excerpt}`.toLowerCase();
  if (matchers.some((m) => m.region === "nepal" && m.test(text))) return "nepal";
  if (matchers.some((m) => m.region === "south-asia" && m.test(text))) return "south-asia";
  return fallback;
}

export type IngestResult = { source: string; kept: number; skipped: number; error?: string };

export async function ingestAll(): Promise<IngestResult[]> {
  const db = adminDb();

  const { data: kwRows, error: kwErr } = await db.from("theme_keywords").select("theme_id, keyword");
  if (kwErr) throw kwErr;
  const themeMatchers: ThemeMatcher[] = (kwRows ?? []).map((r) => ({
    themeId: r.theme_id,
    test: makeTest(r.keyword),
  }));

  const { data: rgRows, error: rgErr } = await db.from("region_keywords").select("region, keyword");
  if (rgErr) throw rgErr;
  const regionMatchers: RegionMatcher[] = (rgRows ?? []).map((r) => ({
    region: r.region,
    test: makeTest(r.keyword),
  }));

  const { data: sources, error } = await db
    .from("sources")
    .select("id, name, feed_url, theme_id, lang, filter_by_keywords, region")
    .eq("active", true);
  if (error) throw error;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const fetchOne = async (s: any): Promise<IngestResult> => {
      try {
        // new URL() safely encodes spaces, quotes and Nepali characters in the address.
        const feed = await parser.parseURL(new URL(s.feed_url).toString());

        const rows = [];
        let skipped = 0;
        for (const i of feed.items) {
          if (!i.link || !i.title) continue;
          const title = clean(i.title);
          const excerpt = clean(i.contentSnippet ?? i.content ?? i.summary ?? "").slice(0, 400);
          const matched = classifyTheme(title, excerpt, themeMatchers);

          // General news sources keep only stories that match a theme keyword.
          if (s.filter_by_keywords && !matched) { skipped++; continue; }

          const date = new Date(i.isoDate ?? i.pubDate ?? Date.now());
          rows.push({
            url: i.link,
            title,
            excerpt,
            source_id: s.id,
            theme_id: s.theme_id ?? matched,
            lang: s.lang,
            region: detectRegion(title, excerpt, regionMatchers, s.region ?? "world"),
            published_at: (isNaN(date.getTime()) ? new Date() : date).toISOString(),
          });
        }

        if (rows.length) {
          const { error: upErr } = await db
            .from("items")
            .upsert(rows, { onConflict: "url", ignoreDuplicates: true });
          if (upErr) throw upErr;
        }
        await db
          .from("sources")
          .update({ last_fetched_at: new Date().toISOString(), last_error: null })
          .eq("id", s.id);
        return { source: s.name, kept: rows.length, skipped };
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        await db.from("sources").update({ last_error: msg.slice(0, 300) }).eq("id", s.id);
        return { source: s.name, kept: 0, skipped: 0, error: msg };
      }
  };

  // Fetch 8 sources at a time. This is gentler on Google News than asking for all at once.
  const list = sources ?? [];
  const settled: PromiseSettledResult<IngestResult>[] = [];
  for (let i = 0; i < list.length; i += 8) {
    settled.push(...(await Promise.allSettled(list.slice(i, i + 8).map(fetchOne))));
  }

  return settled.map((r) =>
    r.status === "fulfilled"
      ? r.value
      : { source: "unknown", kept: 0, skipped: 0, error: String(r.reason) }
  );
}
