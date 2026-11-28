import type { HTMLArkProps } from "@ark-ui/solid/factory";

import { ark } from "@ark-ui/solid/factory";
import { createSignal, splitProps } from "solid-js";
import { tv } from "tailwind-variants/lite";
import CheckIcon from "virtual:icons/reicon/check";
import CopyIcon from "virtual:icons/reicon/copy";

const classes = tv({
	slots: {
		root: "inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-sm px-2 text-xs font-medium text-window-muted transition-colors hover:bg-window-line/60 hover:text-window-ink",
	},
});

type CopyButtonProperties = HTMLArkProps<"button"> & {
	/** The accessible name, such as "Copy the ignore comment". */
	"aria-label": string;
	/** A selector for the element whose text is copied; the first match outside a hidden element wins. */
	"target": string;
};

/** Copies the text of the visible element that `target` selects. Hydrate it with `client:visible`. */
export function CopyButton(properties: CopyButtonProperties) {
	const slots = classes();
	const [local, rest] = splitProps(properties, ["target", "class"]);
	const [copied, setCopied] = createSignal(false);

	async function copy() {
		const element = [
			...document.querySelectorAll<HTMLElement>(local.target),
		].find((candidate) => !candidate.closest("[hidden]"));

		if (!element)
			return;

		await navigator.clipboard.writeText(element.textContent ?? "");
		setCopied(true);
		setTimeout(setCopied, 1500, false);
	}

	return (
		<ark.button type="button" class={slots.root({ class: local.class })} onClick={() => void copy()} {...rest}>
			{copied()
				? <CheckIcon width={14} height={14} aria-hidden="true" />
				: <CopyIcon width={14} height={14} aria-hidden="true" />}
			<span aria-live="polite">
				{copied()
					? "Copied"
					: "Copy"}
			</span>
		</ark.button>
	);
}
