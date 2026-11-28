import { createSignal, onMount, Show } from "solid-js";
import MoonIcon from "virtual:icons/reicon/moon";
import SunIcon from "virtual:icons/reicon/sun";

import { IconButton } from "~/components/atoms/icon-button";
import { storeTheme } from "~/utilities/theme";

/**
 * A pressed toggle for the dark grade. The head script applies the stored theme before the first
 * paint, so the toggle reads it from the page when it mounts. Hydrate it with `client:load`.
 */
export function ThemeToggle() {
	const [dark, setDark] = createSignal(false);

	onMount(() => setDark(document.documentElement.dataset.theme === "dark"));

	return (
		<IconButton
			aria-label="Dark theme"
			aria-pressed={dark()}
			onClick={() => {
				setDark(!dark());
				storeTheme(dark()
					? "dark"
					: "light");
			}}
		>
			<Show when={dark()} fallback={<MoonIcon width={18} height={18} aria-hidden="true" />}>
				<SunIcon width={18} height={18} aria-hidden="true" />
			</Show>
		</IconButton>
	);
}
