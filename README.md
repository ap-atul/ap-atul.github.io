# atulpatare.in

Personal site, dev blog and app pages. Astro + Tailwind CSS.

```sh
npm install
npm run dev     # localhost:4321
npm run build   # type-check + build to dist/
```

- posts: `src/content/blog/*.md`
- apps: `src/content/projects/index.json` (`featured: <n>` shows it on the home page, in that order; `latest: <n>` puts it under "building now")
- app landing pages + privacy policies: `src/lib/landings.ts`, `src/lib/policies.ts`
