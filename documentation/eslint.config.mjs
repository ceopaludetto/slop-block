import eslint from "@antfu/eslint-config";

export default eslint(
	{
		gitignore: true,
		astro: true,
		stylistic: {
			indent: "tab",
			quotes: "double",
			semi: true,
			overrides: {
				"style/arrow-parens": ["error", "always"],
				"style/brace-style": ["error", "1tbs"],
			},
		},
		typescript: {
			overrides: {
				"ts/consistent-type-definitions": ["error", "type"],
				"ts/consistent-type-imports": [
					"warn",
					{ fixStyle: "separate-type-imports", prefer: "type-imports" },
				],
			},
		},
		isInEditor: false,
	},
	{
		rules: {
			"antfu/if-newline": "off",

			"perfectionist/sort-imports": [
				"warn",
				{
					type: "alphabetical",
					order: "asc",
					ignoreCase: true,
					groups: [
						"side-effect",
						"type",
						"builtin",
						"external",
						"index",
						["internal", "sibling", "parent"],
						"virtual",
					],
					internalPattern: ["^~/.*"],
					customGroups: [
						{ groupName: "virtual", elementNamePattern: "^virtual\\:" },
					],
					newlinesBetween: 1,
					environment: "bun",
				},
			],
		},
	},
	{
		ignores: [
			".astro/**/*",
			"dist/**/*",
			"node_modules/**/*",
		],
	},
);
