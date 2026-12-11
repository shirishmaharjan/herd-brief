import Link from "next/link";
import { getLastUpdated, getThemes } from "@/lib/queries";
import { formatDate } from "@/lib/dates";

const FUNCTIONS = new Set(["hr", "finance", "research", "it"]);

export default async function PageShell({
  title,
  subtitle,
  activeSlug,
  children,
}: {
  title: string;
  subtitle: string;
  activeSlug?: string;
  children: React.ReactNode;
}) {
  const [themes, updated] = await Promise.all([getThemes(), getLastUpdated()]);
  const areas = themes.filter((t) => !FUNCTIONS.has(t.slug));
  const functions = themes.filter((t) => FUNCTIONS.has(t.slug));

  const group = (heading: string, list: typeof themes) =>
    list.length ? (
      <div className="group">
        <h2>{heading}</h2>
        <ul>
          {list.map((t) => (
            <li key={t.id}>
              <Link href={`/theme/${t.slug}`} aria-current={t.slug === activeSlug ? "page" : undefined}>
                {t.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    ) : null;

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <h1>{title}</h1>
          <p>{subtitle}</p>
          {updated ? <p className="updated">Last updated {formatDate(updated)}</p> : null}
        </div>
      </section>
      <div className="wrap body">
        <nav className="themes" aria-label="Themes">
          <Link className="all" href="/" aria-current={!activeSlug ? "page" : undefined}>
            All stories
          </Link>
          {group("Thematic areas", areas)}
          {group("Functions", functions)}
        </nav>
        <section className="content">{children}</section>
      </div>
    </>
  );
}
