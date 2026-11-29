import type { HTMLArkProps } from "@ark-ui/solid/factory";
import type { RuleSummary, Variant } from "~/utilities/rules";
import type { JSX } from "solid-js";

import { ark } from "@ark-ui/solid/factory";
import { For, Show, splitProps } from "solid-js";
import { tv } from "tailwind-variants/lite";

import { Badge } from "~/components/atoms/badge";
import { ButtonLink } from "~/components/atoms/button-link";
import { InlineText } from "~/components/atoms/inline-text";
import { CodeWindow, CodeWindowFooter, CodeWindowHeader } from "~/components/molecules/code-window";
import { RuleVariant } from "~/components/organisms/rule-variant";
import { getSeverityIcon } from "~/utilities/icons";
import { ruleHref, ruleSourceURL } from "~/utilities/rules";

import GitHubIcon from "virtual:icons/devicon/github";
import ArrowLeftIcon from "virtual:icons/reicon/arrow-left";
import ChevronRightIcon from "virtual:icons/reicon/chevron-right";
import WandIcon from "virtual:icons/reicon/wand";

const classes = tv({
	slots: {
		top: "mb-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-3",
		breadcrumbList: "flex flex-wrap items-center gap-x-2 text-sm text-muted",
		breadcrumbItem: "flex min-w-0 items-center gap-2",
		breadcrumbLink: "inline-flex min-h-11 items-center gap-2 font-medium text-ink underline-offset-4 transition-colors hover:text-action hover:underline",
		// The current page keeps a link, as the trail's last step, in a weight and colour of its own.
		breadcrumbCurrent: "inline-flex min-h-11 items-center font-mono text-muted [overflow-wrap:anywhere] underline-offset-4 hover:underline",
		heading: "flex flex-wrap items-center gap-x-4 gap-y-3",
		// Trimmed to the cap height and the baseline, so the badges centre on the letters, not the line box.
		name: "text-heading [overflow-wrap:anywhere] [text-box:trim-both_cap_alphabetic]",
		badges: "flex flex-wrap items-center gap-2",
		// Devicon draws the mark in a fixed near-black, so the group takes the text colour to follow the theme.
		sourceIcon: "[&_g]:fill-current",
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
 * A rule page's article: the breadcrumb and the link to the rule file on GitHub, the name with the severity of the language on show, the
 * description, the examples window and the rule's note. Every per-language part is rendered for each
 * language in an element with `data-language`, all but the first hidden.
 */
export function RuleDetail(properties: RuleDetailProperties) {
	const slots = classes();
	const [local, rest] = splitProps(properties, ["rule", "variants", "controls", "copy"]);
	const perLanguage = (index: number) => index > 0;

	return (
		<ark.article {...rest}>
			<div class={slots.top()}>
				<nav aria-label="Breadcrumbs">
					<ol class={slots.breadcrumbList()}>
						<li class={slots.breadcrumbItem()}>
							<a class={slots.breadcrumbLink()} href="/">
								<ArrowLeftIcon width={16} height={16} aria-hidden="true" />
								Rule catalog
							</a>
						</li>
						<li class={slots.breadcrumbItem()}>
							<ChevronRightIcon width={14} height={14} aria-hidden="true" />
							<a class={slots.breadcrumbLink()} href={`/?category=${local.rule.category.id}`}>
								{local.rule.category.label}
							</a>
						</li>
						<li class={slots.breadcrumbItem()}>
							<ChevronRightIcon width={14} height={14} aria-hidden="true" />
							<a class={slots.breadcrumbCurrent()} href={ruleHref(local.rule.name)} aria-current="page">
								{local.rule.name}
							</a>
						</li>
					</ol>
				</nav>
				<For each={local.variants}>
					{(variant, index) => (
						<ButtonLink data-language={variant.language} hidden={perLanguage(index())} href={ruleSourceURL(local.rule.name, variant.language)}>
							<GitHubIcon width={16} height={16} aria-hidden="true" class={slots.sourceIcon()} />
							View on GitHub
						</ButtonLink>
					)}
				</For>
			</div>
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
							<section data-language={variant.language} hidden={perLanguage(index())} class={slots.note()}>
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
