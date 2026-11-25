# AST

Rules for [ast-grep](https://ast-grep.github.io) that encode my coding conventions. They give agents feedback when they suggest code that does not match those conventions.

The rules cover Rust, TypeScript, Dart and Java. Some TypeScript rules are syntax-based versions of [anti-slop](https://github.com/dmmulroy/anti-slop). TypeScript uses the TSX grammar through `languageGlobs` in `sgconfig.yml`, so the same rules parse `.ts` and `.tsx` files.

## Usage

Run these commands from the root of the project you want to check.

```sh
ast-grep scan -c ~/Developer/AST/sgconfig.yml
```

Apply available fixes with:

```sh
ast-grep scan -c ~/Developer/AST/sgconfig.yml --update-all
```

Only `explicit-return` and `single-statement-if-without-braces` have fixes. Review the diff after applying them.

To check one concept or disable a rule for a project:

```sh
ast-grep scan -c ~/Developer/AST/sgconfig.yml --filter '^no-else'
ast-grep scan -c ~/Developer/AST/sgconfig.yml --off=no-debug-output-rust
```

A single finding can be suppressed with a comment on the line above it:

```rust
// ast-grep-ignore: no-unwrap
```

## Layout

```
sgconfig.yml
rules/
  agnostic/<concept>/{rust,typescript,dart,java}.yml
  rust/
utilities/{rust,typescript,dart,java}/
tests/
```

ast-grep uses a separate rule file for each language. Variants of the same concept share a `metadata.concept` value and use ids in the form `<concept>-<language>`. The `utilities/` files hold AST patterns reused by each language's rules, such as function bodies and loop bodies.

## Rules

### Shared concepts

A concept has rules only for languages where its syntax or conventions apply. For example, Java has no `explicit-return` rule because Java methods do not use Rust-style explicit returns.

| Concept | Severity | Checks |
|---|---|---|
| `no-else` | error | Avoid `else` and `else if`. Return, continue or break early, or use `match`/`switch`. Rust let-else is allowed. |
| `prefer-guard-clause` | warning | A function whose body only contains an `if` with several statements should invert the condition and return early. |
| `prefer-early-continue` | warning | Apply the same guard-clause style inside loops, using `continue`. |
| `single-statement-if-without-braces` | warning | Drop braces around a single-line statement when the `if` has no `else`. TypeScript puts the statement on the next line; Dart and Java keep it on the same line. The fix preserves the source line breaks. |
| `blank-line-after-multiline-statement` | warning | Leave a blank line after a multi-line statement such as a control-flow block, method chain or multi-line literal. |
| `blank-line-between-top-level-declarations` | warning | Separate multi-line top-level declarations with a blank line. Single-line declarations and imports can stay grouped. |
| `blank-line-before-return` | hint | Separate the final `return` from earlier statements in function bodies with at least three statements. |
| `no-abbreviations` | warning | Use full words in bindings, parameters, functions, fields and type names. `id` is the only allowed abbreviation. |
| `no-section-comments` | warning | Remove separator comments such as `// ─── Section ───` and `// #region`. |
| `no-commented-out-code` | warning | Remove code left in comments. |
| `lint-suppression-needs-reason` | warning | Explain why a lint is suppressed, for example with `#[allow]`, `eslint-disable-next-line`, `@ts-expect-error` or Dart's `// ignore:`. |
| `no-file-level-lint-suppression` | warning | Keep lint suppressions local instead of using `#![allow]`, `/* eslint-disable */`, `@ts-nocheck` or `ignore_for_file`. |
| `no-shape-in-names` | warning | Do not use `shape` in declared names. |
| `uppercase-acronyms` | warning | Write acronyms in Rust and Java type and method names in capitals, as in `UserID` and `ParseURL`. |
| `no-debug-output` | warning | Remove debug output such as `println!`/`dbg!`, `console.log`/`debugger`, Dart `print`/`debugPrint` and Java `System.out`/`printStackTrace`. |

The following checks apply only to TypeScript and Dart:

| Concept | Severity | Checks |
|---|---|---|
| `no-unknown-parameters` | error | Type parameters explicitly instead of using TypeScript `unknown` or Dart `dynamic`/`Object`. TypeScript allows `cause` and type-predicate parameters; Dart allows `operator ==`. |
| `no-unknown-returns` | error | Declare a concrete return type instead of TypeScript `unknown` or Dart `dynamic`/`Object`. |
| `no-unknown-type-aliases` | error | Do not alias TypeScript `unknown` or Dart `dynamic`. |
| `no-unsafe-dictionary-type` | error | Give dictionary values a concrete type instead of TypeScript `unknown`/`any` or Dart `dynamic`. Generic constraints are allowed. |

### Java

Java uses the shared rules that fit its syntax, including the control-flow, spacing, naming, comment and debug-output checks. Its language-specific rules also allow single-statement `if` blocks to omit braces and require uppercase acronyms.

### TypeScript

| Rule | Severity | Checks |
|---|---|---|
| `no-chained-type-assertions` | error | Reject chains such as `x as unknown as User`. |
| `no-conditional-empty-object-spread` | warning | Reject `...(condition ? { value } : {})`. |
| `no-runtime-typeof` | warning | Avoid `typeof` for type narrowing, except comparisons with `"undefined"`. |
| `no-object-parameters` | error | Do not type parameters as `object`. |
| `no-reflect-calls` | error | Avoid `Reflect.apply` and `Reflect.get`. |
| `no-known-value-widening` | warning | Preserve inferred keys and values instead of annotating literals as `unknown`, `object` or `Record<string, T>`; use `satisfies`. |
| `no-array-filter-map` | hint | Avoid eager `.filter().map()` and `.map().filter()` chains. Without type information, objects with similarly named methods can also match. |
| `no-reduce-accumulator-copy` | warning | Do not copy a growing reducer accumulator with `[...accumulator]`, `{ ...accumulator }`, `concat` or `slice`. |

These checks inspect the written types and do not follow aliases declared in the same file.

### Rust

| Rule | Severity | Checks |
|---|---|---|
| `explicit-return` | error | Functions and block closures end with `return value;`. Has a fix. |
| `one-import-per-line` | error | Write `use a::B;` and `use a::C;` rather than `use a::{B, C};`. |
| `imports-before-modules` | warning | Put private `use` declarations before `mod` declarations. |
| `no-unwrap` | error | Do not call `.unwrap()` outside `#[cfg(test)]` modules and `tests/`. |
| `uppercase-acronyms` | warning | Write acronyms in type and variant names in capitals, as in `UserID` and `ParseURL`. |
| `tracing-macros-by-path` | warning | Call macros as `tracing::debug!(...)` instead of importing them. |
| `bounds-in-where-clause` | warning | Put generic bounds in a `where` clause. |
| `query-in-repository` | error | Keep `sqlx` queries inside an `impl XRepository for Entity`. |
| `trait-returns-impl-future` | warning | Trait methods return `impl Future<Output = T>`. Implementations may use `async fn`. |
| `extension-trait-naming` | warning | A local trait implemented for a foreign type such as `PgPool`, `SchemaBuilder` or `Context` ends in `Extension`. |
| `prefer-extension-trait` | hint | Consider a trait method when a free function takes `&PgPool`, `&Context` or a similar type first. |

rustfmt groups imports with `group_imports = "StdExternalCrate"` on nightly. It places standard-library, external-crate and local-crate imports in separate groups.

## Limits

- Blank lines are not represented in the syntax tree. The spacing rules inspect the enclosing block's text, so a missing blank line can be reported beside the statement that needs it when a block has several such cases.
- The abbreviation checks use a word list. Keep the language-specific lists in sync when adding a term.
- The commented-out-code check recognizes common code shapes, such as comments ending in `;` or `{`, calls, attributes and assignments.
- Dart rules skip generated files (`*.g.dart`, `*.gr.dart`, `*.freezed.dart`, `__generated__/`). TypeScript rules skip `*.d.ts`.

## Development

Rule tests in `tests/` cover both expected matches and non-matches. Snapshots record the reported labels and automatic fixes.

```sh
ast-grep test
```

When a rule's output changes intentionally, review the updated snapshots with:

```sh
ast-grep test --interactive
```
