import type { HTMLArkProps } from "@ark-ui/solid/factory";

import { ark } from "@ark-ui/solid/factory";
import { createSignal, onCleanup, splitProps } from "solid-js";
import { tv } from "tailwind-variants/lite";

import CheckIcon from "virtual:icons/reicon/check";
import CopyIcon from "virtual:icons/reicon/copy";

const classes = tv({
	slots: {
		root: "inline-flex shrink-0 items-center gap-2",
		// The message is visible feedback and the live region, outside the button: a button's children are presentational.
		status: "text-xs text-window-muted",
		button: "inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-sm px-2 text-xs font-medium text-window-muted transition-colors hover:bg-window-line/60 hover:text-window-ink",
		subject: "sr-only",
	},
});

const feedbackDuration = 2000;

type CopyButtonProperties = HTMLArkProps<"button"> & {
	/** A selector for the element whose text is copied; the first match outside a hidden element wins. */
	target: string;
	/** What is copied, read after the visible "Copy" by screen readers, such as "the ignore comment". */
	subject: string;
};

/**
 * Copies the text of the visible element that `target` selects and reports "Copied" or "Copy failed"
 * beside the button. Every other property goes to the button. Hydrate it with `client:visible`.
 */
export function CopyButton(properties: CopyButtonProperties) {
	const slots = classes();
	const [local, rest] = splitProps(properties, ["target", "subject", "class"]);
	const [message, setMessage] = createSignal("");
	let timer: ReturnType<typeof setTimeout> | undefined;

	onCleanup(() => clearTimeout(timer));

	function report(text: string) {
		clearTimeout(timer);
		setMessage(text);
		timer = setTimeout(setMessage, feedbackDuration, "");
	}

	async function copy() {
		const element = [
			...document.querySelectorAll<HTMLElement>(local.target),
		].find((candidate) => !candidate.closest("[hidden]"));

		if (!element)
			return;

		try {
			await navigator.clipboard.writeText((element.textContent ?? "").trim());
			report("Copied");
		} catch {
			report("Copy failed");
		}
	}

	return (
		<span class={slots.root()}>
			<span role="status" class={slots.status()}>{message()}</span>
			<ark.button type="button" class={slots.button({ class: local.class })} onClick={() => void copy()} {...rest}>
				{message() === "Copied"
					? <CheckIcon width={14} height={14} aria-hidden="true" />
					: <CopyIcon width={14} height={14} aria-hidden="true" />}
				Copy
				<span class={slots.subject()}>
					{" "}
					{local.subject}
				</span>
			</ark.button>
		</span>
	);
}
