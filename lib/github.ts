// The public contribution count, refreshed hourly. Null hides the line.
export async function yearContributions(): Promise<number | null> {
  try {
    const r = await fetch("https://github.com/gurul?action=show&controller=profiles&tab=contributions&user_id=gurul", {
      headers: { "User-Agent": "portfolio-site", "X-Requested-With": "XMLHttpRequest" },
      signal: AbortSignal.timeout(4000),
      next: { revalidate: 3600 },
    });
    if (!r.ok) return null;
    const m = (await r.text()).match(/([\d,]+)\s*contributions\s*in the last year/i);
    return m ? Number(m[1].replaceAll(",", "")) : null;
  } catch {
    return null;
  }
}
