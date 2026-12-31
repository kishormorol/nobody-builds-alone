<div align="center">

# Nobody Builds Alone

**Who helped build the software you thought you wrote alone?**

[Explore your repo](https://kishormorol.github.io/nobody-builds-alone/) · [Try VS Code](https://kishormorol.github.io/nobody-builds-alone/?repo=microsoft%2Fvscode) · [Try Express](https://kishormorol.github.io/nobody-builds-alone/?repo=expressjs%2Fexpress) · [Download the HTML preview](https://github.com/kishormorol/nobody-builds-alone/raw/main/launch/preview.html)

[![An avatar expands into an orbit of contributors before hundreds of portraits form the original avatar](assets/reveal.gif)](https://kishormorol.github.io/nobody-builds-alone/?repo=kishormorol%2Fadaptive-ai-scaffold)

</div>

My [small research app](https://github.com/kishormorol/adaptive-ai-scaffold/blob/main/package.json) lists three dependencies. Following the packages they depend on led to **501 distinct contributor accounts across ten upstream repositories** in a December 2026 sample.

One path goes from [the app’s lockfile](https://github.com/kishormorol/adaptive-ai-scaffold/blob/main/package-lock.json) through Next.js to [PostCSS](https://github.com/postcss/postcss). Click a face to follow a path like that one and see the source.

[Share the 12-second video](https://kishormorol.github.io/nobody-builds-alone/launch/) · [Show your mosaic](https://github.com/kishormorol/nobody-builds-alone/discussions/1)

## Find your credits

1. Paste a public GitHub URL with a root `package.json`, or pick an example. No account or API key needed.
2. Drag the universe, play the credits, or switch to the owner’s avatar mosaic. Search your username across the three examples and the current project.
3. Choose **Share credits** to save a poster, copy a link or make an animated README widget. Save the SVG alongside your README and paste the Markdown from the share panel.

[![Sample animated credits widget](assets/widget.svg)](https://kishormorol.github.io/nobody-builds-alone/?repo=kishormorol%2Fadaptive-ai-scaffold)

The project uses native browser APIs, Canvas and JavaScript modules. There are no runtime dependencies, build tools, trackers or hosted databases.

## Run locally

Open [launch/preview.html](launch/preview.html) directly after downloading, or serve the source from the project root.

```sh
python3 -m http.server 4189 --bind 127.0.0.1
```

Open [localhost:4189](http://127.0.0.1:4189). The example data is bundled. Without internet access the preview uses initials instead of photographs. Live searches require internet access.

## What counts?

| Example snapshot | Direct dependencies | Upstream repos sampled | Distinct accounts |
| --- | ---: | ---: | ---: |
| [Adaptive AI Scaffold](data/0.json) | 3 | 10 | 501 |
| [Express](data/1.json) | 28 | 10 | 213 |
| [VS Code](data/2.json) | 68 | 9 | 359 |

These samples reflect **repository history**. A contributor might have worked on docs, a different package in a monorepo, or code written after the version you installed. The numbers cannot establish how many people wrote a particular build. A missing name says little about a person’s impact.

- We start with root runtime dependencies. We follow at most four levels in npm lockfiles with a packages map, taking one short path per package name, up to 32 names. Without a lockfile we inspect direct dependencies only. For a range without a resolved version, we query latest npm metadata. Development dependencies, workspaces, private registries and unrecognized repository URLs may be skipped.
- We sample the [GitHub contributors endpoint](https://docs.github.com/en/rest/repos/repos#list-repository-contributors) for up to ten linked repositories in traversal order. We use the first page of up to 100 records per repository and deduplicate by GitHub ID. We exclude non-User accounts and some bot names. Automation may remain and a person may have several accounts.
- The universe is an artistic layout. Lines are decorative. Select an account to see the actual dependency path. The mosaic may repeat a few tiles to fill the square. The reverse lookup only searches loaded samples.
- GitHub receives public repository and avatar requests. The npm registry receives the queried package names and versions. GitHub and npm may rate-limit or block lookups. No access tokens belong in the search box. Sample files contain public handles and IDs. Report an incorrect attribution or request removal through the repository owner’s [profile](https://github.com/kishormorol).
- Links rerun live searches except for the three saved samples. Counts on downloaded assets reflect the time of export.

## Contribute

The next useful addition is a reader for another lockfile. Start with a tiny fixture, show the exact path you expect, and add a regression test. [Contribution guide](CONTRIBUTING.md) · [Launch assets](launch/README.md)

```sh
node --test tests/*.test.mjs
node scripts/preview.mjs
```

To intentionally refresh all three snapshots, run `node scripts/snapshot.mjs` with Node 22+ and the authenticated GitHub CLI. Check missing sources and counts before committing and refresh the README, widget and launch graphics if needed.

## Credits

Created by [Kishor Morol](https://github.com/kishormorol) with data from the GitHub API and npm. [MIT](LICENSE) covers the code. Profile images and third-party materials belong to their respective owners. Appearance in a sample does not imply endorsement.
