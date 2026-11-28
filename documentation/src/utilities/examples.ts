import type { Highlight, HighlightLine, HighlightMessage } from "~/utilities/highlight";
import type { ReportedExample } from "~/utilities/rules";
import type { CollectionEntry } from "astro:content";

import { Buffer } from "node:buffer";

/** ast-grep's result for one invalid test case: the reported labels and the fixed code. */
type SnapshotResult = CollectionEntry<"snapshots">["data"]["snapshots"][string];

type Range = {
	start: number;
	end: number;
	source: string;
};

type DiffLine = HighlightLine & {
	text: string;
};

type ExampleRule = {
	message: string;
	pattern?: string;
	grammar: string;
};

/** The primary labels of a snapshot as string offsets in `source`; ast-grep reports UTF-8 byte offsets. */
function readPrimaryRanges(source: string, snapshot: SnapshotResult): Range[] {
	const bytes = Buffer.from(source);

	return snapshot.labels.flatMap((label) => {
		if (label.style !== "primary" || bytes.toString("utf8", label.start, label.end) !== label.source)
			return [];

		const start = bytes.toString("utf8", 0, label.start).length;
		const end = Math.min(bytes.toString("utf8", 0, label.end).length, source.length);

		if (start >= end)
			return [];

		return [
			{ start, end, source: label.source },
		];
	});
}

/** The index, from 0, of the line that holds the character at `offset`. */
function lineAt(source: string, offset: number): number {
	return source.slice(0, offset).split("\n").length - 1;
}

/**
 * The message under a reported range. When the rule's top-level pattern is one metavariable, the
 * match is that metavariable, so its name in the message is replaced with the matched text. Other
 * metavariables stay as written: the snapshots do not record what they captured.
 */
function formatMessage(rule: ExampleRule, matched: string): string {
	const metavariable = rule.pattern?.match(/^\$[A-Z_]+$/)?.[0];

	return metavariable
		? rule.message.replaceAll(metavariable, matched)
		: rule.message;
}

/** A line diff from `before` to `after` by their longest common subsequence, deletions before additions, numbered by the side each line belongs to. */
function diffLines(before: readonly string[], after: readonly string[]): DiffLine[] {
	const lengths = Array.from({ length: before.length + 1 }, () => Array.from<number>({ length: after.length + 1 }).fill(0));

	for (let beforeIndex = before.length - 1; beforeIndex >= 0; beforeIndex--) {
		for (let afterIndex = after.length - 1; afterIndex >= 0; afterIndex--) {
			lengths[beforeIndex]![afterIndex] = before[beforeIndex] === after[afterIndex]
				? lengths[beforeIndex + 1]![afterIndex + 1]! + 1
				: Math.max(lengths[beforeIndex + 1]![afterIndex]!, lengths[beforeIndex]![afterIndex + 1]!);
		}
	}

	const lines: DiffLine[] = [];
	let beforeIndex = 0;
	let afterIndex = 0;

	while (beforeIndex < before.length || afterIndex < after.length) {
		if (beforeIndex < before.length && afterIndex < after.length && before[beforeIndex] === after[afterIndex]) {
			lines.push({ text: after[afterIndex]!, number: afterIndex + 1 });
			beforeIndex++;
			afterIndex++;
			continue;
		}

		if (afterIndex < after.length && (beforeIndex === before.length || lengths[beforeIndex]![afterIndex + 1]! > lengths[beforeIndex + 1]![afterIndex]!)) {
			lines.push({ text: after[afterIndex]!, number: afterIndex + 1, kind: "added" });
			afterIndex++;
			continue;
		}

		lines.push({ text: before[beforeIndex]!, number: beforeIndex + 1, kind: "deleted" });
		beforeIndex++;
	}

	return lines;
}

/** The tab width of the code blocks, which `tab-size` in styles.css repeats. */
const tabWidth = 2;

/** Empty columns between the longest line that carries a message and the messages. */
const messageGap = 4;

/** How many columns a line takes on screen, with each tab running to the next tab stop. */
function columnsOf(line: string): number {
	let columns = 0;

	for (const character of line) {
		columns = character === "\t"
			? columns + tabWidth - (columns % tabWidth)
			: columns + 1;
	}

	return columns;
}

type ReportedCase = {
	code: string;
	snapshot?: SnapshotResult;
};

type PreparedCase = {
	source: string;
	ranges: Range[];
	lines: HighlightLine[];
	/** The message of each reported range, on the range's first line. */
	messages: Omit<HighlightMessage, "offset">[];
	diff?: DiffLine[];
};

function prepareCase({ code, snapshot }: ReportedCase, rule: ExampleRule): PreparedCase {
	const source = code.trimEnd();
	const ranges = snapshot
		? readPrimaryRanges(source, snapshot)
		: [];
	const lines: HighlightLine[] = source.split("\n").map(() => ({}));
	const messages: PreparedCase["messages"] = [];

	for (const range of ranges) {
		const first = lineAt(source, range.start);
		const last = lineAt(source, range.end - 1);

		for (let line = first; line <= last; line++)
			lines[line] = { kind: "reported" };

		messages.push({
			line: first,
			text: formatMessage(rule, range.source),
		});
	}

	const fixed = snapshot?.fixed?.trimEnd();

	return {
		source,
		ranges,
		lines,
		messages,
		diff: fixed === undefined
			? undefined
			: diffLines(source.split("\n"), fixed.split("\n")),
	};
}

/**
 * The invalid test cases of one rule file as the rule page shows them: the lines of each reported
 * range tinted, the message at the end of the range's first line, and the fix as a diff when the
 * snapshot has one. The messages of every case start in one column, past the longest line that
 * carries one, so they line up down the panel.
 */
export function readReportedExamples(cases: readonly ReportedCase[], rule: ExampleRule, highlight: Highlight): ReportedExample[] {
	const prepared = cases.map((reportedCase) => prepareCase(reportedCase, rule));
	const column = Math.max(0, ...prepared.flatMap(({ source, messages }) => {
		const lines = source.split("\n");

		return messages.map((message) => columnsOf(lines[message.line] ?? ""));
	})) + messageGap;

	return prepared.map(({ source, ranges, lines, messages, diff }) => {
		const sourceLines = source.split("\n");

		return {
			code: highlight(source, rule.grammar, {
				ranges,
				lines,
				messages: messages.map((message) => ({
					...message,
					offset: column - columnsOf(sourceLines[message.line] ?? ""),
				})),
			}),
			diff: diff && highlight(diff.map((line) => line.text).join("\n"), rule.grammar, { lines: diff }),
		};
	});
}
