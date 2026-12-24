import { getCollection } from "astro:content";
import statsJson from "@/content/projects/stats.json";

/** Public numbers for a project, refreshed with `npm run stats`. */
export type Stats = {
  /** GitHub stars. */
  stars?: number;
  forks?: number;
  releases?: number;
  /** GitHub release downloads. */
  downloads?: number;
  /** Google Play installs, rounded down by Google. */
  installs?: number;
  /** Google Play rating out of 5. */
  rating?: number;
};
const stats: Record<string, Stats> = statsJson;

export async function getPosts() {
  return (await getCollection("blog", ({ data }) => !data.draft)).sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf(),
  );
}

export async function getProjects() {
  const projects = await getCollection("projects", ({ data }) => !data.draft);
  // By `order`, then everything without one, newest first.
  const rank = (p: (typeof projects)[number]) => p.data.order ?? Infinity;
  projects.sort(
    (a, b) =>
      rank(a) - rank(b) ||
      b.data.date.valueOf() - a.data.date.valueOf() ||
      a.data.title.localeCompare(b.data.title),
  );
  return projects.map((p) => ({
    ...p.data,
    stats: stats[p.data.slug] ?? {},
    href:
      p.data.links.find((l) => l.title === "website")?.url ??
      p.data.links[0]?.url,
  }));
}

export async function getWork() {
  return (await getCollection("work")).sort(
    (a, b) => b.data.dateStart.valueOf() - a.data.dateStart.valueOf(),
  );
}
