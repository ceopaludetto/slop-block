import type { RuleSummary, Variant } from "~/utilities/rules";
import type { JSX } from "solid-js";

import { For, Show } from "solid-js";
import { tv } from "tailwind-variants/lite";
import ArrowLeftIcon from "virtual:icons/reicon/arrow-left";
import ChevronRightIcon from "virtual:icons/reicon/chevron-right";
import WandIcon from "virtual:icons/reicon/wand";

import { InlineText } from "~/components/atoms/inline-text";
import { SeverityLabel } from "~/components/atoms/severity-label";
import { CodeWindow } from "~/components/molecules/code-window";
import { RuleVariant } from "~/components/organisms/rule-variant";

const classes = tv({
	slots: {
		breadcrumb: "mb-8 flex flex-wrap items-center gap-2 text-sm text-muted",
		breadcrumbLink: "inline-flex min-h-11 items-center gap-2 font-medium text-ink transition-colors hover:text-action",
		heading: "flex flex-wrap items-center gap-x-4 gap-y-3",
		// Trimmed to the cap height and the baseline, so the badges centre on the letters, not the line box.
		name: "text-heading [overflow-wrap:anywhere] [text-box:trim-both_cap_alphabetic]",
		badges: "flex flex-wrap items-center gap-2",
		fix: "inline-flex items-center gap-1.5 rounded-full border border-positive/30 bg-positive-tint py-0.5 pr-2.5 pl-2 text-sm font-medium text-positive",
		description: "mt-6 max-w-[62ch] text-lead text-muted",
		examples: "mt-10",
		ignore: "min-w-0 truncate font-mono",
		note: "mt-8 max-w-[68ch] border-l-2 border-action pl-4",
		noteTitle: "font-sans text-base font-medium tracking-normal",
		noteParagraph: "mt-1 leading-relaxed",
	},
});

type RuleDetailProperties = {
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
	const perLanguage = (index: number) => index > 0;

	return (
		<article>
			<nav aria-label="Breadcrumb" class={slots.breadcrumb()}>
				<a class={slots.breadcrumbLink()} href="/">
					<ArrowLeftIcon width={16} height={16} aria-hidden="true" />
					Rule catalog
				</a>
				<ChevronRightIcon width={14} height={14} aria-hidden="true" />
				<a class={slots.breadcrumbLink()} href={`/?category=${properties.rule.category.id}`}>
					{properties.rule.category.label}
				</a>
			</nav>
			<div class={slots.heading()}>
				<h1 class={slots.name()}>{properties.rule.name}</h1>
				<For each={properties.variants}>
					{(variant, index) => (
						<span data-language={variant.language} hidden={perLanguage(index())} class={slots.badges()}>
							<SeverityLabel severity={variant.severity} />
							<Show when={variant.hasFix}>
								<span class={slots.fix()}>
									<WandIcon width={14} height={14} aria-hidden="true" />
									Automatic fix
								</span>
							</Show>
						</span>
					)}
				</For>
			</div>
			<p class={slots.description()}><InlineText text={properties.rule.description} /></p>
			<div class={slots.examples()}>
				<CodeWindow
					header={properties.controls}
					footer={(
						<>
							<For each={properties.variants}>
								{(variant, index) => (
									<code data-language={variant.language} data-ignore hidden={perLanguage(index())} class={slots.ignore()}>
										{`// ast-grep-ignore: ${variant.id}`}
									</code>
								)}
							</For>
							{properties.copy}
						</>
					)}
				>
					<For each={properties.variants}>
						{(variant, index) => <RuleVariant variant={variant} hidden={perLanguage(index())} />}
					</For>
				</CodeWindow>
			</div>
			<For each={properties.variants}>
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
		</article>
	);
}
