import { defineCollection, reference } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";

import { severityTones } from "~/utilities/rules";

/*
	The site reads the repository's rule, test and snapshot files directly. Bases are relative to the
	documentation root. Entry IDs keep the path without the extension (`no-else/rust`, and
	`no-else-rust-snapshot` for snapshots), so pages look entries up by rule name and language.
*/
function withoutExtension({ entry }: { entry: string }) {
	return entry.replace(/\.ya?ml$/, "");
}

/*
	The site's own data lives in src/data, one YAML list per collection, loaded with the file() loader.
	Each item's `id` is its entry ID, which rule files and other entries refer to with reference().
*/
const entryIdentifier = z.string().regex(/^[a-z]+(?:-[a-z]+)*$/, "Write the ID in kebab case, such as control-flow");

const categories = defineCollection({
	loader: file("src/data/categories.yml"),
	schema: z.strictObject({
		id: entryIdentifier,
		label: z.string().min(1),
		order: z.number().int().positive(),
	}),
});

const severities = defineCollection({
	loader: file("src/data/severities.yml"),
	schema: z.strictObject({
		id: entryIdentifier,
		label: z.string().min(1),
		tone: z.enum(severityTones),
		order: z.number().int().positive(),
	}),
});

const rules = defineCollection({
	loader: glob({ base: "../rules", pattern: "*/*.yml", generateId: withoutExtension }),
	schema: z.object({
		id: z.string(),
		severity: reference("severities"),
		message: z.string(),
		note: z.string().optional(),
		fix: z.string().optional(),
		// Only a top-level pattern is read: when it is one metavariable, the match is that metavariable.
		rule: z.object({
			pattern: z.string().optional(),
		}).optional(),
		metadata: z.object({
			rule: z.string(),
			category: reference("categories"),
			description: z.string(),
		}),
	}),
});

const tests = defineCollection({
	loader: glob({
		base: "../tests",
		pattern: ["*/*.yml", "!__snapshots__"],
		generateId: withoutExtension,
	}),
	schema: z.object({
		id: z.string(),
		valid: z.array(z.string()).default([]),
		invalid: z.array(z.string()).default([]),
	}),
});

const snapshots = defineCollection({
	loader: glob({ base: "../tests/__snapshots__", pattern: "*.yml", generateId: withoutExtension }),
	schema: z.object({
		id: z.string(),
		snapshots: z.record(z.string(), z.object({
			fixed: z.string().optional(),
			labels: z.array(z.object({
				source: z.string(),
				style: z.string(),
				start: z.number().int().nonnegative(),
				end: z.number().int().nonnegative(),
			})).default([]),
		})),
	}),
});

export const collections = {
	categories,
	severities,
	rules,
	tests,
	snapshots,
};
