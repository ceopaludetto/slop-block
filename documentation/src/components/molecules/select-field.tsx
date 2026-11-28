import type { Icon } from "~/utilities/icons";

import { createListCollection, Select } from "@ark-ui/solid/select";
import { For, Show } from "solid-js";
import { Dynamic } from "solid-js/web";
import { tv } from "tailwind-variants/lite";
import CheckIcon from "virtual:icons/reicon/check";
import ChevronDownIcon from "virtual:icons/reicon/chevron-down";

/** An option of a select. The icon is decoration before the label, which stays the accessible name. */
export type SelectOption = {
	value: string;
	label: string;
	icon?: Icon;
};

type SelectFieldProperties = {
	label: string;
	options: SelectOption[];
	value: string;
	onChange: (value: string) => void;
	/** A small trigger with the label kept for screen readers only, for a toolbar. */
	compact?: boolean;
};

const classes = tv({
	slots: {
		label: "",
		trigger: "flex cursor-pointer items-center justify-between gap-3 rounded-sm border text-left text-sm font-medium transition-colors",
		value: "flex min-w-0 items-center gap-2.5",
		valueText: "",
		icon: "shrink-0",
		indicator: "text-muted",
		positioner: "z-[60]",
		content: "max-h-72 overflow-y-auto rounded-md border border-line bg-ground p-1.5 text-sm text-ink shadow-[0_12px_32px_-12px_rgb(0_0_0/0.3)] [scrollbar-width:thin] focus-visible:outline-line-strong",
		item: "flex min-h-10 cursor-pointer items-center justify-between gap-3 rounded-sm px-2.5 data-highlighted:bg-ink/7 data-[state=checked]:font-medium data-[state=checked]:text-action",
	},
	// tailwind-variants/lite joins classes without merging them, so each variant sets the classes the other one leaves out.
	variants: {
		compact: {
			false: {
				label: "mb-2 block text-sm font-medium",
				trigger: "min-h-11 w-full border-line-strong bg-ground px-3 text-ink hover:border-ink/50",
				valueText: "",
			},
			true: {
				label: "sr-only",
				trigger: "min-h-9 border-window-line bg-window px-2.5 text-window-ink hover:border-window-muted sm:min-w-40",
				// A phone shows only the icon in the trigger, so the tabs and the select fit one bar.
				valueText: "max-sm:sr-only",
			},
		},
	},
});

/** A labelled Ark UI select for the catalog's filters and the rule page's language. The trigger shows the chosen option's icon. */
export function SelectField(properties: SelectFieldProperties) {
	const slots = classes({ compact: properties.compact ?? false });
	const collection = () => createListCollection({ items: properties.options });
	const selectedIcon = () => properties.options.find((option) => option.value === properties.value)?.icon;

	return (
		<Select.Root
			collection={collection()}
			value={[properties.value]}
			onValueChange={(event) => {
				const [value] = event.value;

				if (value !== undefined)
					properties.onChange(value);
			}}
			positioning={{ sameWidth: true }}
		>
			<Select.Label class={slots.label()}>{properties.label}</Select.Label>
			<Select.Control>
				<Select.Trigger class={slots.trigger()}>
					<span class={slots.value()}>
						<Show when={selectedIcon()}>
							{(icon) => <Dynamic component={icon()} width={16} height={16} aria-hidden="true" class={slots.icon()} />}
						</Show>
						<Select.ValueText class={slots.valueText()} />
					</span>
					<Select.Indicator class={slots.indicator()}><ChevronDownIcon width={16} height={16} aria-hidden="true" /></Select.Indicator>
				</Select.Trigger>
			</Select.Control>
			<Select.Positioner class={slots.positioner()}>
				<Select.Content class={slots.content()}>
					<For each={properties.options}>
						{(option) => (
							<Select.Item item={option} class={slots.item()}>
								<span class={slots.value()}>
									<Show when={option.icon}>
										{(icon) => <Dynamic component={icon()} width={16} height={16} aria-hidden="true" class={slots.icon()} />}
									</Show>
									<Select.ItemText>{option.label}</Select.ItemText>
								</span>
								<Select.ItemIndicator><CheckIcon width={16} height={16} aria-hidden="true" /></Select.ItemIndicator>
							</Select.Item>
						)}
					</For>
				</Select.Content>
			</Select.Positioner>
			<Select.HiddenSelect />
		</Select.Root>
	);
}
