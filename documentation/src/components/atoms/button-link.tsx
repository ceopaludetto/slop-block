import type { HTMLArkProps } from "@ark-ui/solid/factory";

import { ark } from "@ark-ui/solid/factory";
import { splitProps } from "solid-js";
import { tv } from "tailwind-variants/lite";

const classes = tv({
	slots: {
		root: "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-sm border border-line-strong bg-ground px-3.5 text-sm font-medium text-ink transition-colors hover:border-ink/50",
	},
});

type ButtonLinkProperties = HTMLArkProps<"a">;

/** A link with the outline of a button, for an action that leaves the page. Icons go in its children. */
export function ButtonLink(properties: ButtonLinkProperties) {
	const slots = classes();
	const [local, rest] = splitProps(properties, ["class"]);

	return <ark.a class={slots.root({ class: local.class })} {...rest} />;
}
