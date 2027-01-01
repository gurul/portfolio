// Every public contribution since the account began, refreshed hourly. GitHub only counts by year, so the years are added up. On the running site a failed refresh throws, so Next keeps
// serving the last good page and tries again; while building or developing it is null, which hides the line.
const missing = (why: string) => {
  if (process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build") throw new Error(`GitHub count: ${why}`);
  return null;
};
const JOINED = 2022;

async function inYear(year: number) {
  const r = await fetch(`https://github.com/users/gurul/contributions?from=${year}-01-01&to=${year}-12-31`, {
    headers: { "User-Agent": "portfolio-site" },
    signal: AbortSignal.timeout(4000),
    next: { revalidate: 3600 },
  });
  if (!r.ok) throw new Error(`${year}: ${r.status}`);
  const m = (await r.text()).match(/([\d,]+)\s+contributions?\s+in\s+(\d{4})/i);
  if (!m || Number(m[2]) !== year) throw new Error(`${year}: not found in the page`);
  return Number(m[1].replaceAll(",", ""));
}

export async function totalContributions(): Promise<number | null> {
  try {
    const years = Array.from({ length: new Date().getUTCFullYear() - JOINED + 1 }, (_, i) => JOINED + i);
    return (await Promise.all(years.map(inYear))).reduce((sum, n) => sum + n, 0);
  } catch (e) {
    return missing(String(e));
  }
}
