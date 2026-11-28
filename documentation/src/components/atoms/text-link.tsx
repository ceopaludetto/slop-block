import type { JSX } from "solid-js";

import { tv } from "tailwind-variants/lite";
import ArrowRightIcon from "virtual:icons/reicon/arrow-right";

/** The underlined link, for anchors that need the same look without the arrow. */
export const classes = tv({
	slots: {
		root: "group/link inline-flex min-h-11 items-center gap-2 font-medium text-ink underline decoration-line-strong decoration-1 underline-offset-[6px] transition-colors hover:text-action hover:decoration-current",
		arrow: "transition-transform duration-200 ease-out group-hover/link:translate-x-0.5",
	},
});

type TextLinkProperties = {
	href: string;
	children: JSX.Element;
};

/** An underlined link with an arrow that moves a few pixels on hover. */
export function TextLink(properties: TextLinkProperties) {
	const slots = classes();

	return (
		<a href={properties.href} class={slots.root()}>
			{properties.children}
			<ArrowRightIcon width={16} height={16} aria-hidden="true" class={slots.arrow()} />
		</a>
	);
}
