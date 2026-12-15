# qoheh

Lint-style schema ref checks for XML documents, implemented in TypeScript with zero dependencies.

Schema ref checks for XML documents (typescript, single file, no dependencies)

## Documentation

- [Usage](./USAGE.md)
- [Design](./DESIGN.md)
- [Releases](https://github.com/tahuq/qoheh/releases)
- [Wiki](https://github.com/tahuq/qoheh/wiki)

## The problem

Edge cases drive this project. Example one: external entities can read local files if the parser resolves them (XXE). Example two: namespace prefixes are arbitrary; only the URI identifies the namespace.

## Quick start

```sh
npx qoheh sample.xml
```

From code:

```ts
import { run } from "./index";

process.exitCode = run(["--stop", "sample.xml"]);
```

Returns 0 if nothing was found, 1 if any check failed, 2 if the input could not be read.

## Checks

- CDATA sections and escaped text are equivalent after parsing.
- An XML declaration's encoding must match the actual bytes.
- Attribute order is not significant, so canonical form needs sorting.
- Whitespace between elements may or may not be significant.

## Setup

```sh
npm install github:tahuq/qoheh
```

Zero dependencies; requires Node 20 or newer.

## Command-line options

| Option | Effect |
|---|---|
| `--stop` | halt after the first failing check |
| `--no-output` | only the exit status matters |
| `--apply` | write fixes to a new file |
| `--from-stdin` | take input on standard input |

## Not supported

Regional variants are recognised but not normalised.

## Reporting issues

Please paste the exact input; most bugs are edge cases.

## Reference

External entities can read local files if the parser resolves them (XXE). Namespace prefixes are arbitrary; only the URI identifies the namespace. CDATA sections and escaped text are equivalent after parsing. An XML declaration's encoding must match the actual bytes. Attribute order is not significant, so canonical form needs sorting. Whitespace between elements may or may not be significant.

## Example run

```
[OK] qoheh element=1 external entities can read local files if the parser resolve
[FIXABLE] qoheh element=2 namespace prefixes are arbitrary; only the URI identifies th
[OK] qoheh element=3 CDATA sections and escaped text are equivalent after parsing
[OK] qoheh element=4 an XML declaration's encoding must match the actual bytes
[OK] qoheh element=5 attribute order is not significant, so canonical form needs 
[WARN] qoheh element=6 whitespace between elements may or may not be significant
```

## How it is tested

Tests run every check against small inputs and compare the result with a golden file. Regressions get a new golden file.

## Principles

Unclear input is flagged rather than interpreted. Everything is a command-line option. Stable ordering of results.

## Releases

- No release yet.
