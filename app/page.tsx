import Feed from "@/components/Feed";
import Filters from "@/components/Filters";
import PageShell from "@/components/PageShell";
import { parseParams } from "@/lib/params";

export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const p = parseParams(await searchParams);
  return (
    <PageShell
      title="Evidence, policy and funding news in one place"
      subtitle="Collected daily from trusted sources in English and Nepali, and sorted by HERD's thematic areas and functions."
    >
      <Filters basePath="/" p={p} />
      <Feed basePath="/" p={p} />
    </PageShell>
  );
}
