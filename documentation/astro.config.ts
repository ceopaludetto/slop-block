import process from "node:process";

import solid from "@astrojs/solid-js";
import tailwind from "@tailwindcss/vite";
import { defineConfig, fontProviders } from "astro/config";
import icons from "unplugin-icons/vite";

import { fontFiles, variableWeights } from "./src/utilities/fonts.ts";

export default defineConfig({
	// Absolute page URLs (og:url, og:image) take their origin from here. Set SITE_URL to the deployed
	// origin, such as https://slop-block.dev, in the environment of `astro build`.
	site: process.env.SITE_URL ?? "http://localhost:4321",
	output: "static",
	integrations: [
		solid(),
	],
	// The last fallback of each family is a generic one, so Astro adds a fallback face with adjusted
	// metrics that keeps the layout from shifting when the web font arrives.
	fonts: [
		{
			name: "Funnel Display",
			cssVariable: "--font-funnel-display",
			provider: fontProviders.local(),
			fallbacks: ["system-ui", "sans-serif"],
			options: {
				variants: [
					{
						src: [fontFiles.display],
						weight: variableWeights,
						style: "normal",
					},
				],
			},
		},
		{
			name: "Funnel Sans",
			cssVariable: "--font-funnel-sans",
			provider: fontProviders.local(),
			fallbacks: ["system-ui", "sans-serif"],
			options: {
				variants: [
					{
						src: [fontFiles.text],
						weight: variableWeights,
						style: "normal",
					},
				],
			},
		},
		{
			name: "DM Mono",
			cssVariable: "--font-dm-mono",
			provider: fontProviders.local(),
			fallbacks: [
				"ui-monospace",
				"SFMono-Regular",
				"Menlo",
				"Consolas",
				"monospace",
			],
			options: {
				variants: [
					{
						src: [fontFiles.mono],
						weight: 400,
						style: "normal",
					},
					{
						src: [fontFiles.monoMedium],
						weight: 500,
						style: "normal",
					},
				],
			},
		},
	],
	vite: {
		plugins: [
			tailwind(),
			icons({ compiler: "solid" }),
		],
	},
});
