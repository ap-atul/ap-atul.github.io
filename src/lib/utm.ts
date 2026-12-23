import { landings } from "@/lib/landings";

const SOURCE = "atulpatare.in";
/** This site. The app subdomains are separate sites, so links to them are tagged. */
const OWN_HOSTS = ["atulpatare.in", "www.atulpatare.in"];

/** utm_medium is the kind of page the link is on, utm_campaign is which one. */
function utmFor(pathname: string) {
  const [section = "home", page] = pathname.split("/").filter(Boolean);
  if (section === "blog" && page) return { medium: "blog", campaign: page };
  if (landings.some((l) => l.slug === section))
    return { medium: "landing", campaign: section };
  return { medium: section, campaign: "portfolio" };
}

/** Adds utm params to an external URL. Leaves alone any that already has them. */
export function tagUrl(href: string, pathname: string) {
  if (!/^https?:\/\//i.test(href) || !URL.canParse(href)) return href;
  const { hostname, pathname: path, searchParams } = new URL(href);
  if (OWN_HOSTS.includes(hostname) || href.includes("utm_source")) return href;
  // In a saved page's address, everything after /web/ is the page to look up.
  if (hostname === "web.archive.org" && path.startsWith("/web/")) return href;

  const { medium, campaign } = utmFor(pathname);
  let params = `utm_source=${SOURCE}&utm_medium=${medium}&utm_campaign=${campaign}`;
  if (hostname === "play.google.com") {
    // Google Play only reads utm params from inside `referrer`.
    if (searchParams.has("referrer")) return href;
    params = `referrer=${encodeURIComponent(params)}`;
  }
  const [base, ...hash] = href.split("#");
  const tagged = `${base}${base.includes("?") ? "&" : "?"}${params}`;
  return [tagged, ...hash].join("#");
}

/** Tags the external links in a page's HTML. */
export function withUtm(html: string, pathname: string) {
  return html.replace(/<a\s(?:[^>"']|"[^"]*"|'[^']*')*>/g, (tag) =>
    tag.replace(
      /(\shref=)(["'])(.*?)\2/,
      (_, attr, quote, value) =>
        attr +
        quote +
        tagUrl(value.replace(/&(?:amp|#38);/g, "&"), pathname).replace(
          /&/g,
          "&amp;",
        ) +
        quote,
    ),
  );
}
