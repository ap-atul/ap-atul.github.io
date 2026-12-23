import { getCollection } from "astro:content";

export async function getPosts() {
  return (await getCollection("blog", ({ data }) => !data.draft)).sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf(),
  );
}

export async function getProjects() {
  const projects = await getCollection("projects", ({ data }) => !data.draft);
  // The highlighted project, then "building now" (by `latest` position), then newest first.
  const rank = (p: (typeof projects)[number]) => p.data.latest ?? Infinity;
  projects.sort(
    (a, b) =>
      Number(b.data.highlight) - Number(a.data.highlight) ||
      rank(a) - rank(b) ||
      b.data.date.valueOf() - a.data.date.valueOf() ||
      a.data.title.localeCompare(b.data.title),
  );
  return projects.map((p) => ({
    ...p.data,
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
