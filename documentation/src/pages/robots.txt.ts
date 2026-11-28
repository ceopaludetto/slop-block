import type { APIRoute } from "astro";

/** Lets every crawler in and points it at the sitemap that @astrojs/sitemap writes. */
export const GET = (({ site }) => {
	const sitemapURL = new URL("sitemap-index.xml", site);

	return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemapURL.href}\n`, {
		headers: { "Content-Type": "text/plain; charset=utf-8" },
	});
}) satisfies APIRoute;
