import Link from "next/link";
import CopyLink from "./CopyLink";
import { nptDaysAgo, nptToday } from "@/lib/dates";
import { buildHref, type Params } from "@/lib/params";

export default function Filters({ basePath, p }: { basePath: string; p: Params }) {
  const today = nptToday();
  const ranges = [
    { label: "Today", from: today, to: today },
    { label: "Last 7 days", from: nptDaysAgo(6), to: today },
    { label: "Last 30 days", from: nptDaysAgo(29), to: today },
  ];
  const anyTime = !p.from && !p.to;

  return (
    <div className="toolbar">
      <form action={basePath} method="get" className="filters" role="search">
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
        <Link href={buildHref(basePath, { q: p.q, lang: p.lang })} aria-current={anyTime ? "true" : undefined}>
          Any time
        </Link>
        {ranges.map((r) => (
          <Link
            key={r.label}
            href={buildHref(basePath, { q: p.q, lang: p.lang, from: r.from, to: r.to })}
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
