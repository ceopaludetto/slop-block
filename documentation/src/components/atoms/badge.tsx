import type { HTMLArkProps } from "@ark-ui/solid/factory";
import type { Icon } from "~/utilities/icons";

import { ark } from "@ark-ui/solid/factory";
import { Show, splitProps } from "solid-js";
import { Dynamic } from "solid-js/web";
import { tv } from "tailwind-variants/lite";

const classes = tv({
	slots: {
		root: "inline-flex items-center gap-1.5 rounded-full border font-medium",
		icon: "shrink-0",
	},
	// tailwind-variants/lite joins classes without merging them, so each size sets its own padding and text.
	variants: {
		tone: {
			danger: { root: "border-danger/30 bg-danger-tint text-danger" },
			caution: { root: "border-caution/30 bg-caution-tint text-caution" },
			information: { root: "border-information/30 bg-information-tint text-information" },
			positive: { root: "border-positive/30 bg-positive-tint text-positive" },
		},
		size: {
			medium: { root: "py-0.5 pr-2.5 pl-2 text-sm" },
			small: { root: "py-px pr-2 pl-1.5 text-xs" },
		},
	},
});

const iconSizes = { medium: 14, small: 12 } as const;

/** The colour of a badge, from the tone tokens in styles.css. */
export type BadgeTone = "danger" | "caution" | "information" | "positive";

type BadgeProperties = HTMLArkProps<"span"> & {
	tone: BadgeTone;
	size?: "medium" | "small";
	/** Decoration before the text, hidden from assistive technology. */
	icon?: Icon;
};

/** A rounded label in the colour of its tone, such as a rule's severity or its automatic fix. */
export function Badge(properties: BadgeProperties) {
	const [local, rest] = splitProps(properties, [
		"tone",
		"size",
		"icon",
		"class",
		"children",
	]);
	const size = () => local.size ?? "medium";
	const slots = () => classes({
		tone: local.tone,
		size: size(),
	});

	return (
		<ark.span class={slots().root({ class: local.class })} {...rest}>
			<Show when={local.icon}>
				{(icon) => <Dynamic component={icon()} width={iconSizes[size()]} height={iconSizes[size()]} aria-hidden="true" class={slots().icon()} />}
			</Show>
			{local.children}
		</ark.span>
	);
}
