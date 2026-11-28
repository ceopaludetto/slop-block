import type { RuleSummary } from "~/utilities/rules";
import type { APIRoute } from "astro";

import { getCatalog, getCategories } from "~/utilities/catalog";
import { getLanguage, repositoryURL } from "~/utilities/rules";

/*
	The catalog as an llms.txt file (https://llmstxt.org): a summary, then one list of rule links per
	category in the catalog's order. Descriptions keep their backticks, since the file is Markdown.
*/

function describeRule(rule: RuleSummary, site: URL | undefined) {
	const languages = rule.languages.map((name) => getLanguage(name).label).join(", ");
	const severities = rule.severities.map((severity) => severity.label.toLowerCase()).join(", ");
	const fix = rule.fixable ? ", automatic fix" : "";

	return `- [${rule.name}](${new URL(`/rules/${rule.name}/`, site).href}): ${rule.description} (${languages}; ${severities}${fix})`;
}

export const GET = (async ({ site }) => {
	const catalog = await getCatalog();
	const categories = await getCategories();

	const sections = categories.map((category) => {
		const rules = catalog.filter((rule) => rule.category.id === category.id);

		return [
			`## ${category.label}`,
			"",
			...rules.map((rule) => describeRule(rule, site)),
		].join("\n");
	});

	const text = [
		"# Slop Block",
		"",
		`> ${catalog.length} ast-grep rules that agents run after editing Rust, TypeScript, Dart and Java code. Each rule's page shows the code it reports and the code it accepts, per language.`,
		"",
		`The README explains how to add the rules to a project: ${repositoryURL}#usage`,
		"",
		...sections.flatMap((section) => [section, ""]),
	].join("\n");

	return new Response(text, {
		headers: { "Content-Type": "text/plain; charset=utf-8" },
	});
}) satisfies APIRoute;
