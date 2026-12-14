import Link from "next/link";
import { getItems } from "@/lib/queries";
import { formatDate } from "@/lib/dates";
import { buildHref, type Params } from "@/lib/params";

const REGION_LABEL: Record<string, string> = { nepal: "Nepal", "south-asia": "South Asia", world: "World" };

export default async function Feed({
  basePath,
  themeId,
  p,
}: {
  basePath: string;
  themeId?: number;
  p: Params;
}) {
  const { items, hasMore, error } = await getItems({ ...p, themeId });

  if (error) return <p className="note">Could not load stories: {error}</p>;
  if (items.length === 0)
    return (
      <p className="note">
        {p.q || p.from || p.to || p.lang || p.region
          ? "No stories match these filters. Try a wider date range or fewer words."
          : "No stories yet. Run the fetch job, then refresh this page."}
      </p>
    );

  return (
    <>
      <ul className="feed">
        {items.map((i) => {
          const ne = i.lang === "ne";
          const wa = `https://wa.me/?text=${encodeURIComponent(`${i.title} ${i.url}`)}`;
          const mail = `mailto:?subject=${encodeURIComponent(i.title)}&body=${encodeURIComponent(i.url)}`;
          return (
            <li key={i.id}>
              <a className="title" href={i.url} target="_blank" rel="noopener noreferrer" lang={ne ? "ne" : undefined}>
                {i.title}
              </a>
              {i.excerpt ? (
                <p className="excerpt" lang={ne ? "ne" : undefined}>{i.excerpt}</p>
              ) : null}
              <div className="meta">
                <span className="src">{i.sources?.name ?? "Unknown source"}</span>
                <span>{formatDate(i.published_at)}</span>
                <span>{REGION_LABEL[i.region] ?? "World"}</span>
                {i.themes ? (
                  <Link className="pill" href={`/theme/${i.themes.slug}`}>{i.themes.name}</Link>
                ) : null}
                {ne ? <span className="badge" lang="ne">नेपाली</span> : null}
                <span className="share">
                  <a href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                  <a href={mail}>Email</a>
                </span>
              </div>
            </li>
          );
        })}
      </ul>
      <nav className="pager" aria-label="Pagination">
        {p.page > 1 ? <Link href={buildHref(basePath, { ...p, page: p.page - 1 })}>Newer stories</Link> : <span />}
        {hasMore ? <Link href={buildHref(basePath, { ...p, page: p.page + 1 })}>Older stories</Link> : null}
      </nav>
    </>
  );
}
