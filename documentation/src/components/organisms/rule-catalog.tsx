import type { SelectOption } from "~/components/molecules/select-field";
import type { Category, RuleSummary, Severity } from "~/utilities/rules";

import { createMemo, For, Show } from "solid-js";
import { Dynamic } from "solid-js/web";
import { tv } from "tailwind-variants/lite";
import BellIcon from "virtual:icons/reicon/bell";
import ChevronRightIcon from "virtual:icons/reicon/chevron-right";
import CodeIcon from "virtual:icons/reicon/code";
import GridIcon from "virtual:icons/reicon/grid";

import { FixLabel } from "~/components/atoms/fix-label";
import { InlineText } from "~/components/atoms/inline-text";
import { SeverityLabel } from "~/components/atoms/severity-label";
import { classes as textLinkClasses } from "~/components/atoms/text-link";
import { SearchField } from "~/components/molecules/search-field";
import { SelectField } from "~/components/molecules/select-field";
import { getCategoryIcon, getLanguageIcon, getSeverityIcon } from "~/utilities/icons";
import { getLanguage, isLanguage, languages, ruleHref } from "~/utilities/rules";
import { isEntry, useRuleSearch } from "~/utilities/search";

const languageOptions: SelectOption[] = [
	{ value: "all", label: "All languages", icon: CodeIcon },
	...languages.map((language) => ({
		value: language.name,
		label: language.label,
		icon: getLanguageIcon(language.name),
	})),
];

const classes = tv({
	slots: {
		// One row from 1280px; below, the search takes its own row above the three selects.
		filters: "mt-12 grid gap-4 sm:grid-cols-3 xl:grid-cols-[minmax(0,1fr)_13rem_13rem_13rem] xl:items-end",
		search: "sm:col-span-3 xl:col-span-1",
		// As tall as the clear link's tap target, so the row keeps its height when the link appears.
		status: "mt-12 mb-1 flex min-h-11 items-center justify-between gap-4 text-sm",
		count: "text-muted tabular-nums",
		clear: "text-sm",
		empty: "border-t border-line py-5 text-muted",
		list: "border-t border-line",
		item: "border-b border-line",
		// A phone shows two columns, the entry and the chevron; from 640px the category and languages take a column between them.
		link: "group grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 py-5 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center",
		summary: "min-w-0",
		heading: "flex flex-wrap items-center gap-x-3 gap-y-1.5",
		name: "font-mono text-xl font-medium tracking-normal [overflow-wrap:anywhere] group-hover:underline group-hover:underline-offset-4",
		description: "mt-2 max-w-[62ch] leading-normal",
		// The badges sit beside the name from 640px and join the meta line on a phone.
		headingBadges: "hidden items-center gap-1.5 sm:flex",
		meta: "mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm sm:hidden",
		badges: "flex items-center gap-1.5",
		// From 1024px category and languages sit side by side in fixed widths, so they line up from row to row.
		details: "hidden text-sm sm:grid sm:justify-items-end sm:gap-1.5 lg:grid-cols-[9.5rem_5.5rem] lg:items-center lg:justify-items-start lg:gap-4",
		category: "inline-flex items-center gap-1.5 font-medium text-muted",
		languages: "flex items-center gap-2",
		language: "inline-flex",
		languageLabel: "sr-only",
		chevron: "mt-1 text-muted transition-transform group-hover:translate-x-0.5 sm:mt-0",
	},
});

type RuleCatalogProperties = {
	rules: RuleSummary[];
	/** Every category, in the order of the category filter. */
	categories: Category[];
	/** Every severity, in the order of the severity filter. */
	severities: Severity[];
};

/** Whether every word of `query` appears in the rule's name, description or category, ignoring case. */
function matchesQuery(rule: RuleSummary, query: string | undefined): boolean {
	const words = query?.toLowerCase().split(/\s+/).filter((word) => word !== "") ?? [];
	const text = `${rule.name} ${rule.description} ${rule.category.label}`.toLowerCase();

	return words.every((word) => text.includes(word));
}

/**
 * The catalog's search field and filters, the match count and the list of matching rules. The
 * search lives in `?q=` and the filters in `?category=`, `?language=` and `?severity=`; changing one filters the
 * list without loading a page. Rule links carry the language filter, so a rule page opens on that
 * language. Hydrate it with `client:load`.
 */
