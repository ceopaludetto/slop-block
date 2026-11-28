import type { TooltipRootProps, TooltipTriggerProps } from "@ark-ui/solid/tooltip";
import type { JSX } from "solid-js";

import { Tooltip as ArkTooltip } from "@ark-ui/solid/tooltip";
import { splitProps } from "solid-js";
import { tv } from "tailwind-variants/lite";

const classes = tv({
	slots: {
		positioner: "z-[60]",
		content: "rounded-sm bg-ink px-2 py-1 text-xs font-medium text-ground shadow-[0_4px_12px_-4px_rgb(0_0_0/0.3)]",
	},
});

type TooltipProperties = Omit<TooltipRootProps, "children"> & {
	/**
	 * The text shown on hover and focus. Make it the trigger's accessible name, as an icon button's
	 * tooltip usually is, so screen readers do not read it twice.
	 */
	content: JSX.Element;
	/** Renders the trigger with the properties it is given, as Ark UI's `asChild` does. */
	children: NonNullable<TooltipTriggerProps["asChild"]>;
};

/**
 * An Ark UI tooltip under its trigger. It stays open while the pointer moves onto it and closes on
 * Escape (WCAG 1.4.13). Every other property goes to `Tooltip.Root`. A tooltip only opens in a hydrated island.
 */
export function Tooltip(properties: TooltipProperties) {
	const slots = classes();
	const [local, rest] = splitProps(properties, ["content", "children"]);

	return (
		<ArkTooltip.Root interactive openDelay={300} closeDelay={100} positioning={{ placement: "bottom" }} {...rest}>
			<ArkTooltip.Trigger asChild={local.children} />
			<ArkTooltip.Positioner class={slots.positioner()}>
				<ArkTooltip.Content class={slots.content()}>{local.content}</ArkTooltip.Content>
			</ArkTooltip.Positioner>
		</ArkTooltip.Root>
	);
}
