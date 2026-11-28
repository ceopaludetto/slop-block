import type { Variant } from "~/utilities/rules";

import { For, Show } from "solid-js";
import { tv } from "tailwind-variants/lite";

const classes = tv({
	slots: {
		panel: "divide-y divide-window-line",
		example: "min-w-0",
		diffCaption: "border-t border-dashed border-window-line px-4 py-1.5 text-xs font-medium text-window-muted",
		command: "font-mono",
		empty: "px-4 py-6 text-sm text-window-muted",
	},
});

type RuleVariantProperties = {
	variant: Variant;
	hidden: boolean;
};

/**
 * One language's examples, in an element with `data-language`: the Reported panel, each example
 * with its message rows and the fix as a diff, and the Accepted panel, hidden at first. The
 * `RuleExamplesControls` island switches languages and panels.
 */
export function RuleVariant(properties: RuleVariantProperties) {
	const slots = classes();
	const variant = properties.variant;

	return (
		<div data-language={variant.language} data-tone={variant.severity.tone} hidden={properties.hidden}>
			<div role="tabpanel" id={`reported-${variant.language}`} aria-labelledby="tab-reported" data-panel="reported" class={slots.panel()}>
				<For each={variant.reported} fallback={<p class={slots.empty()}>No reported examples are recorded.</p>}>
					{(example) => (
						<div class={slots.example()}>
							<div innerHTML={example.code} />
							<Show when={example.diff}>
								{(diff) => (
									<>
										<p class={slots.diffCaption()}>
											After
											{" "}
											<code class={slots.command()}>ast-grep scan --update-all</code>
										</p>
										<div innerHTML={diff()} />
									</>
								)}
							</Show>
						</div>
					)}
				</For>
			</div>
			<div role="tabpanel" id={`accepted-${variant.language}`} aria-labelledby="tab-accepted" data-panel="accepted" hidden class={slots.panel()}>
				<For each={variant.accepted} fallback={<p class={slots.empty()}>No accepted examples are recorded.</p>}>
					{(code) => <div class={slots.example()} innerHTML={code} />}
				</For>
			</div>
		</div>
	);
}
