import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Feed from "@/components/Feed";
import Filters from "@/components/Filters";
import PageShell from "@/components/PageShell";
import { parseParams } from "@/lib/params";
import { getThemes } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const theme = (await getThemes()).find((t) => t.slug === slug);
  return { title: theme?.name ?? "Theme" };
}

export default async function ThemePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { slug } = await params;
  const p = parseParams(await searchParams);
  const theme = (await getThemes()).find((t) => t.slug === slug);
  if (!theme) notFound();
  const basePath = `/theme/${slug}`;
  return (
    <PageShell
      title={theme.name}
      subtitle={`The latest news, research and policy updates on ${theme.name.toLowerCase()}.`}
      activeSlug={slug}
    >
      <Filters basePath={basePath} p={p} />
      <Feed basePath={basePath} themeId={theme.id} p={p} />
    </PageShell>
  );
}
