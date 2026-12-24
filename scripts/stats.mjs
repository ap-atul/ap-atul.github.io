/**
 * Refreshes src/content/projects/stats.json from GitHub and Google Play.
 * Run with `npm run stats`. A number that can't be fetched keeps its last value.
 */
import { readFile, writeFile } from "node:fs/promises";

const dir = new URL("../src/content/projects/", import.meta.url);
const read = async (name) => JSON.parse(await readFile(new URL(name, dir)));

async function get(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res;
}

async function github(repo) {
  const api = `https://api.github.com/repos/${repo}`;
  const { stargazers_count: stars, forks_count: forks } = await (
    await get(api)
  ).json();
  let downloads = 0;
  let releases = 0;
  for (let page = 1; ; page++) {
    const batch = await (
      await get(`${api}/releases?per_page=100&page=${page}`)
    ).json();
    for (const { assets } of batch)
      for (const a of assets) downloads += a.download_count;
    releases += batch.length;
    if (batch.length < 100) break;
  }
  return { stars, forks, releases, downloads };
}

async function play(id) {
  const html = await (
    await get(`https://play.google.com/store/apps/details?id=${id}&hl=en&gl=US`)
  ).text();
  const installs = html.match(/\["[\d,]+\+",(\d+),\d+,"/)?.[1];
  const rating = html.match(/Rated ([\d.]+) stars/)?.[1];
  if (!installs) throw new Error(`no install count for ${id}`);
  return {
    installs: Number(installs),
    ...(rating && { rating: Number(rating) }),
  };
}

const [projects, stats] = await Promise.all([
  read("index.json"),
  read("stats.json"),
]);

await Promise.all(
  projects.flatMap(({ slug, links }) =>
    links.map(async ({ url }) => {
      const { hostname, pathname, searchParams } = new URL(url);
      try {
        let found;
        if (hostname === "github.com") found = await github(pathname.slice(1));
        else if (hostname === "play.google.com")
          found = await play(searchParams.get("id"));
        if (found) stats[slug] = { ...stats[slug], ...found };
      } catch (err) {
        console.warn(`${slug}: ${err.message}`);
      }
    }),
  ),
);

const sorted = Object.fromEntries(
  projects.filter((p) => stats[p.slug]).map((p) => [p.slug, stats[p.slug]]),
);
await writeFile(
  new URL("stats.json", dir),
  JSON.stringify(sorted, null, 2) + "\n",
);
console.table(sorted);
