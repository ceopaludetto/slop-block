import type { JSX } from "solid-js";

import { Show } from "solid-js";
import { tv } from "tailwind-variants/lite";

const classes = tv({
	slots: {
		root: "flex min-w-0 flex-col overflow-hidden rounded-lg border border-window-line bg-window text-window-ink shadow-window",
		// The header's content fills its height, so the tabs draw their underline on the bottom border.
		header: "flex min-h-12 min-w-0 items-stretch border-b border-window-line bg-window-bar",
		footer: "flex min-h-11 min-w-0 items-center justify-between gap-3 border-t border-window-line bg-window-bar py-1 pr-2 pl-4 text-xs text-window-muted",
	},
});

type CodeWindowProperties = {
	header?: JSX.Element;
	footer?: JSX.Element;
	children: JSX.Element;
};

/**
 * The frame of the code examples. It sets its own background and text colours (--window-*), so
 * code stays readable on both grades. The header and footer bars render only when given.
 */
export function CodeWindow(properties: CodeWindowProperties) {
	const slots = classes();

	return (
		<figure class={slots.root()}>
			<Show when={properties.header}>
				<div class={slots.header()}>{properties.header}</div>
			</Show>
			{properties.children}
			<Show when={properties.footer}>
				<div class={slots.footer()}>{properties.footer}</div>
			</Show>
		</figure>
	);
}
