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

type SearchFieldProperties = {
	label: string;
	placeholder?: string;
	value: string;
	onInput: (value: string) => void;
};

/** A labelled search input with a search glyph, styled like the selects beside it. */
export function SearchField(properties: SearchFieldProperties) {
	const slots = classes();

	return (
		<div class={slots.root()}>
			<label for="rule-search" class={slots.label()}>{properties.label}</label>
			<div class={slots.control()}>
				<SearchIcon width={16} height={16} aria-hidden="true" class={slots.icon()} />
				<input
					id="rule-search"
					type="search"
					autocomplete="off"
					spellcheck={false}
					placeholder={properties.placeholder}
					value={properties.value}
					onInput={(event) => properties.onInput(event.currentTarget.value)}
					class={slots.input()}
				/>
			</div>
		</div>
	);
}
