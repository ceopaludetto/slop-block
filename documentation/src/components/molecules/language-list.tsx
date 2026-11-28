import type { HTMLArkProps } from "@ark-ui/solid/factory";
import type { LanguageName } from "~/utilities/rules";

import { ark } from "@ark-ui/solid/factory";
import { For, splitProps } from "solid-js";
import { Dynamic } from "solid-js/web";
import { tv } from "tailwind-variants/lite";

import { getLanguageIcon } from "~/utilities/icons";
import { getLanguage } from "~/utilities/rules";

const classes = tv({
	slots: {
		root: "flex items-center gap-2",
		item: "inline-flex",
		label: "sr-only",
	},
});

type LanguageListProperties = HTMLArkProps<"ul"> & {
	languages: LanguageName[];
};

/** Languages as their 16px logos, each named for screen readers and in a tooltip. */
export function LanguageList(properties: LanguageListProperties) {
	const slots = classes();
	const [local, rest] = splitProps(properties, ["languages", "class"]);

	return (
		<ark.ul aria-label="Languages" class={slots.root({ class: local.class })} {...rest}>
			<For each={local.languages}>
				{(name) => (
					<li class={slots.item()} title={getLanguage(name).label}>
						<Dynamic component={getLanguageIcon(name)} width={16} height={16} aria-hidden="true" />
						<span class={slots.label()}>{getLanguage(name).label}</span>
					</li>
				)}
			</For>
		</ark.ul>
	);
}
