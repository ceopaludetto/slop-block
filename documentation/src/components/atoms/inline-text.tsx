import { For, Show } from "solid-js";
import { tv } from "tailwind-variants/lite";

import { splitInlineCode } from "~/utilities/rules";

const classes = tv({
	slots: {
		code: "font-mono text-[0.9em] [overflow-wrap:anywhere]",
	},
});

type InlineTextProperties = {
	text: string;
};

/** Text with Markdown-style inline code, as rule descriptions, messages and notes write it. */
export function InlineText(properties: InlineTextProperties) {
	const slots = classes();

	return (
		<For each={splitInlineCode(properties.text)}>
			{(segment) => (
				<Show when={segment.code} fallback={segment.text}>
					<code class={slots.code()}>{segment.text}</code>
				</Show>
			)}
		</For>
	);
}
