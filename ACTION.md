# Keep the credits in your README up to date

The action generates one file, `nobody-builds-alone.svg`, in the checkout root. It uses public project manifests and registry metadata, never installs dependencies from the project being scanned and never edits the README. The caller decides whether to commit. [See a live example](assets/latest.svg).

Add this workflow to `.github/workflows/credits.yml` on your default branch. It runs manually and on Mondays at 11:21 UTC. To generate a file without allowing commits, use read-only permissions, remove the last step and download the SVG with an artifact step.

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
      - uses: kishormorol/nobody-builds-alone@v0.2.0
      - name: Commit only the generated SVG
        run: |
          git add -- nobody-builds-alone.svg
          if git diff --cached --quiet; then exit 0; fi
          git config user.name 'github-actions[bot]'
          git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
          git commit -m 'Refresh contributor credits' -- nobody-builds-alone.svg
          git push
```

Replace OWNER and REPO below with the public project you scan. Paste the line beside the SVG in your root README.

```md
[![Upstream contributor sample](./nobody-builds-alone.svg)](https://kishormorol.github.io/nobody-builds-alone/?repo=OWNER%2FREPO)
```

The default repository is the current project. You can set the action’s `repository` input to a public owner/repo and `ecosystem` to `auto`, `javascript`, `python`, `go` or `rust`. For an explicit ecosystem, append `&format=python` or the corresponding value to the link. The `accounts` output reports the sample size. The action uses the default GitHub token for contributor API calls. It refuses to replace the previous file on a detected GitHub rate limit or empty scan. Some inaccessible upstream sources can still be skipped. Branch protections can prevent direct pushes. Only run the commit example on trusted branches.
