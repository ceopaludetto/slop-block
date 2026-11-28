const storageKey = "slop-block-theme";

/** Runs in the head before the first paint: the page is light, and the dark grade comes only from the toggle. */
export const applyStoredTheme = `(() => {
	let theme = 'light';
	try {
		const stored = localStorage.getItem('${storageKey}');
		if (stored === 'dark' || stored === 'light') theme = stored;
	} catch {}
	document.documentElement.dataset.theme = theme;
})();`;

/** Applies a theme to the page and keeps it for the next visit. */
export function storeTheme(theme: "dark" | "light") {
	document.documentElement.dataset.theme = theme;

	try {
		localStorage.setItem(storageKey, theme);
	} catch {
		// The theme still works for this page when storage is blocked.
	}
}
