<div align="center">

# Nobody Builds Alone

**Three npm dependencies led to 501 contributor accounts. Who’s behind your project?**

[**Explore a GitHub repo →**](https://kishormorol.github.io/nobody-builds-alone/) · [Follow a real connection](https://kishormorol.github.io/nobody-builds-alone/?repo=kishormorol%2Fadaptive-ai-scaffold&account=19343) · [Watch the 12-second demo](https://kishormorol.github.io/nobody-builds-alone/launch/)

[![A single GitHub avatar expands into an orbit of contributors and returns as a mosaic of their portraits](assets/reveal.gif)](https://kishormorol.github.io/nobody-builds-alone/?repo=kishormorol%2Fadaptive-ai-scaffold)

Runs in your browser · No sign-in or API key · [MIT](LICENSE)

</div>

I opened the [package.json for my research app](https://github.com/kishormorol/adaptive-ai-scaffold/blob/main/package.json) and found three names I recognized. Then I followed the [lockfile](https://github.com/kishormorol/adaptive-ai-scaffold/blob/main/package-lock.json) and found a connection I’d missed.

**Adaptive AI Scaffold → Next.js → PostCSS → [@ai](https://kishormorol.github.io/nobody-builds-alone/?repo=kishormorol%2Fadaptive-ai-scaffold&account=19343)**

GitHub lists that same account among contributors to another dependency, caniuse-lite. Across ten upstream repositories the sample contained 501 distinct accounts. The links show where those accounts contributed. They can’t tell us whose code shipped in my app.

## Try a project

Pick a saved snapshot or [paste a public GitHub URL](https://kishormorol.github.io/nobody-builds-alone/) with supported dependencies in its root manifest. Use Auto to open a saved example, or pick a format to request a live scan.

| December 2026 snapshot | Direct dependencies | Upstream repos sampled | Distinct accounts |
| --- | ---: | ---: | ---: |
| [Adaptive AI Scaffold](https://kishormorol.github.io/nobody-builds-alone/?repo=kishormorol%2Fadaptive-ai-scaffold) | 3 | 10 | [501](data/0.json) |
| [VS Code](https://kishormorol.github.io/nobody-builds-alone/?repo=microsoft%2Fvscode) | 68 | 9 | [359](data/2.json) |
| [Express](https://kishormorol.github.io/nobody-builds-alone/?repo=expressjs%2Fexpress) | 28 | 10 | [213](data/1.json) |

| Additional snapshots | Supported direct dependencies | Upstream repos sampled | Distinct accounts |
| --- | ---: | ---: | ---: |
| [Requests · Python](https://kishormorol.github.io/nobody-builds-alone/?repo=psf%2Frequests) | 4 | 4 | [189](data/3.json) |
| [ripgrep · Rust](https://kishormorol.github.io/nobody-builds-alone/?repo=BurntSushi%2Fripgrep) | 7 | 7 | [374](data/4.json) |
| [GitHub CLI · Go](https://kishormorol.github.io/nobody-builds-alone/?repo=cli%2Fcli) | 44 | 10 | [277](data/5.json) |

The samples cover different fractions of each project. Comparing totals won’t tell you which project has the largest community.

- **Find a person.** Drag the globe and pick a portrait, or select **Find my name** and search by GitHub username. The search covers the loaded project and all six saved examples, plus projects opened in this tab.
- **Share a connection.** Select **Copy credit link** to open that account’s paths directly. The link uses the public repository name and GitHub account ID. A live result can change as the project evolves.
- **Make a portrait.** Switch to **Mosaic** and select **Share credits → Save poster**. [Show your discovery](https://github.com/kishormorol/nobody-builds-alone/discussions/1) or [download the launch videos](https://kishormorol.github.io/nobody-builds-alone/launch/).

- **Export a video or contributor card.** Choose **Share credits → Save 12s video** and keep the tab visible. Compatible browsers produce a silent WebM or MP4. Select any account to save a square PNG of its first sampled path.

## Add credits to your README

**[Set up the weekly GitHub Action](ACTION.md)** to keep the sample fresh. The widget below uses a live scan of the research app and can differ from the December snapshot.

Choose **Share credits → Save animated widget**, put `nobody-builds-alone.svg` beside your README and paste the generated Markdown. The SVG is self-contained. Generate it again to update the count.

[![Automatically refreshed contributor widget](assets/latest.svg)](https://kishormorol.github.io/nobody-builds-alone/?repo=kishormorol%2Fadaptive-ai-scaffold&format=javascript)

## Supported manifests

Auto tries the following root formats in order. Choose one explicitly for a mixed-language repository.

| Ecosystem | Inputs and limits |
|---|---|
| JavaScript | Root package.json dependencies. Reads npm lockfiles with a packages map, pnpm root importers and Yarn Classic or Berry npm entries. Resolves one path per package name. Nonstandard lockfiles can fall back to direct metadata. |
| Python | PEP 621 dependencies, common Poetry entries or ordinary requirements.txt lines. Looks up current PyPI source links, without evaluating markers, installing extras or following includes. |
| Rust | Cargo.toml direct registry dependencies, including renamed packages. Up to ten current crates.io entries with a delay between requests. |
| Go | Direct github.com module paths in go.mod. Ignores indirect or replaced modules and other hosts. |

Only the JavaScript reader follows transitive packages. For other ecosystems the direct count reflects supported declarations. Workspace-only repos, private registries and local paths are outside the intended scope. These readers are bounded approximations, not full package resolvers.

## What counts?

1. Read the root runtime dependencies. Follow up to four levels with a supported JavaScript lockfile. Keep one short path per package name, up to 32 names. With no supported lockfile, inspect direct dependencies only. For unresolved ranges, use the latest npm metadata.
2. Map package metadata to public GitHub sources. Sample the first page of up to 100 records from the [contributors endpoint](https://docs.github.com/en/rest/repos/repos#list-repository-contributors) for each of up to ten linked repositories in traversal order.
3. Exclude non-user accounts and common bot names. Deduplicate by account ID. Select **Coverage and source repositories** to inspect the date, limits and selected paths.

These are samples of repository history. Contributors may have worked on another package in a monorepo, documentation or a later version. Bots may remain. Private work, unlinked commits and many forms of contribution are missing. Projects with only development dependencies or workspace references may have no results.

The globe’s connecting lines are decorative. Use the credit links to verify actual package paths. A mosaic may repeat a few tiles to fill the square.

## Run locally

[Download the single HTML file](https://github.com/kishormorol/nobody-builds-alone/raw/main/launch/preview.html) and open it in a browser. The six snapshots work offline with initials in place of portraits. Live queries and avatar downloads require an internet connection.

To work on the source, run this from the repository root and open [localhost:4189](http://127.0.0.1:4189/).

```sh
python3 -m http.server 4189 --bind 127.0.0.1
```

Use Node 22+ for the checks and to regenerate the single-file preview. The website uses JavaScript modules and Canvas with no runtime dependencies.

```sh
node --test tests/*.test.mjs
node scripts/preview.mjs
```

To refresh the saved samples intentionally, run `node scripts/snapshot.mjs` with the authenticated GitHub CLI. Review any changes to paths and counts, then update the example checks, preview, widget and graphics together.

The TOML and YAML readers are bundled locally. See the [TOML](vendor/smol-toml-LICENSE.txt) and [YAML](vendor/yaml-LICENSE.txt) licenses. To regenerate the parser bundle with the pinned build tools run `sh scripts/parsers.sh` and regenerate the preview.

## Privacy and attribution

GitHub receives public project and avatar requests. npm, PyPI or crates.io receive relevant package queries. Use public repositories only and never paste tokens. The site has no analytics scripts or user database. Saved samples include public GitHub handles and IDs.

[Report an incorrect path](https://github.com/kishormorol/nobody-builds-alone/issues/new) · [Contribute a lockfile reader](CONTRIBUTING.md) · [Contact the maintainer about removal](https://github.com/kishormorol)

Created by [Kishor Morol](https://github.com/kishormorol). The [MIT license](LICENSE) covers the code. Third-party profile images belong to their respective owners. Inclusion doesn’t imply endorsement.
