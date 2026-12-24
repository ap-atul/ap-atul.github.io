import { file, glob } from "astro/loaders";
import { z } from "astro/zod";
import { defineCollection } from "astro:content";

const blog = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/blog" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      date: z.coerce.date(),
      keywords: z.string().default(""),
      tags: z.array(z.string()).default([]),
      image: image().optional(),
      /** Social share card, 1200x630 JPG or PNG. Falls back to `image`, then the logo. */
      ogImage: image().optional(),
      draft: z.boolean().default(false),
    }),
});

const work = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/work" }),
  schema: z.object({
    company: z.string(),
    role: z.string(),
    dateStart: z.coerce.date(),
    /** Leave out for a current role. */
    dateEnd: z.coerce.date().optional(),
    url: z.url(),
  }),
});

const projects = defineCollection({
  loader: file("./src/content/projects/index.json"),
  schema: ({ image }) =>
    z.object({
      slug: z.string(),
      title: z.string(),
      description: z.string(),
      draft: z.boolean().default(false),
      /** Section on /projects/: most used, new, or the small android apps panel. */
      group: z.enum(["popular", "new", "small"]),
      /** Position within its group; the rest follow, newest first. */
      order: z.number().optional(),
      /** Position on the home page; leave out to hide it there. */
      featured: z.number().optional(),
      /** Position in the home page's "building now" section. */
      latest: z.number().optional(),
      icon: image(),
      date: z.coerce.date(),
      links: z.array(z.object({ title: z.string(), url: z.url() })),
    }),
});

export const collections = { blog, work, projects };
