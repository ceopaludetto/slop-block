import process from "node:process";

import sitemap from "@astrojs/sitemap";
import solid from "@astrojs/solid-js";
import tailwind from "@tailwindcss/vite";
import { defineConfig, fontProviders } from "astro/config";
import icons from "unplugin-icons/vite";

export default defineConfig({
	// Absolute URLs (og:url, og:image, the sitemap, robots.txt and llms.txt) take their origin from here. Set SITE_URL to the deployed
	// origin, such as https://slop-block.dev, in the environment of `astro build`.
	site: process.env.SITE_URL ?? "http://localhost:4321",
	output: "static",
	integrations: [
		solid(),
		sitemap(),
	],
	// Astro downloads the files from Fontsource at build time. The last fallback of each family is a generic
	// one, so Astro adds a fallback face with adjusted metrics that keeps the layout from shifting when the
	// web font arrives.
	fonts: [
		{
			name: "Funnel Display",
			cssVariable: "--font-funnel-display",
			provider: fontProviders.fontsource(),
			weights: ["300 800"],
			styles: ["normal"],
			fallbacks: ["system-ui", "sans-serif"],
		},
		{
			name: "Funnel Sans",
			cssVariable: "--font-funnel-sans",
			provider: fontProviders.fontsource(),
			weights: ["300 800"],
			styles: ["normal"],
			fallbacks: ["system-ui", "sans-serif"],
		},
		{
			name: "DM Mono",
			cssVariable: "--font-dm-mono",
			provider: fontProviders.fontsource(),
			weights: [400, 500],
			styles: ["normal"],
			fallbacks: [
				"ui-monospace",
				"SFMono-Regular",
				"Menlo",
				"Consolas",
				"monospace",
			],
		},
		// Only the Open Graph images use it, for the box-drawing characters DM Mono lacks; no page loads it.
		{
			name: "Fira Code",
			cssVariable: "--font-fira-code",
			provider: fontProviders.fontsource(),
			weights: [400],
			styles: ["normal"],
			subsets: ["symbols2"],
		},
	],
	vite: {
		plugins: [
			tailwind(),
			icons({ compiler: "solid" }),
		],
	},
});
