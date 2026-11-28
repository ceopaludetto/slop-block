/*
	The page follows the system's colour scheme. The header's toggle can pin the other scheme: it
	stores "light" or "dark" and writes it to <meta name="color-scheme">, which styles.css maps back
	to the color-scheme property. Without a stored value the meta says "light dark".
*/

type ColorScheme = "light" | "dark";

const storageKey = "slop-block-color-scheme";
const systemDarkQuery = "(prefers-color-scheme: dark)";

/** Runs in the head right after the color-scheme meta, before the first paint. */
export const applyStoredColorScheme = `try {
	const stored = localStorage.getItem('${storageKey}');
	if (stored === 'light' || stored === 'dark') document.querySelector('meta[name="color-scheme"]').content = stored;
} catch {}`;

function getColorSchemeMeta() {
	return document.querySelector<HTMLMetaElement>("meta[name=\"color-scheme\"]");
}

function getSystemColorScheme(): ColorScheme {
	return matchMedia(systemDarkQuery).matches
		? "dark"
		: "light";
}

/** The scheme on screen: the pinned one, or the system's. */
function getRenderedColorScheme(): ColorScheme {
	const pinned = getColorSchemeMeta()?.content;

	if (pinned === "light" || pinned === "dark")
		return pinned;

	return getSystemColorScheme();
}

function applyColorScheme(scheme: ColorScheme | undefined) {
	const meta = getColorSchemeMeta();

	if (meta)
		meta.content = scheme ?? "light dark";
}

/**
 * Switches to the scheme opposite the one on screen. Choosing the system's scheme removes the stored
 * value, so the page follows the system again; choosing the other one pins it.
 */
export function toggleColorScheme() {
	const target: ColorScheme = getRenderedColorScheme() === "dark"
		? "light"
		: "dark";
	const pinned = target === getSystemColorScheme()
		? undefined
		: target;

	applyColorScheme(pinned);

	try {
		localStorage.removeItem(storageKey);

		if (pinned)
			localStorage.setItem(storageKey, pinned);
	} catch {
		// The scheme still applies to this page when storage is blocked.
	}
}

/** Follows a scheme pinned or released in another tab. Returns the function that stops listening. */
export function followStoredColorScheme() {
	function update(event: StorageEvent) {
		if (event.key !== storageKey)
			return;

		applyColorScheme(event.newValue === "light" || event.newValue === "dark"
			? event.newValue
			: undefined);
	}

	window.addEventListener("storage", update);

	return () => window.removeEventListener("storage", update);
}
