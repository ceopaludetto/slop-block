import type { Severity, SeverityTone } from "~/utilities/rules";

import { Dynamic } from "solid-js/web";
import { tv } from "tailwind-variants/lite";

import { getSeverityIcon } from "~/utilities/icons";

const classes = tv({
	slots: {
		root: "inline-flex items-center gap-1.5 rounded-full border font-medium",
	},
	// tailwind-variants/lite joins classes without merging them, so each size sets its own padding and text.
	variants: {
		tone: {
			danger: { root: "border-danger/30 bg-danger-tint text-danger" },
			caution: { root: "border-caution/30 bg-caution-tint text-caution" },
			information: { root: "border-information/30 bg-information-tint text-information" },
		} satisfies Record<SeverityTone, { root: string }>,
		size: {
			medium: { root: "py-0.5 pr-2.5 pl-2 text-sm" },
			small: { root: "py-px pr-2 pl-1.5 text-xs" },
		},
	},
});

const iconSizes = { medium: 14, small: 12 } as const;

type SeverityLabelProperties = {
	severity: Severity;
	size?: "medium" | "small";
};

/** A rule's severity as a badge in the colour of its tone from src/data/severities.yml: errors red, warnings amber, information and hints blue. */
export function SeverityLabel(properties: SeverityLabelProperties) {
	const size = () => properties.size ?? "medium";
	const slots = classes({
		tone: properties.severity.tone,
		size: size(),
	});

	const iconSize = iconSizes[size()];

	return (
		<span class={slots.root()}>
			<Dynamic component={getSeverityIcon(properties.severity.tone)} width={iconSize} height={iconSize} aria-hidden="true" />
			{properties.severity.label}
		</span>
	);
}
