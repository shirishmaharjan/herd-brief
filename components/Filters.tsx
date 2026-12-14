import Link from "next/link";
import CopyLink from "./CopyLink";
import { nptDaysAgo, nptToday } from "@/lib/dates";
import { buildHref, type Params } from "@/lib/params";

const REGIONS: { key?: Params["region"]; label: string }[] = [
  { label: "All regions" },
  { key: "nepal", label: "Nepal" },
  { key: "south-asia", label: "South Asia" },
  { key: "world", label: "World" },
];

export default function Filters({ basePath, p }: { basePath: string; p: Params }) {
  const today = nptToday();
  const ranges = [
    { label: "Today", from: today, to: today },
    { label: "Last 7 days", from: nptDaysAgo(6), to: today },
    { label: "Last 30 days", from: nptDaysAgo(29), to: today },
  ];
  const anyTime = !p.from && !p.to;
  const keep = { q: p.q, lang: p.lang, region: p.region };

  return (
    <div className="toolbar">
      <nav className="regions" aria-label="Region">
        {REGIONS.map((r) => (
          <Link
            key={r.label}
            href={buildHref(basePath, { ...p, region: r.key, page: 1 })}
            aria-current={p.region === r.key ? "true" : undefined}
          >
            {r.label}
          </Link>
        ))}
      </nav>
      <p className="hint">
        Nepal: stories that mention Nepal. South Asia: the region beyond Nepal. World: global stories.
      </p>

      <form action={basePath} method="get" className="filters" role="search">
        {p.region ? <input type="hidden" name="region" value={p.region} /> : null}
        <label className="field grow">
          <span>Search</span>
          <input name="q" type="search" defaultValue={p.q} placeholder="Search in English or नेपाली" />
        </label>
        <label className="field">
          <span>Language</span>
          <select name="lang" defaultValue={p.lang ?? ""}>
            <option value="">All languages</option>
            <option value="en">English</option>
            <option value="ne">नेपाली</option>
          </select>
        </label>
        <label className="field">
          <span>From</span>
          <input type="date" name="from" defaultValue={p.from} />
        </label>
        <label className="field">
          <span>To</span>
          <input type="date" name="to" defaultValue={p.to} />
        </label>
        <button type="submit" className="btn">Apply filters</button>
      </form>

      <div className="ranges">
        <span className="muted">Quick range</span>
        <Link href={buildHref(basePath, keep)} aria-current={anyTime ? "true" : undefined}>
          Any time
        </Link>
        {ranges.map((r) => (
          <Link
            key={r.label}
            href={buildHref(basePath, { ...keep, from: r.from, to: r.to })}
            aria-current={p.from === r.from && p.to === r.to ? "true" : undefined}
          >
            {r.label}
          </Link>
        ))}
        <span className="spacer" />
        <CopyLink />
      </div>
    </div>
  );
}
