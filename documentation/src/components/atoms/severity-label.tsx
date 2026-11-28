import type { Icon } from "~/utilities/icons";
import type { Severity, SeverityTone } from "~/utilities/rules";

import { Dynamic } from "solid-js/web";
import { tv } from "tailwind-variants/lite";
import AlertTriangleIcon from "virtual:icons/reicon/alert-triangle";
import InfoCircleIcon from "virtual:icons/reicon/info-circle";
import XCircleIcon from "virtual:icons/reicon/x-circle";

const classes = tv({
	slots: {
		root: "inline-flex items-center gap-1.5 rounded-full border py-0.5 pr-2.5 pl-2 text-sm font-medium",
	},
	variants: {
		tone: {
			danger: { root: "border-danger/30 bg-danger-tint text-danger" },
			caution: { root: "border-caution/30 bg-caution-tint text-caution" },
			information: { root: "border-information/30 bg-information-tint text-information" },
		} satisfies Record<SeverityTone, { root: string }>,
	},
});

const icons = {
	danger: XCircleIcon,
	caution: AlertTriangleIcon,
	information: InfoCircleIcon,
} satisfies Record<SeverityTone, Icon>;

type SeverityLabelProperties = {
	severity: Severity;
};

/** A rule's severity as a badge in the colour of its tone from src/data/severities.yml: errors red, warnings amber, information and hints blue. */
export function SeverityLabel(properties: SeverityLabelProperties) {
	const slots = classes({ tone: properties.severity.tone });

	return (
		<span class={slots.root()}>
			<Dynamic component={icons[properties.severity.tone]} width={14} height={14} aria-hidden="true" />
			{properties.severity.label}
		</span>
	);
}
