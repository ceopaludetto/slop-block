import type { HTMLArkProps } from "@ark-ui/solid/factory";

import { ark } from "@ark-ui/solid/factory";
import { splitProps } from "solid-js";
import { tv } from "tailwind-variants/lite";

/** The round 44px target of a button or link that shows only an icon. */
export const classes = tv({
	slots: {
		root: "inline-grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-ink transition-colors hover:text-action",
	},
});

type IconButtonProperties = HTMLArkProps<"button"> & {
	/** The accessible name, which the icon alone does not give. Visually hidden text in the children works too. */
	"aria-label"?: string;
};

/** A button that shows only an icon, passed as its children. */
export function IconButton(properties: IconButtonProperties) {
	const slots = classes();
	const [local, rest] = splitProps(properties, ["class"]);

	return <ark.button type="button" class={slots.root({ class: local.class })} {...rest} />;
}
