<!-- title -->

# mdat

<!-- /title -->

<!-- badges({ npmDownloads: true }) -->

[![NPM Package mdat](https://img.shields.io/npm/v/mdat.svg)](https://www.npmjs.com/package/mdat)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/license/mit)
[![CI](https://github.com/kitschpatrol/mdat/actions/workflows/ci.yml/badge.svg)](https://github.com/kitschpatrol/mdat/actions/workflows/ci.yml)
[![Homebrew](https://img.shields.io/badge/Homebrew-kitschpatrol%2Ftap%2Fmdat-FBB040?logo=homebrew&logoColor=white)](https://github.com/kitschpatrol/homebrew-tap/blob/HEAD/Formula/mdat.rb)
[![NPM Downloads mdat](https://img.shields.io/npm/dm/mdat)](https://www.npmjs.com/package/mdat)

<!-- /badges -->

<!-- description -->

**CLI tool and TypeScript library to turn comments into content in Markdown files. MDAT makes it easy to generate and update dynamic boilerplate in project readmes.**

<!-- /description -->

<!-- table-of-contents -->

## Table of contents

- [Overview](#overview)
- [Getting started](#getting-started)
  - [Dependencies](#dependencies)
  - [Installation](#installation)
- [Features](#features)
- [Usage](#usage)
  - [CLI](#cli-1)
  - [Library](#library-1)
  - [Configuration](#configuration)
  - [Creating custom rules](#creating-custom-rules)
  - [Bundled rules](#bundled-rules)
- [Plugins](#plugins)
  - [Installing a rule plugin](#installing-a-rule-plugin)
  - [Creating a rule plugin](#creating-a-rule-plugin)
  - [Available rule plugins](#available-rule-plugins)
- [Agent skills](#agent-skills)
  - [Skill: `mdat`](#skill-mdat)
  - [Skill: `mdat-plugin-authoring`](#skill-mdat-plugin-authoring)
- [Migrating from 1.x to 2.x or 3.x](#migrating-from-1x-to-2x-or-3x)
  - [Flat CLI commands](#flat-cli-commands)
  - [Polyglot metadata](#polyglot-metadata)
  - [Simplified configuration](#simplified-configuration)
  - [Stricter argument syntax](#stricter-argument-syntax)
  - [New functionality](#new-functionality)
  - [Rule shape changes](#rule-shape-changes)
- [Background](#background)
  - [Motivation](#motivation)
  - [Similar projects](#similar-projects)
  - [Implementation notes](#implementation-notes)
- [Maintainers](#maintainers)
- [Acknowledgments](#acknowledgments)
- [Contributing](#contributing)
- [License](#license)

<!-- /table-of-contents -->

## Overview

MDAT is a CLI tool and library that uses HTML comments in Markdown files as placeholders for dynamic content. Write a comment like `<!-- title -->`, run `mdat`, and it expands into real content pulled from your project metadata. Bundled rules handle common readme sections automatically, and custom rules let you easily extend it to output almost anything.

<!-- tldraw({src: "assets/mdat-flow.tldr"}) -->

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/mdat-flow-c037b16c-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/mdat-flow-c037b16c-light.svg">
  <img alt="tldraw diagram" src="assets/mdat-flow-c037b16c-light.svg">
</picture>

<!-- /tldraw -->

A trivial example...

Given placeholder comments in a Markdown file like this:

`some-file.md`

```md
<!-- title -->
```

Run your file through the tool:

```sh
mdat some-file.md
```

To get:

`some-file.md`

```md
<!-- title -->

# mdat

<!-- /title -->
```

The `<!-- title -->` comment was expanded with content derived from your project's metadata. The rule system behind these expansions is simple to define and readily extensible.

## Getting started

<!-- dependencies -->

### Dependencies

- [Node.js](https://nodejs.org/) 24.16.0 or newer (specifically `^24.16.0 || >=26.3.0`)

<!-- /dependencies -->

Written in TypeScript with bundled type definitions.

<!-- install -->

### Installation

There are several ways to install mdat depending on how you're planning to use it:

#### CLI

Run it once without installing:

```sh
npx mdat
```

Or install it globally with Homebrew:

```sh
brew install kitschpatrol/tap/mdat
```

Or install it globally with npm:

```sh
npm install --global mdat
```

#### Library

Add it to your project to import the TypeScript API. This also puts the `mdat` CLI on your project's path:

```sh
npm install mdat
```

<!-- /install -->

## Features

1. **Minimalist syntax**

   No screaming caps or wordy opening and closing tag keywords:

   ```md
   <!-- title -->

   # mdat

   <!-- /title -->
   ```

2. **Single-comment placeholders**

   Drop in a single opening comment and `mdat` adds the closing tag on expansion:

   ```md
   <!-- title -->
   ```

3. **JSON arguments**

   Pass extra data or configuration into a comment template with JSON:

   ```md
   <!-- title({ prefix: "🙃" }) -->
   ```

   Arguments are parsed with [JSON5](https://json5.org), so quoting keys is optional. The bundled readme rules use [Zod](https://zod.dev) to validate arguments.

4. **Flexible rule system**

   Rules range from a single key-value pair:

   ```ts
   export default { keyword: 'content' }
   ```

   To async functions:

   ```ts
   export default { date: () => `${new Date().toISOString()}` }
   ```

   To full rule objects with metadata:

   ```ts
   export default {
     date: {
       content: () => `${new Date().toISOString()}`,
       order: 1,
     },
   }
   ```

   See the [bundled rules](./src/lib/readme/rules) for more complex examples.

   JSON files can also be used as rule sets. MDAT flattens them so any dot-notated key path becomes a comment keyword.

5. **TypeScript native**

   Rule types are exported, and configuration files can be written in TypeScript.

6. **Validation**

   The `mdat check` command dry-runs an expansion and exits with code 1 if the file on disk has stale content.

7. **Compound rules**

   Compound rules combine several individual rules into a single comment keyword.

   See [`<!-- header -->`](./src/lib/readme/rules/header.ts) for an example.

8. **Polyglot metadata**

   Bundled rules pull normalized metadata from almost any project type via [metascope](https://github.com/kitschpatrol/metascope), not just `package.json`.

   Projects without a package manifest can provide a `metadata.json` file (`metadata.yaml` and `metadata.yml` also work):

   ```json
   {
     "description": "A light sculpture for Disorient.",
     "keywords": ["installation", "led"],
     "repository": "https://github.com/kitschpatrol/asterism"
   }
   ```

   This is a small format for GitHub descriptions, homepages, and topics. Metascope's shared CodeMeta templates also aggregate these fields, and MDAT consumes their normalized result. Project names and richer metadata come from package manifests, `codemeta.json`, or other supported sources; an existing README heading remains a title fallback.

## Usage

> [!WARNING]
>
> **The MDAT CLI tool directly manipulates the contents of Markdown files.**
>
> Make sure any text you care about is committed before running `mdat`, and never directly modify content inside comment expansion blocks.

### CLI

<!-- cli-help -->

#### Commands

##### Command: `mdat`

Work with MDAT placeholder comments in Markdown files.

This section lists top-level commands for `mdat`.

If no command is provided, `mdat expand` is run by default.

Usage:

```txt
mdat [command] [files..] [options]
```

| Command    | Argument                | Description                                                                                                         |
| ---------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `expand`   | `[files..]` `[options]` | Expand MDAT placeholder comments. If no files are provided, the closest readme.md is expanded. _(Default command.)_ |
| `collapse` | `[files..]` `[options]` | Collapse MDAT placeholder comments. If no files are provided, the closest readme.md is collapsed.                   |
| `strip`    | `[files..]` `[options]` | Strip MDAT comments while preserving expanded content. If no files are provided, the closest readme.md is stripped. |
| `check`    | `[files..]` `[options]` | Check if MDAT placeholder comments are up to date. Exits with code 1 if any files have stale or unexpanded content. |
| `create`   | `[options]`             | Create a new Markdown file from a template.                                                                         |

_See the sections below for more information on each subcommand._

##### Subcommand: `mdat expand`

Expand MDAT placeholder comments. If no files are provided, the closest readme.md is expanded.

Usage:

```txt
mdat expand [files..] [options]
```

| Positional Argument | Description                                                                                           | Type     |
| ------------------- | ----------------------------------------------------------------------------------------------------- | -------- |
| `files`             | Markdown file(s) with MDAT placeholder comments. If not provided, the closest readme.md file is used. | `string` |

| Option              | Description                                                                                                                   | Type      | Default                                             |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------- | --------- | --------------------------------------------------- |
| `--verbose`         | Enable verbose logging. All verbose logs are prefixed with their log level and are printed to stderr for ease of redirection. | `boolean` |                                                     |
| `--config`<br>`-c`  | Path(s) to additional mdat configuration files.                                                                               | `array`   |                                                     |
| `--output`<br>`-o`  | Output file directory.                                                                                                        | `string`  | Same directory as input file.                       |
| `--name`<br>`-n`    | Output file name.                                                                                                             | `string`  | Same name as input file. Overwrites the input file. |
| `--print`           | Print the expanded Markdown to stdout instead of saving to a file. Ignores `--output` and `--name` options.                   | `boolean` |                                                     |
| `--format`<br>`-f`  | Format the output with Prettier. Discovers Prettier config from the file path. Requires `prettier` as a peer dependency.      | `boolean` |                                                     |
| `--help`<br>`-h`    | Show help                                                                                                                     | `boolean` |                                                     |
| `--version`<br>`-v` | Show version number                                                                                                           | `boolean` |                                                     |

##### Subcommand: `mdat collapse`

Collapse MDAT placeholder comments. If no files are provided, the closest readme.md is collapsed.

Usage:

```txt
mdat collapse [files..] [options]
```

| Positional Argument | Description                                                                                           | Type     |
| ------------------- | ----------------------------------------------------------------------------------------------------- | -------- |
| `files`             | Markdown file(s) with MDAT placeholder comments. If not provided, the closest readme.md file is used. | `string` |

| Option              | Description                                                                                                                   | Type      | Default                                             |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------- | --------- | --------------------------------------------------- |
| `--verbose`         | Enable verbose logging. All verbose logs are prefixed with their log level and are printed to stderr for ease of redirection. | `boolean` |                                                     |
| `--output`<br>`-o`  | Output file directory.                                                                                                        | `string`  | Same directory as input file.                       |
| `--name`<br>`-n`    | Output file name.                                                                                                             | `string`  | Same name as input file. Overwrites the input file. |
| `--print`           | Print the expanded Markdown to stdout instead of saving to a file. Ignores `--output` and `--name` options.                   | `boolean` |                                                     |
| `--format`<br>`-f`  | Format the output with Prettier. Discovers Prettier config from the file path. Requires `prettier` as a peer dependency.      | `boolean` |                                                     |
| `--help`<br>`-h`    | Show help                                                                                                                     | `boolean` |                                                     |
| `--version`<br>`-v` | Show version number                                                                                                           | `boolean` |                                                     |

##### Subcommand: `mdat strip`

Strip MDAT comments while preserving expanded content. If no files are provided, the closest readme.md is stripped.

Usage:

```txt
mdat strip [files..] [options]
```

| Positional Argument | Description                                                                                           | Type     |
| ------------------- | ----------------------------------------------------------------------------------------------------- | -------- |
| `files`             | Markdown file(s) with MDAT placeholder comments. If not provided, the closest readme.md file is used. | `string` |

| Option              | Description                                                                                                                   | Type      | Default                                             |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------- | --------- | --------------------------------------------------- |
| `--verbose`         | Enable verbose logging. All verbose logs are prefixed with their log level and are printed to stderr for ease of redirection. | `boolean` |                                                     |
| `--output`<br>`-o`  | Output file directory.                                                                                                        | `string`  | Same directory as input file.                       |
| `--name`<br>`-n`    | Output file name.                                                                                                             | `string`  | Same name as input file. Overwrites the input file. |
| `--print`           | Print the expanded Markdown to stdout instead of saving to a file. Ignores `--output` and `--name` options.                   | `boolean` |                                                     |
| `--format`<br>`-f`  | Format the output with Prettier. Discovers Prettier config from the file path. Requires `prettier` as a peer dependency.      | `boolean` |                                                     |
| `--help`<br>`-h`    | Show help                                                                                                                     | `boolean` |                                                     |
| `--version`<br>`-v` | Show version number                                                                                                           | `boolean` |                                                     |

##### Subcommand: `mdat check`

Check if MDAT placeholder comments are up to date. Exits with code 1 if any files have stale or unexpanded content.

Usage:

```txt
mdat check [files..] [options]
```

| Positional Argument | Description                                                                                           | Type     |
| ------------------- | ----------------------------------------------------------------------------------------------------- | -------- |
| `files`             | Markdown file(s) with MDAT placeholder comments. If not provided, the closest readme.md file is used. | `string` |

| Option              | Description                                                                                                                   | Type      |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------- | --------- |
| `--verbose`         | Enable verbose logging. All verbose logs are prefixed with their log level and are printed to stderr for ease of redirection. | `boolean` |
| `--config`<br>`-c`  | Path(s) to additional mdat configuration files.                                                                               | `array`   |
| `--format`<br>`-f`  | Format the output with Prettier. Discovers Prettier config from the file path. Requires `prettier` as a peer dependency.      | `boolean` |
| `--help`<br>`-h`    | Show help                                                                                                                     | `boolean` |
| `--version`<br>`-v` | Show version number                                                                                                           | `boolean` |

##### Subcommand: `mdat create`

Create a new Markdown file from a template.

Usage:

```txt
mdat create [options]
```

| Option                  | Description                                                                                                                                                                                                                                                                                                                             | Type                                                               | Default                                                  |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------- |
| `--verbose`             | Enable verbose logging. All verbose logs are prefixed with their log level and are printed to stderr for ease of redirection.                                                                                                                                                                                                           | `boolean`                                                          |                                                          |
| `--interactive`<br>`-i` | Run the guided interactive `create` process. Set explicitly to `false` to use default values and skip the prompt.                                                                                                                                                                                                                       | `boolean`                                                          | `true`                                                   |
| `--overwrite`           | Replace an existing readme file if one is found.                                                                                                                                                                                                                                                                                        | `boolean`                                                          | `false`, if an existing readme is found, don't touch it. |
| `--output`<br>`-o`      | Output file directory.                                                                                                                                                                                                                                                                                                                  | `string`                                                           | Same directory as input file.                            |
| `--expand`<br>`-e`      | Automatically run `mdat` immediately after creating the readme template.                                                                                                                                                                                                                                                                | `boolean`                                                          | `true`                                                   |
| `--template`<br>`-t`    | Specify a template to use for the new readme.                                                                                                                                                                                                                                                                                           | `"MDAT Readme"` `"Standard Readme Basic"` `"Standard Readme Full"` | `"MDAT Readme"`                                          |
| `--compound`            | Use compound comment version of the template to replace several individual comment placeholders where possible. This combines things like `<!-- title -->`, `<!-- badges -->`, etc. in a single `<!-- header -->` comment. It's less clutter when you're editing, but it's also less explicit. The final readme.md output is identical. | `boolean`                                                          | `true`                                                   |
| `--help`<br>`-h`        | Show help                                                                                                                                                                                                                                                                                                                               | `boolean`                                                          |                                                          |
| `--version`<br>`-v`     | Show version number                                                                                                                                                                                                                                                                                                                     | `boolean`                                                          |                                                          |

<!-- /cli-help -->

#### Examples

##### Expand the nearest readme

```sh
mdat
```

##### Expand a specific file

```sh
mdat your-file.md
```

##### Expand multiple files

```sh
mdat *.md
```

##### Additional config

```sh
mdat --config rules.ts more-rules.js yet-more-rules.json
```

##### Check if a file is up to date

```sh
mdat check
```

##### Collapse expanded content

```sh
mdat collapse
```

##### Strip MDAT comments from expanded content

```sh
mdat strip
```

##### Expand and format with Prettier

```sh
mdat --format
```

##### Create a starter readme from scratch

```sh
mdat create
```

### Library

`mdat` exports functions for expanding, collapsing, checking, and creating Markdown files programmatically.

#### `expand` / `expandString`

Expands MDAT comments in one or more files. If no files are provided, auto-finds the closest readme. Writing is the caller's responsibility. Call `.toString()` on the returned [VFile](https://github.com/vfile) to get the result.

```ts
import { expand } from 'mdat'
import { write } from 'to-vfile'

const [file] = await expand('readme.md')
await write(file)
```

<!-- eslint-disable unicorn/prefer-options-parameter -->

```ts
function expandString(
  markdown: string,
  config?: ConfigToLoad,
  options?: { format?: boolean },
): Promise<VFile>
```

<!-- eslint-enable unicorn/prefer-options-parameter -->

#### `collapse` / `collapseString`

Removes expanded content, leaving only the opening comment placeholders. Same signatures as `expand` / `expandString`.

#### `strip` / `stripString`

Strips all MDAT comment tags (both opening and closing) while preserving expanded content between them. Same signatures as `expand` / `expandString` (without the `config` parameter, since rules are not needed).

This is useful for producing a "clean" Markdown file that doesn't need future content updates via MDAT.

#### `check` / `checkString`

Dry-run expand and compare with the file on disk. Returns `inSync: false` if the file would change. When stale, per-tag diagnostic messages are added to the result VFile identifying which specific tags are stale or unexpanded. Use `reporterMdat` from `remark-mdat` to display these messages.

#### `create` / `createInteractive`

```ts
function create(options?: {
  compound?: boolean
  expand?: boolean
  output?: string
  overwrite?: boolean
  template?: string
}): Promise<string>
```

Creates a new readme from a bundled template. `createInteractive` runs the same flow with interactive prompts.

#### `loadConfig`

```ts
function loadConfig(options?: {
  additionalConfig?: ConfigToLoad
  defaults?: Config
  searchFrom?: string
}): Promise<Config>
```

Discovers and loads configuration via [cosmiconfig](https://github.com/cosmiconfig/cosmiconfig), merges with defaults and additional config, and returns a validated `Config` object. Useful for advanced use cases or passing into [`remark-mdat`](https://github.com/kitschpatrol/remark-mdat) directly.

### Configuration

Configuration is defined in config files discovered automatically by cosmiconfig, or provided explicitly via `--config`.

TypeScript or JavaScript configuration files are recommended. The file default-exports a `Config` record:

```ts
// Your mdat.config.ts
import { defineConfig } from 'mdat'

export default defineConfig({
  date: {
    content: () => new Date().toISOString(),
    order: 1,
  },
  greeting: 'Hello, world!',
})
```

The configuration file may be located in any [cosmiconfig search location](https://github.com/cosmiconfig/cosmiconfig?tab=readme-ov-file#searchplaces). `mdat.config.ts` in the project root is the most common choice.

#### Configuration in package.json

Shared configurations can be specified in `package.json` by passing a string that resolves to a module with a default `Config` export:

```json
{
  "mdat": "@kitschpatrol/mdat-config"
}
```

Rules can also be defined directly in `package.json`:

```json
{
  "mdat": {
    "what": "hath god wrought"
  }
}
```

> [!NOTE]
>
> `mdat` also searches for and merges any ambient Remark configuration, from `.remarkrc` files (JSON, YAML, JavaScript, or TypeScript) or a `remarkConfig` field in `package.json`. This is unrelated to mdat rules, but it can affect how Markdown is rendered.

#### Config format

A config is a record whose keys become comment keywords:

```ts
type Config = Record<string, Rule>

type Rule =
  | ((options: JsonValue, context: RuleContext) => Promise<string> | string)
  | Rule[]
  | string
  | {
      content:
        ((options: JsonValue, context: RuleContext) => Promise<string> | string) | Rule[] | string
      order?: number
    }

type RuleContext = {
  filePath: string | undefined
  frontmatter: Record<string, unknown> | undefined
  tree: Root
}
```

Simple rules are strings or functions on the key. For metadata like processing order, use the object form with a `content` key. The `content` value can be an array of `Rule` objects for compound rules.

When multiple config files are loaded, they are merged. CLI `--config` takes precedence over ambient configuration, and the last rule for a given key wins.

### Creating custom rules

See the [Examples section](https://github.com/kitschpatrol/remark-mdat#examples) of the `remark-mdat` readme, or look at the [bundled rules](./src/lib/readme/rules) for complex examples.

### Bundled rules

Every stand-alone rule that generates a section of the readme emits its own heading, and accepts two options to control it:

- `heading` is `true` by default, which emits the rule's standard heading. Pass a string to replace the heading text, or `false` to leave the heading out, e.g. when you've written your own heading above the comment, or when the same rule appears several times in one section.

- `headingLevel` (`1`-`6`) sets the heading's Markdown level. Any sub-headings are nested one level deeper, whether or not the heading itself is shown. The defaults match each rule's placement in the bundled MDAT Readme template: `2` for top-level sections (`table-of-contents`, `contributing`, `license`, and `skills`), and `3` for the rules that sit under "Getting started" (`dependencies`, `install`, and `development-dependencies`).

```md
<!-- install({ heading: "Setup", headingLevel: 2 }) -->
```

Rules that generate inline content, like `badges`, `code`, and `size`, have no heading. Rule plugins follow the same convention.

#### Stand-alone

- ##### `<!-- title -->`

  The project name, derived from project metadata.

- ##### `<!-- banner -->`

  Looks for an image in the project directory for use as a banner. Searches for typical names and formats.

- ##### `<!-- badges -->`

  Generates badges based on project metadata. Each badge has an option. Leave it out for the default behavior, pass `false` to hide the badge, or pass `true` to require it, which reports an error if the metadata the badge needs is missing. Two options also take a value that replaces the detected metadata.

  | Option              | Badge                                                                                | Default                                                                 | Value                                           |
  | ------------------- | ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------- | ----------------------------------------------- |
  | `npm`               | NPM version, for each package                                                        | Shown for public packages                                               | Package names (`string[]`), useful in monorepos |
  | `license`           | License                                                                              | Shown when a license file matches a known SPDX license                  |                                                 |
  | `ci`                | GitHub Actions CI status                                                             | Shown when a workflow is named "CI"                                     |                                                 |
  | `gitLfs`            | Git LFS                                                                              | Shown when the repository tracks files with Git LFS                     |                                                 |
  | `vscode`            | VS Code Marketplace version                                                          | Shown for VS Code extensions hosted on GitHub                           |                                                 |
  | `homebrew`          | Homebrew tap                                                                         | Shown when a `brewpub --tap` invocation is found in the package scripts | Formula (`"owner/tap/formula"`)                 |
  | `githubRelease`     | Latest GitHub release                                                                | Hidden                                                                  |                                                 |
  | `npmDownloads`      | Monthly NPM downloads, for each package                                              | Hidden                                                                  |                                                 |
  | `obsidianDownloads` | Obsidian community plugin downloads                                                  | Hidden                                                                  |                                                 |
  | `bundleSize`        | [Bundlephobia](https://bundlephobia.com) minified and gzipped size, for each package | Hidden                                                                  |                                                 |

  Badges appear in the order of the table, followed by `custom` badges, which take a `Record<string, { image: string, link: string }>` keyed by alt text.

  The download and size badges cover the packages listed in `npm`, or the current package if it's public, even when `npm` is `false`. VS Code extensions are identified by the `publisher` and `engines.vscode` fields in `package.json`. Shields.io retired its Marketplace badge, so the version is read from `package.json` in the GitHub repository instead, respecting `repository.directory` in monorepos. The Homebrew formula is detected the same way as in the `install` rule. The GitHub release badge needs a GitHub repository URL, and the Obsidian downloads badge reads the plugin ID from `manifest.json`.

  ```md
  <!-- badges({ ci: false, npmDownloads: true }) -->
  ```

- ##### `<!-- description -->`

  The project description. Also aliased as `<!-- short-description -->` for [standard-readme](https://github.com/RichardLitt/standard-readme/blob/main/spec.md) compatibility.

- ##### `<!-- install -->`

  Install instructions derived from `package.json`, written for people consuming the package rather than developing it, so they always use `npm`. Packages with a `bin` get CLI instructions (`npx`, Homebrew, and `npm install --global`), packages with an entry point (`exports`, `main`, `module`, or `types`) get library instructions (`npm install`), and packages with both get a section for each. The Homebrew option appears automatically when a `brewpub --tap` invocation is found in the package scripts, and can be set explicitly with `homebrew: "owner/tap/formula"` or suppressed with `homebrew: false`. Pass `dev: true` to recommend `npm install --save-dev` for tooling packages. Private packages are rejected. Falls back to `pip`, `cargo`, `gem`, or `go install` for Python, Rust, Ruby, and Go projects. The optional `headingLevel` sets the Markdown heading level and defaults to `3`, matching the template's placement under a "Getting started" section:

  ```md
  <!-- install({ headingLevel: 2, dev: true, homebrew: false }) -->
  ```

  Also aliased as `<!-- installation -->`.

- ##### `<!-- dependencies -->`

  Documents platform requirements and peer dependencies. Lists runtime platforms (Node, Python, Rust, Go, Ruby, etc.) with version constraints from `engines` or equivalent metadata, supported operating systems, and required peer dependencies with links to npm. Optional peer dependencies are left out. Version ranges are described in plain language (`>=24.16.0` becomes "24.16.0 or newer"), with the exact range included when it can't be summarized that simply. The optional `headingLevel` sets the Markdown heading level and defaults to `3`.

- ##### `<!-- development-dependencies -->`

  Documents the tools needed to work on the project itself, derived from the `devEngines` and `packageManager` fields in `package.json`. Lists required runtimes and package managers with links and version constraints. The optional `headingLevel` sets the Markdown heading level and defaults to `3`. Also aliased as `<!-- dev-dependencies -->`.

- ##### `<!-- table-of-contents -->`

  Auto-generated via [mdast-util-toc](https://github.com/syntax-tree/mdast-util-toc). The optional `depth` limits how deeply nested headings are listed and defaults to `3`. Also aliased as `<!-- toc -->`.

- ##### `<!-- contributing -->`

  Invites issues and pull requests with links derived from project metadata. Mentions [ksc](https://github.com/kitschpatrol/shared-config) only when `package.json` lists `@kitschpatrol/shared-config` as a dependency, and [Chagent](https://github.com/kitschpatrol/chagent) only when `package.json` lists `@kitschpatrol/chagent` as a dependency and the project root contains a `changelog.md` file. It also credits [brewpub](https://github.com/kitschpatrol/brewpub) for publishing the Homebrew formula when the package declares a regular or development dependency on `brewpub` or a package script invokes `brewpub --tap <owner>/<tap>`.

- ##### `<!-- license -->`

  Documents the project license.

- ##### `<!-- code({ file: "./file.ts" }) -->`

  Embeds a code block from elsewhere in your repository.

- ##### `<!-- size({ file: "./package.json" }) -->`

  Embeds a file's size, with optional Brotli or Gzip compressed size.

- ##### `<!-- size-table({ files: [".gitignore", "license.txt"] }) -->`

  A table of files and their compressed sizes. The optional `precision` sets the maximum number of decimal places and defaults to `0`:

  <!-- size-table({ files: [".gitignore", "license.txt"] }) -->

  | File        | Original | Gzip  | Brotli |
  | ----------- | -------- | ----- | ------ |
  | .gitignore  | 365 B    | 279 B | 252 B  |
  | license.txt | 1 kB     | 659 B | 468 B  |

  <!-- /size-table -->

- ##### `<!-- skills -->`

  Documents the [Agent Skills](https://agentskills.io) bundled with the project and how to install them. Detects skills from `skills/<name>/SKILL.md` files, and gives each one a "Skill:" sub-heading linking to its `SKILL.md` file, followed by the first sentence of the description from its frontmatter. Publishable npm packages get instructions for linking skills from the installed package with pnpm's [`pnpm approve`](https://pnpm.io/agent-skills) or the `experimental_sync` command of Vercel's [skills CLI](https://github.com/vercel-labs/skills), and for installing them from the repository with `skills add`. Private packages and non-Node projects only get the repository instructions. Reports an error if no skills are found. Remember to include the `skills` directory in the `files` field of `package.json`. The optional `headingLevel` sets the Markdown heading level and defaults to `2`.

#### Compound

Compound rules combine several stand-alone rules under a single keyword. Options are passed as an array with one entry per stand-alone rule, in order, e.g. `<!-- footer([{ headingLevel: 3 }, { heading: "Legal", headingLevel: 3 }]) -->`.

- ##### `<!-- header -->`

  Combines rules commonly applied at the top of a readme:

  ```md
  <!-- title -->
  <!-- banner -->
  <!-- badges -->
  <!-- shortDescription -->
  ```

- ##### `<!-- footer -->`

  Combines rules commonly applied at the end:

  ```md
  <!-- contributing -->
  <!-- license -->
  ```

#### Bundled templates

The `create` command provides starter readme templates:

- **MDAT Readme** — An expansive starting point. The readme in this repo was started from this template.
- **Standard Readme basic** — Only the "required" sections from the [Standard Readme](https://github.com/RichardLitt/standard-readme/blob/main/spec.md) spec.
- **Standard Readme full** — All sections from the [Standard Readme](https://github.com/RichardLitt/standard-readme/blob/main/spec.md) spec.

If the project has agent skills in `skills/<name>/SKILL.md`, a `<!-- skills -->` placeholder is added after the template's "Usage" section.

## Plugins

Rule plugins are packages for sharing mdat expansion rules across projects.

### Installing a rule plugin

```sh
npm install mdat-plugin-example
```

Spread the plugin into your configuration:

```ts
// Your mdat.config.ts
import { defineConfig } from 'mdat'
import example from 'mdat-plugin-example'

export default defineConfig({
  ...example,
})
```

Then use the rule in Markdown:

```md
<!-- example -->
```

And expand:

```sh
mdat
```

### Creating a rule plugin

A rule plugin is an ESM module with a default export of `Config`. By convention, use the `mdat-plugin-` name prefix.

```ts
import type { Config } from 'mdat'

export default {
  hello: {
    content() {
      return 'Hello from an mdat plugin!'
    },
  },
} satisfies Config
```

See [mdat-plugin-example](https://github.com/kitschpatrol/mdat-plugin-example) for a complete example.

### Available rule plugins

#### [mdat-plugin-tldraw](https://github.com/kitschpatrol/mdat-plugin-tldraw)

Embed [tldraw](https://www.tldraw.com) files in your readme.

Example: `<!-- tldraw({ src: "./sketch.tldr" }) -->`

#### [mdat-plugin-cli-help](https://github.com/kitschpatrol/mdat-plugin-cli-help)

Transform a CLI command's `--help` output into Markdown tables. Recursively calls `--help` on subcommands. Currently parses [Yargs](https://yargs.js.org), [Meow](https://github.com/sindresorhus/meow), and [Commander](https://github.com/tj/commander.js) help output formats, falling back to a plain text code block as necessary.

Example: `<!-- cli-help -->`

#### [mdat-plugin-api-help](https://github.com/kitschpatrol/mdat-plugin-api-help)

Generate API documentation for a TypeScript package's public exports. Runs [TypeDoc](https://typedoc.org) over the package's entry point and embeds signatures, JSDoc descriptions, parameter and property tables, and examples as Markdown. A compact format renders one table row per export for large or namespaced APIs, and exports can be selected by name.

Example: `<!-- api-help({ format: "compact", include: ["sync*"] }) -->`

<!-- skills -->

## Agent skills

This project bundles 2 [Agent Skills](https://agentskills.io) in its published package to help coding agents work with mdat.

To link the skills into your project with [pnpm](https://pnpm.io/agent-skills) 12.11 or later, approve the package once and pnpm links its skills on every install:

```sh
pnpm approve mdat
```

With other package managers, sync the skills from your project root with Vercel's [skills CLI](https://github.com/vercel-labs/skills):

```sh
npx skills experimental_sync
```

Or install globally:

```sh
npx skills add kitschpatrol/mdat --global
```

Included skills:

### Skill: [`mdat`](skills/mdat/SKILL.md)

Use and configure mdat, the Markdown Autophagic Template CLI and library that expands HTML comment placeholders such as `<!-- title -->` in Markdown files.

### Skill: [`mdat-plugin-authoring`](skills/mdat-plugin-authoring/SKILL.md)

Write custom mdat expansion rules and publishable mdat rule plugins (mdat-plugin-\* packages).

<!-- /skills -->

## Migrating from 1.x to 2.x or 3.x

The 2.0 version introduces significant breaking changes in the interest of simplicity and a somewhat narrowed scope of concerns. 3.0 was a mostly non-breaking, only dropping support for Node 22.

Plugin compatibility was broken from 1.x to 2.x, but maintained in 3.x.

Details of the changes and migration strategies are enumerated below.

### Flat CLI commands

The `mdat readme` subcommand is gone. All commands are now top-level:

| v1                  | v2              |
| ------------------- | --------------- |
| `mdat readme`       | `mdat`          |
| `mdat readme init`  | `mdat create`   |
| `mdat readme check` | `mdat check`    |
| `mdat expand`       | `mdat expand`   |
| `mdat collapse`     | `mdat collapse` |
| _no equivalent_     | `mdat strip`    |

Running `mdat` with no arguments expands the closest readme, matching the behavior of the 1.x `mdat readme` command.

### Polyglot metadata

Readme rules no longer read from `package.json` directly. Instead, mdat uses [metascope](https://github.com/kitschpatrol/metascope) to aggregate metadata across ecosystems (Node, Python, Rust, Go, Ruby, etc.). Rules like `<!-- title -->`, `<!-- description -->`, and `<!-- license -->` now work in non-Node projects.

### Simplified configuration

The v1 `Config` type (which had fields like `addMetaComment`, `assetsPath`, `closingPrefix`, etc.) is gone. Configuration files now export a flat `Config` record of rules directly:

```ts
// Mdat.config.ts (v2)
import { defineConfig } from 'mdat'

export default defineConfig({
  hello: 'world',
})
```

The `--assets`, `--package`, `--meta`, `--prefix`, and `--rules` CLI options have been removed. Use `--config` (`-c`) to provide additional config files.

### Stricter argument syntax

In 2.x, arguments **must** use function-call syntax with parentheses

```md
<!-- greeting({name: 'Alice'}) -->
```

### New functionality

- The new `--format` flag runs expanded output through Prettier with local configuration before writing.
- The badges rule now detects GitHub Actions CI workflows and includes a CI status badge automatically.
- Check command reimplemented as a simplified dry-run expand and diff and reporting if content is unexpanded or out of date. Respects the `--format` flag.

### Rule shape changes

See [the `remark-mdat`](https://github.com/kitschpatrol/remark-mdat/blob/main/readme.md#migrating-from-1x-to-2x) project readme for details on lower-level changes to how rules are defined and structured.

## Background

### Motivation

A package definition file like `package.json` is the canonical source of truth for a project's metadata, yet fragments of it end up duplicated in the readme. Keeping them in sync is tedious.

MDAT solves this by turning HTML comments in Markdown into placeholders for dynamic content. Run `mdat` and the comments expand with content pulled from your project metadata. The file is updated in place.

### Similar projects

There's quite a bit of prior art and similar explorations of this problem space:

- Benjamin Lupton's [projectz](https://github.com/bevry/projectz)\
  Goes way back.

- David Wells' [Markdown Magic](https://github.com/DavidWells/markdown-magic)\
  I somehow missed the existence of this one until after building out MDAT. It's very similar conceptually, and has a nice ecosystem of plugins.

- Titus Wormer's [mdast-zone](https://github.com/syntax-tree/mdast-zone)\
  Allows comments to be used as ranges or markers in Markdown files. Similar tree parsing and walking strategy to MDAT. Mdast-zone uses different syntax for arguments, and requires both opening and closing tags to be present for expansion to occur.

- Jason Dent's [inject-markdown](https://github.com/streetsidesoftware/inject-markdown)

- lillallol's [md-in-place](https://www.npmjs.com/package/md-in-place)

- [AutoMD](https://automd.unjs.io/)\
  Extremely similar functionality to mdat. The project was initiated around the same time as MDAT, but I didn't find the project until a few years later. Ships passing in the night.

- Franck Abgrall's [readme-md-generator](https://github.com/kefranabg/readme-md-generator)

- Anders Pitman's [tuplates](https://github.com/anderspitman/tuplates-py)

- VitePress' [Markdown file inclusion](https://vitepress.dev/guide/markdown#markdown-file-inclusion)

- Hiroki Osame's [comment-mark](https://github.com/privatenumber/comment-mark)

- Hiroki Osame's [mdeval](https://github.com/privatenumber/mdeval)\
  The best name!

### Implementation notes

This project was split from a monorepo containing both `mdat` and `remark-mdat` into separate repos in July 2024.

The name "MDAT" is an acronym for the "Markdown Autophagic Template" system, so named because of the circularity of a templating system where the input file is also the output file.

Run `pnpm bench` to compare performance against `test/benchmarks/baseline.json`. Run `pnpm bench:baseline` to refresh the saved results using Vitest 5's benchmark format. Both commands support filters such as `-t loadConfig`; refreshing a filtered subset preserves the other baselines. Use the same machine and Node.js version for meaningful comparisons.

## Maintainers

[kitschpatrol](https://github.com/kitschpatrol)

## Acknowledgments

- The [unified](https://unifiedjs.com), [remark](https://remark.js.org), and [unist](https://github.com/syntax-tree/unist) / [mdast](https://github.com/syntax-tree/mdast) ecosystem does the heavy lifting of Markdown parsing and transformation.

- Richard Litt's [Standard Readme](https://github.com/RichardLitt/standard-readme) specification inspired the bundled templates.

<!-- footer -->

## Contributing

[Issues](https://github.com/kitschpatrol/mdat/issues) are welcome and appreciated.

Please open an issue to discuss changes before submitting a pull request. Unsolicited PRs are unlikely to be merged.

This repository uses [ksc](https://github.com/kitschpatrol/shared-config) to handle linting and formatting with the usual tools, plus [mdat](https://github.com/kitschpatrol/mdat) for readme placeholder expansion, [chagent](https://github.com/kitschpatrol/chagent) to maintain the [changelog](changelog.md), and [brewpub](https://github.com/kitschpatrol/brewpub) to publish the Homebrew formula.

## License

[MIT](license.txt) © [Eric Mika](https://ericmika.com)

<!-- /footer -->
