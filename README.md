# resume-site

[![CI](https://github.com/peakears/resume-site/actions/workflows/ci.yml/badge.svg)](https://github.com/peakears/resume-site/actions/workflows/ci.yml)

**Live at [patrickkearney.dev/resume](https://patrickkearney.dev/resume/)**

My personal resume and portfolio site, built with **Next.js 16 (App Router)**, **React 19**, **TypeScript** and **Tailwind CSS v4**. It's statically exported, so it can be hosted anywhere for free.

The repo is also a portfolio piece: it shows how I structure a small frontend project, test it, and work with AI tools like [Claude Code](https://claude.com/claude-code).

## Getting started

Requires Node.js 22+ (developed on Node 24).

```bash
npm install                       # also installs the git hooks below
npx playwright install chromium   # one-time, for E2E tests
npm run dev                       # http://localhost:3000
```

## Scripts

| Script                  | What it does                                                |
| ----------------------- | ----------------------------------------------------------- |
| `npm run dev`           | Start the dev server with hot reload                        |
| `npm run build`         | Build the static site into `dist/resume/`                   |
| `npm run preview`       | Serve `dist/` on port 4173 (open `/resume/`)                |
| `npm test`              | Run unit tests (Vitest + React Testing Library)             |
| `npm run test:watch`    | Run unit tests in watch mode                                |
| `npm run test:coverage` | Unit tests with a coverage report                           |
| `npm run test:e2e`      | Build, serve and run Playwright tests on the resume and hub |
| `npm run typecheck`     | TypeScript in strict mode                                   |
| `npm run lint`          | ESLint (Next.js core-web-vitals + TypeScript rules)         |
| `npm run format`        | Format with Prettier (with Tailwind class sorting)          |
| `npm run format:check`  | Fail if any file isn't formatted                            |
| `npm run resume:pdf`    | Build the site and regenerate `public/resume.pdf` from it   |
| `npm run resume:check`  | Fail if the PDF isn't one page or is out of date            |
| `npm run hub:build`     | Build the hub page into `hub/dist/`                         |
| `npm run hub:preview`   | Build the hub and serve it on port 4175                     |
| `npm run api:dev`       | Run the API Worker locally with a local database            |
| `npm run api:migrate`   | Apply database migrations to the local database             |
| `npm run api:build`     | Bundle the API Worker without deploying it                  |
| `npm run commitlint`    | Check this branch's commit messages against `develop`       |
| `npm run check`         | Typecheck, lint, format check, unit and E2E tests           |

`npm run check` is the gate to run before opening a PR. CI runs the same steps, plus commitlint and `resume:check`.

## Project structure

```
src/
  app/          Next.js App Router: layout, page, styles, icons, Open Graph
                image and the /resume.json route
  components/   Presentational components, one per section, plus the
                terminal and golf game
  data/         profile.ts: all resume content, fully typed
  lib/          Pure helpers: dates, base path, terminal, golf physics,
                JSON-LD, JSON Resume and the hub page
public/         Files served as-is: resume.pdf, headshot, _headers
scripts/        Build steps: nest the export, render and check the PDF,
                build the hub
hub/            The hub Worker's config and static files (output in hub/dist/)
api/            The API Worker: routes, database migrations, tests
tests/
  unit/         Vitest + Testing Library component and helper tests
  e2e/          Playwright tests against the real static builds
docs/
  decisions/    Short records of why things are the way they are
  runbooks/     Step-by-step checklists for one-off operations
.claude/        Claude Code hooks (formatting, PDF reminder)
```

### Content is data

Everything on the page comes from [`src/data/profile.ts`](src/data/profile.ts). Components only render what they're given, which keeps them easy to test with fixtures. Updating the resume never touches UI code.

### Interactive terminal and mini golf

The terminal in the hero takes commands (`help`, `about`, `experience`, `git log`, `skills`, `contact`, `resume`, `hub`, `golf`, `leaderboard`, `clear`), all printed from `profile.ts`, and Tab completes them. `golf` opens a three-hole putting game drawn on a canvas, playable with a mouse, touch or keyboard. After a round you can post your score with three initials; `leaderboard` prints the top five. The game works without the API, and says "Leaderboard unavailable" if it can't be reached. The physics and the commands are pure modules ([`src/lib/golf.ts`](src/lib/golf.ts), [`src/lib/terminal.ts`](src/lib/terminal.ts)) with their own unit tests, and the game's code only downloads when someone types `golf`.

### PDF resume

`public/resume.pdf` is generated from the site itself by [`scripts/generate-resume-pdf.mts`](scripts/generate-resume-pdf.mts). It loads the built page in headless Chromium with print styles, which turn the page into a compact one-page resume. Run `npm run resume:pdf` after changing `profile.ts` and commit the new PDF. It fails if the PDF runs past one page. When Claude Code edits a file that feeds the PDF (`src/data/`, `src/components/`, `page.tsx`, `layout.tsx`, `globals.css`), a project hook ([`.claude/hooks/resume-pdf-reminder.mjs`](.claude/hooks/resume-pdf-reminder.mjs)) reminds it to do this, once per session.

The PDF is committed because Cloudflare's build has no browser to render it. CI guards it instead: the **Resume PDF** job runs `npm run resume:check`, which renders a fresh PDF and fails if it isn't one page or if its text differs from the committed `public/resume.pdf`. Text is compared instead of bytes, because PDF bytes include timestamps. The fresh PDF is uploaded as the `resume-pdf` workflow artifact so you can review it.

### JSON Resume

The resume is also published as [JSON Resume](https://jsonresume.org/) at [`/resume/resume.json`](https://patrickkearney.dev/resume/resume.json), so other tools and themes can read it. It's mapped from `profile.ts` by [`src/lib/jsonResume.ts`](src/lib/jsonResume.ts) and written out at build time by a static route ([`src/app/resume.json/route.ts`](src/app/resume.json/route.ts)). The terminal's `resume` command links to it alongside the PDF.

### Formatting

Prettier formats everything, with the Tailwind plugin sorting classes; CI fails on unformatted files. For [Claude Code](https://claude.com/claude-code), a project hook in [`.claude/settings.json`](.claude/settings.json) runs Prettier on each file Claude edits or writes ([`.claude/hooks/format.mjs`](.claude/hooks/format.mjs)), using the repo's pinned version and config.

## Testing strategy

- **Unit (Vitest + React Testing Library):** pure helpers and each section component, rendered with a fixture profile. Queries use roles and accessible names, the way a user or screen reader finds things.
- **Integration/E2E (Playwright):** runs against the production static build served from `dist/` under its `/resume/` base path, on desktop Chrome and a mobile viewport. It covers page content, in-page navigation, the terminal and mini golf, theme persistence, OS colour-scheme detection, no horizontal scroll, no console errors, the PDF, `resume.json`, link-preview metadata, and **axe accessibility scans in light and dark mode**. The hub page gets the same treatment from its own build.

## Branching

- `main`: production. Only updated by a PR from `develop`.
- `develop`: integration branch.
- `<type>/<slug>`: short-lived branches, merged into `develop` through a PR. The type is a Conventional Commit type, so it reads the same way as the commits that decide the version: `feature`, `fix`, `perf`, `refactor`, `docs`, `test`, `ci`, `build`, `chore`, `style` or `revert`. The slug is lower-case words joined by hyphens, up to 50 characters: `feature/golf-leaderboard-api`, `fix/mobile-nav-overlap`. The branch type doesn't set the release version (the commit messages do), it only keeps the names consistent.

Branch names are checked by a pre-push hook and by CI (see below). Dependabot's own branches are exempt.

Both `main` and `develop` are protected: changes arrive through pull requests, and CI must pass first.

Commits follow [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `test:`, `docs:`, `chore:`). They decide the next version number (see [Releases](#releases)), so CI lints every commit in a pull request with [commitlint](https://commitlint.js.org/).

### Git hooks

`npm install` sets up three [husky](https://typicode.github.io/husky/) hooks, so problems are caught at commit time rather than in CI:

- **pre-commit:** [lint-staged](https://github.com/lint-staged/lint-staged) runs on staged files only ([`lint-staged.config.mjs`](lint-staged.config.mjs)). Code gets `eslint --fix` then Prettier; everything else gets Prettier. Fixes are added to the commit, and an ESLint error that can't be fixed stops it.
- **commit-msg:** commitlint rejects a message that isn't a valid Conventional Commit, so you can retype it before it's pushed.
- **pre-push:** [`scripts/check-branch-name.mts`](scripts/check-branch-name.mts) rejects a push that would create a branch not named `<type>/<slug>`, before anything is sent. Rename it with `git branch -m <new-name>`. The rules are in [`src/lib/branchName.ts`](src/lib/branchName.ts), and `npm run branch:check` checks the branch you're on.

CI runs the same check on every pull request (the "Branch name" job). To make it block merging, add it to the required checks in the branch protection rules for `develop` and `main`.

Type-checking and tests stay in `npm run check` and CI, which still run everything. `git commit --no-verify` skips the hooks in an emergency, and `HUSKY=0` turns them off for a command.

## CI

[GitHub Actions](.github/workflows/ci.yml) runs on every pull request and push to `main` and `develop`, as parallel jobs:

- **Commit messages** (pull requests only): commitlint checks each commit is a valid Conventional Commit.
- **Lint, types & unit tests:** type-check, ESLint, Prettier check, and Vitest with coverage.
- **E2E tests:** builds the resume and hub and runs Playwright on desktop and mobile. If it fails, the HTML report and traces are uploaded as an artifact.
- **Resume PDF:** `npm run resume:check` (see [PDF resume](#pdf-resume)).

Branch protection requires the lint/types/unit and E2E jobs to pass before a PR into `develop` or `main` can merge.

## Releases

Versions follow [semver](https://semver.org/) and are cut automatically by [semantic-release](https://semantic-release.gitbook.io/) ([`.github/workflows/release.yml`](.github/workflows/release.yml), configured in [`.releaserc.json`](.releaserc.json)). When a PR from `develop` merges into `main`, it reads the commits since the last tag and picks the bump:

| Commits since the last release                                   | Bump                  |
| ---------------------------------------------------------------- | --------------------- |
| a `BREAKING CHANGE:` footer or `!` after the type (`feat!: ...`) | major (1.4.2 → 2.0.0) |
| at least one `feat:`                                             | minor (1.4.2 → 1.5.0) |
| at least one `fix:` or `perf:`                                   | patch (1.4.2 → 1.4.3) |
| only `docs:`, `test:`, `ci:`, `chore:`, `refactor:`, ...         | no release            |

It then pushes a `vX.Y.Z` tag and publishes a [GitHub Release](https://github.com/peakears/resume-site/releases) whose notes list the features and fixes, with links to each commit, and attaches that version's resume PDF. Released PRs get no comment or label, so a release doesn't send an email per PR.

Nothing is committed back to `main`: the tags and releases are the changelog, and `version` in `package.json` stays a placeholder. To see the current version, look at the latest tag (`git describe --tags --abbrev=0`) or release.

## Dependencies

[Dependabot](.github/dependabot.yml) checks npm packages and GitHub Actions every Monday and opens PRs against `develop`. Minor and patch bumps are grouped into one PR each for runtime packages, dev tooling and Actions; major versions get their own PR. Commit prefixes are chosen for the release rules: runtime packages use `fix(deps):` (a patch release, since they change the deployed site), dev tooling uses `build(deps-dev):` and Actions use `ci(deps):`, which don't release on their own. Dependabot capitalises its subjects (`fix(deps): Bump …`), so [`commitlint.config.mjs`](commitlint.config.mjs) skips commits in exactly that form; every other commit is linted in full. Security updates are opened against the default branch by GitHub, separately from this schedule.

## Deployment

Hosted on **Cloudflare Workers** (static assets) at **`patrickkearney.dev/resume`**. The resume is one section of the domain: each section is its own Worker that claims its path with a route, and the hub Worker takes everything else. See [ADR 0003](docs/decisions/0003-sections-on-paths.md) for why paths rather than subdomains. The resume used to live at `home.patrickkearney.dev`; the [cutover checklist](docs/runbooks/resume-path-cutover.md) records how it moved.

```
patrickkearney.dev
├── /resume, /resume/*  →  resume-site Worker (this repo, dist/)
├── /photos, /photos/*  →  photos Worker (planned, #31)
└── /*                  →  hub Worker (this repo, hub/dist/)
```

Cloudflare builds straight from GitHub:

| Setting           | Value                        |
| ----------------- | ---------------------------- |
| Production branch | `main`                       |
| Build command     | `npm run build`              |
| Deploy command    | `npx wrangler deploy`        |
| Node version      | from [`.nvmrc`](.nvmrc) (24) |

[`wrangler.jsonc`](wrangler.jsonc) tells Wrangler to upload `dist/` as plain static files, and declares the resume's routes. Without it, Wrangler assumes a Next.js app needs a server and tries to convert it with OpenNext, which fails for a static export.

### The `/resume` base path

[`profile.siteUrl`](src/data/profile.ts) (`https://patrickkearney.dev/resume`) is the one place the URL is set. Everything else follows from it:

- [`next.config.ts`](next.config.ts) sets `basePath` from it, so Next prefixes its own scripts, styles, fonts and icons with `/resume`.
- Plain `<a>` links and unoptimized images don't get the prefix on their own, so [`src/app/page.tsx`](src/app/page.tsx) adds it to the files from `public/` (the PDF and headshot) with [`withBasePath`](src/lib/basePath.ts).
- Static export still writes the files to the root of `out/`, but Cloudflare looks them up by the full request path. `npm run build` therefore runs [`scripts/nest-export.mts`](scripts/nest-export.mts) after `next build`, which moves the export to `dist/resume/` and adds the prefix to the patterns in `_headers`.
- An E2E test fails if the page requests or links to any same-origin URL outside `/resume/`.

To check a deploy locally: `npm run build && npx wrangler deploy --dry-run`, or `npx wrangler dev` to serve `dist/` with the Cloudflare runtime (open `/resume/`).

- Merging into `main` deploys to production.
- Only `main` builds on Cloudflare; non-production branch builds are turned off. Pull requests are checked by GitHub Actions CI instead, which builds the same static export and tests it with Playwright.
- [`public/_headers`](public/_headers) sets security headers and the content type of the extensionless link-preview image.
- The Open Graph image is generated at build time from [`src/app/opengraph-image.tsx`](src/app/opengraph-image.tsx). `robots.txt` and `sitemap.xml` are served by the hub, because crawlers only read them at the domain root.
- The page embeds [JSON-LD](https://json-ld.org/) structured data (a schema.org `ProfilePage` about a `Person`), built from `profile.ts` by [`src/lib/jsonLd.ts`](src/lib/jsonLd.ts). Check it with the [Schema Markup Validator](https://validator.schema.org/).
- Traffic is measured with Cloudflare Web Analytics, which is cookieless, so there's no consent banner.

## Hub page (patrickkearney.dev)

The apex domain serves a small hub page that links to the resume, GitHub, LinkedIn and email. It's also the fallback for every path no section claims, so it serves the domain-wide `robots.txt`, `sitemap.xml`, `favicon.ico` and a 404 page that links home. It's plain HTML and CSS with no framework, generated from the same `profile.ts` by [`src/lib/hub.ts`](src/lib/hub.ts), so the two sites never disagree.

```bash
npm run hub:build     # writes hub/dist/
npm run hub:preview   # serves it on http://localhost:4175
```

It's deployed as a **second Cloudflare Worker** ([`hub/wrangler.jsonc`](hub/wrangler.jsonc)) from this repository:

| Setting           | Value                                             |
| ----------------- | ------------------------------------------------- |
| Root directory    | `/` (repository root)                             |
| Build command     | `npm run hub:build`                               |
| Deploy command    | `npx wrangler deploy --config hub/wrangler.jsonc` |
| Production branch | `main`                                            |
| Route             | `patrickkearney.dev/*` (in `hub/wrangler.jsonc`)  |

Playwright tests it alongside the resume site (`hub-desktop` and `hub-mobile` projects), including axe scans in light and dark mode.

## API (patrickkearney.dev/api)

The backend is a **third Cloudflare Worker**, in [`api/`](api), written in TypeScript with [Hono](https://hono.dev) and a [D1](https://developers.cloudflare.com/d1/) (SQLite) database. It serves `patrickkearney.dev/api/*` for the whole domain: each section mounts its routes under its own prefix, so the mini-golf leaderboard will live at `/api/golf/...`. See [ADR 0004](docs/decisions/0004-golf-leaderboard-backend.md) for the reasoning.

```bash
npm run api:migrate   # create the tables in a local database (first time, and after new migrations)
npm run api:dev       # http://localhost:8787/api/health
```

| Route                          | What it does                                                                                               |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| `GET /api/health`              | Confirms the Worker can reach its database                                                                 |
| `POST /api/golf/scores`        | Takes a finished round's putts, replays them with [`golf.ts`](src/lib/golf.ts) and saves the score it gets |
| `GET /api/golf/scores?limit=N` | The top scores on the current course (10 by default, at most 50)                                           |

Posting is limited to 5 a minute per visitor (Cloudflare's rate-limit binding, keyed on the visitor's address, which is never stored); over the limit gets a `429` with `Retry-After`. Reading the leaderboard isn't limited.

The request and its rules are one shared schema, [`src/lib/leaderboard.ts`](src/lib/leaderboard.ts). The API tests run against a real local D1 database built from the migrations. It isn't deployed yet. Deploying needs, once:

1. `npx wrangler d1 create golf-leaderboard`, then paste the database ID into [`api/wrangler.jsonc`](api/wrangler.jsonc).
2. A Cloudflare Workers project connected to this repository:

| Setting           | Value                                                                                                                                       |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Root directory    | `/` (repository root)                                                                                                                       |
| Build command     | none                                                                                                                                        |
| Deploy command    | `npx wrangler d1 migrations apply golf-leaderboard --remote --config api/wrangler.jsonc && npx wrangler deploy --config api/wrangler.jsonc` |
| Production branch | `main`                                                                                                                                      |
| Route             | `patrickkearney.dev/api/*` (in `api/wrangler.jsonc`)                                                                                        |

## Roadmap

Planned work and ideas are tracked as [GitHub issues](https://github.com/peakears/resume-site/issues). What has shipped is in the [releases](https://github.com/peakears/resume-site/releases).
