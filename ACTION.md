# Keep your README and release credits up to date

The Action reads public manifests without installing the scanned project. The default output is `nobody-builds-alone.svg`. The optional history mode also writes a baseline and Markdown summary. The caller chooses what to commit.

[Live widget](assets/latest.svg) · [Sample changes](assets/changes.md) · [Watch a full reel](https://kishormorol.github.io/nobody-builds-alone/assets/roll.html)

## Weekly README

Save this as `.github/workflows/credits.yml` on a trusted default branch. Adjust it for branch protection if needed. Use Node 22 or newer.

```yaml
name: Refresh credits
on:
  workflow_dispatch:
  schedule:
    - cron: '21 11 * * 1'
permissions:
  contents: write
jobs:
  credits:
    if: github.ref_name == github.event.repository.default_branch
    runs-on: ubuntu-latest
    timeout-minutes: 6
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - uses: kishormorol/nobody-builds-alone@v0.3.0
        with:
          history: 'true'
      - name: Commit generated credits
        run: |
          git add -- nobody-builds-alone.svg nobody-builds-alone.md nobody-builds-alone.json
          if git diff --cached --quiet; then exit 0; fi
          git config user.name 'github-actions[bot]'
          git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
          git commit -m 'Refresh contributor credits' -- nobody-builds-alone.svg nobody-builds-alone.md nobody-builds-alone.json
          git push
```

Paste this into your root README once. Replace OWNER and REPO with the public repository. The linked image and report then change with each committed sample.

```md
[![Upstream credits](./nobody-builds-alone.svg)](https://kishormorol.github.io/nobody-builds-alone/?repo=OWNER%2FREPO)

[What changed in this sample?](./nobody-builds-alone.md)
```

The JSON contains public account IDs, source names, date and resolution mode. The first run establishes a baseline. Subsequent runs compare IDs from the previous file. Renaming a handle doesn’t count as a new account. A different repository, manifest format or lockfile mode starts a fresh baseline. A detected rate limit, empty result, parser warning or incomplete contributor fetch prevents a history update. Unresolvable packages can still be missing. The first page at GitHub can change even when your code stays the same.

## Attach movie credits to each release

Save this separately as `.github/workflows/release-credits.yml`. The standalone HTML works locally, supports pausing and honors reduced motion. The checkout supplies the exact release commit. The Action reads its root manifests while registry links and upstream contributors reflect the time of the scan.

```yaml
name: Release credits
on:
  release:
    types: [published]
permissions:
  contents: write
jobs:
  credits:
    runs-on: ubuntu-latest
    timeout-minutes: 6
    steps:
      - uses: actions/checkout@v4
        with:
          persist-credentials: false
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - uses: kishormorol/nobody-builds-alone@v0.3.0
        with:
          revision: ${{ github.sha }}
          release: ${{ github.event.release.tag_name }}
      - name: Attach the credits
        env:
          GH_TOKEN: ${{ github.token }}
          TAG: ${{ github.event.release.tag_name }}
        run: gh release upload "$TAG" nobody-builds-alone.html
```

For a read-only workflow, grant only `contents: read` and use an artifact upload step instead of a commit or release upload.

## Inputs and outputs

| Input | Default | Purpose |
| --- | --- | --- |
| `repository` | current repo | Public owner/repo with a supported root manifest |
| `ecosystem` | `auto` | Also accepts `javascript`, `python`, `go`, `rust` |
| `history` | `false` | Write the JSON baseline and Markdown summary. Show newly observed accounts in the SVG after a comparable run. |
| `release` | empty | Set a title to generate `nobody-builds-alone.html` |
| `revision` | default branch HEAD | Full 40-character commit SHA for manifests and lockfiles |

The `accounts` output reports unique accounts in the sample. The Action uses the default GitHub token for the contributors endpoint. Selecting an explicit format in a website link, for example `&format=python`, requests a live sample.
