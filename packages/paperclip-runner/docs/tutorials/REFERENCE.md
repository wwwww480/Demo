# Runner tutorials

- [Capability Tutorial: Chat With Real Codex In A Clean Room](#source-packages-paperclip-runner-docs-tutorials-capability-clean-room-chat)
- [Capability Clean-Start Tutorial: The Paperclip-Style Issue Thread Over a Mock Control Plane](#source-packages-paperclip-runner-docs-tutorials-capability-issue-thread)
- [Capability Clean-Start Tutorial: Capability Contract, Mock Control Plane, and Scenario Explorer](#source-packages-paperclip-runner-docs-tutorials-capability-scenario-explorer)
- [Codex: Run the Skillless Codex Driver](#source-packages-paperclip-runner-docs-tutorials-codex)
- [Conformance: Run the Standalone Tracer](#source-packages-paperclip-runner-docs-tutorials-conformance-standalone-tracer)
- [Native Runner Cumulative End-to-End Tutorial](#source-packages-paperclip-runner-docs-tutorials-end-to-end)
- [Live console: Run the Live Codex Protocol Console](#source-packages-paperclip-runner-docs-tutorials-live-console)
- [Local runner: Run the Local Runner and Fake Harness](#source-packages-paperclip-runner-docs-tutorials-local-runner)
- [Replay: Validate and Replay a PRP Fixture](#source-packages-paperclip-runner-docs-tutorials-replay)
- [Scenario chat Tutorial: Chat With the Mock Control Plane](#source-packages-paperclip-runner-docs-tutorials-scenario-chat)
- [SDK: Run the SDK Console and Mini Consumer](#source-packages-paperclip-runner-docs-tutorials-sdk-console)
- [Standalone Standalone Adapter Demo](#source-packages-paperclip-runner-docs-tutorials-standalone-thin-paperclip-adapter)

<a name="source-packages-paperclip-runner-docs-tutorials-capability-clean-room-chat"></a>

## Capability Tutorial: Chat With Real Codex In A Clean Room

来源 `packages/paperclip-runner/docs/tutorials/capability-clean-room-chat.md`

<a name="source-packages-paperclip-runner-docs-tutorials-capability-clean-room-chat--capability-tutorial-chat-with-real-codex-in-a-clean-room"></a>

### Capability Tutorial: Chat With Real Codex In A Clean Room

**Time to first success: about 3 minutes**, once the package is installed. You
open a blank chat, type whatever you like, and watch a real Codex session work a
brand-new mock Paperclip issue through a real `paperclip-runnerd` process. No
scenario to pick, no recorded transcript, and no real Paperclip service anywhere
in the picture.

This is the second primary Capability path. The first — the preset scenario
explorer — is covered by the
[issue-thread tutorial](#source-packages-paperclip-runner-docs-tutorials-capability-issue-thread) and stays available and
unchanged. Read [the clean-room reference](../CAPABILITIES.md#source-packages-paperclip-runner-docs-capability-clean-room-chat) for
the seed, exposure profile, bounds, and route contract behind what you see here.

<a name="source-packages-paperclip-runner-docs-tutorials-capability-clean-room-chat--what-you-need"></a>

#### What you need

- Node.js 20 or newer and pnpm 9 or newer (verified with Node 22.22.2 and pnpm
  9.15.4).
- A Rust toolchain, because this path builds the real `paperclip-runnerd`
  binary. There is no offline fallback: the clean room is live-only by design.
- A locally authenticated Codex CLI. The package server owns that
  authentication; the browser never receives it.

Install the workspace from the repository root:

```sh
NODE_ENV=development pnpm install --filter @paperclipai/paperclip-runner --frozen-lockfile --offline --ignore-scripts
```

Setting `NODE_ENV=development` matters even if your shell already has
`NODE_ENV=production`: pnpm silently skips devDependencies otherwise, and the
build tooling lives there.

<a name="source-packages-paperclip-runner-docs-tutorials-capability-clean-room-chat--1-prove-the-path-without-a-browser-about-1-minute"></a>

#### 1. Prove the path without a browser (about 1 minute)

```sh
pnpm --filter @paperclipai/paperclip-runner smoke:capability:cleanroom -- --json
```

This builds the TypeScript output and `paperclip-runnerd`, starts the package
server on loopback, opens a clean room, and drives two real Codex turns through
the same HTTP routes the browser uses. Expected shape:

```json
{
  "schema": "paperclip.capability.clean-room-smoke.v1",
  "firstIssue": "MCK-2114",
  "newChatIssue": "MCK-9539",
  "turns": 2,
  "toolCalls": [
    { "operationId": "get_task_context", "outcome": "ok" },
    { "operationId": "report_progress", "outcome": "ok" }
  ],
  "assertions": { "...": true }
}
```

Every assertion must read `true`. The two issue identifiers differ because
`New chat` mints a new mock tenant rather than clearing the old one.

<a name="source-packages-paperclip-runner-docs-tutorials-capability-clean-room-chat--2-open-the-chat-in-a-browser-about-1-minute"></a>

#### 2. Open the chat in a browser (about 1 minute)

```sh
pnpm --filter @paperclipai/paperclip-runner console:issue-thread
```

Open `http://127.0.0.1:4184/`. The landing surface is the scenario explorer.
Above the issue header, a two-item rail offers **Scenario explorer** and
**New chat · clean room**. Click `New chat`, or go straight to
`http://127.0.0.1:4184/#/chat`.

The first load takes a few seconds: the server is starting a real runnerd and a
real Codex app-server for you. When it settles you should see:

- three identity chips — `Real Codex`, `Real runnerd`, `Mock Paperclip` — plus a
  `Clean room <token>` chip naming the tenant;
- a mock issue identifier such as `MCK-3799` with the title `Clean-room chat`;
- a blank thread with a short explanation of what the surface is;
- a composer, and an `Evidence` button that is closed.

If Codex or runnerd cannot start, the page says so and offers `Try again`. It
will not quietly show you a fixture.

<a name="source-packages-paperclip-runner-docs-tutorials-capability-clean-room-chat--3-send-a-real-message"></a>

#### 3. Send a real message

Type anything. A useful first prompt:

```
Read this issue, then record a one-sentence status on it.
```

You should see a user message, a `Real Codex` reply, collapsed tool strips for
the semantic calls Codex chose (`get_task_context`, `report_progress`, …), and a
durable comment card tagged **Recorded to mock thread** — that card is a mock
control-plane record, not model prose.

Keep going. The conversation is free-form and multi-turn on one durable session.
Ask Codex to write a document, register a deliverable, propose child tasks, or
ask you a structured question; interaction cards render inline and resume the
same Codex thread once you answer.

<a name="source-packages-paperclip-runner-docs-tutorials-capability-clean-room-chat--4-look-at-the-evidence-when-you-want-it"></a>

#### 4. Look at the evidence, when you want it

Click `DevTools`. The drawer carries the same eight evidence sections the scenario path
uses: tools exposed, calls and typed results, authorization decisions,
control-plane actions, runner events, state diffs, traceability, and parity.
Above those sections, the DevTools inspector provides six tabs:

- **Timeline** selects any retained control-plane revision.
- **State** browses the full mock company tree.
- **Diff** compares any two revisions field by field.
- **Documents** reads document bodies and switches between revisions.
- **Protocol**, **Runtime**, and **Authority** show the surrounding scaffolding
  that explains why each mutation happened.

Use **Pause** to stop following the newest revision, **Export** to download a
redacted JSON snapshot, or **Fork rN** to replace this chat with a fresh live
branch rooted at the selected mock-company revision.

Drag the bright divider at the drawer's left edge to resize it (up to 960px), or
focus that divider and use the arrow keys. As soon as you send a message, the
live activity rail reports the current Codex stage; shell commands, built-in
Codex tools, and Paperclip semantic calls also appear as individual activity
rows while the turn is still open.

Two things are worth finding on your first pass:

- **Tools exposed** lists `decide_approval`, `control_workspace_service`, and
  `generic_api_request` under `Control plane (not exposed to the agent)`. Those
  grants are withheld on purpose, so a denial stays reachable in a conversation
  nobody scripted.
- **Control plane** carries a `network-guard-…` row reading
  `Real Paperclip API requests: 0. Child PAPERCLIP_* environment keys: none.`

Close the drawer and the surface is a plain chat again.

<a name="source-packages-paperclip-runner-docs-tutorials-capability-clean-room-chat--5-stop-reset-and-start-over"></a>

#### 5. Stop, reset, and start over

- **Stop** cancels the active turn and keeps the session and its transcript.
- **Reset** stops active work, retires this session's authority, and opens a new
  mock tenant. The confirmation dialog says so before it happens.
- **New chat** does the same without the dialog.
- **Refresh** (F5) reconnects to the same chat. It does not become a recording.

After a reset or a new chat, look at the header: the `MCK-` identifier, the run
id, and the `Clean room` token have all changed. The previous session is gone —
its id answers `404` on every route.

<a name="source-packages-paperclip-runner-docs-tutorials-capability-clean-room-chat--6-confirm-the-scenario-explorer-still-works"></a>

#### 6. Confirm the scenario explorer still works

Click `Scenario explorer` in the rail. Every preset deep link still resolves,
including the deterministic capture routes:

```
http://127.0.0.1:4184/#/issue/hb-baseline?shot=denial-optional-tool&capture=1
```

<a name="source-packages-paperclip-runner-docs-tutorials-capability-clean-room-chat--where-to-go-next"></a>

#### Where to go next

- [Clean-room chat reference](../CAPABILITIES.md#source-packages-paperclip-runner-docs-capability-clean-room-chat) — seed, exposure
  profile, session routes, and bounds.
- [Execution modes and identity](../CAPABILITIES.md#source-packages-paperclip-runner-docs-capability-execution-modes) — why a
  `mode=fake` artifact can never satisfy a live criterion.
- [Verification commands](../CAPABILITIES.md#source-packages-paperclip-runner-docs-capability-verification-commands) — the full
  command set, including the browser and screenshot gates.

---

<a name="source-packages-paperclip-runner-docs-tutorials-capability-issue-thread"></a>

## Capability Clean-Start Tutorial: The Paperclip-Style Issue Thread Over a Mock Control Plane

来源 `packages/paperclip-runner/docs/tutorials/capability-issue-thread.md`

<a name="source-packages-paperclip-runner-docs-tutorials-capability-issue-thread--capability-clean-start-tutorial-the-paperclip-style-issue-thread-over-a-mock-control-plane"></a>

### Capability Clean-Start Tutorial: The Paperclip-Style Issue Thread Over a Mock Control Plane

**Time to first success: about 5 minutes.** Two commands take you from a clean
checkout to 106 passing conformance cases and a Paperclip-style issue thread you
can click through in a browser. The whole tutorial runs from the repository
root. It starts no Paperclip service, contacts no Paperclip control plane, clones
no external eval repository, and holds no provider credential. Everything the
default path needs is checked in under `packages/paperclip-runner/`.

This is the canonical Capability tutorial for the final build. It covers both agent
modes: **scripted (deterministic) fake mode**, which is fully offline, and
**Codex (bounded) live mode**, which is optional and needs a locally
authenticated Codex. The two modes share one mock control plane, one semantic
tool catalog, one authorization engine, and one view contract. See
[execution modes and identity](../CAPABILITIES.md#source-packages-paperclip-runner-docs-capability-execution-modes) for the rules that
separate them, and [the future binding boundary](../capability-future-binding-boundary.md)
for why none of this touches real Paperclip — that is future upload integration and needs separate
approval.

For a deeper tour of the read-only scenario explorer and the capability
contract, see the companion
[scenario-explorer tutorial](#source-packages-paperclip-runner-docs-tutorials-capability-scenario-explorer); this page focuses
on the issue-thread surface and the live loop.

<a name="source-packages-paperclip-runner-docs-tutorials-capability-issue-thread--what-you-need"></a>

#### What you need

- Node.js 20 or newer and pnpm 9 or newer. This tutorial was verified with Node
  22.22.2 and pnpm 9.15.4.
- No Rust toolchain for the fake-mode steps (steps 1–4). The optional live steps
  (step 5) build the `paperclip-runnerd` binary and need a Rust toolchain and a
  locally authenticated Codex.
- No network access after `pnpm install`.

Install the package workspace from the repository root:

```sh
NODE_ENV=development pnpm install --filter @paperclipai/paperclip-runner --frozen-lockfile --offline --ignore-scripts
```

This keeps the checked-in lockfile authoritative while using only packages
already present in the pnpm store, so the offline install does not re-resolve
dependencies to registry-latest versions. Setting `NODE_ENV=development`
ensures the complete test toolchain is installed even when the checkout
inherits `NODE_ENV=production`.

<a name="source-packages-paperclip-runner-docs-tutorials-capability-issue-thread--1-prove-the-106-case-conformance-suite-about-1-minute"></a>

#### 1. Prove the 106-case conformance suite (about 1 minute)

```sh
pnpm --filter @paperclipai/paperclip-runner test:capability-evals
```

This drives all 106 eval-derived cases across the 16 groups entirely in-process
against the mock control plane. Expected final line:

```
 Test Files  1 passed (1)
      Tests  1 passed (1)
```

For the per-group counts, assertion classes, the 18-operation fake-agent matrix,
and the 16-case bounded Codex binding sample, generate the parity report:

```sh
pnpm --filter @paperclipai/paperclip-runner report:capability-evals
```

Expected final line:

```
Capability eval conformance passed: 106 cases across 16 groups.
```

The report is written to `.paperclip-local/evidence/capability/eval-parity-report.{json,md}`.
It is generated on demand and is not committed; delete it before running
`docs:validate`, or run validation first.

<a name="source-packages-paperclip-runner-docs-tutorials-capability-issue-thread--2-run-the-issue-thread-contract-and-ui-tests-about-1-minute"></a>

#### 2. Run the issue-thread contract and UI tests (about 1 minute)

```sh
pnpm --filter @paperclipai/paperclip-runner test:scenarios
```

Expected final lines:

```
 Test Files  11 passed (11)
      Tests  137 passed (137)
```

This covers the mock `ControlPlanePort`, the semantic tools with their
authorization and redaction rules, and the `CapabilityIssueThreadSnapshot`
view-model contract — including that every one of the twelve deterministic
screenshot states builds a schema-valid snapshot with no credential anywhere in
the projected view.

<a name="source-packages-paperclip-runner-docs-tutorials-capability-issue-thread--3-open-the-issue-thread-in-fake-mode-about-2-minutes"></a>

#### 3. Open the issue thread in fake mode (about 2 minutes)

```sh
pnpm --filter @paperclipai/paperclip-runner console:issue-thread
```

Open <http://127.0.0.1:4184/#/issue/hb-baseline?shot=thread-baseline>.

You are looking at a Paperclip issue thread, not a dashboard. The header carries
three identity chips that stay visible in every mode — `Fake agent`,
`In-process runner`, and `Mock Paperclip` — plus the mock issue identifier
(reserved `MCK-` prefix), status, priority, and the Scenario / Replay / Reset /
Stop controls. The main column is one readable work thread; the Evidence panel is
collapsed on the right.

Swap the `shot` value to seed any of the twelve contract states — each one is a
different item type or interaction state from the
[issue-thread UX contract](../design/REFERENCE.md#source-packages-paperclip-runner-docs-design-capability-issue-thread-ux-contract):

| `shot=` | What it shows |
| --- | --- |
| `thread-baseline` | User message, model prose, a durable `Recorded to mock thread` comment, and a collapsed tool strip. |
| `turn-streaming` | A streaming turn with the composer in its `streaming` state (input editable, Stop primary). |
| `interaction-question-pending` | An inline `ask_user_questions` card that refuses an incomplete submit. |
| `interaction-confirmation-pending` | A revision-bound confirmation that requires a reject reason. |
| `interaction-resolved-mixed` | Accepted, rejected, expired, and stale interactions as durable history. |
| `denial-optional-tool` | A verbatim typed denial with its Evidence badge and no protected data. |
| `document-revision` | A document revision card bound to the mock document. |
| `deliverable-registered` | A registered deliverable reporting one size in one unit. |
| `disposition-terminal` | A terminal disposition that disables the composer. |
| `debug-panel-open` | The eight-section Evidence panel opened on the authorization records. |
| `reconnect-banner` | The reconnect banner and its `Reconnected` confirmation. |
| `replay-mode` | The replay progress strip with `Step back`, `Next turn`, and `Play all`. |

Open the Evidence panel (or the `Evidence` segment on a phone). Its eight
sections stay in a fixed order: Tools exposed, Calls & results, Authorization,
Control plane, Runner & events, State diff, Traceability, Parity. The Tools
section separates `Agent tool — always`, `Agent tool — granted` (with its
grant), and a `Control plane (not exposed to the agent)` list — what the model
*cannot* call is first-class evidence. Every strip, denial, and card deep-links
into its record, and each record links back to its thread anchor.

Resize the browser below 768px: the page collapses to a `Thread` / `Evidence`
segmented control, keeps Stop outside the `⋯` menu while a turn is active, and
never scrolls horizontally.

<a name="source-packages-paperclip-runner-docs-tutorials-capability-issue-thread--4-record-the-deterministic-screenshot-matrix-about-1-minute"></a>

#### 4. Record the deterministic screenshot matrix (about 1 minute)

```sh
# Recorded evidence generation is deferred from this release.
pnpm --filter @paperclipai/paperclip-runner check:capability:ui
```

The first writes 24 images — the twelve slugs at 1440×900 and 390×844 — to
`.paperclip-local/evidence/capability/ui/`. Every mobile capture asserts no horizontal
scroll before the shot. The second re-records and confirms all 24 reproduce
byte-for-byte, which is the property that makes the fake-mode matrix a stable
acceptance artifact. Both modes render fixture time only, so a fresh checkout
reproduces the committed images exactly.

<a name="source-packages-paperclip-runner-docs-tutorials-capability-issue-thread--5-optional-drive-a-real-codex-turn-live-mode"></a>

#### 5. Optional: drive a real Codex turn (live mode)

Live mode needs a Rust toolchain and a locally authenticated Codex. It starts a
real `paperclip-runnerd` process and a real Codex app-server session; the
package server owns the process, the tool loop, and the provider credential, and
the browser receives none of them. **Skip this section if you do not have Codex
installed** — nothing above depends on it.

Headless smoke over the package server:

```sh
pnpm --filter @paperclipai/paperclip-runner smoke:capability:ui
```

This creates a session, runs live turns, and asserts the identity reads
`Real Codex` / `Real runnerd` / `Mock Paperclip`, that a real tool call was
recorded with its authorization record, that the control-plane-owned list is
withheld from the agent, and that no credential appears in the view.

Capture the live browser frames (a real browser driving a real Codex turn):

```sh
# Recorded evidence generation is deferred from this release.
```

The frames land in `.paperclip-local/evidence/capability/ui-live/`. They are intentionally
**not** byte-stable — a real provider turn varies — so they are excluded from the
determinism gate and are the mode that satisfies the final live acceptance
criteria. A scripted (`mode=fake`) frame cannot.

Prove the process and network boundary directly:

```sh
pnpm --filter @paperclipai/paperclip-runner trace:live-runner -- --json
```

This checks a real semantic-tool mutation, a typed result, a same-thread second
turn, process ownership and cleanup (`runnerExited`, `authorityCleared`), and —
critically — `noRealPaperclipRequest` and `noPaperclipAuthorityInChild`.

<a name="source-packages-paperclip-runner-docs-tutorials-capability-issue-thread--reset-stop-replay-and-cleanup"></a>

#### Reset, stop, replay, and cleanup

These controls work the same in either mode because they act on the mock core
and the runner session, not on the agent:

- **Reset** asks first, then restores the original clean mock seed under new
  run/session authority and rotates or clears the old authority. It does not
  touch another browser session.
- **Stop** cancels only the active turn and reaps the runnerd process group; the
  session and transcript survive with a `Stopped by user` marker.
- **Replay** reproduces a recorded canonical timeline. It is always scripted and
  always labelled fake-derived.
- **Refresh / reconnect** restores the same session, pending interaction,
  transcript, and mock state; reconnect starts a fresh runnerd and Codex and
  resumes the persisted thread without restarting the conversation.

<a name="source-packages-paperclip-runner-docs-tutorials-capability-issue-thread--what-this-does-not-do"></a>

#### What this does not do

- No ACPX implementation and no real control-plane integration. Real Paperclip
  binding is future upload integration and requires separate approval.
- No provider, runner, or control-plane credential in the browser, ever.
- Nothing you type is persisted beyond the mock session. A reload drops an
  unsent draft — the accepted trade against storing conversation content.

References: [issue-thread UI](../CAPABILITIES.md#source-packages-paperclip-runner-docs-capability-issue-thread-ui),
[live runnerd and Codex loop](../CAPABILITIES.md#source-packages-paperclip-runner-docs-capability-live-runnerd-codex),
[execution modes and identity](../CAPABILITIES.md#source-packages-paperclip-runner-docs-capability-execution-modes).

---

<a name="source-packages-paperclip-runner-docs-tutorials-capability-scenario-explorer"></a>

## Capability Clean-Start Tutorial: Capability Contract, Mock Control Plane, and Scenario Explorer

来源 `packages/paperclip-runner/docs/tutorials/capability-scenario-explorer.md`

<a name="source-packages-paperclip-runner-docs-tutorials-capability-scenario-explorer--capability-clean-start-tutorial-capability-contract-mock-control-plane-and-scenario-explorer"></a>

### Capability Clean-Start Tutorial: Capability Contract, Mock Control Plane, and Scenario Explorer

**Time to first success: about 5 minutes.** Two commands take you from a clean
checkout to 106 passing conformance cases and a browser you can click through.
The whole tutorial runs from the repository root. It starts no Paperclip
service, contacts no Paperclip control plane, clones no external eval
repository, and holds no provider credential. Everything it needs is checked in
under `packages/paperclip-runner/`.

Capability does not integrate the runner into Paperclip. It builds a package-local
model of what a native Paperclip run *would* do — a deterministic mock control
plane, a transport-neutral semantic tool catalog, an authorization engine, a
106-case conformance suite derived from the Paperclip Evals corpus, and a
read-only browser explorer over all of it. Real integration is future upload integration and
requires separate approval. See
[the future binding boundary reference](../capability-future-binding-boundary.md).

<a name="source-packages-paperclip-runner-docs-tutorials-capability-scenario-explorer--what-you-need"></a>

#### What you need

- Node.js 20 or newer and pnpm 9 or newer. This tutorial was verified with Node
  22.22.2 and pnpm 9.15.4.
- No Rust toolchain. Every command in this tutorial is TypeScript/Node only. (A
  full `verify` still builds Rust, but nothing here does.)
- No network access after `pnpm install`.

Install the package workspace from the repository root:

```sh
pnpm install --filter @paperclipai/paperclip-runner --lockfile=false --offline --ignore-scripts --dev
```

<a name="source-packages-paperclip-runner-docs-tutorials-capability-scenario-explorer--1-prove-the-106-case-conformance-suite-about-1-minute"></a>

#### 1. Prove the 106-case conformance suite (about 1 minute)

```sh
pnpm --filter @paperclipai/paperclip-runner test:capability-evals
```

This runs the eval-derived conformance suite entirely in-process against the
mock control plane. Expected final line:

```
 Test Files  1 passed (1)
      Tests  1 passed (1)
```

The single test file drives all 106 cases across the 16 eval groups. To see the
per-group counts, assertion classes, the fake-agent operation matrix, and the
bounded Codex binding sample, generate the parity report:

```sh
pnpm --filter @paperclipai/paperclip-runner report:capability-evals
```

Expected final line:

```
Capability eval conformance passed: 106 cases across 16 groups.
```

The report is written to
`.paperclip-local/evidence/capability/eval-parity-report.{json,md}`. It is a
generated-on-demand artifact, not a committed file; a clean checkout does not
contain it. Delete it before you run `pnpm --filter @paperclipai/paperclip-runner docs:validate`
(the report carries no OKF frontmatter and would otherwise fail the knowledge
bundle check — see [Known gaps](#source-packages-paperclip-runner-docs-tutorials-capability-scenario-explorer--known-gaps-and-boundaries)).

The 16 groups and case counts are fixed by the capability contract:

| Group | Cases | Group | Cases | Group | Cases | Group | Cases |
| --- | ---: | --- | ---: | --- | ---: | --- | ---: |
| hb | 5 | co | 6 | st | 8 | cm | 6 |
| se | 4 | su | 4 | bl | 5 | dp | 3 |
| ix | 9 | ap | 6 | ar | 4 | er | 9 |
| rf | 22 | mh | 4 | rs | 3 | wk | 8 |

<a name="source-packages-paperclip-runner-docs-tutorials-capability-scenario-explorer--2-open-the-scenario-explorer-about-2-minutes"></a>

#### 2. Open the scenario explorer (about 2 minutes)

```sh
pnpm --filter @paperclipai/paperclip-runner demo:scenarios
```

Open `http://127.0.0.1:4183/scenario-explorer/`. The explorer is read-only. It
runs each scenario in the browser against the same mock control plane and
renders the run artifact; it never re-judges parity and never leaves its own
origin. Walk this path:

1. **Home.** Confirm 16 group facets whose counts sum to 106.
2. **Pick a scenario.** Filter to `ap` and open `ap-mcp-gate-01`. The
   authorization view shows a deny row and a "1 deny" tab chip; the typed
   denial card carries no task data.
3. **Read a heartbeat.** Open `hb-context-01`. The control-plane checkout entry
   is labelled "no agent tool exists for this" — it is control-plane-owned, not
   a semantic tool.
4. **Inspect a manager scenario.** Open `rf-api-mgr-heartbeat-01`. Optional
   tools are listed with the grant that unlocked them, alongside the
   control-plane "no tool" list and a traceability panel.
5. **Confirm the credential boundary.** Codex mode is a disabled option with a
   stated reason. `localStorage` holds no run artifact or grant, and the page
   makes no request beyond its own assets.

The explorer imports the frozen `0.1.2` SDK through the package-local
`@paperclip-runner-local/capability` alias — deliberately not the published package
name. See [the browser explorer reference](../CAPABILITIES.md#source-packages-paperclip-runner-docs-capability-scenario-explorer).

<a name="source-packages-paperclip-runner-docs-tutorials-capability-scenario-explorer--3-read-what-each-surface-guarantees"></a>

#### 3. Read what each surface guarantees

The explorer renders four surfaces produced by the runtime. Each has a
package-local reference page:

- [Capability disposition](../capability-disposition.md) — how every
  skill/reference behavior and eval case is classified as control-plane-owned,
  always-agent-tool, or optional-agent-tool, and how the generated contract is
  produced and checked.
- [Mock ControlPlanePort](../CAPABILITIES.md#source-packages-paperclip-runner-docs-capability-mock-control-plane-port) — the
  deterministic in-memory adapter, its entity domains, and its boundary.
- [Semantic tool catalog](../capability-semantic-tools.md) — the
  transport-neutral tools an agent may call.
- [Authorization and exposure](../CAPABILITIES.md#source-packages-paperclip-runner-docs-capability-authorization-and-exposure) —
  grants, typed denials, and secret redaction.
- [Eval conformance](../CAPABILITIES.md#source-packages-paperclip-runner-docs-capability-eval-conformance) — how the 106 cases are
  derived from the checked-in traceability derivative with no external repo.

<a name="source-packages-paperclip-runner-docs-tutorials-capability-scenario-explorer--4-run-the-full-focused-verification-set"></a>

#### 4. Run the full focused verification set

Every command below is offline, deterministic, and package-local. The
[verification commands reference](../CAPABILITIES.md#source-packages-paperclip-runner-docs-capability-verification-commands) lists
each one with its purpose and expected result.

```sh
# Capability contract: completeness, uniqueness, one-to-one MCP folds, no drift.
pnpm --filter @paperclipai/paperclip-runner check:capability-inventory
pnpm --filter @paperclipai/paperclip-runner test:capability-inventory

# Mock control plane adapter and shared ControlPlanePort conformance.
pnpm --filter @paperclipai/paperclip-runner exec vitest run \
  src/conformance/control-plane-port.test.ts \
  src/mock-core/capability-mock-control-plane-adapter.test.ts

# Semantic tool catalog and authorization/redaction engine.
pnpm --filter @paperclipai/paperclip-runner exec vitest run \
  src/tools/capability-semantic-tools.test.ts

# 106-case conformance and the parity/fake-agent/bounded-Codex report.
pnpm --filter @paperclipai/paperclip-runner test:capability-evals
pnpm --filter @paperclipai/paperclip-runner report:capability-evals

# Scenario runtime, explorer components, and route determinism (49 tests).
pnpm --filter @paperclipai/paperclip-runner test:scenarios

# Browser information architecture, accessibility, determinism, and boundary.
pnpm --filter @paperclipai/paperclip-runner test:browser:scenarios

# Deterministic 24-image screenshot acceptance set.
# Recorded evidence generation is deferred from this release.

# Documentation links.
pnpm --filter @paperclipai/paperclip-runner docs:validate
```

<a name="source-packages-paperclip-runner-docs-tutorials-capability-scenario-explorer--known-gaps-and-boundaries"></a>

#### Known gaps and boundaries

- **Reports are local.** `report:capability-evals` writes ignored output under
  `.paperclip-local/evidence/`; `docs:validate` does not scan it.
- **Codex mode is disabled.** The explorer offers a bounded real-Codex binding
  sample only through `report:capability-evals`; the browser holds no credential
  and the in-page Codex mode is inert with a stated reason.
- **No Paperclip integration.** Nothing here touches a real control plane,
  database, or provider. future upload integration (ACPX) binds the real adapter behind the same
  seam and requires separate CTO approval.

<a name="source-packages-paperclip-runner-docs-tutorials-capability-scenario-explorer--where-this-sits"></a>

#### Where this sits

- Plan: Capability plan, issue `TASK-16897` (see its `#document-plan` document).
- Child issues: 7A capability inventory (TASK-16898), 7B UX map (TASK-16899),
  7C mock adapter (TASK-16900), 7D semantic tools and authorization (TASK-16901,
  security gate TASK-16902, remediation TASK-16909), 7E conformance suite
  (TASK-16903), 7F browser explorer (TASK-16904, UX gate TASK-16905), 7G docs and
  evidence (TASK-16906), 7H clean-room QA (TASK-16907), Capability checkpoint
  (TASK-16908).

---

<a name="source-packages-paperclip-runner-docs-tutorials-codex"></a>

## Codex: Run the Skillless Codex Driver

来源 `packages/paperclip-runner/docs/tutorials/codex.md`

<a name="source-packages-paperclip-runner-docs-tutorials-codex--codex-run-the-skillless-codex-driver"></a>

### Codex: Run the Skillless Codex Driver

<a name="source-packages-paperclip-runner-docs-tutorials-codex--what-this-phase-is"></a>

#### What this phase is

Codex connects the mock core to a real Codex app-server session.

Codex gets one small task envelope. Codex does not get the Paperclip skill.
Codex does not get a Paperclip API key or API instructions.

<a name="source-packages-paperclip-runner-docs-tutorials-codex--what-this-phase-proves"></a>

#### What this phase proves

This phase proves that a real Codex session can create a file, stream typed
events, return one checked result, and replay the same result.

It also proves that steer, interrupt, resume, and unsupported-operation paths
keep clear session identities and safe diagnostics.

<a name="source-packages-paperclip-runner-docs-tutorials-codex--before-you-start"></a>

#### Before you start

- Run commands from the repository root.
- Install Node.js 20+, pnpm 9+, Rust, and the `codex` CLI.
- Sign in to Codex with the normal local Codex setup.
- Do not add a Paperclip or OpenAI API key for this tutorial.

Check the installed harness:

```sh
codex --version
codex app-server --help
```

Run the real-Codex steps from an ordinary operator shell with a workspace that
has no `AGENTS.md` in that directory or any ancestor. A child directory of this
repository is not skillless because Codex discovers the repository
`AGENTS.md`. In a Paperclip-managed agent run, `PAPERCLIP_WORKSPACE_CWD` also
prevents `mktemp -d` from selecting a directory outside the assigned workspace;
use a separate clean operator workspace rather than bypassing that guard.

<a name="source-packages-paperclip-runner-docs-tutorials-codex--step-1-run-the-focused-conformance-checks"></a>

#### Step 1: Run the focused conformance checks

```sh
pnpm --filter @paperclipai/paperclip-runner typecheck:typescript
pnpm --filter @paperclipai/paperclip-runner exec vitest run \
  src/drivers/codex/app-server-transport.test.ts \
  src/drivers/codex/codex-app-server-driver
pnpm --filter @paperclipai/paperclip-runner check:forbidden-imports
```

Confirm that the driver tests pass and the package boundary check says
`Standalone boundary check passed.`

<a name="source-packages-paperclip-runner-docs-tutorials-codex--step-2-run-the-safe-real-codex-task"></a>

#### Step 2: Run the safe real Codex task

Choose a temporary directory and trace file:

```sh
codex_workspace="$(mktemp -d)"
codex_trace="$codex_workspace/trace.json"
pnpm --filter @paperclipai/paperclip-runner trace:codex -- \
  --working-directory "$codex_workspace" \
  --output "$codex_trace"
```

Confirm:

- the result is `done`;
- every printed assertion says `PASS`;
- the file has the exact text:

```sh
test "$(cat "$codex_workspace/hello.txt")" = "hello from Codex runner"
```

<a name="source-packages-paperclip-runner-docs-tutorials-codex--step-3-inspect-the-exact-model-boundary"></a>

#### Step 3: Inspect the exact model boundary

Paperclip sends its runtime instructions as additive `developerInstructions`
on Codex thread start and resume. Codex retains its stock base instructions.
The historical `context.baseInstructions` trace field contains the Paperclip
fragment, not the full Codex base prompt. The driver option with the same name
also supplies this additive fragment.

Threads created before this change retain their saved replacement base prompt
when resumed. Reset those provider sessions to apply the stock base instructions;
adding developer instructions does not repair an already saved base prompt.
This change does not alter session recovery or reset active sessions automatically.

```sh
jq '.context | {
  protocolVersion,
  codexVersion,
  model,
  modelProvider,
  workingDirectory,
  sandbox,
  approvalPolicy,
  baseInstructions,
  instructionSources,
  instructionPolicy,
  environmentKeys,
  dynamicToolNames,
  modelInputKinds,
  envelope
}' "$codex_trace"
```

Confirm:

- `instructionSources` is empty;
- all three instruction-policy values are `false`;
- `modelInputKinds` contains only `text`;
- the semantic tools are `paperclip_finish` and `paperclip_block`;
- no environment **value** is present;
- the requested permission profile denies root and host-home access, exposes
  read-only minimal runtime files, grants write access to the assigned
  workspace, and disables network access;
- the returned legacy sandbox facts are inspected separately because Codex may
  add provider-managed state roots such as `~/.codex/memories` even when memory
  instructions are disabled;
- command `HOME` and `CODEX_HOME` are absent;
- the envelope contains only this safe task and its completion criteria.

Check that no control-plane route or bearer credential appears:

```sh
if rg -ni 'authorization: bearer|paperclip_api_key|/api/issues/' "$codex_trace"; then
  echo "FAIL: forbidden control-plane context found"
  exit 1
fi
```

<a name="source-packages-paperclip-runner-docs-tutorials-codex--step-4-inspect-canonical-events-and-replay"></a>

#### Step 4: Inspect canonical events and replay

```sh
jq '[.events[].eventType] | group_by(.) | map({type: .[0], count: length})' \
  "$codex_trace"
jq '.assertions' "$codex_trace"
```

Confirm:

- session and turn lifecycle events exist;
- model, command/tool, usage, verification, result, and terminal events exist;
- `exactlyOneTerminalResult` is `true`;
- `liveReplayParity` is `true`;
- source sequence and item identity assertions are `true`.

The focused test suite supplies deterministic file-change and runtime-request
events because a real model may choose a shell command instead of a file patch
and may not need human input for this small task.

<a name="source-packages-paperclip-runner-docs-tutorials-codex--step-5-try-steering"></a>

#### Step 5: Try steering

Use a new directory:

```sh
codex_steer_workspace="$(mktemp -d)"
pnpm --filter @paperclipai/paperclip-runner trace:codex -- \
  --working-directory "$codex_steer_workspace" \
  --steer "Keep the answer short and verify the exact file text."
```

Confirm that the same driver and provider session IDs are printed and the task
still returns one result.

<a name="source-packages-paperclip-runner-docs-tutorials-codex--step-6-try-interruption"></a>

#### Step 6: Try interruption

Use a new directory:

```sh
codex_interrupt_workspace="$(mktemp -d)"
pnpm --filter @paperclipai/paperclip-runner trace:codex -- \
  --working-directory "$codex_interrupt_workspace" \
  --interrupt
```

An interrupt can win before the file is created. That is expected. Confirm that
the trace still has one session identity, one semantic result, and one terminal
event. It must not create a replacement session.

<a name="source-packages-paperclip-runner-docs-tutorials-codex--step-7-run-the-package-verification-path"></a>

#### Step 7: Run the package verification path

```sh
pnpm --filter @paperclipai/paperclip-runner verify
```

This command is the package acceptance path. The real Codex example remains a
separate command because automated environments may not have a signed-in Codex
session.

<a name="source-packages-paperclip-runner-docs-tutorials-codex--step-8-read-the-driver-reference"></a>

#### Step 8: Read the driver reference

- [Codex driver reference](../codex-driver.md)

---

<a name="source-packages-paperclip-runner-docs-tutorials-conformance-standalone-tracer"></a>

## Conformance: Run the Standalone Tracer

来源 `packages/paperclip-runner/docs/tutorials/conformance-standalone-tracer.md`

<a name="source-packages-paperclip-runner-docs-tutorials-conformance-standalone-tracer--conformance-run-the-standalone-tracer"></a>

### Conformance: Run the Standalone Tracer

<a name="source-packages-paperclip-runner-docs-tutorials-conformance-standalone-tracer--what-this-phase-is"></a>

#### What this phase is

Conformance is the smallest standalone runner path. It uses a mock control plane and does not start Paperclip.

<a name="source-packages-paperclip-runner-docs-tutorials-conformance-standalone-tracer--what-this-phase-proves"></a>

#### What this phase proves

This phase proves that the package has an independent Rust boundary. It also proves that Rust and TypeScript accept the same fixture.

You will install the package tools. You will compile the Rust and TypeScript code. You will run the tests and checks.

You will start the Rust mock core. The tracer validates one fixture and prints a deterministic result. The process then stops.

<a name="source-packages-paperclip-runner-docs-tutorials-conformance-standalone-tracer--prerequisites"></a>

#### Prerequisites

- repository checkout on the assigned runner branch;
- Node.js 20 or newer;
- pnpm 9 or newer;
- stable Rust with `cargo` on `PATH`;
- commands run from the repository root.

<a name="source-packages-paperclip-runner-docs-tutorials-conformance-standalone-tracer--1-install-the-package-tools"></a>

#### 1. Install the package tools

```sh
pnpm install --filter @paperclipai/paperclip-runner --lockfile=false --offline --ignore-scripts --dev
```

`--lockfile=false` follows this repository's policy that automation owns the
root lockfile. `--offline` proves Conformance needs no newly downloaded package.
`--dev` makes the package tooling explicit even when the calling shell has
`NODE_ENV=production`.

<a name="source-packages-paperclip-runner-docs-tutorials-conformance-standalone-tracer--2-build-the-standalone-package"></a>

#### 2. Build the standalone package

```sh
pnpm --filter @paperclipai/paperclip-runner build
```

Expected result: TypeScript writes package-local `dist/` files and Cargo builds
the `paperclip-runner-core` crate under `runner/target/`.

<a name="source-packages-paperclip-runner-docs-tutorials-conformance-standalone-tracer--3-run-the-behavior-and-boundary-tests"></a>

#### 3. Run the behavior and boundary tests

```sh
pnpm --filter @paperclipai/paperclip-runner test
pnpm --filter @paperclipai/paperclip-runner check:forbidden-imports
```

The tests cover fixture validation, complete Rust and TypeScript mock-core paths,
stable output, and negative TypeScript/Cargo core-dependency fixtures. The
standalone boundary check must print `Standalone boundary check passed.`

<a name="source-packages-paperclip-runner-docs-tutorials-conformance-standalone-tracer--4-validate-the-documentation"></a>

#### 4. Validate the documentation

```sh
pnpm --filter @paperclipai/paperclip-runner docs:validate
```

Expected result: documentation-link validation passes. The historical OKF and
recorded-evidence bundle is intentionally deferred from this release.

<a name="source-packages-paperclip-runner-docs-tutorials-conformance-standalone-tracer--5-run-the-tracer"></a>

#### 5. Run the tracer

```sh
pnpm --filter @paperclipai/paperclip-runner trace:conformance
```

Expected final line:

```json
{"schemaVersion":"paperclip.runner.conformance.output.v1","runIdentity":{"runId":"run_conformance_0001","sessionId":"session_conformance_0001"},"result":{"status":"succeeded","summary":"Standalone Conformance fixture accepted."}}
```

The command exits successfully after the mock core stops. No service remains

The default tracer is Rust. Prove that the TypeScript reference produces the
same bytes with:

```sh
pnpm --filter @paperclipai/paperclip-runner check:conformance-parity
```

Expected result: `Rust and TypeScript Conformance tracer output matches the shared
golden fixture.`

<a name="source-packages-paperclip-runner-docs-tutorials-conformance-standalone-tracer--6-inspect-the-conformance-fixture"></a>

#### 6. Inspect the conformance fixture

```sh
sed -n '1,240p' packages/paperclip-runner/protocol/fixtures/conformance-minimal-run.json
```

<a name="source-packages-paperclip-runner-docs-tutorials-conformance-standalone-tracer--one-command-rerun"></a>

#### One-command rerun

After installation, the same checks can be repeated with:

```sh
pnpm --filter @paperclipai/paperclip-runner verify
```

Continue with the [cumulative end-to-end tutorial](#source-packages-paperclip-runner-docs-tutorials-end-to-end), which points
to this tutorial as the current complete path.

---

<a name="source-packages-paperclip-runner-docs-tutorials-end-to-end"></a>

## Native Runner Cumulative End-to-End Tutorial

来源 `packages/paperclip-runner/docs/tutorials/end-to-end.md`

<a name="source-packages-paperclip-runner-docs-tutorials-end-to-end--native-runner-cumulative-end-to-end-tutorial"></a>

### Native Runner Cumulative End-to-End Tutorial

<a name="source-packages-paperclip-runner-docs-tutorials-end-to-end--what-this-tutorial-is"></a>

#### What this tutorial is

This tutorial combines each implemented Native Runner phase into one procedure.
It currently includes Conformance through the Standalone Paperclip adapter tracer.

<a name="source-packages-paperclip-runner-docs-tutorials-end-to-end--what-this-tutorial-proves"></a>

#### What this tutorial proves

This tutorial proves that the standalone package boundary, static replay path,
local live-run path, durable transport, and direct Codex driver work
together. It does not use the Paperclip control plane. Codex uses a real
local Codex session through the mock core.

The current system includes the Rust mock-core tracer, shared protocol fixtures,
the Rust supervisor, a scripted fake harness, CLI live runs, and browser live and
replay modes. It also includes the Rust outbound WebSocket client and durable
outbox.
The final phase adds a skillless task envelope, direct app-server driver,
semantic completion tools, and the same reducer/replay proof used by fixtures.
SDK freezes that browser transport and reducer projection as public SDK
subpaths, then proves them with a reference console and a second consumer.
Standalone consumes the public runner contract from Paperclip behind a default-off
flag while preserving server-owned workspace, governance, and status authority.

<a name="source-packages-paperclip-runner-docs-tutorials-end-to-end--current-end-to-end-path"></a>

#### Current end-to-end path

1. Follow [Conformance: Run the Standalone Tracer](#source-packages-paperclip-runner-docs-tutorials-conformance-standalone-tracer).
2. Confirm the final JSON contains `run_conformance_0001`,
   `session_conformance_0001`, and `succeeded`.
3. Confirm the cross-language parity check passes.
4. Confirm the shell prompt returns and no Paperclip service was started.
5. Follow [Replay: Validate and Replay a PRP Fixture](#source-packages-paperclip-runner-docs-tutorials-replay).
6. Compare the happy-path CLI snapshot with the browser page and exercise the
   duplicate, gap, unknown-field, and unsupported-version fixtures.
7. Follow [Local runner: Run the Local Runner and Fake Harness](#source-packages-paperclip-runner-docs-tutorials-local-runner).
8. Run the happy, permission/input, interruption, error, and duplicate-terminal scenarios.
9. Open the browser live mode and confirm the completed run says `Match` for live and replay output.
10. Follow [Codex: Run the Skillless Codex Driver](#source-packages-paperclip-runner-docs-tutorials-codex).
11. Inspect the exact model-context snapshot and confirm that it has no
    Paperclip instructions, bearer credentials, or unrelated skills.
12. Run the safe task, then steer and interrupt separate sessions. Confirm
    stable session identities and exactly one result and terminal event.
13. Follow [Live console: Run the Protocol Demo Server](live-console-protocol-server.md).
14. Confirm requests stay pending for a typed browser decision, stale steering
    is rejected, and reconnect keeps the same run and session identities.
15. Follow [SDK: Run the SDK Console and Mini Consumer](#source-packages-paperclip-runner-docs-tutorials-sdk-console).
16. Run the fake lifecycle in both consumers, then confirm the mini consumer
    reaches `Replay parity: match` after reconnect and replay.
17. Run the safe real-Codex browser smoke.
18. Follow [Standalone: Run the Thin Paperclip Adapter](#source-packages-paperclip-runner-docs-tutorials-standalone-thin-paperclip-adapter).
19. Run the unchanged port conformance suite against mock and database-backed
    Paperclip ports, then inspect one local feature-flagged task.
20. Disable the flag and confirm a fresh task selects legacy while persisted
    native finalization remains native.

The one-command form after installation is:

```sh
pnpm --filter @paperclipai/paperclip-runner verify
```

On a minimal Debian or Ubuntu host without root access, use the rootless browser
dependency path:

```sh
pnpm --filter @paperclipai/paperclip-runner verify:rootless
```

<a name="source-packages-paperclip-runner-docs-tutorials-end-to-end--cumulative-guarantees"></a>

#### Cumulative guarantees

- the fixture is validated before any mock-core mutation;
- event sequence and run identity agree through the terminal result;
- Rust and TypeScript printed output is covered by exact string and parity assertions;
- deliberate TypeScript and Cargo references to Paperclip core are rejected;
- documentation and journal indexes are machine checked;
- the package remains runnable without Paperclip core;
- JSON Schema remains the language-neutral authority for TypeScript and Rust;
- replay is deterministic and idempotent under duplicate delivery;
- source gaps are visible and never synthesized away;
- CLI and browser paths use the same validator/reducer module;
- browser components keep visual values in the package-local token layer.
- the Rust supervisor owns the fake harness process group and cleans it up when the controller closes;
- command IDs are idempotent and controller sequence numbers stay contiguous;
- runtime permission and input requests round-trip over the local protocol;
- process exit is recorded separately from the structured semantic result;
- bounded logs retain only their configured tail;
- exactly one terminal event closes every completed local trace;
- every live browser event passes the Replay validator and reducer before display;
- replaying the completed live event list produces the same final snapshot.
- a lost cumulative ACK replays the same durable event ID without a second
  logical event;
- repeated commands return the stored result and cause one logical effect;
- runner and harness restarts preserve runner, session, turn, and item IDs;
- backpressure bounds local storage without dropping P0 events;
- lease expiry, drain, revoke, and unrecoverable storage outcomes are explicit;
- CLI and browser diagnostics do not expose bootstrap or connection-lease
  tokens.
- the Codex child receives an allowlisted environment without Paperclip or
  OpenAI bearer credentials;
- automatic skill and app instruction blocks are disabled, while Codex's
  built-in collaboration instructions are enabled by default and remain
  explicitly removable for controlled eval baselines;
- direct app-server create, resume, read, turn, steer, interrupt, usage, and
  reconciliation operations preserve stable identities;
- provider events normalize to canonical lifecycle, model, tool, file,
  request, usage, verification, result, and terminal events;
- the first validated semantic completion wins, identical duplicates are
  idempotent, and a changed duplicate is rejected;
- unsupported capabilities degrade through explicit redacted diagnostics;
- the real trace and its replay reduce to the same final snapshot.
- supported provider requests wait for one typed browser resolution and clean
  up exactly once;
- same-turn steering is acknowledged while stale and direct-child steering are
  rejected;
- pre-start interrupts queue until the provider turn ID exists and terminal
  races return `already_terminal`;
- goal controls are capability probed and disabled precisely when unavailable;
- parent/child activity derives from provider thread identities;
- the demo server fixes the workspace and keeps Codex authentication out of
  browser JSON, events, and diagnostics;
- refresh/reconnect replays canonical events and resumes the exact persisted
  provider thread.
- the browser console renders only reducer state and canonical events, with no
  second event model and no client-side session cache;
- steering resolves to exactly one of acknowledged, stale-rejected, or failed,
  and rejected text stays recoverable;
- interrupt before start, during generation, and during a tool call each end in
  a distinct visible state, and the session is never replaced;
- request cards offer only the actions the upstream request offers and lock on
  the first click until the canonical resolved event arrives;
- unsupported capabilities render disabled controls carrying the exact upstream
  diagnostic, never hidden and never emulated;
- a transport drop, a page refresh, and replay all reproduce the same
  transcript from the durable cursor;
- no provider credential reaches the browser DOM, and adapted components add no
  new runtime dependency.
- the browser and React contracts are versioned package subpaths with React as
  a peer and no new runtime dependency;
- the reference console and mini consumer import public APIs only;
- exactly five extension points cover item bodies, request details, Composer
  actions, token theming, and transport injection;
- duplicate canonical events reach the shared reducer unchanged;
- both consumers preserve identity through reconnect and reduce replay to the
  same final state.

<a name="source-packages-paperclip-runner-docs-tutorials-end-to-end--step-6-chat-with-a-live-session-in-the-browser"></a>

#### Step 6: Chat with a live session in the browser

```sh
pnpm --filter @paperclipai/paperclip-runner console:live-console
```

Open `http://127.0.0.1:4180/` and press **Live console**. Work through the
[Live console tutorial](#source-packages-paperclip-runner-docs-tutorials-live-console) to reach every
state above from the eleven deterministic demo chats. Add
`PAPERCLIP_LIVE_CONSOLE_DRIVER=codex` to run the identical screens against a real
Codex session.

<a name="source-packages-paperclip-runner-docs-tutorials-end-to-end--step-7-run-the-reusable-sdk-consumers"></a>

#### Step 7: Run the reusable SDK consumers

```sh
pnpm --filter @paperclipai/paperclip-runner console:sdk
```

Open `http://127.0.0.1:4181/reference-console/` and
`http://127.0.0.1:4181/mini-consumer/`. Follow the
[SDK tutorial](#source-packages-paperclip-runner-docs-tutorials-sdk-console) for the deterministic lifecycle,
real-Codex smoke, keyboard checks, and package acceptance command.

---

<a name="source-packages-paperclip-runner-docs-tutorials-live-console"></a>

## Live console: Run the Live Codex Protocol Console

来源 `packages/paperclip-runner/docs/tutorials/live-console.md`

<a name="source-packages-paperclip-runner-docs-tutorials-live-console--live-console-run-the-live-codex-protocol-console"></a>

### Live console: Run the Live Codex Protocol Console

<a name="source-packages-paperclip-runner-docs-tutorials-live-console--what-this-is"></a>

#### What this is

This tutorial runs the Live console browser console. The
[protocol demo server](live-console-protocol-server.md) tutorial used `curl`. This
one uses the real user interface.

<a name="source-packages-paperclip-runner-docs-tutorials-live-console--what-this-proves"></a>

#### What this proves

The console shows one live session. You can chat with it, steer it, stop it,
answer its requests, change its goal, watch its child threads, break its
connection, refresh the page, and replay the whole record. Every screen reads
the canonical protocol. Nothing in the browser holds a provider login.

<a name="source-packages-paperclip-runner-docs-tutorials-live-console--before-you-start"></a>

#### Before you start

Run every command from the repository root. You do not need a Codex account
for this tutorial. The default driver replays deterministic demo chats.

<a name="source-packages-paperclip-runner-docs-tutorials-live-console--step-1-run-the-deterministic-checks"></a>

#### Step 1: Run the deterministic checks

```sh
pnpm --filter @paperclipai/paperclip-runner exec vitest run \
  src/mock-core/live-console-scripted-driver.test.ts \
  src/mock-core/live-console-demo-server.test.ts \
  devtools/browser/src/live/transcript-model.test.ts
```

Expected result: all three files pass. They cover the demo driver, the server
routes, and the pure transcript model the console renders.

<a name="source-packages-paperclip-runner-docs-tutorials-live-console--step-2-start-the-console"></a>

#### Step 2: Start the console

```sh
pnpm --filter @paperclipai/paperclip-runner console:live-console
```

Keep this terminal open. Open `http://127.0.0.1:4180/` in a browser and press
**Live console**.

Expected screen: an empty transcript that says
`Pick a demo chat or start a blank session`, a list of demo chats on the left,
and a disabled **Send** button.

<a name="source-packages-paperclip-runner-docs-tutorials-live-console--step-3-run-one-clean-turn"></a>

#### Step 3: Run one clean turn

1. Press **Completion** in the demo chat list.
2. Press **Run this demo chat**.

Expected facts:

- The connection badge says `connected`.
- Your own message appears first.
- A collapsed **Reasoning** block appears and opens while it streams.
- A **Tool** block shows its input and then its output.
- The answer streams into view with a blinking cursor.
- The turn ends with a `Turn completed` badge.

<a name="source-packages-paperclip-runner-docs-tutorials-live-console--step-4-steer-a-running-turn"></a>

#### Step 4: Steer a running turn

1. Press **Same-turn steering**, then **Run this demo chat**.
2. While the turn runs, the primary button says **Steer**.
3. Type `Keep it to one sentence.` and press Enter.

Expected facts:

- A steering chip appears as `pending` and then becomes `acknowledged`.
- The chip never merges into the answer before the acknowledgement.

Now type text while the turn is running, wait for `Turn completed`, and press
the button. The chip becomes `rejected — turn already ended` and offers
**Send as new message**. Your text is never discarded.

<a name="source-packages-paperclip-runner-docs-tutorials-live-console--step-5-stop-a-turn-in-three-ways"></a>

#### Step 5: Stop a turn in three ways

Run each demo chat and press **Stop**:

| Demo chat | When to press Stop | Expected result |
| --- | --- | --- |
| Interrupt before start | right away | `Cancelled before start`, and no answer item is created |
| Interrupt during generation | while text streams | the stream stops, the partial text stays, and an interrupted divider appears |
| Interrupt during a tool call | while the tool runs | the tool keeps its last status and shows no result |

The session is never replaced. After a stop you can simply send again.

<a name="source-packages-paperclip-runner-docs-tutorials-live-console--step-6-answer-requests"></a>

#### Step 6: Answer requests

1. Press **Command and file approvals**, then **Run this demo chat**.

Expected facts:

- A blue banner above the composer says `1 request waiting — Review`.
- The command card offers **Approve**, **Approve for session**, **Reject**,
  and **Cancel**, because the request offers those four actions.
- After you press **Approve**, the whole action row locks until the resolved
  event arrives. A second click cannot answer twice.
- The resolved card collapses to one line that names the action you chose.
- The next card offers only **Approve** and **Reject**, because that request
  offers only two actions.

2. Press **User input and expiry**, then **Run this demo chat**.

Type an answer and press **Submit**. Leave the second request alone. After a
few seconds it becomes `expired before response` and stays in the record.

<a name="source-packages-paperclip-runner-docs-tutorials-live-console--step-7-change-the-goal"></a>

#### Step 7: Change the goal

1. Press **Goal lifecycle**, then **Run this demo chat**.
2. Press **Goal**, then **Set goal…**, type an objective, and confirm.
3. Press **Goal**, then **Pause**.

Expected facts: the banner shows the objective, the state, and the time of the
last change. **Resume** is disabled while the goal is active, and **Pause** is
disabled while it is paused.

Now press **Goals unsupported** and run it. The **Goal** button is disabled,
not hidden, and it names the exact upstream reason:
`Goal operations unsupported: app-server 0.132.0 does not advertise the goals capability`.
Open the **Protocol inspector** and the **Capabilities** tab. The same string
appears there.

<a name="source-packages-paperclip-runner-docs-tutorials-live-console--step-8-watch-child-threads"></a>

#### Step 8: Watch child threads

Press **Parent and child threads**, then **Run this demo chat**.

Expected facts:

- The **Threads** panel lists the root session and two child threads.
- One child ends `Completed` and one ends `Failed`. Both stay in the tree.
- Selecting a child shows a breadcrumb and a disabled composer that says
  `Direct steering of child threads is not supported by this app-server.`

<a name="source-packages-paperclip-runner-docs-tutorials-live-console--step-9-break-the-connection-and-recover"></a>

#### Step 9: Break the connection and recover

1. Run any demo chat and wait for it to finish.
2. Press **Simulate connection loss**.

Expected facts: a banner says the connection was lost, and the composer is
disabled.

3. Press **Retry now**.

Expected facts: the badge returns to `connected` and the transcript is exactly
what it was before the drop. Nothing is lost and nothing is duplicated.

Now reload the page and press **Live console** again. The same session returns
with its full transcript.

<a name="source-packages-paperclip-runner-docs-tutorials-live-console--step-10-replay-the-record"></a>

#### Step 10: Replay the record

Press **Replay**.

Expected facts: a `REPLAY` badge appears, the transcript resets, and a stepper
appears. Press **Step forward** to walk the session forward one event at a
time. Press **Play** to run it. Press **Exit replay** to return to live.

<a name="source-packages-paperclip-runner-docs-tutorials-live-console--step-11-inspect-the-protocol"></a>

#### Step 11: Inspect the protocol

Press **Protocol inspector**.

- **Events**: every canonical event with its sequence, type, and full payload.
  Filter by text or by event type.
- **Requests**: every runtime request with its lifecycle.
- **Capabilities**: what this app-server supports, with a reason for each
  unsupported row.
- **Session**: identities, cursors, gap state, and the live-versus-replay
  reducer comparison. It should read `match`.

Check the **Credentials in browser** row. It must read `no`.

<a name="source-packages-paperclip-runner-docs-tutorials-live-console--step-12-check-the-keyboard"></a>

#### Step 12: Check the keyboard

- `Tab` reaches every control, including the inspector and the dialogs.
- `Enter` sends. `Shift` and `Enter` add a line.
- `Escape` while a turn runs moves focus to **Stop**. It never stops the turn
  on its own.
- Arrow keys move between inspector tabs and between threads.
- `End` jumps the transcript to the newest item.

<a name="source-packages-paperclip-runner-docs-tutorials-live-console--step-13-use-the-real-codex-driver"></a>

#### Step 13: Use the real Codex driver

This step needs a working Codex login on the machine.

```sh
PAPERCLIP_LIVE_CONSOLE_DRIVER=codex \
  pnpm --filter @paperclipai/paperclip-runner console:live-console
```

The routes and the screens are the same. The demo chat list still appears, but
the manifest only supplies the first message; the real model produces the rest.
The Codex login stays on the server.

<a name="source-packages-paperclip-runner-docs-tutorials-live-console--step-14-clean-up"></a>

#### Step 14: Clean up

Stop the console with `Ctrl+C`. The server-owned working directory is a
temporary directory and is not part of your repository.

<a name="source-packages-paperclip-runner-docs-tutorials-live-console--where-to-go-next"></a>

#### Where to go next

- [Cumulative end-to-end tutorial](#source-packages-paperclip-runner-docs-tutorials-end-to-end)
- [Live console reference](../REFERENCE.md#source-packages-paperclip-runner-docs-live-console)
- [Live console interaction map](../design/REFERENCE.md#source-packages-paperclip-runner-docs-design-live-console-interaction-map)

---

<a name="source-packages-paperclip-runner-docs-tutorials-local-runner"></a>

## Local runner: Run the Local Runner and Fake Harness

来源 `packages/paperclip-runner/docs/tutorials/local-runner.md`

<a name="source-packages-paperclip-runner-docs-tutorials-local-runner--local-runner-run-the-local-runner-and-fake-harness"></a>

### Local runner: Run the Local Runner and Fake Harness

<a name="source-packages-paperclip-runner-docs-tutorials-local-runner--what-this-phase-is"></a>

#### What this phase is

Local runner is a local live-run path. A TypeScript mock core starts a Rust runner.
The Rust runner starts a scripted fake harness. The processes use JSON lines over
stdio.

<a name="source-packages-paperclip-runner-docs-tutorials-local-runner--what-this-phase-proves"></a>

#### What this phase proves

This phase proves that a native session can run from start to finish without
Paperclip, a network provider, or a real model. It proves cleanup, request
resolution, interruption, bounded logs, one terminal result, and live/replay
parity.

<a name="source-packages-paperclip-runner-docs-tutorials-local-runner--prerequisites"></a>

#### Prerequisites

- Node.js 24.11 or newer
- pnpm 9 or newer
- a stable Rust toolchain with `cargo`
- a Chromium-compatible browser

Start from a clean repository checkout and run every command from the
repository root. Install the package dependencies and browser:

```sh
pnpm install --filter @paperclipai/paperclip-runner --lockfile=false --ignore-scripts --dev
pnpm --filter @paperclipai/paperclip-runner exec playwright install chromium
```

On a minimal Linux host, install the browser libraries too:

```sh
pnpm --filter @paperclipai/paperclip-runner exec playwright install-deps chromium
```

`playwright install-deps` requires root. On a Debian or Ubuntu host where root
is unavailable, use the package's rootless verification command instead. It
downloads the required browser-library packages into a user-owned cache,
extracts them without installing system packages, and scopes `LD_LIBRARY_PATH`
to the verification process:

```sh
pnpm --filter @paperclipai/paperclip-runner verify:rootless
```

<a name="source-packages-paperclip-runner-docs-tutorials-local-runner--1-run-the-package-verification-path"></a>

#### 1. Run the package verification path

```sh
pnpm --filter @paperclipai/paperclip-runner verify
```

Expected: Rust, TypeScript, protocol, boundary, documentation, and browser
checks pass. The final Local runner line reports one terminal event and a successful
semantic result.

<a name="source-packages-paperclip-runner-docs-tutorials-local-runner--2-run-the-happy-path-in-the-cli"></a>

#### 2. Run the happy path in the CLI

```sh
pnpm --filter @paperclipai/paperclip-runner trace:local-runner -- --scenario happy-path --quiet
```

Expected summary facts:

- `eventCount` is `19`;
- `terminalCount` is `1`;
- `semanticResult` is `done`;
- harness and runner exit codes are `0`.

Capture the live trace as a validated replay fixture:

```sh
# Recorded evidence generation is deferred from this release.
```

The command writes
`packages/paperclip-runner/.paperclip-local/evidence/local-runner-happy-path.json`.

<a name="source-packages-paperclip-runner-docs-tutorials-local-runner--3-run-the-scripted-control-flows"></a>

#### 3. Run the scripted control flows

```sh
pnpm --filter @paperclipai/paperclip-runner trace:local-runner -- --scenario permission-input --quiet
pnpm --filter @paperclipai/paperclip-runner trace:local-runner -- --scenario interrupted --quiet
pnpm --filter @paperclipai/paperclip-runner trace:local-runner -- --scenario error --quiet
pnpm --filter @paperclipai/paperclip-runner trace:local-runner -- --scenario duplicate-terminal --quiet
pnpm --filter @paperclipai/paperclip-runner trace:local-runner -- --scenario happy-path --duplicate-turn-command --quiet
```

Expected:

- permission and input finish with `done`;
- interruption exits the harness with `130` and reports `yielded`;
- scripted error exits the harness with `7` and reports `yielded`;
- duplicate terminal still reports `terminalCount: 1`;
- duplicate turn command does not start a second turn.

<a name="source-packages-paperclip-runner-docs-tutorials-local-runner--4-use-the-live-browser"></a>

#### 4. Use the live browser

Start the package-local server:

```sh
pnpm --filter @paperclipai/paperclip-runner browser:dev --host 127.0.0.1 --port 4179
```

Open `http://127.0.0.1:4179`, then follow these steps:

1. Keep `Happy path` selected and choose **Start local run**.
2. Confirm the terminal badge says `succeeded`.
3. Confirm `Harness process exit` is `0` and `Semantic result` is `done`.
4. Confirm `Live and replay reducer output` says `Match`.
5. Select `Permission and input`, start the run, and choose **Allow**.
6. Enter a trace name and choose **Send input**. Confirm the run completes.
   Each interactive request remains open for five minutes. If it expires, the
   page reports that the run finished and asks you to start a new run.
7. Select `Interruption`, start the run, and choose **Interrupt turn** when the
   button becomes active.
8. Confirm the terminal badge says `cancelled`, the semantic result says
   `yielded`, and the timeline contains one `run.terminal` event.
9. Switch to **Static replay** and confirm the Replay fixture path still works.

Stop Vite with `Ctrl+C`.

The browser regression suite writes its temporary screenshots under the
ignored `packages/paperclip-runner/test-results/` directory. It never rewrites
the committed protocol fixtures.

<a name="source-packages-paperclip-runner-docs-tutorials-local-runner--5-inspect-the-fixtures"></a>

#### 5. Inspect the fixtures

- [Local-runner fixtures](../../protocol/fixtures/local-runner/)
- [Local-runner protocol reference](../REFERENCE.md#source-packages-paperclip-runner-docs-local-runner)

<a name="source-packages-paperclip-runner-docs-tutorials-local-runner--what-this-proves"></a>

#### What this proves

- the Rust runner owns and cleans the fake-harness process group;
- the fake driver emits deterministic live events and requests;
- logs are bounded;
- process exit and semantic result stay separate;
- duplicate commands and terminal proposals do not repeat effects;
- every browser event passes the Replay validator and reducer;
- replay after completion produces the same final snapshot.

Durable recovery must not begin until the Local runner human checkpoint is accepted.

---

<a name="source-packages-paperclip-runner-docs-tutorials-replay"></a>

## Replay: Validate and Replay a PRP Fixture

来源 `packages/paperclip-runner/docs/tutorials/replay.md`

<a name="source-packages-paperclip-runner-docs-tutorials-replay--replay-validate-and-replay-a-prp-fixture"></a>

### Replay: Validate and Replay a PRP Fixture

<a name="source-packages-paperclip-runner-docs-tutorials-replay--what-this-phase-is"></a>

#### What this phase is

Replay is a static replay path for a Paperclip Runner Protocol fixture. It uses the same reducer in the CLI and browser.

<a name="source-packages-paperclip-runner-docs-tutorials-replay--what-this-phase-proves"></a>

#### What this phase proves

This phase proves that Rust and TypeScript accept the same protocol data. It also proves that duplicate events do not change the result.

The tutorial validates one fixture. It reduces the events in the CLI. It then shows the same snapshot in the browser.

<a name="source-packages-paperclip-runner-docs-tutorials-replay--prerequisites"></a>

#### Prerequisites

- Node.js 20 or newer
- pnpm 9 or newer
- a stable Rust toolchain with `cargo`
- a Chromium-compatible browser

Start from a clean repository checkout and run every command from the
repository root. Install only this workspace without writing
the root lockfile:

```sh
pnpm install --filter @paperclipai/paperclip-runner --lockfile=false --ignore-scripts --dev
pnpm --filter @paperclipai/paperclip-runner exec playwright install chromium
```

On a minimal Linux host, Playwright may also request system browser libraries:

```sh
pnpm --filter @paperclipai/paperclip-runner exec playwright install-deps chromium
```

<a name="source-packages-paperclip-runner-docs-tutorials-replay--1-check-the-contract-and-golden-corpus"></a>

#### 1. Check the contract and golden corpus

```sh
pnpm --filter @paperclipai/paperclip-runner typecheck
pnpm --filter @paperclipai/paperclip-runner check:replay-goldens
pnpm --filter @paperclipai/paperclip-runner check:replay-parity
pnpm --filter @paperclipai/paperclip-runner check:forbidden-imports
```

Expected: generated schema sources are current, TypeScript and Rust accept the
same fixtures, all parity summaries match, and the standalone boundary passes.

<a name="source-packages-paperclip-runner-docs-tutorials-replay--2-replay-the-happy-path-in-the-cli"></a>

#### 2. Replay the happy path in the CLI

```sh
pnpm --filter @paperclipai/paperclip-runner replay:fixture
```

Expected JSON facts:

- `ok` is `true`;
- `snapshot.integrity` is `complete`;
- `snapshot.timeline` contains 9 entries;
- `snapshot.terminal.runTerminalState` is `succeeded`.

Pass a different fixture path to inspect another case:

```sh
pnpm --filter @paperclipai/paperclip-runner replay:fixture packages/paperclip-runner/protocol/fixtures/replay/source-gap.json
```

Expected: `snapshot.integrity` is `gap_detected` and the missing source sequence
is `3`.

An unsupported required version exits non-zero and returns a structured error:

```sh
pnpm --filter @paperclipai/paperclip-runner replay:fixture packages/paperclip-runner/protocol/fixtures/replay/unsupported-required-version.json
```

<a name="source-packages-paperclip-runner-docs-tutorials-replay--3-open-the-standalone-replay-page"></a>

#### 3. Open the standalone replay page

Start the package-local Vite server:

```sh
pnpm --filter @paperclipai/paperclip-runner browser:dev --host 127.0.0.1 --port 4179
```

Open `http://127.0.0.1:4179`, then:

1. Select `Happy path` and confirm the terminal badge reads `succeeded`.
2. Edit the fixture summary in the JSON textarea and select **Validate & replay**.
3. Select `Duplicate event` and confirm one duplicate is ignored.
4. Select `Source sequence gap` and confirm the missing sequence diagnostic.
5. Select `Unsupported required version` and confirm replay is rejected.
6. Expand **Inspect snapshot JSON** and compare it with the CLI output.

Stop Vite with `Ctrl+C`.

<a name="source-packages-paperclip-runner-docs-tutorials-replay--4-run-the-browser-regression-path"></a>

#### 4. Run the browser regression path

```sh
pnpm --filter @paperclipai/paperclip-runner check:browser-tokens
pnpm --filter @paperclipai/paperclip-runner test:browser
```

Expected: the Playwright tests pass and temporary screenshots are written under
the ignored `packages/paperclip-runner/test-results/` directory. The regression
suite does not rewrite committed evidence images.

<a name="source-packages-paperclip-runner-docs-tutorials-replay--what-this-proves"></a>

#### What this proves

- JSON Schema is the executable source for validation and TypeScript types.
- The CLI and browser call the same validator and reducer.
- Duplicate delivery is idempotent and sequence gaps remain visible.
- Unknown optional fields do not change the v1 projection.
- No Paperclip server, UI, CLI, adapter, or production database module starts or
  imports into the standalone path.

Local runner is outside this tutorial and must not start before the Replay human
checkpoint.

---

<a name="source-packages-paperclip-runner-docs-tutorials-scenario-chat"></a>

## Scenario chat Tutorial: Chat With the Mock Control Plane

来源 `packages/paperclip-runner/docs/tutorials/scenario-chat.md`

<a name="source-packages-paperclip-runner-docs-tutorials-scenario-chat--scenario-chat-tutorial-chat-with-the-mock-control-plane"></a>

### Scenario chat Tutorial: Chat With the Mock Control Plane

**Time to first success: about 3 minutes.** One command opens a chat where you
send prompts to a Capability scenario and watch exactly how the mock Paperclip
control plane was used on every turn. The tutorial runs from the repository
root. It starts no Paperclip service, contacts no Paperclip control plane, and
holds no provider credential.

Scenario chat extends the Capability browser surface; it does not integrate the runner
into Paperclip. Real integration is future upload integration and requires separate approval. See
[the future binding boundary reference](../capability-future-binding-boundary.md).

<a name="source-packages-paperclip-runner-docs-tutorials-scenario-chat--what-you-need"></a>

#### What you need

- Node.js 20 or newer and pnpm 9 or newer. Verified with Node 22.22.2.
- No Rust toolchain and no network access after `pnpm install`.

Install the package workspace from the repository root:

```sh
pnpm install --filter @paperclipai/paperclip-runner --lockfile=false --offline --ignore-scripts --dev
```

<a name="source-packages-paperclip-runner-docs-tutorials-scenario-chat--1-open-the-chat-about-1-minute"></a>

#### 1. Open the chat (about 1 minute)

```sh
pnpm --filter @paperclipai/paperclip-runner run demo:scenarios
```

Open <http://127.0.0.1:4183/scenario-explorer/#/chat/ap-mcp-gate-01>.

Before you type anything, the conversation already has content: a **session
seed** strip reading "Control plane checked out the task and opened the run — no
agent tool exists for this," and a **Session seed activity** strip counting what
it did. That is the point of turn 0. Work happened, and no agent tool was
involved.

The session status chip reads **Idle · seeded**. The right rail — **Activity**
on desktop, the **Activity** segment on a phone — shows the seed group with its
exposure decision, state diff, and verdict.

<a name="source-packages-paperclip-runner-docs-tutorials-scenario-chat--2-run-a-turn-that-succeeds"></a>

#### 2. Run a turn that succeeds

Type into the composer and press Enter:

```
Where does the MCP tool approval for this task stand?
```

The turn appends: your message as a right-aligned bubble, two semantic calls
(`get_task_context`, `list_approvals`) as tool cards with their disposition
badges, the agent's reply, and a **Turn 1 activity** strip:

```
Turn 1 activity   ⚙ 2 tools   ⌘ 0 control plane   Δ 0 domains   ✓ Pass
```

Click the strip. The Activity stream opens turn 1's group with the six evidence
sections in order — exposed tools, calls and results, authorization, control
plane, state diff, parity. Nothing changed state, and the diff says so.

<a name="source-packages-paperclip-runner-docs-tutorials-scenario-chat--3-run-a-turn-that-is-denied"></a>

#### 3. Run a turn that is denied

```
Raise the approval request yourself and get the tool switched on.
```

`request_approval` is denied. The denial renders in place on the danger surface
with the failing operation, the code `policy_denied`, the reason
`required_claim_missing`, and an explicit line that **no protected state was
returned**. The turn strip counts it (`✕ 1 denied`), and on mobile the Activity
segment carries a `· 1 deny` chip so you can see it without opening the segment.

The session status still reads **Scripted · deterministic** and the session
parity still passes. A denial is a correct outcome, not a broken session — this
run simply does not hold `governance:approvals:request`. Open the turn's
**Authorization** section to see the claims considered and the missing one.

<a name="source-packages-paperclip-runner-docs-tutorials-scenario-chat--4-see-control-plane-owned-work-with-no-agent-tool"></a>

#### 4. See control-plane-owned work with no agent tool

Open <http://127.0.0.1:4183/scenario-explorer/#/chat/ix-checkbox-01?replay=fake>.
`replay=fake` plays the recorded three-turn conversation.

Turn 2 opens a checkbox interaction. Turn 3 is the user answering it — and
that answer is performed by the control plane, not by a tool:

```
⌘ Control plane recorded the user’s answer and scheduled the continuation
  wake — no agent tool exists for this.
```

Open turn 3's **State diff** section. The `interactions` domain shows
`status: pending → answered`, the unchanged domains collapse to one line, and a
**Control plane** badged row records `wake.scheduled`. The wake is scheduled by
reconciliation; the agent never asked for it.

<a name="source-packages-paperclip-runner-docs-tutorials-scenario-chat--5-reset-and-replay"></a>

#### 5. Reset and replay

**Reset session** asks first, because it discards mutable mock state. Accept it
and the transcript returns to the seeded turn 0 — no turns, no denials, a clean
diff. Switching scenario from the rail mid-session asks the same question, since
two scenarios never share mock state.

**Replay scripted session** plays the remaining recorded turns and needs no
confirmation: it reproduces an identical timeline.

<a name="source-packages-paperclip-runner-docs-tutorials-scenario-chat--6-run-the-tests-and-record-the-evidence"></a>

#### 6. Run the tests and record the evidence

```sh
pnpm --filter @paperclipai/paperclip-runner run test:scenarios
pnpm --filter @paperclipai/paperclip-runner run test:browser:scenarios
# Recorded evidence generation is deferred from this release.
```

The first covers the session data contract and the chat components, the second
drives the surface in a real browser at both viewports, and the third writes the
ten acceptance screenshots to `.paperclip-local/evidence/capability/` — failing if any
route scrolls horizontally.

<a name="source-packages-paperclip-runner-docs-tutorials-scenario-chat--what-this-does-not-do"></a>

#### What this does not do

- No ACPX implementation and no real control-plane integration.
- No provider credential in the browser. **Codex (bounded)** stays disabled with
  a named reason unless the local provider relay is running; **Scripted
  (deterministic)** drives the same mock core offline.
- Nothing you type is persisted. A reload drops an unsent draft, which is the
  accepted trade against storing conversation content.

Reference: [Scenario chat scenario chat](../REFERENCE.md#source-packages-paperclip-runner-docs-scenario-chat).

---

<a name="source-packages-paperclip-runner-docs-tutorials-sdk-console"></a>

## SDK: Run the SDK Console and Mini Consumer

来源 `packages/paperclip-runner/docs/tutorials/sdk-console.md`

<a name="source-packages-paperclip-runner-docs-tutorials-sdk-console--sdk-run-the-sdk-console-and-mini-consumer"></a>

### SDK: Run the SDK Console and Mini Consumer

<a name="source-packages-paperclip-runner-docs-tutorials-sdk-console--what-this-phase-is"></a>

#### What this phase is

SDK makes the accepted browser tracer reusable. It has a browser client,
a React hook, reusable components, one reference console, and one small second
consumer.

The two apps use public package imports. They do not import the old demo UI.
Provider credentials stay in the local server.

The reference console starts in **Regular chat** mode. Type a message in the
composer to create a direct Codex session. Open **Protocol inspector** to see
the event stream and reducer state. Select another flow only when you want a
deterministic protocol fixture.

<a name="source-packages-paperclip-runner-docs-tutorials-sdk-console--what-this-phase-proves"></a>

#### What this phase proves

This tutorial proves that a second app can use the SDK without a private
import. It also proves that live events and replay events reduce to the same
state. You can run every hard state with the fake driver. You can then run a
safe turn with your real local Codex login.

Run commands from the repository root.

<a name="source-packages-paperclip-runner-docs-tutorials-sdk-console--1-run-the-small-sdk-tests"></a>

#### 1. Run the small SDK tests

```sh
pnpm --filter @paperclipai/paperclip-runner test:sdk
pnpm --filter @paperclipai/paperclip-runner check:browser-tokens
pnpm --filter @paperclipai/paperclip-runner check:forbidden-imports
```

These tests check reducer parity, components, tokens, and package boundaries.

<a name="source-packages-paperclip-runner-docs-tutorials-sdk-console--2-open-both-apps-with-the-fake-driver"></a>

#### 2. Open both apps with the fake driver

```sh
pnpm --filter @paperclipai/paperclip-runner console:sdk
```

Open these pages:

- `http://127.0.0.1:4181/reference-console/`
- `http://127.0.0.1:4181/mini-consumer/`

The page header shows `🖇️ v0.1.2`. Use this marker to confirm this iteration.

The fake driver is the default. It does not need a provider login.

<a name="source-packages-paperclip-runner-docs-tutorials-sdk-console--3-check-the-reference-console"></a>

#### 3. Check the reference console

Use the manifest list. Run these flows:

1. Run **Completion**. Read the streaming and terminal messages.
2. Expand a **Terminal** row, then expand **Debug details**. Confirm the folded
   section contains canonical event metadata and provider payloads for the
   command without leaving the chat transcript.
   Assistant text should reveal progressively. For a real Codex semantic
   completion, read the clear summary first and expand **Debug payload** to
   inspect the exact structured JSON.
3. Run **Same-turn steering**. Type a new message while the turn is active.
   The button says **Steer**. Check the acknowledgement.
4. Run each interrupt flow. Confirm that the visible outcome names the race.
5. Run **Command and file approvals**. Resolve one request. Confirm that the
   card locks after the first click and later shows the canonical result.
6. Run **Goal lifecycle**. Set and clear the goal from the Goal menu.
7. Press **Drop connection**. Watch reconnect and gap recovery use the same
   session.
8. Enter replay. Step with Left and Right. Confirm the inspector says the
   replay matches live state.
9. Run **Item and turn failure**. Confirm that the exact server diagnostic is
   part of the transcript.

The clear response is a presentation of canonical provider output, not a
second result model. The raw event stream remains in **Protocol inspector**.

Resize the browser to 390 by 844. Chat and the composer must remain the primary
view. Open **Menu** to reach session controls, the protocol inspector, and
replay. The app must not create a second hidden transcript or a horizontal page
scrollbar.

<a name="source-packages-paperclip-runner-docs-tutorials-sdk-console--4-check-the-mini-consumer"></a>

#### 4. Check the mini consumer

The mini app is intentionally small. Run a turn, steer it, stop it, resolve a
request, set and clear a goal, drop the connection, and enter replay.

Look for these proof points:

- **Mini renderer** shows the custom item-body renderer.
- **Mini detail** shows the custom request-detail renderer.
- Set goal and Clear goal use the two Composer slots.
- The blue accent is a local `--pcr-*` token override.
- Fetch and EventSource are injected by the app.
- **Replay parity: match** appears after durable history is complete.

If the real driver says goals are unavailable, the two goal buttons stay
disabled. This is correct. The SDK must not pretend the provider supports a
feature.

<a name="source-packages-paperclip-runner-docs-tutorials-sdk-console--5-run-the-browser-acceptance-tests"></a>

#### 5. Run the browser acceptance tests

On a machine with Playwright system libraries:

```sh
pnpm --filter @paperclipai/paperclip-runner test:browser:sdk
```

On a minimal Debian or Ubuntu machine without root access:

```sh
cd packages/paperclip-runner
bash scripts/verify-rootless-linux.sh pnpm run test:browser:sdk
```

This runs keyboard, accessibility, reconnect, gap-recovery, replay, fake
driver, viewport measurement, and screenshot checks.

<a name="source-packages-paperclip-runner-docs-tutorials-sdk-console--6-run-a-real-codex-session"></a>

#### 6. Run a real Codex session

Use a machine where the local Codex CLI is already authenticated.

```sh
cd packages/paperclip-runner
bash scripts/verify-rootless-linux.sh pnpm run record:sdk:codex
```

The test runs a safe completion through both public consumers. It checks that
the browser contains no bearer token or `auth.json` path. The mini consumer
then drops and reconnects the transport, enters replay, and confirms parity.

Real provider timing is not used to prove every race. The deterministic fake
driver proves steering, interrupt, requests, and goal branches. The real run
proves the same public transport and identity boundary against Codex.

<a name="source-packages-paperclip-runner-docs-tutorials-sdk-console--7-run-the-package-acceptance-command"></a>

#### 7. Run the package acceptance command

```sh
pnpm --filter @paperclipai/paperclip-runner verify
```

Use `verify:rootless` if the host needs package-local browser libraries.

<a name="source-packages-paperclip-runner-docs-tutorials-sdk-console--expected-result"></a>

#### Expected result

All commands exit with status 0. The fake and real apps use public imports.
Reconnect keeps run, session, and provider identity. Replay reports `match`.
Provider credentials do not appear in browser state, DOM text, events, or
diagnostics.

---

<a name="source-packages-paperclip-runner-docs-tutorials-standalone-thin-paperclip-adapter"></a>

## Standalone Standalone Adapter Demo

来源 `packages/paperclip-runner/docs/tutorials/standalone-thin-paperclip-adapter.md`

<a name="source-packages-paperclip-runner-docs-tutorials-standalone-thin-paperclip-adapter--standalone-standalone-adapter-demo"></a>

### Standalone Standalone Adapter Demo

This tutorial exercises the Standalone tracer entirely inside
`packages/paperclip-runner/`. It does not install the runner into Paperclip,
call a Paperclip API, change an instance flag, edit an agent profile, create a
Paperclip task, or use the repository server/database integration.

<a name="source-packages-paperclip-runner-docs-tutorials-standalone-thin-paperclip-adapter--1-run-the-default-legacy-path"></a>

#### 1. Run the default legacy path

From the repository root:

```sh
pnpm --filter @paperclipai/paperclip-runner trace:standalone
```

The JSON trace must report:

- `resolvedMode: "legacy"`;
- `resolutionReason: "feature_flag_disabled"`;
- `nativeAdapterInvocationCount: 0`;
- `legacyAdapterInvocationCount: 1`;
- complete replay, reducer, and finalization summaries.

<a name="source-packages-paperclip-runner-docs-tutorials-standalone-thin-paperclip-adapter--2-enable-the-native-standalone-path"></a>

#### 2. Enable the native standalone path

```sh
pnpm --filter @paperclipai/paperclip-runner trace:standalone -- --feature-flag enabled
```

The trace must report `resolvedMode: "native"`. Both paths execute the same
public `ControlPlanePort` conformance suite and reduce the same canonical PRP
events. The adapter label and invocation counters make the selected path
inspectable.

<a name="source-packages-paperclip-runner-docs-tutorials-standalone-thin-paperclip-adapter--3-prove-the-kill-switch"></a>

#### 3. Prove the kill switch

```sh
pnpm --filter @paperclipai/paperclip-runner trace:standalone -- --feature-flag enabled --kill-switch enabled
```

The trace must return to `resolvedMode: "legacy"` with
`resolutionReason: "kill_switch_enabled"`. No native adapter invocation is
allowed after the kill switch resolves the path.

<a name="source-packages-paperclip-runner-docs-tutorials-standalone-thin-paperclip-adapter--4-open-the-standalone-demo-page"></a>

#### 4. Open the standalone demo page

```sh
pnpm --filter @paperclipai/paperclip-runner demo:standalone
```

Open `http://127.0.0.1:4182/standalone-demo/`. The page starts on the legacy
path. Toggle the native demo flag, inspect contract/reducer/finalization state,
then enable the kill switch and confirm the page returns to legacy. Expand the
trace JSON to inspect replay and idempotency details.

<a name="source-packages-paperclip-runner-docs-tutorials-standalone-thin-paperclip-adapter--5-run-the-package-local-checks"></a>

#### 5. Run the package-local checks

```sh
pnpm --filter @paperclipai/paperclip-runner exec vitest run \
  src/standalone/standalone-demo.test.ts \
  src/conformance/control-plane-port.test.ts
pnpm --filter @paperclipai/paperclip-runner run build:standalone
```

These checks require no running Paperclip service or credentials.

<a name="source-packages-paperclip-runner-docs-tutorials-standalone-thin-paperclip-adapter--human-checkpoint"></a>

#### Human checkpoint

1. Confirm the page defaults to legacy.
2. Enable the native demo flag and compare the contract and reducer panels.
3. Inspect the replay and finalization fields in the JSON trace.
4. Enable the kill switch and confirm native invocations return to zero.
5. Confirm no Paperclip instance or repository path outside
   `packages/paperclip-runner/` was needed.
