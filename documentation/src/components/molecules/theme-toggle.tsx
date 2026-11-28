import { createSignal, onMount, Show } from "solid-js";
import MoonIcon from "virtual:icons/reicon/moon";
import SunIcon from "virtual:icons/reicon/sun";

import { IconButton } from "~/components/atoms/icon-button";
import { Tooltip } from "~/components/molecules/tooltip";
import { storeTheme } from "~/utilities/theme";

/**
 * A pressed toggle for the dark grade, with a tooltip that names the theme it switches to. The head
 * script applies the stored theme before the first paint, so the toggle reads it from the page when
 * it mounts. Hydrate it with `client:load`.
 */
export function ThemeToggle() {
	const [dark, setDark] = createSignal(false);

	onMount(() => setDark(document.documentElement.dataset.theme === "dark"));

	function toggle() {
		setDark(!dark());
		storeTheme(dark()
			? "dark"
			: "light");
	}

	return (
		<Tooltip
			content={dark()
				? "Switch to the light theme"
				: "Switch to the dark theme"}
		>
			{(triggerProperties) => (
				<IconButton {...triggerProperties({ onClick: toggle })} aria-label="Dark theme" aria-pressed={dark()}>
					<Show when={dark()} fallback={<MoonIcon width={18} height={18} aria-hidden="true" />}>
						<SunIcon width={18} height={18} aria-hidden="true" />
					</Show>
				</IconButton>
			)}
		</Tooltip>
	);
}
