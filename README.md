# HERD Brief (version 3)

Theme-sorted research, policy and funding news for HERD International, in English and Nepali.
Stack: Next.js (Vercel) + Supabase. No paid services.

## First-time setup
1. Create a free Supabase project. In **SQL Editor**, paste `supabase/schema.sql` and click **Run**.
2. Copy `.env.example` to `.env.local` and fill in the Supabase URL, anon key, service_role key and a CRON_SECRET.
3. `npm install`, then `npm run dev` and open http://localhost:3000
4. In a second terminal, fetch stories (Windows PowerShell):
   `curl.exe -H "Authorization: Bearer YOUR_SECRET" http://localhost:3000/api/cron/ingest`

## Upgrading from version 1
1. Re-run the new `supabase/schema.sql` in the SQL Editor. It is safe to run again: it adds the new columns, the
   Information Technology theme, the Nepali keywords and the new sources, and keeps your existing data.
2. Copy your old `.env.local` into this folder, then `npm run dev` again and run the fetch command above.

## What is new
- Nepali sources and keywords. Five Nepali outlets plus Nepali theme searches. Stories from general news
  sources are kept only if they match a keyword for a theme (table `theme_keywords`).
- Date filter (from / to, plus Today, Last 7 days, Last 30 days), language filter and search.
- HERD look and feel, "Human Resources" theme, new "Information Technology" theme.
- Sharing: WhatsApp and email links per story, "Copy link to this view", and a branded link preview.

## Everyday tasks (no code)
- Add or pause a source: Supabase > Table Editor > `sources` (`lang` is `en` or `ne`;
  set `filter_by_keywords` to true for general news sites, false for sources already about one theme).
- Improve tagging: add rows to `theme_keywords` (English or Nepali word + theme).
- Check feeds: look at `last_error` in `sources` after each fetch.

## Deploy
Push to GitHub, import in Vercel, add the environment variables, deploy. `vercel.json` runs the fetch daily.
After deploying, set `NEXT_PUBLIC_SITE_URL` to your live address so link previews work.

## Upgrading to version 3 (Mental Health, regions, more sources)
1. Copy the changed project files over your folder (keep your `.env.local`).
2. Supabase > SQL Editor: run `supabase/schema.sql` (safe to re-run).
3. Run `supabase/backfill-regions.sql` ONCE, to give existing stories a region.
4. `git add .`, `git commit -m "Version 3"`, `git push`. Vercel redeploys by itself.
5. Run the fetch once by hand, then check `sources.last_error`.

## New in version 3
- Mental Health theme (sidebar, English and Nepali keywords, sources).
- Region filter: Nepal / South Asia / World. A story is "Nepal" if it names Nepal, otherwise "South Asia" if it
  names a South Asian country or the region, otherwise the source's default region. Tune the words in the
  `region_keywords` table.
- About 25 more sources and a "How to use" page for colleagues (`/guide`).
- Optional: set `NEXT_PUBLIC_FEEDBACK_EMAIL` on Vercel to show a feedback address in the footer.
