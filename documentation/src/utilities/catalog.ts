import type { Highlight } from "~/utilities/highlight";
import type { Category, LanguageName, RuleSummary, Severity, Variant } from "~/utilities/rules";
import type { CollectionEntry } from "astro:content";

import { getCollection, getEntry } from "astro:content";

import { readReportedExamples } from "~/utilities/examples";
import { loadHighlight } from "~/utilities/highlight";
import { getLanguage, isLanguage, languageNames } from "~/utilities/rules";

/*
	Build-time view models over the content collections in src/content.config.ts. Every call reads the
	collections again, so the dev server shows edits to rules/ and tests/ on the next request.

	A reference() to a missing category or severity only makes Astro log an error, and getEntry() then
	resolves to undefined although its types say otherwise. The resolved entries are typed as possibly
	undefined and checked here, so an unknown ID fails the build with the file that uses it.
*/

type CategoryEntry = CollectionEntry<"categories">;

type SeverityEntry = CollectionEntry<"severities">;

function toCategory(entry: CategoryEntry): Category {
	return { id: entry.id, label: entry.data.label };
}

function toSeverity(entry: SeverityEntry): Severity {
	return { id: entry.id, label: entry.data.label, tone: entry.data.tone };
}

/** Every severity, sorted by `order`. */
export async function getSeverities(): Promise<Severity[]> {
	const entries = await getCollection("severities");

	return entries.sort((left, right) => left.data.order - right.data.order).map(toSeverity);
}

/** Every category, sorted by `order`. */
export async function getCategories(): Promise<Category[]> {
	const entries = await getCollection("categories");

	return entries.sort((left, right) => left.data.order - right.data.order).map(toCategory);
}

type RuleFile = {
	name: string;
	language: LanguageName;
	entry: CollectionEntry<"rules">;
};

/** Splits a rule entry ID such as `no-else/rust` into the rule name and its language. */
function readRuleFile(entry: CollectionEntry<"rules">): RuleFile {
	const [name, language, ...rest] = entry.id.split("/");

	if (!name || !isLanguage(language) || rest.length > 0)
		throw new Error(`${entry.filePath ?? entry.id} must be rules/<rule>/<language>.yml with a supported language`);

	const identifier = `${name}-${language}`;

	if (entry.data.id !== identifier || entry.data.metadata.rule !== name)
		throw new Error(`${entry.filePath ?? entry.id} must use rule id ${identifier} and metadata.rule ${name}`);

	return { name, language, entry };
}

/** The rule files grouped by rule name, sorted by name, each group in the order of `languages`. */
async function readRuleFiles(): Promise<Map<string, RuleFile[]>> {
	const entries = await getCollection("rules");
	const files = entries
		.map(readRuleFile)
		.sort((left, right) => left.name.localeCompare(right.name) || languageNames.indexOf(left.language) - languageNames.indexOf(right.language));

	const groups = new Map<string, RuleFile[]>();

	for (const file of files) {
		groups.set(file.name, [
			...(groups.get(file.name) ?? []),
			file,
		]);
	}

	return groups;
}

/** The category a rule file refers to in `metadata.category`. Throws when no category has that ID. */
async function resolveCategory(file: RuleFile): Promise<Category> {
	const { category } = file.entry.data.metadata;
	const entry: CategoryEntry | undefined = await getEntry(category);

	if (!entry)
		throw new Error(`${file.entry.filePath ?? file.entry.id} uses category ${category.id}, which src/data/categories.yml does not define`);

	return toCategory(entry);
}

/** The severity a rule file sets. Throws when no severity has that ID. */
async function resolveSeverity(file: RuleFile): Promise<Severity> {
	const { severity } = file.entry.data;
	const entry: SeverityEntry | undefined = await getEntry(severity);

	if (!entry)
		throw new Error(`${file.entry.filePath ?? file.entry.id} uses severity ${severity.id}, which src/data/severities.yml does not define`);

	return toSeverity(entry);
}

async function summarize(name: string, files: RuleFile[]): Promise<RuleSummary> {
	const [first] = files;

	if (!first)
		throw new Error(`${name} has no supported rule files`);

	const [categories, severities, order] = await Promise.all([
		Promise.all(files.map(resolveCategory)),
		Promise.all(files.map(resolveSeverity)),
		getSeverities(),
	]);

	const category = categories[0]!;
	const { description } = first.entry.data.metadata;

	if (categories.some(({ id }) => id !== category.id) || files.some(({ entry }) => entry.data.metadata.description !== description))
		throw new Error(`${name} must use the same category and description in every language`);

	return {
		name,
		category,
		description,
		languages: files.map((file) => file.language),
		severities: order.filter((severity) => severities.some(({ id }) => id === severity.id)),
		fixable: files.some(({ entry }) => entry.data.fix !== undefined),
	};
}

/** Every rule without its examples, sorted by name. */
export async function getCatalog(): Promise<RuleSummary[]> {
	const groups = await readRuleFiles();

	return Promise.all([...groups].map(([name, files]) => summarize(name, files)));
}

async function readVariant(file: RuleFile, highlight: Highlight): Promise<Variant> {
	const identifier = `${file.name}-${file.language}`;
	const [test, snapshot, severity] = await Promise.all([
		getEntry("tests", `${file.name}/${file.language}`),
		getEntry("snapshots", `${identifier}-snapshot`),
		resolveSeverity(file),
	]);

	if (test && test.data.id !== identifier)
		throw new Error(`${test.filePath ?? test.id} must use rule id ${identifier}`);

	if (snapshot && snapshot.data.id !== identifier)
		throw new Error(`${snapshot.filePath ?? snapshot.id} must use rule id ${identifier}`);

	const rule = file.entry.data;
	const grammar = getLanguage(file.language).highlight;

	const example = { message: rule.message, pattern: rule.rule?.pattern, grammar };

	return {
		id: identifier,
		language: file.language,
		severity,
		note: rule.note?.trim(),
		hasFix: rule.fix !== undefined,
		reported: readReportedExamples((test?.data.invalid ?? []).map((code) => ({ code, snapshot: snapshot?.data.snapshots[code] })), example, highlight),
		accepted: (test?.data.valid ?? []).map((code) => highlight(code.trimEnd(), grammar)),
	};
}

/** The static paths of the rule pages and their Open Graph images: one per rule, with the rule as props. */
export async function getRulePaths() {
	const catalog = await getCatalog();

	return catalog.map((rule) => ({
		params: { name: rule.name },
		props: { rule },
	}));
}

/** The variants of one rule, in the order of `languages`, with their test cases highlighted. Throws when no rule has that name. */
export async function getVariants(name: string): Promise<Variant[]> {
	const groups = await readRuleFiles();
	const files = groups.get(name);

	if (!files)
		throw new Error(`No rule is named ${name}`);

	const highlight = await loadHighlight();

	return Promise.all(files.map((file) => readVariant(file, highlight)));
}
