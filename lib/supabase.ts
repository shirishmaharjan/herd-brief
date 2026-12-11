import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
const service = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

// Read-only client for pages (respects row level security).
export const publicDb = () => createClient(url, anon, { auth: { persistSession: false } });

// Full-access client. Use only in server code such as the ingest route.
export const adminDb = () => createClient(url, service, { auth: { persistSession: false } });
