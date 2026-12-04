# G1: repo and backlog

**Concepts:** K02 · K03 · K04 · K05 · K33 · K41. Glossary: [README.md](README.md).

**What this gate built.** The repository itself (created from the IBM template), the rules every later step obeys (Node 26 only, lint, no secrets in git), and the Agile backlog: a user-story template, four labels and eleven stories.

## Read-along tour

### K02 npm, package.json and the lockfile

1. **Open** [`/package.json`](../../package.json). **Look at** `devDependencies`: three tools, each pinned to an exact version (`"eslint": "10.16.0"`, no `^`). **What it does:** lists what the root needs and gives names to commands in `scripts` (`npm run lint`, `npm test`).
2. **Open** [`/package-lock.json`](../../package-lock.json). **Look at** any `"node_modules/..."` entry: it records the exact version and a checksum of every package, including the ones eslint pulls in itself. Everyone who runs `npm ci` gets this exact tree.
3. **C#/.NET twin:** `package.json` ≈ the `.csproj` with its `<PackageReference>` items; `package-lock.json` ≈ `packages.lock.json`; `npm run lint` ≈ a named `dotnet` CLI target.

### K03 ES modules

1. **Open** [`/eslint.config.js`](../../eslint.config.js). **Look at** the first two lines (`import js from '@eslint/js'`) and `export default [...]` near the end.
2. **What it does:** `import` pulls in code another file exports, and `export default` hands this file's main value to whoever imports it. `"type": "module"` in `package.json` tells Node that `.js` files use this syntax. The template's back-end files still use the older `require(...)` / `module.exports`; they move to `import`/`export` as each one is rebuilt (G2–G5).
3. **C#/.NET twin:** `import` ≈ `using` a namespace; `export` ≈ marking a type `public`.

### K04 Environment config

1. **Open** [`/giftlink-backend/.env.sample`](../../giftlink-backend/.env.sample). **Look at** `MONGO_URL` and `JWT_SECRET`: placeholder values only.
2. **Open** [`/.gitignore`](../../.gitignore) and **look at** the last lines: `.env` is ignored, so the real file with the real secrets never reaches git. The real `.env` files were generated with random values on this machine and exist only here.
3. **What it does:** code reads `process.env.MONGO_URL` at run time; the value comes from `.env` locally and from the host's settings in the cloud.
4. **C#/.NET twin:** `.env.sample` ≈ a checked-in `appsettings.json` with dummy values; `.env` ≈ user-secrets; `process.env` ≈ `IConfiguration`.

### K05 Version pinning

1. **Open** [`/.node-version`](../../.node-version): one line, `26`. fnm reads it and switches Node when you enter the folder.
2. **Open** [`/sentiment/package.json`](../../sentiment/package.json). **Look at** `"engines": {"node": ">=26 <27"}` and the `preinstall` / `pretest` scripts. Then **open** [`/sentiment/.npmrc`](../../sentiment/.npmrc): `engine-strict=true` makes npm refuse to install on any other Node.
3. **Open** [`/scripts/check-node.mjs`](../../scripts/check-node.mjs): the second layer. npm runs it before install, start and test, and it exits with a message if Node isn't 26.
4. **C#/.NET twin:** `global.json` pinning the SDK version, plus a build that fails when the SDK doesn't match.

### K33 ESLint (flat config)

1. **Open** [`/eslint.config.js`](../../eslint.config.js). **Look at** `notYetPorted`: the template files still in skeleton form (they contain `{{insert code here}}`, which isn't valid JavaScript). Each gate removes the files it rebuilt, and the list is empty once the back end and the sentiment service are done.
2. **Look at** `js.configs.recommended`: ESLint's standard rule set (unused variables, undefined names, unreachable code). `globals.node` tells it names like `process` exist.
3. **C#/.NET twin:** Roslyn analyzers plus an `.editorconfig`, run on every build.

### K41 User stories and Gherkin

1. **Open** [`/.github/ISSUE_TEMPLATE/user-story.md`](../../.github/ISSUE_TEMPLATE/user-story.md). **Look at** the three parts: *As a / I need / So that* (who, what, why), *Details and Assumptions*, and *Acceptance Criteria* in Given / When / Then form.
2. **Open** the repo's Issues tab (or run the command below). **Look at** the labels: `new` (to prioritize), `backlog` (this sprint), `icebox` (later), `technical debt` (no visible customer value). Each of stories 1–10 carries exactly one of the first three; containerize and deploy sit in the icebox because they come last.
3. **C#/.NET twin:** the same Agile practice you already run; Gherkin is what SpecFlow (Reqnroll) reads.

## Try it

```bash
gh issue list --repo jdsaire/ibm_fsjs_c11_giftlink --state all --json number,title,labels --jq '.[] | "\(.number) \(.title) [\(.labels | map(.name) | join(", "))]"'
```

## Questions this doc answers

- Why are there two files about packages, and which one decides the exact version installed?
- What's the difference between `import` and `require`, and why does the repo switch?
- Where do the database password and the token secret live, and why can't they end up in git?
- What stops someone from running the project on the wrong Node version, and why are there two layers?
- Why does the lint config skip some files for now?
- What makes a user story "sprint ready", and what do the four labels mean?
