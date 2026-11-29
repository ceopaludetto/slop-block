import { onCleanup, onMount } from "solid-js";
import { tv } from "tailwind-variants/lite";

import { IconButton } from "~/components/atoms/icon-button";
import { Tooltip } from "~/components/molecules/tooltip";
import { followStoredColorScheme, toggleColorScheme } from "~/utilities/theme";

import MoonIcon from "virtual:icons/reicon/moon";
import SunIcon from "virtual:icons/reicon/sun";

const classes = tv({
	slots: {
		// The markup holds both actions; CSS shows the one for the scheme on screen, so the toggle
		// stays right when the system scheme changes, with or without script.
		toDark: "inline-flex dark:hidden",
		toLight: "hidden dark:inline-flex",
		label: "sr-only",
	},
});

/**
 * Switches to the colour scheme opposite the one on screen, with a tooltip that names the action.
 * The page follows the system's scheme until the toggle pins the other one (src/utilities/theme.ts).
 * Hydrate it with `client:load`.
 */
export function ThemeToggle() {
	const slots = classes();

	onMount(() => onCleanup(followStoredColorScheme()));

	return (
		<Tooltip
			content={(
				<>
					<span class={slots.toDark()}>Switch to the dark theme</span>
					<span class={slots.toLight()}>Switch to the light theme</span>
				</>
			)}
		>
			{(triggerProperties) => (
				<IconButton {...triggerProperties({ onClick: toggleColorScheme })}>
					<span class={slots.toDark()}>
						<MoonIcon width={18} height={18} aria-hidden="true" />
						<span class={slots.label()}>Switch to the dark theme</span>
					</span>
					<span class={slots.toLight()}>
						<SunIcon width={18} height={18} aria-hidden="true" />
						<span class={slots.label()}>Switch to the light theme</span>
					</span>
				</IconButton>
			)}
		</Tooltip>
	);
}
