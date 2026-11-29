# Slop Block

Rules for [ast-grep](https://ast-grep.github.io) that encode my coding conventions. They give agents feedback when they suggest code that does not match those conventions.

The rules cover Rust, TypeScript, Dart and Java. Some TypeScript rules are syntax-based versions of [anti-slop](https://github.com/dmmulroy/anti-slop). TypeScript uses the TSX grammar through `languageGlobs` in `sgconfig.yml`, so the same rules parse `.ts` and `.tsx` files.

## Usage

Install ast-grep and clone the rules:

```sh
brew install ast-grep
export SLOP_BLOCK="$HOME/slop-block"
git clone https://github.com/ceopaludetto/slopblock.git "$SLOP_BLOCK"
```

`SLOP_BLOCK` can be any path. Add the export to your shell profile to keep it in new shells.

Run these commands from the root of the project you want to check.

```sh
ast-grep scan -c "$SLOP_BLOCK/sgconfig.yml"
```

Apply available fixes with:

```sh
ast-grep scan -c "$SLOP_BLOCK/sgconfig.yml" --update-all
```

Only `require-explicit-return` and `no-single-statement-braces` have fixes. Review the diff after applying them.

To check one concept or disable a rule for a project:

```sh
ast-grep scan -c "$SLOP_BLOCK/sgconfig.yml" --filter '^no-else'
ast-grep scan -c "$SLOP_BLOCK/sgconfig.yml" --off=no-debug-output-rust
```

A single finding can be suppressed with a comment on the line above it:

```rust
// ast-grep-ignore: no-unwrap-rust
```

## Layout

```
sgconfig.yml
rules/<rule>/<language>.yml
utilities/<language>/
tests/<rule>/<language>.yml
```

Each rule has a folder. A rule that exists for several languages has one file per language, and a rule for a single language has only that file, such as `rules/require-explicit-return/rust.yml`. Rule ids follow `<rule>-<language>`, as in `no-else-rust`; use that id with `--filter`, `--off` and `ast-grep-ignore`. Every rule file sets `metadata.rule`, `metadata.category` and `metadata.description`. The `utilities/` files hold AST patterns reused by each language's rules, such as function bodies and loop bodies. Tests mirror the rule layout.

## Rules

Rule names start with one of three prefixes:

- `no-` forbids a construct, as in `no-else`.
- `require-` asks for something that is missing, as in `require-blank-line-before-return`.
- `prefer-` replaces a construct with an equivalent one, as in `prefer-guard-clause`.

The category groups rules by what they check: `control-flow`, `error-handling`, `spacing`, `organization`, `naming`, `types`, `idioms`, `comments`, `logging` and `performance`.

| Rule | Category | Languages | Severity | Checks |
|---|---|---|---|---|
| `no-else` | control-flow | Rust, TypeScript, Dart, Java | error | Avoid `else` and `else if`. Return, continue or break early, or use `match`/`switch`. Rust's let-else is allowed. |
| `no-single-statement-braces` | control-flow | TypeScript, Dart, Java | warning | Drop braces around a single-line statement when the `if` has no `else`. TypeScript puts the statement on the next line; Dart and Java keep it on the same line. `ast-grep scan --update-all` fixes it. |
| `prefer-early-continue` | control-flow | Rust, TypeScript, Dart, Java | warning | When a loop body is a single `if`, invert the condition and `continue` early. |
| `prefer-guard-clause` | control-flow | Rust, TypeScript, Dart, Java | warning | When a function body is a single `if`, invert the condition and return early. |
| `require-early-exit-on-new-line` | control-flow | TypeScript | warning | Put a single-statement `return` or `throw` on the line after the `if` condition, with or without braces. |
| `require-explicit-return` | control-flow | Rust | error | End functions and block closures with `return value;`. `ast-grep scan --update-all` fixes it. |
| `no-unwrap` | error-handling | Rust | error | Propagate errors with `?`. Code under `#[cfg(test)]` and in `tests/` may unwrap. |
| `require-blank-line-after-guard` | spacing | Dart, Java | warning | Leave a blank line after a one-line guard such as `if (index < 0) return;`. |
| `require-blank-line-after-multiline-statement` | spacing | Rust, TypeScript, Dart, Java | warning | Leave a blank line after a multi-line statement, such as a control-flow block, an `if` or loop without braces, a method chain or a multi-line literal. |
| `require-blank-line-before-comment` | spacing | Rust, TypeScript, Dart, Java | warning | Leave a blank line before a comment inside a body, unless it is the first line of the block or continues another comment. |
| `require-blank-line-before-control-flow` | spacing | Rust, TypeScript, Dart, Java | warning | Leave a blank line before a multi-line `if`, loop, `match`, `switch` or `try`, even when it checks the value declared on the line above. The rule skips one-line guards in Dart and Java. |
| `require-blank-line-before-return` | spacing | Rust, TypeScript, Dart, Java | warning | Separate the final `return` of a function or closure body from the statements above it, even when the body has two statements. `if` bodies and match arms are skipped. |
| `require-blank-line-between-documented-members` | spacing | Rust, Dart, Java | warning | Separate struct fields, enum variants and class fields that have doc comments with blank lines. |
| `require-blank-line-between-import-groups` | spacing | TypeScript | warning | Separate import groups with one blank line and keep the imports of a group together. |
| `require-blank-line-between-methods` | spacing | Rust, TypeScript, Dart, Java | warning | Leave a blank line after each multi-line member of an `impl`, `trait`, `mod` or class body. |
| `require-blank-line-between-top-level-declarations` | spacing | Rust, TypeScript, Dart, Java | warning | Separate multi-line top-level declarations with a blank line. Single-line declarations and imports can stay grouped. |
| `no-default-exports` | organization | TypeScript | warning | Use named exports. The rule skips config files and Expo Router routes. Use an `ast-grep-ignore` comment for any other framework entry point that needs a default export. |
| `no-grouped-imports` | organization | Rust | error | Split `use a::{B, C};` into `use a::B;` and `use a::C;` on separate lines. |
| `require-impl-after-trait` | organization | Rust | warning | When a file declares and implements a trait, the first `impl` comes right after the trait. |
| `require-impl-method-order` | organization | Rust | hint | In an inherent `impl`, put `new` first and public methods before private ones. |
| `require-import-group-order` | organization | TypeScript | warning | Order imports by group: side-effect, type, built-in, external, index, then internal and relative, then virtual modules. |
| `require-imports-before-modules` | organization | Rust | warning | Put private `use` declarations before `mod` declarations. |
| `require-sorted-named-imports` | organization | TypeScript | hint | Sort the names in an import list alphabetically by local name, ignoring case. The check compares first letters only. |
| `no-abbreviations` | naming | Rust, TypeScript, Dart, Java | warning | Use full words in bindings, parameters, functions, fields and type names. `id` is the only allowed abbreviation. |
| `no-shape-in-names` | naming | Rust, TypeScript, Dart, Java | warning | Do not use `shape` in declared names. |
| `require-extension-trait-suffix` | naming | Rust | warning | A local trait implemented for a foreign type, such as `PgPool`, `SchemaBuilder` or `Context`, ends in `Extension`. |
| `require-uppercase-acronyms` | naming | Rust, Java | warning | Use all capitals for acronyms in type, variant and method names, as in `UserID` and `ParseURL`. |
| `no-chained-type-assertions` | types | TypeScript | error | Do not chain type assertions such as `x as unknown as User`. |
| `no-inline-generic-bounds` | types | Rust | warning | Put generic bounds in a `where` clause. |
| `no-inline-properties-type` | types | TypeScript | warning | Declare component properties as a named type. Do not write an object type literal in the parameter. |
| `no-known-value-widening` | types | TypeScript | warning | Do not annotate literals as `unknown`, `object` or `Record<string, T>`. Use `satisfies` to keep the inferred keys. |
| `no-object-parameters` | types | TypeScript | error | Do not type a parameter as `object`. |
| `no-reflect-calls` | types | TypeScript | error | Avoid `Reflect.apply` and `Reflect.get`. |
| `no-runtime-typeof` | types | TypeScript | warning | Avoid `typeof` narrowing, except comparisons with `"undefined"`. |
| `no-unknown-parameters` | types | TypeScript, Dart | error | Use concrete parameter types. Avoid `unknown`, `dynamic` and `Object`. TypeScript allows `cause` and type-predicate parameters; Dart allows `operator ==`. |
| `no-unknown-returns` | types | TypeScript, Dart | error | Declare a concrete return type, not `unknown`, `dynamic`, `Object` or their `Promise`/`Future` forms. |
| `no-unknown-type-aliases` | types | TypeScript, Dart | error | Do not alias `unknown` (TypeScript) or `dynamic` (Dart). |
| `no-unsafe-dictionary-type` | types | TypeScript, Dart | error | Give dictionary values a concrete type. Generic constraints such as `T extends Record<string, unknown>` are allowed. |
| `prefer-type-alias` | types | TypeScript | warning | Declare object types with `type`. `interface` is allowed only inside `declare module` and `declare global`. |
| `no-async-fn-in-traits` | idioms | Rust | warning | Trait methods return `impl Future<Output = T>`. Implementations may use `async fn`. |
| `no-conditional-empty-object-spread` | idioms | TypeScript | warning | Do not spread a conditional object with an empty branch, such as `...(condition ? { value } : {})`. |
| `prefer-extension-trait` | idioms | Rust | hint | Consider a trait method when a free function takes `&PgPool`, `&Context` or a similar type first. |
| `prefer-function-components` | idioms | TypeScript | warning | Declare React components with `function`, not as arrow functions assigned to a `const`. |
| `no-commented-out-code` | comments | Rust, TypeScript, Dart, Java | warning | Delete code left in comments. |
| `no-file-level-lint-suppression` | comments | Rust, TypeScript, Dart | warning | Keep suppressions local: no `#![allow]`, `/* eslint-disable */`, `@ts-nocheck` or `ignore_for_file`. |
| `no-section-comments` | comments | Rust, TypeScript, Dart, Java | warning | Remove separator comments such as `// ─── Section ───` or `// #region`. |
| `require-lint-suppression-reason` | comments | Rust, TypeScript, Dart | warning | Give a reason for each suppression: `#[allow]`, `eslint-disable-next-line`, `@ts-expect-error` or `// ignore:`. |
| `no-debug-output` | logging | Rust, TypeScript, Dart, Java | warning | Remove debug output: `println!`/`dbg!`, `console.log`/`debugger`, `print`/`debugPrint`, or `System.out`/`printStackTrace`. |
| `no-tracing-macro-imports` | logging | Rust | warning | Call tracing macros by path, as in `tracing::debug!(...)`, instead of importing them. |
| `no-array-filter-map` | performance | TypeScript | hint | Avoid `.filter().map()` and `.map().filter()` on arrays. Without type information, objects with similar methods also match. |
| `no-reduce-accumulator-copy` | performance | TypeScript | warning | Do not copy a growing reducer accumulator with spreads, `concat` or `slice`. |

## Limits

- Blank lines are not represented in the syntax tree. The spacing rules inspect the enclosing block's text, so a missing blank line can be reported beside the statement that needs it when a block has several such cases. `require-blank-line-between-methods` and `require-blank-line-between-documented-members` report the whole block instead of a single member.
- ast-grep cannot compare two strings. The import rules check group order and blank lines exactly, but nothing checks that the imports inside a group are alphabetical, and `require-sorted-named-imports` compares first letters only.
- The abbreviation checks use a word list. Keep the language-specific lists in sync when adding a term.
- The commented-out-code check recognizes common code shapes, such as comments ending in `;` or `{`, calls, attributes and assignments.
- TypeScript rules read the types written in the file. They do not follow aliases declared elsewhere in the same file.
- Dart rules skip generated files (`*.g.dart`, `*.gr.dart`, `*.freezed.dart`, `__generated__/`). TypeScript rules skip `*.d.ts`.

## Documentation

`documentation/` is an Astro site whose home page is the rule catalog. Each rule page shows the examples in `tests/`, the diagnostic from `rules/` and the fixed output from the snapshots when available.

```sh
cd documentation
bun install
bun run dev
```

`bun run build` prerenders the catalog, every rule page and their Open Graph images. Publish `documentation/dist/` as the root of a static site and set `SITE_URL` to its origin during the build, so the image URLs are absolute. The host must serve directory indexes; it does not need to run a server. The filters, the language selector and the theme toggle use JavaScript.

## Development

Rule tests in `tests/` cover both expected matches and non-matches. Snapshots record the reported labels and automatic fixes.

```sh
ast-grep test
```

When a rule's output changes intentionally, review the updated snapshots with:

```sh
ast-grep test --interactive
```
