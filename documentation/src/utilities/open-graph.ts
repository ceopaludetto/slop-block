import type { LanguageName, RuleSummary } from "~/utilities/rules";

import { Buffer } from "node:buffer";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

import devicon from "@iconify-json/devicon/icons.json";
import { render } from "takumi-js";

import { fontFiles } from "~/utilities/fonts";
import { languageNames, splitInlineCode } from "~/utilities/rules";

/*
	The Open Graph images, drawn by Takumi from an HTML string. Takumi reads the Tailwind classes in the
	`tw` attributes with its own parser and only knows the fonts loaded here, so every family is named by
	its registered name. Text from the collections goes through `escape`.
*/

/** Takumi never reads system fonts, so it gets the files the pages load, plus Fira Code's box-drawing subset. */
async function readFont(name: string, specifier: string) {
	return { name, data: await readFile(fileURLToPath(import.meta.resolve(specifier))) };
}

// Read once per process: Takumi keeps the decoded fonts for the same buffers across renders.
const fonts = Promise.all([
	readFont("Funnel Display", fontFiles.display),
	readFont("Funnel Sans", fontFiles.text),
	readFont("DM Mono", fontFiles.mono),
	readFont("Fira Code", fontFiles.symbols),
]);

const colors = {
	ground: "#eef0f3",
	ink: "#0b0c0e",
	muted: "#5d6470",
	accent: "#1f2de6",
	line: "#d5d9e0",
} as const;

// Fira Code draws the box-drawing characters DM Mono lacks.
const monoFamily = "font-[DM_Mono,Fira_Code]";

function escape(text: string): string {
	return text.replace(/[&<>"]/g, (character) => `&#${character.charCodeAt(0)};`);
}

/**
 * The Devicon logos the site shows, as SVG data URLs in their own colours. The Rust mark has no fill
 * of its own, so it takes the ink, as on the light pages.
 */
function languageLogo(language: LanguageName, size: number): string {
	const icon = devicon.icons[language];
	const width = devicon.width ?? 128;
	const height = devicon.height ?? 128;
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" fill="${colors.ink}">${icon.body}</svg>`;

	return `<img tw="w-[${size}px] h-[${size}px]" width="${size}" height="${size}" src="data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}" />`;
}

/** A row of language logos, in the order of `languages`. */
function languageLogos(languages: readonly LanguageName[], size: number): string {
	return `<div tw="flex items-center gap-4">${languages.map((language) => languageLogo(language, size)).join("")}</div>`;
}

/** Draws the brand above `content` and returns the PNG response. */
async function drawImage(content: string): Promise<Response> {
	const html = `
		<div tw="flex flex-col justify-between w-full h-full p-[72px] bg-[${colors.ground}] text-[${colors.ink}] font-[Funnel_Sans]">
			<div tw="flex items-center gap-4">
				<div tw="w-5 h-5 bg-[${colors.accent}]"></div>
				<span tw="font-[Funnel_Display] text-[32px]">Slop Block</span>
			</div>
			${content}
		</div>
	`;
	const image = await render(html, {
		width: 1200,
		height: 630,
		format: "png",
		fonts,
	});

	return new Response(new Uint8Array(image), {
		headers: { "Content-Type": "image/png" },
	});
}

/** The image of a page: a large heading, and a line under it followed by every language's logo. */
export function drawPageImage(heading: string, summary: string): Promise<Response> {
	return drawImage(`
		<div tw="flex flex-col gap-7">
			<span tw="font-[Funnel_Display] font-normal text-[92px] leading-[1.04] tracking-[-0.02em] max-w-[960px]">${escape(heading)}</span>
			<div tw="flex items-center gap-6">
				<span tw="text-[36px] text-[${colors.muted}]">${escape(summary)}</span>
				${languageLogos(languageNames, 40)}
			</div>
		</div>
	`);
}

/** The image of a rule page: its name, its description with inline code, its category and its languages' logos. */
export function drawRuleImage(rule: RuleSummary): Promise<Response> {
	const description = splitInlineCode(rule.description)
		.map((segment) => segment.code
			? `<span tw="${monoFamily} text-[0.92em] text-[${colors.ink}]">${escape(segment.text)}</span>`
			: escape(segment.text))
		.join("");

	return drawImage(`
		<div tw="flex flex-col gap-7">
			<span tw="${monoFamily} text-[64px] tracking-[-0.02em] text-[${colors.accent}]">${escape(rule.name)}</span>
			<p tw="m-0 text-[36px] leading-[1.3] text-[${colors.muted}] max-w-[1000px] line-clamp-3">${description}</p>
		</div>
		<div tw="flex items-center justify-between pt-6 border-t-2 border-[${colors.line}] text-[28px] font-medium">
			<span>${escape(rule.category.label)}</span>
			${languageLogos(rule.languages, 40)}
		</div>
	`);
}
