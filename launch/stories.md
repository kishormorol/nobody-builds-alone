# Working material for the campaign

[Calendar](campaign.md) · [Import the dates](https://kishormorol.github.io/nobody-builds-alone/launch/campaign.ics) · [Video downloads](https://kishormorol.github.io/nobody-builds-alone/launch/) · [Posts and Bangla captions](outreach.md)

These are drafts for channels that allow assisted writing. Check the current rules at each destination. Hacker News and r/webdev require your own writing. The counts below describe frozen samples of upstream history. They can include automation.

## Second video · Express

Attach [the Express clip](express.mp4) and link to [its live example](https://kishormorol.github.io/nobody-builds-alone/?repo=expressjs%2Fexpress).

> I typed one repository name and watched the Express logo turn into a mosaic. The sample contains 213 GitHub accounts from ten dependencies. Click a portrait to see how the project connects to that person. Which package would you follow first?

Suggested alt text — The Express logo gives way to a spinning field of GitHub portraits. Small tiles reassemble into the original logo.

## Changelog submission

**Title** — Nobody Builds Alone traces the people behind your dependencies

**Link** — https://kishormorol.github.io/nobody-builds-alone/

**Why it’s interesting** — I built a browser tool that follows a project’s dependencies to public GitHub contributors. One click reveals a verifiable path. A second exports a contributor card. Maintainers can add a weekly SVG to a README using the included GitHub Action. Six saved examples work without signup, and the source documents the limits of counting contributors from monorepos.

## DEV tutorial draft

### Why three npm dependencies led me to hundreds of contributor accounts

My starting point was a short manifest containing Next.js, React and React DOM. The first mistake would have been to treat packages as repositories. React and React DOM share a source repository, so requesting contributors twice would waste an API call. The second mistake would have been adding the lengths of the contributor lists. The same GitHub account can appear in many projects.

I split the problem into two steps. First, keep one package path to each upstream repository. Then, keep every upstream group associated with each GitHub account ID.

Here is a minimal example to run in the root of [the source repository](https://github.com/kishormorol/nobody-builds-alone) with Node 22 or newer. Save it as demo.mjs and run `node demo.mjs`.

```js
import assert from 'node:assert/strict'
import {routes, combine} from './graph.mjs'

const manifest = { dependencies: { front: '^1', shared: '^2' } }
const lock = { packages: {
  'node_modules/front': {version:'1.1.0', dependencies:{shared:'^2'}},
  'node_modules/shared': {version:'2.1.0'}
}}
const paths = routes(manifest, lock)
assert.deepEqual(paths.map(p => p.path), [['front'], ['shared']])

const account = {id: 12, login:'dev', type:'User'}
const people = combine([{users:[account]}, {users:[account]}])
assert.equal(people.length, 1)
assert.deepEqual(people[0].via, [0, 1])
console.log(people)
```

Here, shared is both a direct dependency and a dependency of front. A breadth-first traversal encounters the shorter path first. The numeric account ID lets the same contributor appear once with two connections. The test suite also covers a nested installation overriding a hoisted dependency.

The limitation matters. One path per package name hides other versions and routes. The first page of contributors misses people who made smaller contributions. Even a perfect list of repository contributors cannot tell you whose exact work shipped in a particular build.

The [interactive example](https://kishormorol.github.io/nobody-builds-alone/?repo=kishormorol%2Fadaptive-ai-scaffold&account=19343) shows a single account across PostCSS and caniuse-lite. The orbit is decorative. The text under each portrait is the part to inspect.

## Medium draft · the human story

### The names missing from my package.json

My research app’s dependency list fits on a sticky note. I knew what React did and why Next.js was there. I hadn’t written PostCSS anywhere in that list.

Following the lockfile showed how it arrived. Next.js depends on PostCSS. When I opened the public contributor histories, I found the same GitHub account on a second route through caniuse-lite. That was the detail I wanted to share. Counting accounts was easy. Explaining a connection took more care.

I made a little credit card for it. It names the upstream project, shows the package path and dates the sample. [Here’s the card](../assets/credit-example.png). A person in that portrait might have written documentation or worked on an entirely different release. The path is an invitation to learn about their project.

If you maintain a small app, pick a familiar dependency and follow one step past it. What’s the first name you didn’t expect?

## Hashnode demo outline · from browser to CI

1. Compare the raw manifest with the parsed rows from readers.mjs. Show one skipped local dependency.
2. Explain how graph.mjs caps traversal and why github.com Go module paths need no registry lookup.
3. Show the browser version drawing the globe and the [composite Action](../ACTION.md) writing an SVG from the same data model.
4. Demonstrate a simulated rate limit with `node --test tests/action.test.mjs`. Retain the old widget on failure. End with how to review partial results.

## Directory entry for review

**[Nobody Builds Alone](https://github.com/kishormorol/nobody-builds-alone)** — Generate an animated SVG crediting sampled upstream contributors to a GitHub project. Download it from the browser or refresh it weekly using a GitHub Action. [Widget example](../assets/latest.svg). I maintain this project.

## Product Hunt gallery and maker notes

[Cover](../assets/social.png) · [Contributor card](../assets/credit-example.png) · [Live widget](../assets/latest.svg) · [Video](reveal.mp4)

**Tagline** — Turn a GitHub project into a portrait of its dependencies.

**Description** — Paste a public repo, follow a package path to a contributor and export a card, a video or an animated README widget. Supports JavaScript, Python, Rust and Go. Six examples, no sign-in.

**Questions to address** — Why only a sample? Can my package manager work without a lockfile? How do I remove an incorrect attribution? Can I refresh a widget without giving write access? Use the [method](../README.md#what-counts) and [Action guide](../ACTION.md) as references.

## Bangla walkthrough

স্ক্রিনে প্রথমে একটি গিটহাব প্রজেক্ট দেখান। তারপর **Find my name** চাপুন। কোনো নাম বেছে নিলে কোন প্যাকেজ থেকে সেই প্রজেক্টে পৌঁছানো যায় তা দেখা যাবে। **Save contributor card** দিয়ে ছবিটি সংরক্ষণ করুন। মনে রাখবেন, এই তালিকাটি সংশ্লিষ্ট রিপোজিটরির ইতিহাস থেকে নেওয়া একটি নমুনা। আপনার সফটওয়্যারের নির্দিষ্ট সংস্করণে কার কোড আছে, শুধু এই তথ্য থেকে তা বলা যায় না।

## Monthly review template

- What shipped, with release links and passing checks
- Stars and forks at the beginning and end of the period
- Unique repository visitors for each dated window and the leading referrers
- Independently verified widget installations, excluding forks and our own examples
- One user discovery, with permission, and one confusing behavior we changed
- The next two distribution experiments and the evidence for each choice
