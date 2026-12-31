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

Pick a saved snapshot or [paste a public GitHub URL](https://kishormorol.github.io/nobody-builds-alone/) with a root `package.json` containing npm runtime dependencies.

| December 2026 snapshot | Direct dependencies | Upstream repos sampled | Distinct accounts |
| --- | ---: | ---: | ---: |
| [Adaptive AI Scaffold](https://kishormorol.github.io/nobody-builds-alone/?repo=kishormorol%2Fadaptive-ai-scaffold) | 3 | 10 | [501](data/0.json) |
| [VS Code](https://kishormorol.github.io/nobody-builds-alone/?repo=microsoft%2Fvscode) | 68 | 9 | [359](data/2.json) |
| [Express](https://kishormorol.github.io/nobody-builds-alone/?repo=expressjs%2Fexpress) | 28 | 10 | [213](data/1.json) |

The samples cover different fractions of each project. Comparing totals won’t tell you which project has the largest community.

- **Find a person.** Drag the globe and pick a portrait, or select **Find my name** and search by GitHub username. The search covers the loaded project and three saved examples.
- **Share a connection.** Select **Copy credit link** to open that account’s paths directly. The link uses the public repository name and GitHub account ID. A live result can change as the project evolves.
- **Make a portrait.** Switch to **Mosaic** and select **Share credits → Save poster**. [Show your discovery](https://github.com/kishormorol/nobody-builds-alone/discussions/1) or [download the launch videos](https://kishormorol.github.io/nobody-builds-alone/launch/).

## Add credits to your README

Choose **Share credits → Save animated widget**, put `nobody-builds-alone.svg` beside your README and paste the generated Markdown. The SVG is self-contained. Generate it again to update the count.

[![Animated sample widget showing 501 accounts sampled across 10 repositories](assets/widget.svg)](https://kishormorol.github.io/nobody-builds-alone/?repo=kishormorol%2Fadaptive-ai-scaffold)

## What counts?

1. Read the root runtime dependencies. Follow up to four levels when an npm lockfile has a packages map. Keep one short path per package name, up to 32 names. With no supported lockfile, inspect direct dependencies only. For unresolved ranges, use the latest npm metadata.
2. Map package metadata to public GitHub sources. Sample the first page of up to 100 records from the [contributors endpoint](https://docs.github.com/en/rest/repos/repos#list-repository-contributors) for each of up to ten linked repositories in traversal order.
3. Exclude non-user accounts and common bot names. Deduplicate by account ID. Select **Coverage and source repositories** to inspect the date, limits and selected paths.

These are samples of repository history. Contributors may have worked on another package in a monorepo, documentation or a later version. Bots may remain. Private work, unlinked commits and many forms of contribution are missing. Projects with only development dependencies or workspace references may have no results.

The globe’s connecting lines are decorative. Use the credit links to verify actual package paths. A mosaic may repeat a few tiles to fill the square.

## Run locally

[Download the single HTML file](https://github.com/kishormorol/nobody-builds-alone/raw/main/launch/preview.html) and open it in a browser. The three snapshots work offline with initials in place of portraits. Live queries and avatar downloads require an internet connection.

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

## Privacy and attribution

GitHub receives public project and avatar requests. The npm registry receives queried package names and versions. Use public repositories only and never paste tokens. The site has no analytics scripts or user database. Saved samples include public GitHub handles and IDs.

[Report an incorrect path](https://github.com/kishormorol/nobody-builds-alone/issues/new) · [Contribute a lockfile reader](CONTRIBUTING.md) · [Contact the maintainer about removal](https://github.com/kishormorol)

Created by [Kishor Morol](https://github.com/kishormorol). The [MIT license](LICENSE) covers the code. Third-party profile images belong to their respective owners. Inclusion doesn’t imply endorsement.
