# atulpatare.in

Personal site, dev blog and app pages. Astro + Tailwind CSS.

```sh
npm install
npm run dev     # localhost:4321
npm run build   # type-check + build to dist/
npm run deploy  # build + deploy to Cloudflare Workers (wrangler.jsonc)
```

- posts: `src/content/blog/*.md`
- apps: `src/content/projects/index.json` (`featured: <n>` shows it on the home page, in that order; `latest: <n>` puts it under "building now"; `highlight: true` puts it first on /projects/, and its home page card is `src/components/TinypushCard.astro`)
- external links get utm params automatically: `src/lib/utm.ts`
- app landing pages + privacy policies: `src/lib/landings.ts`, `src/lib/policies.ts`
- pushing to `main` deploys to Cloudflare; `atulpatare.in` is the main address, and a Redirect Rule in the Cloudflare dashboard sends `www` to it (`www` stays in `wrangler.jsonc` so it keeps its dns record)
