import type { HTMLArkProps } from "@ark-ui/solid/factory";

import { ark } from "@ark-ui/solid/factory";
import { splitProps } from "solid-js";

import { classes as iconButtonClasses } from "~/components/atoms/icon-button";

type IconLinkProperties = HTMLArkProps<"a"> & {
	/** The accessible name, which the icon alone does not give. Visually hidden text in the children works too. */
	"aria-label"?: string;
};

/** A link that shows only an icon, passed as its children, with the look of an icon button. */
export function IconLink(properties: IconLinkProperties) {
	const slots = iconButtonClasses();
	const [local, rest] = splitProps(properties, ["class"]);

	return <ark.a class={slots.root({ class: local.class })} {...rest} />;
}
