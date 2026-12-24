# dsh-jira-board

English | [简体中文](README.zh.md)

A **Jira panel** for DeepSeek Harness (DSH): open a Jira tab in the session's right sidebar, filter issues by project, issue type, status, priority, assignee and free text, open one to read its description, fields and comments, and comment, transition or hand the issue to an agent for analysis. Every Jira request runs in the host process through the **Jira Server / Data Center REST API v2**; the PAT stays in DSH's credential store.

## Features

- **Right sidebar tab**: open it from the sidebar's *Add / Guide* list by choosing **Jira**; the tab is saved with the session layout.
- **Connection settings live in DSH's Settings panel**: the Jira address and the PAT are entered under *Settings → Jira connection*; the panel header keeps only back and refresh.
- **Structured filters** (the counterpart of Jira's own filter bar):
  - Project, issue type, status and priority: **searchable multi-select dropdowns** whose options come from the site's metadata. Only one dropdown is open at a time, and options hidden by the search stay selected.
  - The filters live in one wrapping row of chips — each chip carries its own name and current value — so the row reflows as the sidebar is resized.
  - Assignee (current user / everyone / a named Jira user)
  - Text search (`text ~ "…"`, matching summary, description and comments)
  - *Unresolved only* is on by default, the default query is *assigned to the current user*, results are sorted by last update, and the list pages in 50 issues at a time.
  - Each row shows status, priority, affects version, labels and reporter.
- **Advanced mode**: switch to *Advanced JQL* to paste JQL, an existing filter id (`12345`) or a filter link (`.../issues/?filter=12345`).
- **Issue detail**: fields are shown in a fixed order — assignee, reporter, type, status, priority, resolution, affects version, fix versions, components, labels, severity, reproducibility, problem description, defect type, delay reason, regression details, remark, due date, created date, planned ungroup time. Fields outside that list are not shown, empty fields hide their whole row, status, priority and severity use theme-coloured pills, long text is clamped to two lines and can be expanded, the custom field *问题描述* is one row of the field area while the standard description keeps its own section, and the latest 100 comments and all attachments are kept.
- **Write actions**: comment on an issue from the detail page; the status field lists the workflow transitions your account may run, and picking a target status and confirming executes it (the transition itself is submitted only — Jira rejects it, with the reason shown, if the workflow requires fields the panel does not fill in).
- **Rich text**: descriptions and comments use Jira's own rendered HTML, cleaned through an allow-list before display, so bold, colour, lists, code, tables and links survive; no script ever runs.
- **Attachments**: the detail page lists attachments oldest-first, previews images inline, and lets you tick each one; the "select folder" button shows the folder you picked, and *Download selected* writes them to `<folder>/<issue key>/` with a *Downloading… percent* progress label (falling back to the browser's default download when folder selection is unsupported); zip / tar / tar.gz archives are unpacked afterwards. Attachment bytes are proxied by the host with the PAT, which never reaches the browser.
- **Analysis**: the *Analysis* block under the comments hands the issue to an agent. The prompt asks the agent to load the built-in `jira-issue-analysis` skill with the `skill` tool and follow it; you can also pick extra installed skills to apply. One or more Git source folders can be selected, each with a local branch (read-only from `.git` by the host), and the prompt passes those paths and branches along. Live data comes from the read-only `jira_issue` tool (summary, description, comments, attachment list). *Analyse in this session*, *New analysis session (prompt prefilled)* and *Copy prompt* are all supported.

## Skills and tools

- **Built-in skill `jira-issue-analysis`**: registered at startup by the host through `ctx.skills.register` (runtime layer), covering data collection, issue classification, blast radius, reproduction, code location, fix suggestions and an output template. A skill of the same name in a project or user directory overrides it (project > runtime > user), so teams can customise it.
- **Read-only tool `jira_issue`**: arguments `key` (e.g. `PROJ-123`) and optional `comments` (0–50, default 10); returns the issue's summary, description, comments and attachment list. It never modifies Jira.
- **Write actions**: commenting; running the workflow transitions your account may use (the transition itself is submitted only — Jira rejects it, with the reason shown, if the workflow requires fields the panel does not fill in).

## Installation

From a local directory (development / personal use):

```sh
dsh plugin --profile desktop add /absolute/path/to/dsh-jira-board
```

From GitHub or npm (once published):

```sh
dsh plugin --profile desktop add github:QJinpeng/dsh-jira-board
dsh plugin --profile desktop add dsh-jira-board
```

The desktop app uses the `desktop` profile; restart DSH or refresh the page after installing.

## Compatibility

- Requires DSH `^0.2.3-alpha.2` or `^0.3.0-0` (that is, 0.2.x from 0.2.3-alpha.2 on, and 0.3.x from 0.3.0 on; verified on 0.3.0-rc.4).
- The panel relies on DSH's right-sidebar tabs, the session header slot, the `sessions` / `uiWorkspace` client services, the `connection.fetch` route, and the `tools` and `skills` registries; check that these still exist before upgrading DSH.

## First connection

The connection is configured in DSH's own Settings panel; the panel itself no longer carries a settings entry:

1. Open **Settings** (the gear at the bottom of the sidebar, or `⌘,`) and pick **Jira connection** in the navigation;
2. Enter the **Jira address** (for example `https://jira.example.com`; a bare hostname works too) and a **personal access token (PAT)**, then press *Save and connect*. For an internal site served over plain HTTP, include the `http://` prefix (`http://jira.corp.local:8080`); an address without a scheme is still resolved as HTTPS;
3. Back in the session, open the sidebar and choose *Add / Guide* → **Jira**. The panel picks the saved connection up on its own; rotating the PAT later only means filling the form in again.

## Default filter

Set `defaultJql` on the `dsh-jira-board` row of the profile's `cordis.patch.yml`. The panel switches to *Advanced JQL* and runs that query when it opens (or right after connecting); leave it empty to use the default "assigned to the current user and unresolved" query.

```yaml
- id: dsh-jira-board
  name: "dsh-jira-board"
  config:
    defaultJql: 'issuetype in (standardIssueTypes(), subTaskIssueTypes()) AND status in (Open, "In Progress") AND assignee = currentUser() ORDER BY priority DESC, updated DESC'
```

## Credentials and security

- The PAT lives in the `dsh-jira-board/connection` record of DSH's credential store; it is never sent back to the browser and never appears in logs or error text.
- Plain-HTTP sites need an explicit `http://` prefix, and the PAT then travels in clear text — only use that on a trusted intranet, and prefer HTTPS wherever possible.
- The host route is an exact fetch route on the shared `/api` channel (`/api/dsh-jira-board/rpc`); it accepts local-owner requests only and keeps DSH's Host/Origin checks.
- The panel never creates, edits, deletes or assigns issues; it only posts comments and transitions.

## Known limitations

- Jira Server / Data Center (REST v2) only; Jira Cloud's v3 API is out of scope.
- Comments are submitted as Jira wiki markup; the panel does not render rich text preview.
- The filter bar does not cover the fields under Jira's *More* (resolution, sprint, and the like); use *Advanced JQL* for those queries.
- Automatic unpacking does not support zip64 or tar pax / long-name headers; such archives are skipped and kept as-is.
- Open tabs are stored in the browser's local storage together with the session layout.

## Release

```sh
npm run build:client
npm publish
```

The published package is named `dsh-jira-board`; this repository can also be listed in the DSH plugin index. Repository: <https://github.com/QJinpeng/dsh-jira-board>.

This repository was first forked from <https://github.com/kikokikoTHU/dsh-my-jira>; it now lives outside the fork network, is maintained independently and no longer tracks upstream changes. The original author's and upstream contributors' copyright notices are kept in `LICENSE`.

> **Naming**: the repository name, npm package name, plugin id, host route (`/api/dsh-jira-board/*`) and credential-store key (`dsh-jira-board/connection`) all use `dsh-jira-board`.
>
> **Upgrading from `dsh-my-jira`**: the plugin id changed, so DSH treats it as a different plugin — uninstall the old one before installing this one, otherwise both panels appear in the sidebar. The credential scope changed too: the old `dsh-my-jira/connection` record is no longer read, so **you must enter the Jira address and PAT again in the new panel**.

## Layout

```
shared.js           The names and routes both halves share (package, routes, skill name)
index.js            Host half: registers the /api/dsh-jira-board/rpc and attachment routes, the jira_issue tool and the analysis skill
lib/jira.js         Jira Server REST v2 client and field mapping
lib/rpc.js          Panel request dispatch, filter-to-JQL assembly, branch reading
lib/connection.js   Site + PAT record in DSH's credential store
lib/git.js          Host-side read-only listing of local Git branches
client/             Browser-half sources (one module per responsibility)
  main.js           Entry: registers the tab, the slots and the teardown; bundled by esbuild into client.js
  panel.js          Panel body: state, host reads and writes, list/detail/comment/transition/analysis rendering
  components.js     Small components: fields, status pills, failure notice, loading row, multi-select popover
  dictionaries.js   Chinese and English dictionaries; styles.js the panel stylesheet
  host.js           callHost RPC with cancellation/error classification; i18n.js the translation fallback
  format.js         Dates/relative time/bytes/text truncation; sanitize.js the HTML allow-list and attachment proxy
  icons.js          The official Jira logo and square mark; unzip.js archive extraction
client.js           Published browser half: the output of npm run build:client
build-client.mjs    esbuild bundling script (React stays external, injected by the host)
cordis.patch.yml    Bundle layer: mounts the dsh-jira-board row
test/               Node's built-in test runner (unzip.test.mjs)
```

The browser half is split by responsibility under `client/`; `client.js` is the bundle produced by `npm run build:client`, so rebuild it after editing `client/`. Run the tests with `npm test`.
