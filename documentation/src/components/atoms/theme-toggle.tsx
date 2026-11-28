import { createSignal, onMount, Show } from "solid-js";
import MoonIcon from "virtual:icons/reicon/moon";
import SunIcon from "virtual:icons/reicon/sun";

import { classes as repositoryLinkClasses } from "~/components/atoms/repository-link";
import { storeTheme } from "~/utilities/theme";

/**
 * A pressed toggle for the dark grade. The head script applies the stored theme before the first
 * paint, so the toggle reads it from the page when it mounts. It looks like the repository link
 * beside it. Hydrate it with `client:load`.
 */
export function ThemeToggle() {
	const slots = repositoryLinkClasses();
	const [dark, setDark] = createSignal(false);

	onMount(() => setDark(document.documentElement.dataset.theme === "dark"));

	return (
		<button
			type="button"
			class={slots.root()}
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
		</button>
	);
}
