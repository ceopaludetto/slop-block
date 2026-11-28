import type { Category, LanguageName } from "~/utilities/rules";
import type { Accessor } from "solid-js";

import { createSignal, onCleanup, onMount } from "solid-js";

import { isLanguage } from "~/utilities/rules";

/** The filters kept in the `q`, `category` and `language` query parameters. `category` is a category ID. */
export type RuleSearch = { query?: string; category?: string; language?: LanguageName };

/** Whether `value` is the ID of one of `categories`. */
export function isCategory(value: unknown, categories: readonly Category[]): value is string {
	return categories.some((category) => category.id === value);
}

function readRuleSearch(search: URLSearchParams, categories: readonly Category[]): RuleSearch {
	const query = search.get("q");
	const category = search.get("category");
	const language = search.get("language");

	return {
		query: query?.trim() || undefined,
		category: isCategory(category, categories)
			? category
			: undefined,
		language: isLanguage(language)
			? language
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

	const query = parameters.toString();

	return query
		? `${path}?${query}`
		: path;
}

/**
 * The filters in the page's query string, for islands. A static page is rendered without query
 * parameters, so the filters are empty until the island mounts, which keeps hydration in step with
 * that HTML. `navigate` pushes a history entry, and the back button restores the filters; with
 * `replace` it rewrites the current one instead, as typing in the search field does. A
 * `?category=` that names none of `categories` is dropped; the rule page passes none.
 */
export function useRuleSearch(categories: Accessor<readonly Category[]> = () => []) {
	const [search, setSearch] = createSignal<RuleSearch>({});

	onMount(() => {
		const read = () => setSearch(readRuleSearch(new URLSearchParams(window.location.search), categories()));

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
