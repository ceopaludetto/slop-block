import type { SelectOption } from "~/components/molecules/select-field";
import type { Category, RuleSummary, Severity } from "~/utilities/rules";

import { createEffect, createMemo, createSignal, For, on, onCleanup, Show } from "solid-js";
import { tv } from "tailwind-variants/lite";

import { Badge } from "~/components/atoms/badge";
import { IconLabel } from "~/components/atoms/icon-label";
import { InlineText } from "~/components/atoms/inline-text";
import { TextLink } from "~/components/atoms/text-link";
import { LanguageList } from "~/components/molecules/language-list";
import { SearchField } from "~/components/molecules/search-field";
import { SelectField } from "~/components/molecules/select-field";
import { getCategoryIcon, getLanguageIcon, getSeverityIcon } from "~/utilities/icons";
import { isLanguage, languages, ruleHref } from "~/utilities/rules";
import { isEntry, useRuleSearch } from "~/utilities/search";

import BellIcon from "virtual:icons/reicon/bell";
import ChevronRightIcon from "virtual:icons/reicon/chevron-right";
import CodeIcon from "virtual:icons/reicon/code";
import GridIcon from "virtual:icons/reicon/grid";
import WandIcon from "virtual:icons/reicon/wand";

const languageOptions: SelectOption[] = [
	{ value: "all", label: "All languages", icon: CodeIcon },
	...languages.map((language) => ({
		value: language.name,
		label: language.label,
		icon: getLanguageIcon(language.name),
	})),
];

const announcementDelay = 600;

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
		// The rule name is the entry's only link; its ::after covers the entry, so the whole row is clickable
		// while the link's name stays the rule name. The entry draws the link's focus ring.
		// A phone shows two columns, the entry and the chevron; from 640px the category and languages take a column between them.
		item: "group relative grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 border-b border-line py-5 outline-offset-2 outline-action has-[a:focus-visible]:outline-2 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center",
		summary: "min-w-0",
		heading: "flex flex-wrap items-center gap-x-3 gap-y-1.5",
		name: "font-mono text-xl font-medium tracking-normal [overflow-wrap:anywhere] group-hover:underline group-hover:underline-offset-4",
		link: "after:absolute after:inset-0 focus-visible:outline-none",
		description: "mt-2 max-w-[62ch] leading-normal",
		// The badges sit beside the name from 640px and join the meta line on a phone.
		headingBadges: "hidden items-center gap-1.5 sm:flex",
		meta: "mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm sm:hidden",
		badges: "flex items-center gap-1.5",
		// From 1024px category and languages sit side by side in fixed widths, so they line up from row to row.
		details: "hidden text-sm sm:grid sm:justify-items-end sm:gap-1.5 lg:grid-cols-[9.5rem_5.5rem] lg:items-center lg:justify-items-start lg:gap-4",
		category: "font-medium text-muted",
		// The nudge is movement, so it only runs when the reader has not asked for reduced motion.
		chevron: "mt-1 text-muted motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 sm:mt-0",
		announcement: "sr-only",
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

	// The count changes on every keystroke, so screen readers hear it once typing pauses.
	const [announcement, setAnnouncement] = createSignal("");

	createEffect(on(() => rules().length, (count) => {
		const timer = setTimeout(setAnnouncement, announcementDelay, `${count} of ${properties.rules.length} rules`);

		onCleanup(() => clearTimeout(timer));
	}, { defer: true }));

	return (
		<>
			<search class={slots.filters()}>
				<div class={slots.search()}>
					<SearchField
						label="Search"
						placeholder="Rule name, description or category"
						value={search().query ?? ""}
						onInput={(event) => navigate({
							...search(),
							query: event.currentTarget.value || undefined,
						}, true)}
					/>
				</div>
				<SelectField
					label="Category"
					options={categoryOptions()}
					value={search().category ?? "all"}
					onValueChange={(value) => navigate({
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
					onValueChange={(value) => navigate({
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
					onValueChange={(value) => navigate({
						...search(),
						severity: isEntry(value, properties.severities)
							? value
							: undefined,
					})}
				/>
			</search>
			<div class={slots.status()}>
				<p class={slots.count()}>
					{rules().length}
					{" "}
					of
					{" "}
					{properties.rules.length}
					{" "}
					rules
				</p>
				<p role="status" class={slots.announcement()}>{announcement()}</p>
				<Show when={search().query || search().category || search().language || search().severity}>
					<TextLink
						href="/"
						class={slots.clear()}
						onClick={(event) => {
							event.preventDefault();
							navigate({});
						}}
					>
						Clear the filters
					</TextLink>
				</Show>
			</div>
			<Show when={rules().length > 0} fallback={<p class={slots.empty()}>No rule matches. Change the search or pick another category, language or severity.</p>}>
				<ul aria-label="Matching rules" class={slots.list()}>
					<For each={rules()}>
						{(rule) => {
							const badges = () => (
								<span class={slots.badges()}>
									<For each={rule.severities}>
										{(severity) => <Badge tone={severity.tone} icon={getSeverityIcon(severity.tone)} size="small">{severity.label}</Badge>}
									</For>
									<Show when={rule.fixable}>
										<Badge tone="positive" icon={WandIcon} size="small">Automatic fix</Badge>
									</Show>
								</span>
							);
							const category = () => <IconLabel icon={getCategoryIcon(rule.category.id)} class={slots.category()}>{rule.category.label}</IconLabel>;
							const languages = () => <LanguageList languages={rule.languages} />;

							// The badges, category and languages render twice, once per layout; CSS shows one, and display: none keeps the other from screen readers.
							return (
								<li class={slots.item()}>
									<div class={slots.summary()}>
										<div class={slots.heading()}>
											<h2 class={slots.name()}>
												<a href={ruleHref(rule.name, search().language)} class={slots.link()}>{rule.name}</a>
											</h2>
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
								</li>
							);
						}}
					</For>
				</ul>
			</Show>
		</>
	);
}
