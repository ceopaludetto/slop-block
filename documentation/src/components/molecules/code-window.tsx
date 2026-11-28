import type { HTMLArkProps } from "@ark-ui/solid/factory";

import { ark } from "@ark-ui/solid/factory";
import { splitProps } from "solid-js";
import { tv } from "tailwind-variants/lite";

const classes = tv({
	slots: {
		root: "flex min-w-0 flex-col overflow-hidden rounded-lg border border-window-line bg-window text-window-ink shadow-window",
		// The header's content fills its height, so tabs inside it draw their underline on the bottom border.
		header: "flex min-h-12 min-w-0 items-stretch border-b border-window-line bg-window-bar",
		footer: "flex min-h-11 min-w-0 items-center justify-between gap-3 border-t border-window-line bg-window-bar py-1 pr-2 pl-4 text-xs text-window-muted",
	},
});

type CodeWindowProperties = HTMLArkProps<"figure">;

type CodeWindowHeaderProperties = HTMLArkProps<"div">;

type CodeWindowFooterProperties = HTMLArkProps<"div">;

/**
 * A frame for code. It sets its own background and text colours (--window-*), so code stays readable
 * on both grades. Put `CodeWindowHeader` and `CodeWindowFooter` around the code for its bars.
 */
export function CodeWindow(properties: CodeWindowProperties) {
	const [local, rest] = splitProps(properties, ["class"]);

	return <ark.figure class={classes().root({ class: local.class })} {...rest} />;
}

/** The bar above a code window's content, for tabs and controls. */
export function CodeWindowHeader(properties: CodeWindowHeaderProperties) {
	const [local, rest] = splitProps(properties, ["class"]);

	return <ark.div class={classes().header({ class: local.class })} {...rest} />;
}

/** The bar below a code window's content, in small muted text. */
export function CodeWindowFooter(properties: CodeWindowFooterProperties) {
	const [local, rest] = splitProps(properties, ["class"]);

	return <ark.div class={classes().footer({ class: local.class })} {...rest} />;
}
