import type { DecorationItem, ShikiTransformer } from "shiki";

import { createHighlighter } from "shiki";
import { createCssVariablesTheme } from "shiki/core";

import { languages } from "~/utilities/rules";

/** How one line of a code block renders: its gutter number and whether it is reported, deleted or added. */
export type HighlightLine = {
	number?: number;
	kind?: "reported" | "deleted" | "added";
};

/** A message shown at the end of a line, by the line's index from 0. */
export type HighlightMessage = {
	line: number;
	text: string;
	/** Columns of space between the end of the line and the message. */
	offset: number;
};

export type HighlightOptions = {
	/** String offsets of the reported ranges, marked with the `reported-range` class. */
	ranges?: readonly { start: number; end: number }[];
	lines?: readonly HighlightLine[];
	messages?: readonly HighlightMessage[];
};

/**
 * Turns source code into Shiki HTML. Every line is a `.line` block with its number in `data-line`
 * (1 onwards unless `lines` says otherwise), so the CSS draws the gutter; a message becomes a
 * `.line-message` span at the end of its line, as an editor shows a diagnostic.
 */
export type Highlight = (source: string, language: string, options?: HighlightOptions) => string;

const themeName = "css-variables";

let highlightPromise: Promise<Highlight> | undefined;

function linesTransformer(options: HighlightOptions): ShikiTransformer {
	return {
		line(node, line) {
			const information = options.lines?.[line - 1];

			node.properties["data-line"] = String(information?.number ?? line);

			if (information?.kind)
				this.addClassToHast(node, `line-${information.kind}`);
		},
		// In the root hook, after Shiki has applied the decorations, which count the code element's lines.
		root(root) {
			const pre = root.children.find((child) => child.type === "element");
			const node = pre?.children.find((child) => child.type === "element");

			if (!node)
				return;

			// The lines are blocks, so the newlines Shiki writes between them would render as empty lines.
			const lines = node.children.filter((child) => child.type === "element");

			for (const message of options.messages ?? []) {
				lines[message.line]?.children.push({
					type: "element",
					tagName: "span",
					properties: { class: "line-message", style: `--offset: ${message.offset}` },
					children: [
						{ type: "text", value: message.text },
					],
				});
			}

			node.children = lines;
		},
	};
}

async function createHighlight(): Promise<Highlight> {
	const theme = createCssVariablesTheme({ name: themeName, variablePrefix: "--syntax-" });
	const highlighter = await createHighlighter({
		themes: [theme],
		langs: languages.map((language) => language.highlight),
	});

	return (source, language, options = {}) => {
		const decorations: DecorationItem[] = (options.ranges ?? []).map(({ start, end }) => ({
			start,
			end,
			properties: { class: "reported-range" },
		}));

		return highlighter.codeToHtml(source, {
			lang: language,
			theme: themeName,
			decorations,
			transformers: [
				linesTransformer(options),
			],
		});
	};
}

/** The build's one Shiki highlighter, created on first use. */
export function loadHighlight(): Promise<Highlight> {
	highlightPromise ??= createHighlight();

	return highlightPromise;
}
