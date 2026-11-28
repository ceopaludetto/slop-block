import type { TabsRootProps } from "@ark-ui/solid/tabs";
import type { LanguageName } from "~/utilities/rules";

import { Tabs } from "@ark-ui/solid/tabs";
import { createEffect, createSignal, For, splitProps } from "solid-js";
import { tv } from "tailwind-variants/lite";

import { SelectField } from "~/components/molecules/select-field";
import { getLanguageIcon } from "~/utilities/icons";
import { getLanguage, isLanguage } from "~/utilities/rules";
import { useRuleSearch } from "~/utilities/search";

/** The two panels of every language: the code ast-grep reports and the code it accepts. */
const panels = [
	{ id: "reported", label: "Reported" },
	{ id: "accepted", label: "Accepted" },
] as const;

type PanelName = (typeof panels)[number]["id"];

function isPanel(value: string): value is PanelName {
	return panels.some((entry) => entry.id === value);
}

/** How many reported and accepted examples a language has. */
export type ExampleCounts = Record<PanelName, number>;

const classes = tv({
	slots: {
		root: "flex w-full min-w-0 items-center justify-between gap-4 pr-2 pl-4",
		tabs: "flex gap-5 self-stretch",
		tab: "-mb-px flex cursor-pointer items-center gap-1.5 border-b-2 border-transparent text-sm font-medium text-window-muted transition-colors hover:text-window-ink data-selected:border-window-ink data-selected:text-window-ink",
		count: "font-normal text-window-muted tabular-nums",
	},
});

type RuleExamplesControlsProperties = Omit<TabsRootProps, "value" | "onValueChange" | "ids"> & {
	languages: LanguageName[];
	counts: Record<string, ExampleCounts>;
};

/**
 * The bar above a rule's examples: the Reported and Accepted tabs and the language select. The page
 * renders every language's panels as static HTML, each language in an element with `data-language` and
 * each panel with `data-panel` and the ID `<panel>-<language>`. Ark UI's tabs render only the list here and
 * point at those panels through `ids`; this island shows the chosen pair and keeps the language in
 * `?language=`. Hydrate it with `client:load`.
 */
export function RuleExamplesControls(properties: RuleExamplesControlsProperties) {
	const [local, rest] = splitProps(properties, ["languages", "counts", "class"]);
	const [search, navigate] = useRuleSearch();
	const [panel, setPanel] = createSignal<PanelName>("reported");
	const language = () => local.languages.find((name) => name === search().language) ?? local.languages[0]!;

	createEffect(() => {
		for (const element of document.querySelectorAll<HTMLElement>("[data-language]"))
			element.hidden = element.dataset.language !== language();

		for (const element of document.querySelectorAll<HTMLElement>("[data-panel]"))
			element.hidden = element.dataset.panel !== panel();
	});

	return (
		<Tabs.Root
			class={classes().root({ class: local.class })}
			{...rest}
			value={panel()}
			onValueChange={(details) => {
				if (isPanel(details.value))
					setPanel(details.value);
			}}
			// The panels stay outside the island, so the IDs match the ones the page gives them.
			ids={{
				trigger: (value) => `tab-${value}`,
				content: (value) => `${value}-${language()}`,
			}}
		>
			<Tabs.List aria-label="Examples" class={classes().tabs()}>
				<For each={panels}>
					{(entry) => (
						<Tabs.Trigger value={entry.id} class={classes().tab()}>
							{entry.label}
							<span class={classes().count()}>{local.counts[language()]?.[entry.id] ?? 0}</span>
						</Tabs.Trigger>
					)}
				</For>
			</Tabs.List>
			<SelectField
				compact
				label="Language"
				options={local.languages.map((name) => ({
					value: name,
					label: getLanguage(name).label,
					icon: getLanguageIcon(name),
				}))}
				value={language()}
				onValueChange={(value) => navigate({
					language: isLanguage(value)
						? value
						: undefined,
				})}
			/>
		</Tabs.Root>
	);
}
