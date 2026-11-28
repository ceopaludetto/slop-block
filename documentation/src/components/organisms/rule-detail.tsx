import type { HTMLArkProps } from "@ark-ui/solid/factory";
import type { RuleSummary, Variant } from "~/utilities/rules";
import type { JSX } from "solid-js";

import { ark } from "@ark-ui/solid/factory";
import { For, Show, splitProps } from "solid-js";
import { tv } from "tailwind-variants/lite";
import ArrowLeftIcon from "virtual:icons/reicon/arrow-left";
import ChevronRightIcon from "virtual:icons/reicon/chevron-right";
import WandIcon from "virtual:icons/reicon/wand";

import { Badge } from "~/components/atoms/badge";
import { InlineText } from "~/components/atoms/inline-text";
import { CodeWindow, CodeWindowFooter, CodeWindowHeader } from "~/components/molecules/code-window";
import { RuleVariant } from "~/components/organisms/rule-variant";
import { getSeverityIcon } from "~/utilities/icons";

const classes = tv({
	slots: {
		breadcrumb: "mb-8 flex flex-wrap items-center gap-2 text-sm text-muted",
		breadcrumbLink: "inline-flex min-h-11 items-center gap-2 font-medium text-ink transition-colors hover:text-action",
		heading: "flex flex-wrap items-center gap-x-4 gap-y-3",
		// Trimmed to the cap height and the baseline, so the badges centre on the letters, not the line box.
		name: "text-heading [overflow-wrap:anywhere] [text-box:trim-both_cap_alphabetic]",
		badges: "flex flex-wrap items-center gap-2",
		description: "mt-6 max-w-[62ch] text-lead text-muted",
		examples: "mt-10",
		ignore: "min-w-0 truncate font-mono",
		note: "mt-8 max-w-[68ch] border-l-2 border-action pl-4",
		noteTitle: "font-sans text-base font-medium tracking-normal",
		noteParagraph: "mt-1 leading-relaxed",
	},
});

type RuleDetailProperties = HTMLArkProps<"article"> & {
	rule: RuleSummary;
	variants: Variant[];
	/** The `RuleExamplesControls` island, passed by the page as the `controls` slot. */
	controls?: JSX.Element;
	/** The `CopyButton` island for the ignore comment, passed by the page as the `copy` slot. */
	copy?: JSX.Element;
};

/**
 * A rule page's article: the breadcrumb, the name with the severity of the language on show, the
 * description, the examples window and the rule's note. Every per-language part is rendered for each
 * language in an element with `data-language`, all but the first hidden.
 */
export function RuleDetail(properties: RuleDetailProperties) {
	const slots = classes();
	const [local, rest] = splitProps(properties, ["rule", "variants", "controls", "copy"]);
	const perLanguage = (index: number) => index > 0;

	return (
		<ark.article {...rest}>
			<nav aria-label="Breadcrumb" class={slots.breadcrumb()}>
				<a class={slots.breadcrumbLink()} href="/">
					<ArrowLeftIcon width={16} height={16} aria-hidden="true" />
					Rule catalog
				</a>
				<ChevronRightIcon width={14} height={14} aria-hidden="true" />
				<a class={slots.breadcrumbLink()} href={`/?category=${local.rule.category.id}`}>
					{local.rule.category.label}
				</a>
			</nav>
			<div class={slots.heading()}>
				<h1 class={slots.name()}>{local.rule.name}</h1>
				<For each={local.variants}>
					{(variant, index) => (
						<span data-language={variant.language} hidden={perLanguage(index())} class={slots.badges()}>
							<Badge tone={variant.severity.tone} icon={getSeverityIcon(variant.severity.tone)}>{variant.severity.label}</Badge>
							<Show when={variant.hasFix}>
								<Badge tone="positive" icon={WandIcon}>Automatic fix</Badge>
							</Show>
						</span>
					)}
				</For>
			</div>
			<p class={slots.description()}><InlineText text={local.rule.description} /></p>
			<div class={slots.examples()}>
				<CodeWindow>
					<Show when={local.controls}>
						<CodeWindowHeader>{local.controls}</CodeWindowHeader>
					</Show>
					<For each={local.variants}>
						{(variant, index) => <RuleVariant variant={variant} hidden={perLanguage(index())} />}
					</For>
					<CodeWindowFooter>
						<For each={local.variants}>
							{(variant, index) => (
								<code data-language={variant.language} data-ignore hidden={perLanguage(index())} class={slots.ignore()}>
									{`// ast-grep-ignore: ${variant.id}`}
								</code>
							)}
						</For>
						{local.copy}
					</CodeWindowFooter>
				</CodeWindow>
			</div>
			<For each={local.variants}>
				{(variant, index) => (
					<Show when={variant.note}>
						{(note) => (
							<section data-language={variant.language} hidden={perLanguage(index())} aria-label="How to fix" class={slots.note()}>
								<h2 class={slots.noteTitle()}>How to fix</h2>
								<For each={note().split("\n").filter((line) => line.trim() !== "")}>
									{(paragraph) => <p class={slots.noteParagraph()}><InlineText text={paragraph} /></p>}
								</For>
							</section>
						)}
					</Show>
				)}
			</For>
		</ark.article>
	);
}
