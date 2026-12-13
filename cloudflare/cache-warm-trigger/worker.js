// Starts the "Cache warm-up" GitHub Actions workflow each night.
// GITHUB_TOKEN is a Worker secret: fine-grained PAT, this repo only, Actions read/write.
const DISPATCH_URL =
  'https://api.github.com/repos/Kotlinski95/wp_kotlinskidev/actions/workflows/cache-warm.yml/dispatches';

export default {
  async scheduled(event, env) {
    const delays = [0, 30_000, 120_000]; // 3 attempts: now, +30 s, +2 min
    let error;
    for (const [i, delay] of delays.entries()) {
      if (delay) await new Promise((r) => setTimeout(r, delay));
      try {
        const res = await fetch(DISPATCH_URL, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${env.GITHUB_TOKEN}`,
            Accept: 'application/vnd.github+json',
            'User-Agent': 'cache-warm-trigger',
            'X-GitHub-Api-Version': '2022-11-28',
          },
          body: JSON.stringify({ ref: 'master', inputs: { purge: 'false' } }),
        });
        if (res.status === 204) {
          console.log(`Cache warm-up workflow dispatched (attempt ${i + 1})`);
          return;
        }
        error = new Error(`GitHub dispatch failed: ${res.status} ${await res.text()}`);
        // 4xx other than 429 (bad token, wrong input) will not fix itself: stop retrying.
        if (res.status < 500 && res.status !== 429) break;
      } catch (e) {
        error = e; // network error: retry
      }
      console.warn(`Attempt ${i + 1} failed: ${error.message}`);
    }
    // Throwing marks the cron event as failed in the Cloudflare dashboard.
    throw error;
  },
};
