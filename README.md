<div align="center">

# Nobody Builds Alone

**What does your project have in common with VS Code?**

[Compare two repos](https://kishormorol.github.io/nobody-builds-alone/?repo=kishormorol%2Fadaptive-ai-scaffold&compare=microsoft%2Fvscode&via=1404810) · [Discover your impact](https://kishormorol.github.io/nobody-builds-alone/#impact) · [Try GitHub Wrapped](https://kishormorol.github.io/nobody-builds-alone/?repo=expressjs%2Fexpress&year=2025)

[**Use the GitHub Action**](#github-action-quickstart) · [**Explore a GitHub repo →**](https://kishormorol.github.io/nobody-builds-alone/) · [Follow a real connection](https://kishormorol.github.io/nobody-builds-alone/?repo=kishormorol%2Fadaptive-ai-scaffold&account=19343) · [Watch the 12-second demo](https://kishormorol.github.io/nobody-builds-alone/launch/)

[![A single GitHub avatar expands into an orbit of contributors and returns as a mosaic of their portraits](assets/reveal.gif)](https://kishormorol.github.io/nobody-builds-alone/?repo=kishormorol%2Fadaptive-ai-scaffold)

Runs in your browser · No sign-in or API key · [MIT](LICENSE)

</div>

I opened the [package.json for my research app](https://github.com/kishormorol/adaptive-ai-scaffold/blob/main/package.json) and found three names I recognized. Then I followed the [lockfile](https://github.com/kishormorol/adaptive-ai-scaffold/blob/main/package-lock.json) and found a connection I’d missed.

**Adaptive AI Scaffold → Next.js → PostCSS → [@ai](https://kishormorol.github.io/nobody-builds-alone/?repo=kishormorol%2Fadaptive-ai-scaffold&account=19343)**

GitHub lists that same account among contributors to another dependency, caniuse-lite. Across ten upstream repositories the sample contained 501 distinct accounts. The links show where those accounts contributed. They can’t tell us whose code shipped in my app.

## Seven accounts in common

I compared Adaptive AI Scaffold with VS Code. The two samples shared seven accounts even though they covered entirely different upstream repositories. One route leads to React and another to Parcel Watcher. [Inspect both paths](https://kishormorol.github.io/nobody-builds-alone/?repo=kishormorol%2Fadaptive-ai-scaffold&compare=microsoft%2Fvscode&via=1404810).

[![A shared GitHub account connects Adaptive AI Scaffold through React and VS Code through Parcel Watcher](assets/connection.png)](https://kishormorol.github.io/nobody-builds-alone/?repo=kishormorol%2Fadaptive-ai-scaffold&compare=microsoft%2Fvscode&via=1404810)

| Try it | What you get |
| --- | --- |
| [Small World](https://kishormorol.github.io/nobody-builds-alone/#discover) | Automatic matches against 101 indexed projects. Different upstream paths get priority. |
| [Repo vs Repo](https://kishormorol.github.io/nobody-builds-alone/?repo=psf%2Frequests&compare=BurntSushi%2Fripgrep) | Shared IDs, overlapping repositories, source links, a PNG card and a link to your selected connection. |
| [Discover your impact](https://kishormorol.github.io/nobody-builds-alone/?impact=1404810) | Enter your exact GitHub handle to see which indexed projects connect to your upstream work. |
| [Open Source DNA](https://kishormorol.github.io/nobody-builds-alone/?repo=cli%2Fcli&view=dna) | Each sector represents an upstream source. Dots show accounts and rings show dependency depth. |
| [GitHub Wrapped](https://kishormorol.github.io/nobody-builds-alone/?repo=expressjs%2Fexpress&year=2025) | Compare sampled direct package names from public default-branch commits at the start and end of a year. Current years run through today. |
| [Movie credits](https://kishormorol.github.io/nobody-builds-alone/?repo=expressjs%2Fexpress&view=movie) | Download a standalone scrolling credits reel. [Generate one per release](ACTION.md#attach-movie-credits-to-each-release). |
| [Living README](ACTION.md) | Weekly widget, newly observed accounts and a Markdown summary. |

The initial index contains **10,915 unique GitHub accounts across 101 public projects**. Six featured snapshots stay fixed for reproducible examples. The other [95](data/catalog.json) refresh monthly, sampling up to five upstream repositories per project. Dates are visible on individual paths. The full index is searchable in your browser. An absent match means only that this sample has no record.

[See the 20-project pilot and its limits](launch/second-wave.md#validate-the-idea) · [Download launch cards and videos](https://kishormorol.github.io/nobody-builds-alone/launch/)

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

- **Find a person.** Drag the globe and pick a portrait, or select **Find my name** and search by GitHub username. The search includes the index and projects opened in this tab. The impact card uses only indexed projects so that shared results are reproducible across browsers until the index refreshes.
- **Share a connection.** Select **Copy credit link** to open that account’s paths directly. The link uses the public repository name and GitHub account ID. A live result can change as the project evolves.
- **Make a portrait.** Switch to **Mosaic** and select **Share credits → Save poster**. [Show your discovery](https://github.com/kishormorol/nobody-builds-alone/discussions/1) or [download the launch videos](https://kishormorol.github.io/nobody-builds-alone/launch/).

- **Export a video or contributor card.** Choose **Share credits → Save 12s video** and keep the tab visible. Compatible browsers produce a silent WebM or MP4. Select any account to save a square PNG of its first sampled path.

## GitHub Action quickstart

Add these steps to a job on a Linux runner for a public project with a [supported root manifest](#supported-manifests). The Action samples upstream contributors without installing your project’s dependencies.

```yaml
steps:
  - uses: actions/setup-node@v4
    with:
      node-version: 22
  - uses: kishormorol/nobody-builds-alone@v0.3.1
    id: credits
  - run: echo "Sampled ${{ steps.credits.outputs.accounts }} upstream accounts" >> "$GITHUB_STEP_SUMMARY"
```

The default run writes `nobody-builds-alone.svg` in the workspace. [Keep the image in your README](https://github.com/kishormorol/nobody-builds-alone/blob/v0.3.1/ACTION.md#weekly-readme) with a weekly commit, or [attach a credits reel to releases](https://github.com/kishormorol/nobody-builds-alone/blob/v0.3.1/ACTION.md#attach-movie-credits-to-each-release). Enable `history` and retain the generated JSON between runs for a Markdown report of newly observed accounts.

## Add credits to your README

**[Set up the weekly GitHub Action](ACTION.md)** · [Latest sample changes](assets/changes.md) · [Watch the credits reel](https://kishormorol.github.io/nobody-builds-alone/assets/roll.html)

Use the optional history mode to keep the sample fresh. The widget below uses a live scan of the research app and can differ from the December snapshot.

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

Use an authenticated GitHub CLI for the maintenance scripts. Run `node scripts/catalog.mjs --refresh` to rescan the current 95 projects, or omit the flag to rebuild from the candidate list. The refresh keeps dated samples for individual failures and stops on rate limits or excessive failures. Run `node scripts/catalog.mjs --pilot` to repeat the separate coverage check. Scheduled commits request a [Pages rebuild](https://docs.github.com/en/rest/pages/pages#request-a-github-pages-build).

To refresh the saved samples intentionally, run `node scripts/snapshot.mjs` with the authenticated GitHub CLI. Review any changes to paths and counts, then update the example checks, preview, widget and graphics together.

The TOML and YAML readers are bundled locally. See the [TOML](vendor/smol-toml-LICENSE.txt) and [YAML](vendor/yaml-LICENSE.txt) licenses. To regenerate the parser bundle with the pinned build tools run `sh scripts/parsers.sh` and regenerate the preview.

## Privacy and attribution

GitHub receives public project and avatar requests. npm, PyPI or crates.io receive relevant package queries. Use public repositories only and never paste tokens. The site has no analytics scripts or user database. Saved samples include public GitHub handles and IDs.

[Report an incorrect path](https://github.com/kishormorol/nobody-builds-alone/issues/new) · [Contribute a lockfile reader](CONTRIBUTING.md) · [Contact the maintainer about removal](https://github.com/kishormorol)

Created by [Kishor Morol](https://github.com/kishormorol). The [MIT license](LICENSE) covers the code. Third-party profile images belong to their respective owners. Inclusion doesn’t imply endorsement.
