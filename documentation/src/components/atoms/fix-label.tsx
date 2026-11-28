import { tv } from "tailwind-variants/lite";
import WandIcon from "virtual:icons/reicon/wand";

const classes = tv({
	slots: {
		root: "inline-flex items-center gap-1.5 rounded-full border border-positive/30 bg-positive-tint font-medium text-positive",
	},
	// tailwind-variants/lite joins classes without merging them, so each size sets its own padding and text.
	variants: {
		size: {
			medium: { root: "py-0.5 pr-2.5 pl-2 text-sm" },
			small: { root: "py-px pr-2 pl-1.5 text-xs" },
		},
	},
});

const iconSizes = { medium: 14, small: 12 } as const;

type FixLabelProperties = {
	size?: "medium" | "small";
};

/** The badge of a rule with an automatic fix, beside its severity. */
export function FixLabel(properties: FixLabelProperties) {
	const size = properties.size ?? "medium";
	const slots = classes({ size });
	const iconSize = iconSizes[size];

	return (
		<span class={slots.root()}>
			<WandIcon width={iconSize} height={iconSize} aria-hidden="true" />
			Automatic fix
		</span>
	);
}
