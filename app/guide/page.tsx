import type { Metadata } from "next";
import PageShell from "@/components/PageShell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "How to use" };

export default function Guide() {
  return (
    <PageShell
      title="How to use HERD Brief"
      subtitle="A two-minute guide to finding what matters to your work."
    >
      <div className="guide">
        <h2>What this is</h2>
        <p>
          HERD Brief gathers headlines from news sites, journals and agencies every morning and sorts them by
          HERD&apos;s themes. It shows the headline and a short excerpt, then links to the original publisher. It
          saves you visiting many sites, and it is a starting point, not a verified summary.
        </p>

        <h2>Find what you need</h2>
        <ul>
          <li><strong>Pick a theme</strong> in the left menu. Thematic areas are HERD&apos;s research topics; Functions cover Human Resources, Finance and Funding, Research and Information Technology.</li>
          <li><strong>Choose a region:</strong> Nepal, South Asia or World. Nepal shows stories that mention Nepal, South Asia covers the region beyond Nepal, and World covers global stories.</li>
          <li><strong>Choose a language</strong> to see English only, or नेपाली only.</li>
          <li><strong>Set dates</strong> with From and To, or use Today, Last 7 days or Last 30 days.</li>
          <li><strong>Search</strong> in English or Nepali. Every word you type must appear in the headline or excerpt.</li>
        </ul>

        <h2>Share what you find</h2>
        <ul>
          <li>Use <strong>WhatsApp</strong> or <strong>Email</strong> under a story to send that story.</li>
          <li>Use <strong>Copy link to this view</strong> to share your exact filters, for example Nutrition in Nepal over the last 7 days.</li>
        </ul>

        <h2>Good habits</h2>
        <ul>
          <li>Open the original article before quoting or relying on it.</li>
          <li>Check back each morning, because stories are refreshed once a day.</li>
          <li>If a story is under the wrong theme or region, or an important source is missing, tell the portal owner so the keywords and sources can be improved.</li>
        </ul>
      </div>
    </PageShell>
  );
}
