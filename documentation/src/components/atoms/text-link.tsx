import type { HTMLArkProps } from "@ark-ui/solid/factory";

import { ark } from "@ark-ui/solid/factory";
import { Show, splitProps } from "solid-js";
import { tv } from "tailwind-variants/lite";

import ArrowRightIcon from "virtual:icons/reicon/arrow-right";

const classes = tv({
	slots: {
		root: "group/link inline-flex min-h-11 items-center gap-2 font-medium text-ink underline decoration-line-strong decoration-1 underline-offset-[6px] transition-colors hover:text-action hover:decoration-current",
		// The nudge is movement, so it only runs when the reader has not asked for reduced motion.
		arrow: "motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out motion-safe:group-hover/link:translate-x-0.5",
	},
});

type TextLinkProperties = HTMLArkProps<"a"> & {
	/** Adds an arrow after the text that moves a few pixels on hover. */
	arrow?: boolean;
};

/** An underlined link with a 44px tall target. */
export function TextLink(properties: TextLinkProperties) {
	const slots = classes();
	const [local, rest] = splitProps(properties, ["arrow", "class", "children"]);

	return (
		<ark.a class={slots.root({ class: local.class })} {...rest}>
			{local.children}
			<Show when={local.arrow}>
				<ArrowRightIcon width={16} height={16} aria-hidden="true" class={slots.arrow()} />
			</Show>
		</ark.a>
	);
}
