const GITHUB_USERNAME = "gurul";
const GITHUB_PROFILE_CONTRIBUTIONS_URL = `https://github.com/${GITHUB_USERNAME}?action=show&controller=profiles&tab=contributions&user_id=${GITHUB_USERNAME}`;
// A slow GitHub must not hold the first request open for long.
const FETCH_TIMEOUT_MS = 3000;
const FRESH_MS = 60 * 60 * 1000;
const RETRY_MS = 5 * 60 * 1000;

async function fetchContributionFragment() {
  const response = await fetch(
    GITHUB_PROFILE_CONTRIBUTIONS_URL,
    {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: {
        "User-Agent": "portfolio-site",
        "X-Requested-With": "XMLHttpRequest",
      },
    }
  );

  if (!response.ok) {
    throw new Error(
      `Failed to load GitHub contribution summary (HTTP ${response.status})`
    );
  }

  return response.text();
}

function extractLastYearContributionCount(markup) {
  const match = markup.match(
    /<h2[^>]*>\s*([\d,]+)\s*contributions\s*in the last year\s*<\/h2>/i
  );

  if (!match) {
    throw new Error("Failed to parse GitHub contribution summary");
  }

  return Number(match[1].replaceAll(",", ""));
}

let count = null;
let nextRefresh = 0;
let refreshing = null;

function refresh() {
  refreshing ??= fetchContributionFragment()
    .then((markup) => {
      count = extractLastYearContributionCount(markup);
      nextRefresh = Date.now() + FRESH_MS;
    })
    .catch((error) => {
      console.warn(`[github] ${error.message}`);
      nextRefresh = Date.now() + RETRY_MS;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

// Refreshes hourly. Only the first request after a start waits for GitHub;
// later ones get the last good count while a refresh runs behind them. Returns
// null (the page leaves the line out) until GitHub has answered once.
export async function getYearContributionCount() {
  if (Date.now() >= nextRefresh) {
    const pending = refresh();
    if (count === null) await pending;
  }
  return count;
}
