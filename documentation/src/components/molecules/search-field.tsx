import type { HTMLArkProps } from "@ark-ui/solid/factory";

import { ark } from "@ark-ui/solid/factory";
import { createUniqueId, splitProps } from "solid-js";
import { tv } from "tailwind-variants/lite";

import SearchIcon from "virtual:icons/reicon/search";

const classes = tv({
	slots: {
		root: "min-w-0",
		label: "mb-2 block text-sm font-medium",
		control: "relative",
		icon: "pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted",
		input: "min-h-11 w-full rounded-sm border border-line-strong bg-ground py-2 pr-3 pl-9 text-sm text-ink transition-colors placeholder:text-muted hover:border-ink/50 [&::-webkit-search-cancel-button]:cursor-pointer",
	},
});

type SearchFieldProperties = HTMLArkProps<"input"> & {
	label: string;
};

/**
 * A labelled search input with a search glyph, styled like the selects. Every property but `label`
 * goes to the input, which gets a generated `id` when none is given.
 */
export function SearchField(properties: SearchFieldProperties) {
	const slots = classes();
	const [local, rest] = splitProps(properties, ["label", "id", "class"]);
	const fallbackId = createUniqueId();
	const id = () => local.id ?? fallbackId;

	return (
		<div class={slots.root()}>
			<label for={id()} class={slots.label()}>{local.label}</label>
			<div class={slots.control()}>
				<SearchIcon width={16} height={16} aria-hidden="true" class={slots.icon()} />
				<ark.input
					id={id()}
					type="search"
					autocomplete="off"
					spellcheck={false}
					class={slots.input({ class: local.class })}
					{...rest}
				/>
			</div>
		</div>
	);
}
