import { tv } from "tailwind-variants/lite";
import GitHubIcon from "virtual:icons/devicon/github";

/** The header buttons' look, which the theme toggle shares. */
export const classes = tv({
	slots: {
		root: "inline-grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-ink transition-colors hover:text-action",
		// Devicon draws the mark in a fixed near-black, so the group takes the text colour to follow the theme.
		icon: "[&_g]:fill-current",
	},
});

type RepositoryLinkProperties = {
	href: string;
};

/** The header's link to the repository, as the GitHub mark. */
export function RepositoryLink(properties: RepositoryLinkProperties) {
	const slots = classes();

	return (
		<a href={properties.href} aria-label="Slop Block on GitHub" class={slots.root()}>
			<GitHubIcon width={22} height={22} aria-hidden="true" class={slots.icon()} />
		</a>
	);
}
