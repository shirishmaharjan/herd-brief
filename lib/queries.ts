import { publicDb } from "./supabase";
import { endOfDay, startOfDay } from "./dates";
import type { Params } from "./params";

export type Theme = { id: number; slug: string; name: string };
export type Item = {
  id: number;
  url: string;
  title: string;
  excerpt: string | null;
  lang: string;
  region: string;
  published_at: string;
  sources: { name: string } | null;
  themes: { name: string; slug: string } | null;
};

export const PAGE_SIZE = 30;

export async function getThemes(): Promise<Theme[]> {
  try {
    const { data } = await publicDb().from("themes").select("id, slug, name").order("sort");
    return data ?? [];
  } catch {
    return [];
  }
}

export async function getLastUpdated(): Promise<string | null> {
  try {
    const { data } = await publicDb()
      .from("items")
      .select("created_at")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    return data?.created_at ?? null;
  } catch {
    return null;
  }
}

export async function getItems(p: Params & { themeId?: number }) {
  let query = publicDb()
    .from("items")
    .select("id, url, title, excerpt, lang, region, published_at, sources(name), themes(name, slug)")
    .order("published_at", { ascending: false })
    .range((p.page - 1) * PAGE_SIZE, p.page * PAGE_SIZE); // one extra row tells us if there is a next page

  if (p.themeId) query = query.eq("theme_id", p.themeId);
  if (p.lang) query = query.eq("lang", p.lang);
  if (p.region) query = query.eq("region", p.region);
  if (p.from) query = query.gte("published_at", startOfDay(p.from));
  if (p.to) query = query.lte("published_at", endOfDay(p.to));

  // Every word must appear in the title or the excerpt (works for English and Nepali).
  if (p.q) {
    const words = p.q.replace(/[,()*%\\"]/g, " ").split(/\s+/).filter(Boolean).slice(0, 5);
    for (const w of words) query = query.or(`title.ilike.%${w}%,excerpt.ilike.%${w}%`);
  }

  const { data, error } = await query;
  const rows = (data ?? []) as unknown as Item[];
  return { items: rows.slice(0, PAGE_SIZE), hasMore: rows.length > PAGE_SIZE, error: error?.message };
}
