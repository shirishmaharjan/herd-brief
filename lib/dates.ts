// Nepal Standard Time is UTC+05:45. Dates in the filters are read as Nepal dates.
const NPT_MS = (5 * 60 + 45) * 60 * 1000;

export const nptToday = () => new Date(Date.now() + NPT_MS).toISOString().slice(0, 10);
export const nptDaysAgo = (n: number) =>
  new Date(Date.now() + NPT_MS - n * 86_400_000).toISOString().slice(0, 10);
export const startOfDay = (d: string) => `${d}T00:00:00+05:45`;
export const endOfDay = (d: string) => `${d}T23:59:59+05:45`;
export const isDate = (s?: string): s is string => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s);
export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kathmandu",
  });
