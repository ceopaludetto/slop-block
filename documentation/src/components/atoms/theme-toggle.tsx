import { createSignal, onMount, Show } from "solid-js";
import { tv } from "tailwind-variants/lite";
import MoonIcon from "virtual:icons/reicon/moon";
import SunIcon from "virtual:icons/reicon/sun";

import { storeTheme } from "~/utilities/theme";

const classes = tv({
	slots: {
		root: "inline-grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-line-strong text-ink transition-colors hover:bg-ink/6",
	},
});

/**
 * A pressed toggle for the dark grade. The head script applies the stored theme before the first
 * paint, so the toggle reads it from the page when it mounts. Hydrate it with `client:load`.
 */
export function ThemeToggle() {
	const slots = classes();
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
