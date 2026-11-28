/*
	The font files of the site and its Open Graph images, as imports from the installed Fontsource packages.
	astro.config.ts serves them through Astro's local font provider, and the Open Graph endpoint reads the
	same files from disk, so the pages and the images always draw with the same faces.
*/

export const fontFiles = {
	display: "@fontsource-variable/funnel-display/files/funnel-display-latin-wght-normal.woff2",
	text: "@fontsource-variable/funnel-sans/files/funnel-sans-latin-wght-normal.woff2",
	mono: "@fontsource/dm-mono/files/dm-mono-latin-400-normal.woff2",
	monoMedium: "@fontsource/dm-mono/files/dm-mono-latin-500-normal.woff2",
	// DM Mono has no box-drawing characters, which the no-section-comments description quotes.
	symbols: "@fontsource/fira-code/files/fira-code-symbols2-400-normal.woff2",
} as const;

/** The weight range of the Funnel variable files. */
export const variableWeights = "300 800";
