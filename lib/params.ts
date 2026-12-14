import { isDate } from "./dates";

export type Params = {
  q?: string;
  lang?: "en" | "ne";
  region?: "nepal" | "south-asia" | "world";
  from?: string;
  to?: string;
  page: number;
};

type Raw = { q?: string; lang?: string; region?: string; from?: string; to?: string; page?: string };

export function parseParams(sp: Raw): Params {
  return {
    q: sp.q?.trim().slice(0, 100) || undefined,
    lang: sp.lang === "en" || sp.lang === "ne" ? sp.lang : undefined,
    region: sp.region === "nepal" || sp.region === "south-asia" || sp.region === "world" ? sp.region : undefined,
    from: isDate(sp.from) ? sp.from : undefined,
    to: isDate(sp.to) ? sp.to : undefined,
    page: Math.max(1, Number(sp.page) || 1),
  };
}

export function buildHref(base: string, p: Partial<Params>) {
  const u = new URLSearchParams();
  if (p.q) u.set("q", p.q);
  if (p.lang) u.set("lang", p.lang);
  if (p.region) u.set("region", p.region);
  if (p.from) u.set("from", p.from);
  if (p.to) u.set("to", p.to);
  if (p.page && p.page > 1) u.set("page", String(p.page));
  const s = u.toString();
  return s ? `${base}?${s}` : base;
}
