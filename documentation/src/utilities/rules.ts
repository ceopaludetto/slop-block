/** The repository with the rule files and the README that explains how to install them. */
export const repositoryURL = "https://github.com/ceopaludetto/slop-block";

export const languages = [
	{ name: "rust", label: "Rust", highlight: "rust" },
	{ name: "typescript", label: "TypeScript", highlight: "tsx" },
	{ name: "dart", label: "Dart", highlight: "dart" },
	{ name: "java", label: "Java", highlight: "java" },
] as const;

/** The colours of a severity label. src/data/severities.yml gives each severity one of them. */
export const severityTones = ["danger", "caution", "information"] as const;

export type LanguageName = (typeof languages)[number]["name"];

export type SeverityTone = (typeof severityTones)[number];

/** A severity from src/data/severities.yml. */
export type Severity = {
	id: string;
	label: string;
	tone: SeverityTone;
};

/** A category from src/data/categories.yml. Lists of categories come sorted by the entries' `order`. */
export type Category = {
	id: string;
	label: string;
};

/** A rule in the catalog, without its examples. */
export type RuleSummary = {
	name: string;
	category: Category;
	description: string;
	languages: LanguageName[];
	/** The severities the rule's languages set, each once, in the order of src/data/severities.yml. */
	severities: Severity[];
	/** Whether a language of the rule has an automatic fix. */
	fixable: boolean;
};

/**
 * A reported test case as highlighted HTML: the code with the reported range marked and the message
 * under it, and, when the rule has a fix, the change as a diff from the code to the fixed output.
 */
export type ReportedExample = {
	code: string;
	diff?: string;
};

/** One language of a rule, with its test cases as highlighted HTML. */
export type Variant = {
	id: string;
	language: LanguageName;
	severity: Severity;
	note?: string;
	hasFix: boolean;
	reported: ReportedExample[];
	accepted: string[];
};

export type TextSegment = {
	code: boolean;
	text: string;
};

export const languageNames = languages.map((language) => language.name);

const languageValues = new Set<unknown>(languageNames);

export function isLanguage(value: unknown): value is LanguageName {
	return languageValues.has(value);
}

export function getLanguage(name: LanguageName) {
	const language = languages.find((candidate) => candidate.name === name);

	if (!language)
		throw new Error(`Unknown language ${name}`);

	return language;
}

/** Splits Markdown-style inline code (`code`) out of a rule message or note. */
export function splitInlineCode(text: string): TextSegment[] {
	return text.split("`").map((part, index) => ({ code: index % 2 === 1, text: part }));
}

/** The rule file of one language on the repository's main branch. */
export function ruleSourceURL(name: string, language: LanguageName): string {
	return `${repositoryURL}/blob/main/rules/${name}/${language}.yml`;
}

/** A rule page's address. With `language`, the page opens on that language's variant. */
export function ruleHref(name: string, language?: LanguageName): string {
	return language
		? `/rules/${name}?language=${language}`
		: `/rules/${name}`;
}
