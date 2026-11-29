import type { HTMLArkProps } from "@ark-ui/solid/factory";
import type { JSX } from "solid-js";

import { ark } from "@ark-ui/solid/factory";
import { splitProps } from "solid-js";
import { tv } from "tailwind-variants/lite";

import { IconLink } from "~/components/atoms/icon-link";
import { Tooltip } from "~/components/molecules/tooltip";

import GitHubIcon from "virtual:icons/devicon/github";

const classes = tv({
	slots: {
		// Sticky with a minimum height, so the bar grows with the reader's text size instead of clipping it.
		root: "sticky top-0 z-50 border-b border-line bg-ground",
		content: "content-width flex min-h-18 items-center gap-8 py-2",
		skip: "sr-only rounded-full bg-action px-4 py-2 text-action-ink focus:not-sr-only focus:absolute focus:top-4 focus:left-4",
		brand: "flex shrink-0 items-center gap-2.5 font-display text-2xl tracking-display",
		brandMark: "inline-grid size-[1.375rem] place-items-center rounded-sm bg-action font-display text-sm leading-none text-action-ink",
		actions: "ml-auto flex items-center gap-2",
		// Devicon draws the mark in a fixed near-black, so the group takes the text colour to follow the theme.
		repositoryIcon: "[&_g]:fill-current",
	},
});

type SiteHeaderProperties = HTMLArkProps<"header"> & {
	repositoryURL: string;
	/** The ID of the main content, which the skip link jumps to. */
	mainId: string;
	/** Controls before the repository link, such as the theme toggle island, passed as the `actions` slot. */
	actions?: JSX.Element;
};

/**
 * The fixed bar at the top of every page: the skip link, the brand, the actions and the GitHub mark
 * with its tooltip. Hydrate it with `client:load` for the tooltip; islands in `actions` hydrate on their own.
 */
export function SiteHeader(properties: SiteHeaderProperties) {
	const slots = classes();
	const [local, rest] = splitProps(properties, [
		"repositoryURL",
		"mainId",
		"actions",
		"class",
	]);

	return (
		<ark.header class={slots.root({ class: local.class })} {...rest}>
			<div class={slots.content()}>
				<a class={slots.skip()} href={`#${local.mainId}`}>Skip to content</a>
				<a class={slots.brand()} href="/">
					<span aria-hidden="true" class={slots.brandMark()}>S</span>
					Slop Block
				</a>
				<div class={slots.actions()}>
					{local.actions}
					<Tooltip content="View the source on GitHub">
						{(triggerProperties) => (
							<IconLink {...triggerProperties()} href={local.repositoryURL} aria-label="View the source on GitHub">
								<GitHubIcon width={22} height={22} aria-hidden="true" class={slots.repositoryIcon()} />
							</IconLink>
						)}
					</Tooltip>
				</div>
			</div>
		</ark.header>
	);
}
