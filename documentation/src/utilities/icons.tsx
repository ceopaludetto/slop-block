import type { LanguageName } from "~/utilities/rules";
import type { Component, ComponentProps } from "solid-js";

import DartIcon from "virtual:icons/devicon/dart";
import JavaIcon from "virtual:icons/devicon/java";
import RustLogoIcon from "virtual:icons/devicon/rust";
import TypeScriptIcon from "virtual:icons/devicon/typescript";
import BranchDownIcon from "virtual:icons/reicon/branch-down";
import CommentIcon from "virtual:icons/reicon/comment";
import GaugeIcon from "virtual:icons/reicon/gauge";
import LayersIcon from "virtual:icons/reicon/layers";
import ParagraphSpacingIcon from "virtual:icons/reicon/paragraph-spacing";
import PuzzleIcon from "virtual:icons/reicon/puzzle";
import ShapesIcon from "virtual:icons/reicon/shapes";
import ShieldAlertIcon from "virtual:icons/reicon/shield-alert";
import TerminalSquareIcon from "virtual:icons/reicon/terminal-square";
import TextIcon from "virtual:icons/reicon/text";

/** An icon compiled by unplugin-icons: an SVG component that takes the SVG element's attributes. */
export type Icon = Component<ComponentProps<"svg">>;

type RustIconProperties = ComponentProps<"svg">;

/**
 * Devicon's Rust mark. Its path has no fill of its own, so it would stay black on the dark grade;
 * with `currentColor` it takes the text colour of the theme, as Rust's own black and white marks do.
 */
function RustIcon(properties: RustIconProperties) {
	return <RustLogoIcon fill="currentColor" {...properties} />;
}

// Keyed by the category IDs of src/data/categories.yml.
const categoryIcons = new Map<string, Icon>([
	["control-flow", BranchDownIcon],
	["error-handling", ShieldAlertIcon],
	["spacing", ParagraphSpacingIcon],
	["organization", LayersIcon],
	["naming", TextIcon],
	["types", ShapesIcon],
	["idioms", PuzzleIcon],
	["comments", CommentIcon],
	["logging", TerminalSquareIcon],
	["performance", GaugeIcon],
]);

const languageIcons = {
	rust: RustIcon,
	typescript: TypeScriptIcon,
	dart: DartIcon,
	java: JavaIcon,
} satisfies Record<LanguageName, Icon>;

/** The Reicon glyph of a category. Throws for a category without one, so the build fails when an icon is missing. */
export function getCategoryIcon(category: string): Icon {
	const icon = categoryIcons.get(category);

	if (!icon)
		throw new Error(`Add an icon for category ${category} to categoryIcons`);

	return icon;
}

/** The Devicon logo of a language, in the language's own colours. */
export function getLanguageIcon(language: LanguageName): Icon {
	return languageIcons[language];
}
