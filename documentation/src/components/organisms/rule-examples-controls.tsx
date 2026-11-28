import type { HTMLArkProps } from "@ark-ui/solid/factory";
import type { LanguageName } from "~/utilities/rules";

import { ark } from "@ark-ui/solid/factory";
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

/** How many reported and accepted examples a language has. */
export type ExampleCounts = Record<PanelName, number>;

const classes = tv({
	slots: {
		root: "flex w-full min-w-0 items-center justify-between gap-4 pr-2 pl-4",
		tabs: "flex gap-5 self-stretch",
		tab: "-mb-px flex cursor-pointer items-center gap-1.5 border-b-2 text-sm font-medium transition-colors",
		count: "font-normal text-window-muted tabular-nums",
	},
	variants: {
		selected: {
			true: { tab: "border-window-ink text-window-ink" },
			false: { tab: "border-transparent text-window-muted hover:text-window-ink" },
		},
	},
});

type RuleExamplesControlsProperties = HTMLArkProps<"div"> & {
	languages: LanguageName[];
	counts: Record<string, ExampleCounts>;
};

/**
 * The bar above a rule's examples: the Reported and Accepted tabs and the language select. The page
 * renders every language's panels, each language in an element with `data-language` and each panel
 * with `data-panel`; this island shows the chosen pair and keeps the language in `?language=`.
 * Hydrate it with `client:load`.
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

	function selectWithKeyboard(event: KeyboardEvent) {
		if (event.key !== "ArrowLeft" && event.key !== "ArrowRight")
			return;

		const next = panel() === "reported"
			? "accepted"
			: "reported";

		setPanel(next);
		document.getElementById(`tab-${next}`)?.focus();
	}

	return (
		<ark.div class={classes().root({ class: local.class })} {...rest}>
			<div role="tablist" aria-label="Examples" class={classes().tabs()} onKeyDown={selectWithKeyboard}>
				<For each={panels}>
					{(entry) => {
						const selected = () => panel() === entry.id;

						return (
							<button
								type="button"
								role="tab"
								id={`tab-${entry.id}`}
								aria-selected={selected()}
								aria-controls={`${entry.id}-${language()}`}
								tabIndex={selected()
									? 0
									: -1}
								class={classes({
									selected: selected(),
								}).tab()}
								onClick={() => setPanel(entry.id)}
							>
								{entry.label}
								<span class={classes().count()}>{local.counts[language()]?.[entry.id] ?? 0}</span>
							</button>
						);
					}}
				</For>
			</div>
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
		</ark.div>
	);
}
