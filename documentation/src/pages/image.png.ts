import type { APIRoute } from "astro";

import { getCatalog } from "~/utilities/catalog";
import { drawPageImage } from "~/utilities/open-graph";

/** The Open Graph image of the catalog, which the missing page uses as well. */
export const GET = (async () => {
	const catalog = await getCatalog();

	return drawPageImage("Lint rules for code written by agents", `${catalog.length} ast-grep rules for Rust, TypeScript, Dart and Java`);
}) satisfies APIRoute;
