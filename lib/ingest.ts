import Parser from "rss-parser";
import { adminDb } from "./supabase";

const parser = new Parser({
  timeout: 15000,
  headers: { "User-Agent": "HERDBrief/0.2 (internal research digest)" },
});

const clean = (s = "") =>
  s.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

const isLatin = (s: string) => /^[\x00-\x7F]+$/.test(s);
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

type Matcher = { themeId: number; test: (text: string) => boolean };

function buildMatchers(rows: { theme_id: number; keyword: string }[]): Matcher[] {
  return rows.map((r) => {
    const kw = r.keyword.toLowerCase().trim();
    if (isLatin(kw)) {
      // English: match the start of a word ("nutrition" also matches "nutritional").
      // Very short words like "ai" or "tax" must match as whole words.
      const end = kw.length <= 4 ? "($|[^a-z0-9])" : "";
      const re = new RegExp(`(^|[^a-z0-9])${esc(kw)}${end}`, "i");
      return { themeId: r.theme_id, test: (t) => re.test(t) };
    }
    // Nepali: plain substring, because suffixes are attached to words (पोषणको, पोषणमा).
    return { themeId: r.theme_id, test: (t) => t.includes(kw) };
  });
}

// Title matches count double. Returns the best matching theme, or null.
function classify(title: string, excerpt: string, matchers: Matcher[]): number | null {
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

export type IngestResult = { source: string; kept: number; skipped: number; error?: string };

export async function ingestAll(): Promise<IngestResult[]> {
  const db = adminDb();

  const { data: kwRows, error: kwErr } = await db.from("theme_keywords").select("theme_id, keyword");
  if (kwErr) throw kwErr;
  const matchers = buildMatchers(kwRows ?? []);

  const { data: sources, error } = await db
    .from("sources")
    .select("id, name, feed_url, theme_id, lang, filter_by_keywords")
    .eq("active", true);
  if (error) throw error;

  const settled = await Promise.allSettled(
    (sources ?? []).map(async (s): Promise<IngestResult> => {
      try {
        // new URL() safely encodes spaces, quotes and Nepali characters in the address.
        const feed = await parser.parseURL(new URL(s.feed_url).toString());

        const rows = [];
        let skipped = 0;
        for (const i of feed.items) {
          if (!i.link || !i.title) continue;
          const title = clean(i.title);
          const excerpt = clean(i.contentSnippet ?? i.content ?? i.summary ?? "").slice(0, 400);
          const matched = classify(title, excerpt, matchers);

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
    })
  );

  return settled.map((r) =>
    r.status === "fulfilled"
      ? r.value
      : { source: "unknown", kept: 0, skipped: 0, error: String(r.reason) }
  );
}
