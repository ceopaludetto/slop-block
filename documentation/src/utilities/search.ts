import type { Category, LanguageName, Severity } from "~/utilities/rules";
import type { Accessor } from "solid-js";

import { createSignal, onCleanup, onMount } from "solid-js";

import { isLanguage } from "~/utilities/rules";

/** The search and filters kept in the `q`, `category`, `language` and `severity` query parameters, by ID. */
export type RuleSearch = { query?: string; category?: string; language?: LanguageName; severity?: string };

/** The categories and severities a `?category=` or `?severity=` may name. */
export type SearchChoices = {
	categories: readonly Category[];
	severities: readonly Severity[];
};

/** Whether `value` is the ID of one of `entries`, such as a category or a severity. */
export function isEntry(value: unknown, entries: readonly { id: string }[]): value is string {
	return entries.some((entry) => entry.id === value);
}

function readRuleSearch(search: URLSearchParams, choices: SearchChoices): RuleSearch {
	const query = search.get("q");
	const category = search.get("category");
	const language = search.get("language");
	const severity = search.get("severity");

	return {
		query: query?.trim() || undefined,
		category: isEntry(category, choices.categories)
			? category
			: undefined,
		language: isLanguage(language)
			? language
			: undefined,
		severity: isEntry(severity, choices.severities)
			? severity
			: undefined,
	};
}

function withRuleSearch(path: string, search: RuleSearch): string {
	const parameters = new URLSearchParams();

	if (search.query)
		parameters.set("q", search.query);

	if (search.category)
		parameters.set("category", search.category);

	if (search.language)
		parameters.set("language", search.language);

	if (search.severity)
		parameters.set("severity", search.severity);

	const query = parameters.toString();

	return query
		? `${path}?${query}`
		: path;
}

const noChoices: SearchChoices = { categories: [], severities: [] };

/**
 * The search and filters in the page's query string, for islands. A static page is rendered without
 * query parameters, so they are empty until the island mounts, which keeps hydration in step with
 * that HTML. `navigate` pushes a history entry, and the back button restores the filters; with
 * `replace` it rewrites the current one instead, as typing in the search field does. A
 * `?category=` or `?severity=` that names none of `choices` is dropped; the rule page passes none.
 */
export function useRuleSearch(choices: Accessor<SearchChoices> = () => noChoices) {
	const [search, setSearch] = createSignal<RuleSearch>({});

	onMount(() => {
		const read = () => setSearch(readRuleSearch(new URLSearchParams(window.location.search), choices()));

		read();
		window.addEventListener("popstate", read);
		onCleanup(() => window.removeEventListener("popstate", read));
	});

	function navigate(next: RuleSearch, replace = false) {
		const url = withRuleSearch(window.location.pathname, next);

		const update = replace
			? window.history.replaceState
			: window.history.pushState;

		update.call(window.history, null, "", url);
		setSearch(next);
	}

	return [search, navigate] as const;
}
