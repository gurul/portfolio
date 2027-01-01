// The public contribution count, refreshed hourly. On the running site a failed refresh throws, so Next keeps
// serving the last good page and tries again; while building or developing it is null, which hides the line.
const missing = (why: string) => {
  if (process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build") throw new Error(`GitHub count: ${why}`);
  return null;
};
export async function yearContributions(): Promise<number | null> {
  try {
    const r = await fetch("https://github.com/gurul?action=show&controller=profiles&tab=contributions&user_id=gurul", {
      headers: { "User-Agent": "portfolio-site", "X-Requested-With": "XMLHttpRequest" },
      signal: AbortSignal.timeout(4000),
      next: { revalidate: 3600 },
    });
    if (!r.ok) return missing(String(r.status));
    const m = (await r.text()).match(/([\d,]+)\s*contributions\s*in the last year/i);
    return m ? Number(m[1].replaceAll(",", "")) : missing("not found in the page");
  } catch (e) {
    return missing(String(e));
  }
}