export function RuleCatalog(properties: RuleCatalogProperties) {
	const slots = classes();
	const [search, navigate] = useRuleSearch(() => properties);
	const categoryOptions = (): SelectOption[] => [
		{ value: "all", label: "All categories", icon: GridIcon },
		...properties.categories.map((category) => ({
			value: category.id,
			label: category.label,
			icon: getCategoryIcon(category.id),
		})),
	];
	const severityOptions = (): SelectOption[] => [
		{ value: "all", label: "All severities", icon: BellIcon },
		...properties.severities.map((severity) => ({
			value: severity.id,
			label: severity.label,
			icon: getSeverityIcon(severity.tone),
		})),
	];
	const rules = createMemo(() => properties.rules.filter((rule) => {
		const { query, category, language, severity } = search();

		return matchesQuery(rule, query)
			&& (!category || rule.category.id === category)
			&& (!language || rule.languages.includes(language))
			&& (!severity || rule.severities.some(({ id }) => id === severity));
	}));

	return (
		<>
			<div class={slots.filters()}>
				<div class={slots.search()}>
					<SearchField
						label="Search"
						placeholder="Rule name, description or category"
						value={search().query ?? ""}
						onInput={(value) => navigate({
							...search(),
							query: value || undefined,
						}, true)}
					/>
				</div>
				<SelectField
					label="Category"
					options={categoryOptions()}
					value={search().category ?? "all"}
					onChange={(value) => navigate({
						...search(),
						category: isEntry(value, properties.categories)
							? value
							: undefined,
					})}
				/>
				<SelectField
					label="Language"
					options={languageOptions}
					value={search().language ?? "all"}
					onChange={(value) => navigate({
						...search(),
						language: isLanguage(value)
							? value
							: undefined,
					})}
				/>
				<SelectField
					label="Severity"
					options={severityOptions()}
					value={search().severity ?? "all"}
					onChange={(value) => navigate({
						...search(),
						severity: isEntry(value, properties.severities)
							? value
							: undefined,
					})}
				/>
			</div>
			<div class={slots.status()}>
				<p role="status" aria-live="polite" class={slots.count()}>
					{rules().length}
					{" "}
					of
					{" "}
					{properties.rules.length}
					{" "}
					rules
				</p>
				<Show when={search().query || search().category || search().language || search().severity}>
					<a
						href="/"
						class={textLinkClasses().root({
							class: slots.clear(),
						})}
						onClick={(event) => {
							event.preventDefault();
							navigate({});
						}}
					>
						Clear the filters
					</a>
				</Show>
			</div>
			<Show when={rules().length > 0} fallback={<p class={slots.empty()}>No rule matches. Change the search or pick another category or language.</p>}>
				<ul aria-label="Matching rules" class={slots.list()}>
					<For each={rules()}>
						{(rule) => {
							const badges = () => (
								<span class={slots.badges()}>
									<For each={rule.severities}>{(severity) => <SeverityLabel severity={severity} size="small" />}</For>
									<Show when={rule.fixable}><FixLabel size="small" /></Show>
								</span>
							);
							const category = () => (
								<span class={slots.category()}>
									<Dynamic component={getCategoryIcon(rule.category.id)} width={16} height={16} aria-hidden="true" />
									{rule.category.label}
								</span>
							);
							const languages = () => (
								<ul aria-label="Languages" class={slots.languages()}>
									<For each={rule.languages}>
										{(name) => (
											<li class={slots.language()} title={getLanguage(name).label}>
												<Dynamic component={getLanguageIcon(name)} width={16} height={16} aria-hidden="true" />
												<span class={slots.languageLabel()}>{getLanguage(name).label}</span>
											</li>
										)}
									</For>
								</ul>
							);

							// The badges, category and languages render twice, once per layout; CSS shows one, and display: none keeps the other from screen readers.
							return (
								<li class={slots.item()}>
									<a href={ruleHref(rule.name, search().language)} class={slots.link()}>
										<div class={slots.summary()}>
											<div class={slots.heading()}>
												<h2 class={slots.name()}>{rule.name}</h2>
												<div class={slots.headingBadges()}>{badges()}</div>
											</div>
											<p class={slots.description()}><InlineText text={rule.description} /></p>
											<div class={slots.meta()}>
												{badges()}
												{category()}
												{languages()}
											</div>
										</div>
										<div class={slots.details()}>
											{category()}
											{languages()}
										</div>
										<ChevronRightIcon width={17} height={17} aria-hidden="true" class={slots.chevron()} />
									</a>
								</li>
							);
						}}
					</For>
				</ul>
			</Show>
		</>
	);
}
