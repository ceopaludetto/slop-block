import type { HTMLArkProps } from "@ark-ui/solid/factory";
import type { Icon } from "~/utilities/icons";

import { ark } from "@ark-ui/solid/factory";
import { splitProps } from "solid-js";
import { Dynamic } from "solid-js/web";
import { tv } from "tailwind-variants/lite";

const classes = tv({
	slots: {
		root: "inline-flex items-center gap-1.5",
		icon: "shrink-0",
	},
});

type IconLabelProperties = HTMLArkProps<"span"> & {
	/** Decoration before the text, hidden from assistive technology. */
	icon: Icon;
};

/** Text with a 16px icon before it, such as a rule's category. */
export function IconLabel(properties: IconLabelProperties) {
	const slots = classes();
	const [local, rest] = splitProps(properties, ["icon", "class", "children"]);

	return (
		<ark.span class={slots.root({ class: local.class })} {...rest}>
			<Dynamic component={local.icon} width={16} height={16} aria-hidden="true" class={slots.icon()} />
			{local.children}
		</ark.span>
	);
}
