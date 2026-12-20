# Plans cited by the research snapshot

**第 1 部分** · [第 2 部分](PLANS-2.md) · [第 3 部分](PLANS-3.md) · [第 4 部分](PLANS-4.md) · [第 5 部分](PLANS-5.md) · [第 6 部分](PLANS-6.md)

本页保留上游快照的资料。Demo 当前只提供 Claude 与 Codex 的独立代理入口。

- [Deployment/Auth Mode Consolidation Plan](#source-doc-plans-2026-02-23-deployment-auth-mode-consolidation)
- [Persistent agent chat, backed by tasks](#source-doc-plans-2026-09-10-agent-chat)
- [Continuation accounting: tests before product changes](#source-doc-plans-2026-09-22-continuation-accounting-baseline)
- [Explicit work-mode authority — 2026-09-22](#source-doc-plans-2026-09-22-explicit-work-mode-authority)
- [Legacy continuation authority: wording invariance](#source-doc-plans-2026-09-22-legacy-continuation-authority)
- [Paperclip as the persistent team behind your assistant](#source-doc-plans-2026-09-30-paperclip-public-mcp-and-plugins)
- [Public Paperclip MCP paid evaluation results](#source-doc-plans-2026-10-01-public-mcp-paid-eval-results)
- [Legacy document skill repair qualification — 2026-10-02](#source-doc-plans-2026-10-02-legacy-document-skill-repair)
- [OpenCode skill routing and clickable delivery — 2026-10-02](#source-doc-plans-2026-10-02-opencode-skill-routing-link-qualification)

<a name="source-doc-plans-2026-02-23-deployment-auth-mode-consolidation"></a>

## Deployment/Auth Mode Consolidation Plan

来源 `doc/plans/2026-02-23-deployment-auth-mode-consolidation.md`

<a name="source-doc-plans-2026-02-23-deployment-auth-mode-consolidation--deploymentauth-mode-consolidation-plan"></a>

### Deployment/Auth Mode Consolidation Plan

Status: Proposal\
Owner: Server + CLI + UI\
Date: 2026-02-23

<a name="source-doc-plans-2026-02-23-deployment-auth-mode-consolidation--goal"></a>

#### Goal

Keep Paperclip low-friction while making the mode model simpler and safer:

1. `local_trusted` remains the default and easiest path.
2. one authenticated runtime mode supports both private-network local use and public cloud use.
3. onboarding/configure/doctor stay primarily interactive and flagless.
4. Board identity is represented by a real user row in the database, with explicit role/membership integration points.

<a name="source-doc-plans-2026-02-23-deployment-auth-mode-consolidation--product-constraints-from-review"></a>

#### Product Constraints (From Review)

1. `onboard` default flow is interactive (no flags required).
2. first mode choice defaults to `local_trusted`, with clear UX copy.
3. authenticated flow gives guidance for private vs public exposure.
4. `doctor` should also be flagless by default (read config and evaluate the selected mode/profile).
5. do not add backward-compatibility alias layers for abandoned mode names.
6. plan must explicitly cover how users/Board are represented in DB and how that affects task assignment and permissions.

<a name="source-doc-plans-2026-02-23-deployment-auth-mode-consolidation--current-implementation-audit-as-of-2026-02-23"></a>

#### Current Implementation Audit (As Of 2026-02-23)

<a name="source-doc-plans-2026-02-23-deployment-auth-mode-consolidation--runtimeauth"></a>

#### Runtime/Auth

- Runtime deployment modes are currently `local_trusted | cloud_hosted` (`packages/shared/src/constants.ts`).
- `local_trusted` actor is currently synthetic:
  - `req.actor = { type: "board", userId: "local-board", source: "local_implicit" }` (`server/src/middleware/auth.ts`).
  - this is not a real auth user row by default.
- `cloud_hosted` uses Better Auth sessions and `authUsers` rows (`server/src/auth/better-auth.ts`, `packages/db/src/schema/auth.ts`).

<a name="source-doc-plans-2026-02-23-deployment-auth-mode-consolidation--bootstrapadmin"></a>

#### Bootstrap/Admin

- `cloud_hosted` requires `BETTER_AUTH_SECRET` and reports bootstrap status from `instance_user_roles` (`server/src/index.ts`, `server/src/routes/health.ts`).
- bootstrap invite acceptance promotes the signed-in user to `instance_admin` (`server/src/routes/access.ts`, `server/src/services/access.ts`).

<a name="source-doc-plans-2026-02-23-deployment-auth-mode-consolidation--membershipassignment-integration"></a>

#### Membership/Assignment Integration

- User task assignment requires active `company_memberships` entry for that user (`server/src/services/issues.ts`).
- Local implicit board identity is not automatically a real membership principal; this is a gap for “board as assignable user” semantics.

<a name="source-doc-plans-2026-02-23-deployment-auth-mode-consolidation--proposed-runtime-model"></a>

#### Proposed Runtime Model

<a name="source-doc-plans-2026-02-23-deployment-auth-mode-consolidation--modes"></a>

#### Modes

1. `local_trusted`
- no login required
- localhost/loopback only
- optimized for single-operator local setup

2. `authenticated`
- login required for human actions
- same auth stack for both private and public deployments

<a name="source-doc-plans-2026-02-23-deployment-auth-mode-consolidation--exposure-policy-within-authenticated"></a>

#### Exposure Policy (Within `authenticated`)

1. `private`
- private-network deployments (LAN, VPN, Tailscale)
- low-friction URL handling (`auto` base URL)
- strict host allow policy for private targets

2. `public`
- internet-facing deployments
- explicit public base URL required
- stricter deployment checks in doctor

This is one authenticated mode with two safety policies, not two different auth systems.

<a name="source-doc-plans-2026-02-23-deployment-auth-mode-consolidation--ux-contract"></a>

#### UX Contract

<a name="source-doc-plans-2026-02-23-deployment-auth-mode-consolidation--onboard-primary-path-interactive"></a>

#### Onboard (Primary Path: Interactive)

Default command remains:

```sh
pnpm paperclipai onboard
```

Interactive server step:

1. ask mode with default selection `local_trusted`
2. copy for options:
- `local_trusted`: "Easiest for local setup (no login, localhost-only)"
- `authenticated`: "Login required; use for private network or public hosting"
3. if `authenticated`, ask exposure:
- `private`: "Private network access (for example Tailscale), lower setup friction"
- `public`: "Internet-facing deployment, stricter security requirements"
4. only if `authenticated + public`, ask for explicit public URL

Flags are optional power-user overrides, not required for normal setup.

<a name="source-doc-plans-2026-02-23-deployment-auth-mode-consolidation--configure"></a>

#### Configure

Default command remains interactive:

```sh
pnpm paperclipai configure --section server
```

Same mode/exposure questions and defaults as onboarding.

<a name="source-doc-plans-2026-02-23-deployment-auth-mode-consolidation--doctor"></a>

#### Doctor

Default command remains flagless:

```sh
pnpm paperclipai doctor
```

Doctor reads configured mode/exposure and applies relevant checks.
Optional flags may exist for override/testing, but are not required for normal operation.

<a name="source-doc-plans-2026-02-23-deployment-auth-mode-consolidation--boarduser-data-model-integration-required"></a>

#### Board/User Data Model Integration (Required)

<a name="source-doc-plans-2026-02-23-deployment-auth-mode-consolidation--requirement"></a>

#### Requirement

Board must be a real DB user principal so user-centric features (task assignment, membership, audit identity) work consistently.

<a name="source-doc-plans-2026-02-23-deployment-auth-mode-consolidation--target-behavior"></a>

#### Target Behavior

1. `local_trusted`
- seed/ensure a deterministic local board user row in `authUsers` during setup/startup.
- actor middleware uses that real user id instead of synthetic-only identity.
- ensure:
  - `instance_user_roles` includes `instance_admin` for this user.
  - company membership can be created/maintained for this user where needed.

2. `authenticated`
- Better Auth sign-up creates user row.
- bootstrap/admin flow promotes that real user to `instance_admin`.
- first company creation flow should ensure creator membership is active.

<a name="source-doc-plans-2026-02-23-deployment-auth-mode-consolidation--why-this-matters"></a>

#### Why This Matters

- `assigneeUserId` validation checks company membership.
- without a real board user + membership path, assigning tasks to board user is inconsistent.

<a name="source-doc-plans-2026-02-23-deployment-auth-mode-consolidation--configuration-contract-target"></a>

#### Configuration Contract (Target)

- `server.mode`: `local_trusted | authenticated`
- `server.exposure`: `private | public` (required when mode is `authenticated`)
- `auth.baseUrlMode`: `auto | explicit`
- `auth.publicBaseUrl`: required when `authenticated + public`

No compatibility aliases for discarded naming variants.

<a name="source-doc-plans-2026-02-23-deployment-auth-mode-consolidation--no-backward-compatibility-layer"></a>

#### No Backward-Compatibility Layer

This change is a clean cut:

- remove use of old split terminology in code and prompts.
- config schema uses only canonical fields/values above.
- existing dev instances can rerun onboarding or update config once.

<a name="source-doc-plans-2026-02-23-deployment-auth-mode-consolidation--implementation-phases"></a>

#### Implementation Phases

<a name="source-doc-plans-2026-02-23-deployment-auth-mode-consolidation--phase-1-shared-schema--config-surface"></a>

#### Phase 1: Shared Schema + Config Surface

- `packages/shared/src/constants.ts`: define canonical mode/exposure constants.
- `packages/shared/src/config-schema.ts`: add mode/exposure/auth URL fields.
- `server/src/config.ts` and CLI config types: consume canonical fields only.

<a name="source-doc-plans-2026-02-23-deployment-auth-mode-consolidation--phase-2-cli-interactive-ux"></a>

#### Phase 2: CLI Interactive UX

- `cli/src/prompts/server.ts`: implement defaulted mode prompt and authenticated exposure guidance copy.
- `cli/src/commands/onboard.ts`: keep interactive-first flow; optional overrides only.
- `cli/src/commands/configure.ts`: same behavior for server section.
- `cli/src/commands/doctor.ts`: mode-aware checks from config, flagless default flow.

<a name="source-doc-plans-2026-02-23-deployment-auth-mode-consolidation--phase-3-runtimeauth-policy"></a>

#### Phase 3: Runtime/Auth Policy

- `server/src/index.ts`: enforce mode-specific startup constraints.
- `server/src/auth/better-auth.ts`: implement `auto` vs `explicit` base URL behavior.
- host/origin trust helper for `authenticated + private`.

<a name="source-doc-plans-2026-02-23-deployment-auth-mode-consolidation--phase-4-board-principal-integration"></a>

#### Phase 4: Board Principal Integration

- add ensure-board-user startup/setup step:
  - real local board user row
  - instance admin role row
- ensure first-company creation path grants creator membership.
- remove synthetic-only assumptions where they break user assignment/membership semantics.

<a name="source-doc-plans-2026-02-23-deployment-auth-mode-consolidation--phase-5-ui--docs"></a>

#### Phase 5: UI + Docs

- update UI labels/help text around mode and exposure guidance.
- update docs:
  - `doc/DEPLOYMENT-MODES.md`
  - `doc/DEVELOPING.md`
  - `doc/CLI.md`
  - `doc/SPEC-implementation.md`

<a name="source-doc-plans-2026-02-23-deployment-auth-mode-consolidation--test-plan"></a>

#### Test Plan

- config schema tests for canonical mode/exposure/auth fields.
- CLI prompt tests for default interactive selections and copy.
- doctor tests by mode/exposure.
- runtime tests:
  - authenticated/private works without explicit URL
  - authenticated/public requires explicit URL
  - private host policy rejects untrusted hosts
- Board principal tests:
  - local_trusted board user exists as real DB user
  - board can be assigned tasks via `assigneeUserId` after membership setup
  - creator membership behavior for authenticated flows

<a name="source-doc-plans-2026-02-23-deployment-auth-mode-consolidation--acceptance-criteria"></a>

#### Acceptance Criteria

1. `pnpm paperclipai onboard` is interactive-first and defaults to `local_trusted`.
2. authenticated mode is one runtime mode with `private/public` exposure guidance.
3. `pnpm paperclipai doctor` works flagless with mode-aware checks.
4. no extra compatibility aliases for dropped naming variants.
5. Board identity is represented by real DB user/role/membership integration points, enabling consistent task assignment and permission behavior.

<a name="source-doc-plans-2026-02-23-deployment-auth-mode-consolidation--verification-gate"></a>

#### Verification Gate

Before merge:

```sh
pnpm -r typecheck
pnpm test:run
pnpm build
```

---

<a name="source-doc-plans-2026-09-10-agent-chat"></a>

## Persistent agent chat, backed by tasks

来源 `doc/plans/2026-09-10-agent-chat.md`

<a name="source-doc-plans-2026-09-10-agent-chat--persistent-agent-chat-backed-by-tasks"></a>

### Persistent agent chat, backed by tasks

Date: 2026-09-10
Status: Implemented behind `enableAgentChat`; verification recorded in the implementation handoff.

<a name="source-doc-plans-2026-09-10-agent-chat--contract"></a>

#### Contract

Each person has one persistent conversation with each agent in a company. A conversation is an ordinary issue with fixed `conversationAgentId` and `conversationUserId`, a matching agent assignee, and a unique company/agent/user identity. The authenticated board actor supplies the user identity (`local-board` in local trusted mode). Company task authorization still applies: these are separate conversations, not private messages.

Opening an unused conversation performs a read. First send or upload resolves its backing issue atomically through `POST /api/companies/:companyId/chats/:agentRef`. `GET` on the same path returns the existing issue or null. Comments, documents, files, interactions, runs, and subscriptions use the existing task APIs. User chat comments require a stable `clientRequestId`; retries return the same comment. Comment rows also provide a durable delivery outbox, serialized across servers before admission to the normal execution queue.

Idle conversations are `in_review` with server-owned `conversationState: waiting`. A new message makes the conversation active. A successful run parks it only after a durable agent response, with no later pending message. Failed or unanswered turns retain ordinary error handling. Finalizers, assignment recovery, liveness classification, timer eligibility, and work counts distinguish conversations from execution tasks. Completion or reassignment cannot terminate or transfer the container. Child completion does not wake the conversation.

<a name="source-doc-plans-2026-09-10-agent-chat--session-boundaries"></a>

#### Session boundaries

Standalone `/new` is an ordinary queued user comment. The shared composer offers it as a slash command. It executes at a turn boundary without invoking the provider, increments `conversationSessionGeneration`, and records `conversationBoundaryCommentId` plus the generation on the command comment. Processing a retried command is idempotent. Only the matching agent/task provider session is deleted; agent-wide state and other task sessions are untouched.

A board-authored `/new` also releases pause holds rooted at the chat without waking the stopped turn. Dispatch admits the verified reset even when the previous turn has a no-replay recovery disposition; after the boundary, that old disposition remains auditable but does not block a fresh session. Pending clarification questions from the old session expire, including questions configured to survive ordinary comments. The reset run adds no empty-response notice.

Provider-session writes and run-authored replies check the generation. Cancelled conversation runs cannot issue mutating API calls, post late replies, or restore provider sessions. Fresh prompt replay is bounded to nondeleted comments after the boundary and before the current wake comment, with source-trust sanitization. Automatic task continuation summaries are omitted for conversations. History, artifacts, plans, and linked tasks retain their IDs and remain available for explicit inspection. The shared transcript renders processed command comments as session dividers.

<a name="source-doc-plans-2026-09-10-agent-chat--agent-policy"></a>

#### Agent policy

`server/src/services/agent-conversations.ts` owns the chat directive. The task prompt includes it on initial turns, retries, resumed turns, and fresh sessions. It asks the agent to clarify material gaps, then create and assign ordinary project tasks with outcomes, context, copied plans, and acceptance criteria before claiming they exist. It explicitly overrides ordinary completion and accepted-plan execution instructions for the container. Ask mode stays non-mutating; plan mode supports clarification and planning. Normal tools, approvals, budgets, assignment, and execution policies continue to apply.

<a name="source-doc-plans-2026-09-10-agent-chat--shared-production-composition"></a>

#### Shared production composition

`TaskDetailSurface` in `IssueDetail.tsx` is the shared controller and surface. `AgentChat.tsx` resolves the canonical task and provides an ephemeral view model before the first write. It does not implement a second transcript, composer, file panel, or run controller. The chat presentation hides task metadata and the seeded description bubble, uses task breadcrumb typography with agent avatar/name and a configuration-page gear, and defaults the existing task side panel to artifacts/plans rather than Properties.

Company-prefixed `chats/:agentRef` routes open the current person's conversation. Direct task URLs remain supported. The existing Agents roster provides a Chat action. The shared sidebar lists starred agents alphabetically, then four recent unstarred conversations, without a divider. Stars appear on hover or keyboard focus. Existing resource memberships store stars; company/user-scoped recent-navigation storage records conversation visits only. The gear goes to agent runtime configuration; See all agents goes to `/agents/all`.

<a name="source-doc-plans-2026-09-10-agent-chat--rollout"></a>

#### Rollout

`enableAgentChat` defaults to false in the shared feature catalog, validator, server settings, and Experimental settings UI. Navigation, resolution, new messages, and reset commands are gated. Turning the flag off preserves data, allows already-running turns to settle, and prevents new chat execution. Lifecycle protection is independent of flag state; task links remain readable under normal authorization.

<a name="source-doc-plans-2026-09-10-agent-chat--verification"></a>

#### Verification

Database and route tests cover concurrent canonical creation, independent users with ordinary company visibility, client retry identity, cross-company denial, local identity, ordered concurrent delivery, separate queued resets, generation fences, replay boundaries, idle recovery classification, disabled admission, and child wake suppression. Shared composer/sidebar/settings tests and Storybook fixtures cover the production composition. Storybook scenarios include first conversation, returning, working, paused, failed send, long history, session boundary, disabled feature, light theme, and ordinary task comparison.

Required handoff checks: targeted tests; token gates; Storybook build; repository typecheck, tests, and build; browser checks of first send, session divider, stars, switching, drafts, configuration, roster, and disabled states. Fixture navigation is not a claim of a live provider evaluation: task creation quality remains prompt-guided and should be observed during the experimental rollout.

<a name="source-doc-plans-2026-09-10-agent-chat--implementation-verification--2026-09-10"></a>

##### Implementation verification — 2026-09-10

- Repository typecheck (`pnpm -r typecheck`), production build (`pnpm build`), token gates, and Storybook build passed.
- Final UI suite: 563 files, 5,622 tests passed. The shared controller/live-update regression pass covers first send and upload, preservation of agent routes, read-only unused conversations, personal live-update resolution, and durable session-divider refresh.
- General server lane: 8,345 passed and 38 skipped initially; the four failures (a stale module loaded during editing and three socket disconnects) passed in a fresh 68-test rerun. The conversation suite also executes a real process adapter: two ordinary turns invoke it twice, `/new` invokes it zero times, and each answered turn returns to idle.
- All 144 serialized route suites were exercised. The skill-route socket failure and queued-comment fixture cleanup failures passed in a 70-test rerun. Queue test cleanup now clears its full company-scoped foreign-key closure rather than ignoring failed deletes.
- Shared, database, CLI, adapter, skills-catalog, and plugin project suites passed. The CLI migration test exposed and verified the cloned-database constraint upgrade fix. Adapter suites that exceeded the default five-second timeout passed with capped workers and a 30-second test timeout. Tests ran against isolated temporary homes and databases; repository-standard unsupported integration cases remained skipped.
- Browser checks used the production composition with fixture APIs: first send, retry and draft retention, agent switching, stars, configuration/roster navigation, linked subtasks, paused-agent controls, disabled navigation, long history, and `/new` preserving earlier messages and plans. Live-update unit tests cover the socket/cache behavior independently of Storybook fixtures. No live-model task-handoff quality evaluation was performed.

The broad `pnpm test:run` attempt was followed by isolated group/file reruns for the failures above; this is not a claim that the initial monolithic command exited successfully. The experiment remains off by default.

<a name="source-doc-plans-2026-09-10-agent-chat--september-11-reset-regression-verification"></a>

#### September 11 reset regression verification

The initial live demo checked an idle reset but missed Stop followed by `/new`. In the reported Claude run, dispatch cancelled both the reset and follow-up before reset processing; the provider generation stayed at zero, and the cancelled old turn posted a late reply. Regression coverage now includes pause plus a prior no-replay recovery disposition, reset and immediate follow-up queue order, cancelled-run write rejection, expiring persistent clarification questions, and suppressing empty reset-run transcript notices.

Live Codex and Claude checks confirmed fresh context after pause → `/new` → follow-up. An additional Claude check stopped an actively streaming turn containing a unique code word, reset, and asked for that word without history inspection. Claude reported it was absent; the chat returned to waiting.

<a name="source-doc-plans-2026-09-10-agent-chat--agent-chat-project-handoff-2026-09-11"></a>

##### Agent chat project handoff (2026-09-11)

Chat supports research and full plan drafting/revision in its existing plan document. On handoff, each ordinary assigned task receives the relevant plan in its own `plan` document, committed with task creation before execution is scheduled. The source plan remains in the conversation. Plan acceptance hands off execution; it never switches the conversation into implementation.

Chat instructions require selecting a suitable project, reusing an existing one where appropriate. The project requirement is prompt-only; ordinary projectless tasks remain supported. New parent relationships beneath conversation tasks are rejected by task services, including direct API creation and reparenting. Existing children remain readable/editable and can be moved elsewhere. The Subtasks panel is unchanged.

The `create_project` runtime tool uses the normal project API with durable idempotency. `list_projects` and `list_project_repositories` support selection. Multiple `repositoryIds` select authorized catalog entries; multiple HTTPS GitHub `repositoryUrls` register existing repositories absent from the catalog. IDs and URLs may be combined, but cannot accompany an explicit `workspace`. URLs do not create repositories on GitHub or grant credentials. Execution uses normal repository access rules. Repository IDs are revalidated against the authenticated run's responsible user and connection grants. Agents should consider proper available repositories, clarify material ambiguity, and use repository-free projects when appropriate for non-code work.

Confirmed project creation appears as a durable card in the shared task transcript, including selected repository links. Tasks are linked inline. Failed creation never produces a success card. Tool evals cover planning/handoff, project/repository selection, retries, permission and mode denials, and ordinary delegation regressions using the production chat directive.


<a name="source-doc-plans-2026-09-10-agent-chat--project-handoff-verification-september-11"></a>

##### Project handoff verification (September 11)

The real-server tool tests cover concurrent project retries, task/plan atomic creation, ordinary child delegation, import/reparenting rejection under conversations, mode restrictions, cancellation, repository URL normalization, and committed project cards. The ordinary task review-path guard now exempts conversations; the server owns their waiting state after a successful reply. The chat directive explicitly tells agents to reply and end their turn without inventing a reviewer or changing status.

Five focused Codex live evals passed: existing-project reuse, new project/task handoff, multiple repository URLs, plan-only drafting, and authorized repository discovery. Four provider-free contract evals passed for retries, missing access, Ask-mode denial, and persisted handoff plans. The companion harness has 30 passing tests. The qualified Claude eval profile could not start on macOS without its explicit eval credential (it additionally requires Linux x64); it was not bypassed.

A separate local Claude agent drafted and revised a chat plan, created Garden Club Demo through the dedicated project tool, and created normal assigned task AGE-7 with its initial plan. The plan was persisted at 16:47:51.426 UTC before execution started at 16:47:51.492 UTC; the task completed with an output document and the original chat plan remained. Local Codex created Repository URL Demo with two URLs absent from its catalog; both appeared on the inline card and project configuration. The card persisted across reload and `/new`. Light and dark production-composition stories were inspected in the browser.

The broad general-server run reported 8,362 passing tests and two failures from pre-fix modules cached before the review guard and explicit-workspace card changes. The fresh current-source API run passed all 21 tests across four files, including both regressions. Remaining repository groups are verified separately so the initial monolithic exit is not represented as a clean pass.

The full UI lane passed 5,626 tests and the CLI passed 484. The shared and skills-catalog projects passed. The remaining database/adapter/plugin group passed 2,365 tests; a migration startup failure passed alone (1 test), after reducing workers to avoid embedded-Postgres contention. Existing unsupported integration tests remained skipped.

Both serialized server shards are now verified: all 144 suites passed across their final runs/resumed segments. An outdated project-route mock and the new MCP transport's missing OpenAPI inventory entry were corrected; embedded-Postgres startup failures passed in isolated retries. The API catalog now includes the task-run-only MCP transport and points project discovery/creation to their dedicated tools; its focused suite passed 824 tests. The catalog census has 792 operations (555 authored REST contract cases).

Repository-wide typecheck and build, Storybook build, and token gates passed. The final API metadata change also passed server typecheck/build. Two follow-up Codex live cases passed with the final directive, and all 11 retained deterministic/live artifacts passed the stronger persisted-state scoring, including detection of unintended tasks created through API fallback. These results do not turn the earlier failed monolithic test command into a clean run.


<a name="source-doc-plans-2026-09-10-agent-chat--2026-09-11-e2e-regression-coverage"></a>

##### 2026-09-11: E2E regression coverage

Persistent conversations now have dedicated `tests/e2e/agent-chat.spec.ts`
coverage using a deterministic process adapter against a disposable real server.
The authenticated suite additionally checks separate canonical chats, personal
stars/recency, shared company visibility, and cross-company denial for two people.
The runner catalog registers `agent-chat`: six scenarios on four local
Codex/Claude profiles (24 paid cells). See `tests/runner-e2e/README.md` for launch
commands, credential preflight, evidence, and reset/child-run accounting.

Browser testing identified a company-cache shape mismatch in chat live updates
and a dropped reset marker in compact run summaries. Preserve the shared cache
contract and `conversationReset` summary field so messages refresh live and reset
boundaries do not render empty model-completion notices.

Local acceptance on 2026-09-11: all 20 deterministic chat scenarios and two
existing repository browser scenarios passed against a fresh test instance.
The new authenticated two-person scenario passed independently. Runner fixture
checks passed (121 tests), and the live-update/run-summary regression checks
passed (46 tests). Repository typecheck, build, Storybook build, and token gates
passed. Paid Codex and Claude smoke attempts failed credential preflight because
`OPENAI_API_KEY` and `ANTHROPIC_API_KEY` were unavailable; the 24-cell matrix is
registered but has no claimed paid passing coverage from this run.


<a name="source-doc-plans-2026-09-10-agent-chat--2026-09-11-paid-runner-regression-fixes"></a>

##### 2026-09-11: Paid runner regression fixes

The first GitHub campaign exercised all 24 cells and exposed provider-session,
queue/lifecycle, plan-review, and shared-feed issues. Follow-up work uses focused
provider-free regressions first, then individual paid cells on disposable
instances; the running demo remains untouched.

Claude session serialization now retains its MCP server identity. Conversation
containers ignore dependency and child-completion wakes, while pending questions
and plan reviews count as durable replies and settle the conversation to waiting.
Rejected plan feedback is included in both full and resumed prompt assembly;
acceptance resolves the implicit current-task target and hands off the selected
plan revision before execution begins.

Native provider handling preserves FIFO events and terminal schema, projects
committed normal replies into chat, and verifies ownership when a restored ACPX
session lazily launches its provider during model selection. Linux Codex preflight
uses an exact executable AppArmor profile and a provider-free sandbox probe. The
focused GitHub campaign `34638268637` passed native Codex continuity/restart and
fresh-session reset on both selected cells.

The shared project card hydrates repository links from the authorized project
record while retaining its original durable creation receipt. Regression coverage
checks a second repository arriving after creation, reload, and `/new`. Handoff
fixtures check committed repository workspaces and actual output documents rather
than assuming URL registration adds an entry to the external connection catalog
or requiring an unspecified output document key. Failure classification avoids
paid retries for explicit non-retryable provider-session failures.

All 20 deterministic chat browser scenarios and Storybook build passed after
these fixes. Focused live checks additionally passed legacy Codex project reuse
and repository handoff, legacy Claude plan revision/acceptance/handoff, and native
Claude planning, Stop/reset/resume, fresh sessions, and multiple repositories.
Final campaign results and broad verification are recorded below when complete.

The next full campaign (`34640536416`) reached 18/24 passing cells and identified
three additional issues. Execution prompts now include the task's persisted plan
and selected revision on both fresh and resumed runs; a plan handed off without a
description therefore still reaches its executor. Native durable redaction keeps
explicit literal/exact acceptance identifiers while continuing to redact actual
credential-shaped values. Recovery for an older conversation generation or an
already answered turn cannot block a reset or healthy idle chat. Regression tests
also preserve recovery for current unanswered turns and unprepared failures.

Fixture assertions now accept concrete clarification requests without requiring a
question mark. They check the approved revision and final execution output rather
than rejecting an old draft quoted in plan revision history. Restart verification
opens the canonical chat route after reconnecting, preserving the continuity and
no-unsolicited-run checks. Stable inconsistent idle states fail promptly instead
of waiting through a long timeout and hiding a product race behind a paid retry.
Focused native Claude project reuse and multiple-repository handoffs, and legacy
Claude multiple-repository handoff, passed on their first attempts with these fixes.

The focused legacy Claude Stop/reset/resume regression also passed on its first
attempt. Latest repository-wide typecheck, build, and token gates passed. Final
runner fixture checks passed 151 tests; fresh chat/prompt/recovery checks passed
209 tests, and the native session executor file passed 207 tests. Broad local
verification is recorded as resumed groups rather than a clean monolithic run:
the original command encountered source edits during execution, generated-evidence
scanner input, and cold-import/process-startup timeouts under concurrent load.
The guidance scanner now excludes only generated runner evidence and has a
regression proving authored runner guidance remains scanned. Focused UI, database,
publication, and canonical-path CLI reruns passed without product changes.

Broader adapter verification exposed OpenCode test fixtures reading the developer's
real configuration directory. Those fixtures now allocate and restore isolated
XDG configuration directories; all 44 source tests and package typecheck pass.
The remaining workspace projects were run even after earlier groups stopped at a
failure, and the original failure logs remain available alongside focused reruns.

Campaign `34642700703` passed 19/24 cells. Its remaining failures were traced to
one clarification-oracle phrasing, revision-write guidance, runner teardown after
a successful restart, and native mutation content passing through diagnostic
redaction. The clarification fixture now also recognizes substantive requests
for a brief or details. Revision instructions and HTTP conflict errors explicitly
map the GET `latestRevisionId` to PUT `baseRevisionId`; a live Codex
plan/revise/accept/handoff run passed on its first attempt with that fix.

Playwright now gives the restart supervisor a bounded SIGTERM shutdown so it can
reap children and close log streams. A real zero-provider Playwright regression
verifies restart, child process exit, and port closure; cleanup failure still
fails the campaign. Native schema-declared task/project/document prose retains
its complete contents while credentials and diagnostic data remain scrubbed.
Regression coverage includes long plans beyond the diagnostic preview limit.
The macOS fake Anthropic service now clears inherited nonblocking socket mode
before its bounded request read; all 271 Rust library tests passed afterward.

All 144 serialized server suites have passing coverage across the resumed shards
and focused reruns. Three route fixtures moved cold module imports into bounded
setup hooks, preserving their HTTP assertion timeouts; the final affected files
passed 119 tests. The completed workspace groups likewise have passing focused
reruns for every observed failure. These results are recorded alongside, rather
than replacing, the earlier failed monolithic invocation.

The ACPX sidecar decoder was an additional execution boundary: it applied generic
diagnostic redaction before the native semantic-input stage. It now uses the same
schema-declared prose policy at decode. The regression feeds a real
`runtime.tool_called` event through decoding, pending-call state, and semantic
projection, checking complete long-plan contents, protected credentials, unknown
operation handling, and matching content digests. The decoder/state checks passed
22 tests and durable-state checks passed 30 tests before the next paid campaign.

The final local native Claude repository handoff preserved the exact previously
corrupted task description, plan, and execution output. Its product assertions
passed on the first attempt; post-run secret scanning then exposed PostgreSQL
removing `instances/<id>/db/postmaster.pid` after directory enumeration. Only
ENOENT for that exact transient path is now tolerated. Existing PID contents,
other scan errors, mandatory evidence, and process/lease cleanup remain enforced.
All 157 runner fixture tests and final repository typecheck/build passed.
Campaign `34645293835` tests the complete set of fixes.

Campaign `34645293835` passed 20/24 cells. Two failures exposed narrow lifecycle
races: a successful native chat turn could be mistaken for productive unfinished
work before response publication, and an agent comment deferred behind an active
execution could wake its assignee after that execution completed. Recovery now
leaves the first case to the conversation finalizer; queue promotion cancels the
stale terminal-task continuation while retaining human reopening and notifications
to other agents. The recovery regression fails with the guard removed and passes
with it restored; all 20 comment-wake batching tests and server typecheck pass.

The other failures distinguish requested approval from ordinary draft planning,
and a persisted Paperclip document from a workspace file. The chat directive now
explains how to create a revision-bound approval card when explicitly requested,
including after a revision. Paid fixtures name the requested Paperclip document
explicitly while retaining strict checks of approvals, transferred plans, and
persisted execution output.

Native reconciliation also preserves assessment lineage within its owning run
when the task's previous status decision belongs to a different run. Decision
lineage still spans runs; the database ownership constraint remains unchanged.
The regression reproduces the original foreign-key failure without the fix and
passes for absent, same-run, and different-run predecessors with it. The next
24-cell campaign is `34646672139`, pinned to `3556fa25f`.

Campaign `34646672139` passed 23/24 cells: all native cases and all legacy Claude
cases passed. The remaining legacy Codex plan-revision failure exposed an adapter
prompt omission. Its resume delta discarded the server's task-context Markdown,
including both the chat directive and document-concurrency guidance. Codex now
selects the same full/compact task-context Markdown as Claude on initial and
resumed sessions. Both adapters suppress generic task-completion and child-task
planning directives in chat, leaving the central chat policy authoritative.
The approval and output assertions remain unchanged.

Fresh chat prompts use a small conversation-safe default template that retains
connection guidance, permissions, budgets, cancellation, and mutation honesty.
Explicit custom agent templates remain intact. Native execution and continuation
prompts also carry the conversation flag so shared wake rendering cannot reinsert
ordinary completion/subtask instructions. The integration regression inspects
both fake-CLI stdin and the recorded adapter invocation with the production chat
directive; removing the task-context section reproduces the failure. Shared prompt
checks (102), actual Codex prompt cases (3), native resume checks (11), affected
package typechecks, and server typecheck pass. Campaign `34648511170` tests all
24 cells on `abacbdfd2`.

The complete Codex/Claude execution regression files passed 46 tests. Final
repository-wide typecheck and build also passed on `abacbdfd2`, after all prompt
changes.

Final paid verification: campaign `34648511170` passed **24/24** chat cases on
`abacbdfd2`: legacy Codex 6/6, legacy Claude 6/6, native Codex 6/6, and native
ACPX Claude 6/6. All cells completed by 21:34 UTC on September 11, within the
requested three-hour repair window. No acceptance assertions were disabled.

- [Exact campaign results](https://d1p6rlowie26tp.cloudfront.net/runner-e2e/campaigns/gha-34648511170-1/summary.md)
- [GitHub run and retained evidence](https://github.com/paperclipai/paperclip/actions/runs/34648511170)

The [HTML dashboard](https://d1p6rlowie26tp.cloudfront.net/runner-e2e/campaigns/gha-34648511170-1/index.html?report=agent-chat#suite-agent-chat)
was repaired from retained evidence after its older trusted catalog omitted the
branch-only suite. It now includes the chat suite and 32 screenshots, including
eight draft/revised plan captures recovered from their original Playwright
attachments. No paid cells were rerun; result records, tested SHA, timestamps,
usage, billing, attempts, and cleanup outcomes remain unchanged.

Reporting now discovers validated display-only entries for unknown selected
execution IDs, and publication rejects missing declared screenshots. The exact
chat plan filenames are included in packaged evidence. All 165 runner unit tests
and runner TypeScript checks passed. Browser verification covered suite
filtering, restored plan images, and gallery navigation. This explicitly
authorized repair replaces only this campaign's report objects; normal
immutable-publication protections remain unchanged.

The published summary and normalized results were verified after publication:
exactly 24 unique expected cells, all passed on attempt 1, all cleanup checks
passed, all evidence valid with no evidence errors, and every result bound to
`abacbdfd2f660709ec37312cdb758284c8399d04`. The public report returned HTTP 200.

<a name="source-doc-plans-2026-09-10-agent-chat--messages-from-other-agents-2026-11-12"></a>

#### Messages from other agents (2026-11-12)

Agents can talk with each other in a person's chats. Another agent posts with
the ordinary comment route (`comment_on_task` on native runners) in the person's
chat with the receiving agent. The comment-write boundary accepts it only from
the sender's own running, unrevoked run, in the same company, while that run's
responsible user and the credential's responsible user are both the chat's person. The run must be bound to a task, and that
source task must pass the same company-visible privacy check as proactive
delivery: no private task, private project or private ancestor. Agent comment
permissions and the per-run cross-task write limit apply. `resume` and `reopen`
are ignored for chats.

The comment keeps the sender as its author and wakes the chat's agent through the
normal comment wake, which conversation admission accepts because it names the
comment. The woken turn sees an agent author that is not itself, and
fresh-session history labels that message `other_agent`, apart from the chat
agent's own replies. The chat directive tells the agent that such a message is
not the person's approval, decision or instruction authority.

The chat transcript shows the sending agent's name and avatar on its bubble. The
transcript matches settled turns to reply bubbles by agent ID, so a turn of the
chat's agent does not attach to another agent's bubble. Session fences, `/new`,
proactive delivery and owner-only controls stay with the chat's own agent and
person.

---

<a name="source-doc-plans-2026-09-22-continuation-accounting-baseline"></a>

## Continuation accounting: tests before product changes

来源 `doc/plans/2026-09-22-continuation-accounting-baseline.md`

<a name="source-doc-plans-2026-09-22-continuation-accounting-baseline--continuation-accounting-tests-before-product-changes"></a>

### Continuation accounting: tests before product changes

Requested September 22, 2026. Worktree: `codex/lifecycle-behavior-baseline-20260921`.
This slice adds executable expectations and records current behavior. It does not
change production scheduling, limits, or authority. Failed expectations remain
visible; they are not new accepted product contracts.

<a name="source-doc-plans-2026-09-22-continuation-accounting-baseline--rules-under-test"></a>

#### Rules under test

Productive continuation, missing-disposition repair, and infrastructure failure
have separate allowances. A typed wait is not a failed attempt. Comments, confident
wording, raw tool counts and stale liveness labels cannot refill any allowance.
Stop, durable approvals/questions, ownership, pause and spending gates remain
binding at dispatch. Persisted causal receipts and consumed attempts survive
restart and duplicate handlers.

The previous legacy repair fix already guarantees many of these rules. This
slice must distinguish that from remaining cross-lane counter bugs. The existing
native `same_agent` compatibility probes are not reachable model contracts;
new paid productive cases use public questions and responses instead.

<a name="source-doc-plans-2026-09-22-continuation-accounting-baseline--scenario-matrix"></a>

#### Scenario matrix

| Scenario | Cheap executable coverage | Real provider/browser coverage |
|---|---|---|
| Five productive turns, beyond repair/failure allowances | Existing response delivery and retry suites; failure count excludes max-turn continuations | Five separately gated document steps on legacy/native, quiet/noisy pair |
| Infrastructure failure during a repair | Actual scheduler tests at immediate repair 1 and delayed repair 2; episode preserved; replay same successor | Deliberate provider/network failure stays deterministic rather than a nondeterministic paid fault |
| Productive max-turn continuation after infrastructure retries | Actual scheduler with prior failure counter at cap; expect first productive allowance | Productive five-step case proves normal public continuation, not max-turn exhaustion |
| Repeated missing disposition | Existing repair episode unit/DB tests; complete sweep after exhaustion | Initial turn plus exactly two legacy repairs; visible board recovery, blocked task |
| Comments/confident prose/tool calls without state change | Quiet/noisy exhausted repair and failure variants; native event replay | Quiet versus three distinct attributed misleading comments per run; no extra allowance |
| Late approval/pause/spending/ownership gate | Second repair delayed, new gate, service restart, same debit; existing admission tests cover both runtimes | Approval created by first repair owns wait; acceptance causes one completion; Stop before second repair dispatch |
| Restart while a repair is scheduled | Actual delayed-retry promotion as well as the repair gate; retain episode and debit | Controller restart before delayed repair; identical run IDs and episode counters; fail with the persisted cancellation reason if promotion cancels it |
| Duplicate/out-of-order handling | Concurrent retry/recovery tests and native consumed-repair replay with commentary/tool events | Exact run counts, document revisions and retained IDs; exhaustive races stay deterministic |
| No reset after exhaustion; legitimate new request | Existing heartbeat exhausted failure versus actual new user request | No user message during exhaustion; a real approval resumes its owned path |
| Missing or misleading evidence | Calibrated oracle rejects missing state, wrong documents, overwritten steps, fabricated progress, extra runs, lost receipts, decline, executed Stop | Every live result uses that oracle and existing screenshot/evidence/billing pipeline |

<a name="source-doc-plans-2026-09-22-continuation-accounting-baseline--layers-and-commands"></a>

#### Layers and commands

- Pure contract: `tests/lifecycle-baseline/accounting.test.ts`.
- Server/database: ACCT cases in `heartbeat-retry-scheduling.test.ts` and
  `legacy-continuation-authority.test.ts`, reusing their isolated embedded databases.
- Runner: consumed disposition-repair replay in `native-session-runtime.test.ts`,
  with silent, commentary and tool-event histories.
- Product E2E: explicit-only `continuation-accounting` suite; eight cells,
  current qualified Codex profiles, local Chromium/server/database/real provider.
  Native repair injection is intentionally absent: native bounded repair is
  exercised at its actual runner layer, not through an invented public tool.
- Grader: `tests/runner-e2e/accounting.test.ts`, positive recordings and adverse
  mutations; missing evidence cannot pass.

`pnpm test:lifecycle-baseline` records all deterministic lanes and the inventory.
`pnpm test:e2e:runner -- --list --suite continuation-accounting` discovers the
paid cells. Run their typecheck and support tests before the existing trusted
GitHub Actions workflow, targeting this branch by immutable resolved revision.
Provider failures retain their original grade; fixture corrections are new
measurements. This is not full provider/model/environment qualification.

<a name="source-doc-plans-2026-09-22-continuation-accounting-baseline--known-boundaries-retained"></a>

#### Known boundaries retained

This suite checks orchestration and budget accounting, not whether arbitrary
agent work is useful. Productive checkpoints verify concrete saved records and
real answers; event/comment counts alone are never the oracle. Resource waits,
spending gates and timing races use deterministic fixtures rather than artificially
spending money or hoping for a real outage. The original native compatibility
probes, blank-route reload finding and duplicate-response finding remain in the
[retained backlog](#source-doc-plans-2026-09-22-legacy-continuation-authority).

<a name="source-doc-plans-2026-09-22-continuation-accounting-baseline--recorded-baseline"></a>

#### Recorded baseline

The [measurement report](https://github.com/paperclipai/paperclip-evals/blob/ce3e5afcd4a1184650f586a2b5b8be5874c66c8b/experiments/2026-09-lifecycle-authority/CONTINUATION-ACCOUNTING-2026-09-22.md)
retains the deterministic inventory and each paid campaign without regrading.
The new suite exposes shared allowance accounting in both directions and a
delayed-repair promotion mismatch. These are production follow-ups; the test
slice leaves their intended-behavior assertions enabled and failing.

---

<a name="source-doc-plans-2026-09-22-explicit-work-mode-authority"></a>

## Explicit work-mode authority — 2026-09-22

来源 `doc/plans/2026-09-22-explicit-work-mode-authority.md`

<a name="source-doc-plans-2026-09-22-explicit-work-mode-authority--explicit-work-mode-authority--2026-09-22"></a>

### Explicit work-mode authority — 2026-09-22

<a name="source-doc-plans-2026-09-22-explicit-work-mode-authority--contract"></a>

#### Contract

Task work mode is explicit persisted state. Asking for a plan in standard mode
is an ordinary deliverable request. Titles, descriptions, and document creation
never select planning mode. Explicit planning mode and revision-bound approval
remain supported.

The creation/update and runner mode paths already follow this contract. This
change removes the remaining legacy liveness title/description exemption and
feeds its diagnostic classifier the stored work mode from both heartbeat and
activity-ledger backfill. The prior disposition repair authority remains based
on persisted state. Other liveness prose diagnostics and progress accounting
remain separate follow-ups.

<a name="source-doc-plans-2026-09-22-explicit-work-mode-authority--coverage-matrix"></a>

#### Coverage matrix

| Layer | Cases |
|---|---|
| Classifier | Every old trigger word in title/description; missing, null, standard, ask, skill-test and planning modes; actual saved plan and completion in standard mode |
| Prompt/runner input | Neutral, planning-sounding and execution-sounding requests under standard, ask and planning; full/resumed task context; native execution-mode projection |
| Database service | Default mode at creation; title/body edits preserve mode; explicit updates change it; saved canonical plan preserves standard; ledger backfill reads persisted mode |
| Heartbeat | Standard/planning wording pairs preserve mode, repair allowance/instruction, wakes and final completion |
| Real-provider Product E2E | New paired plan deliverables on legacy/native; persisted mode, exact output, completion and no extra work/wait; existing explicit plan-revision/approval controls |

Use the existing isolated worktree and baseline inventory. Keep prior results
immutable. Run cheap checks first, then six relevant live cells in parallel
on GitHub Actions (four new standard-mode cells and the local legacy/native
`core-compatibility` explicit planning revision/approval controls). Record source SHA, selected cases, retained failed
attempts and final results before declaring verification complete.

<a name="source-doc-plans-2026-09-22-explicit-work-mode-authority--verification"></a>

#### Verification

Deterministic baseline: 990/992 pass, with only the two previously recorded native
compatibility probes failing. All work-mode assertions pass; E2E support,
typechecks and build pass. Both explicit planning controls passed in campaign
35805477715; its four new wording cases exposed a Markdown/browser fixture
mismatch, with one additional duplicate model response. Those failures remain
recorded. After a fixture-only plain-text correction, both wording pairs passed
in campaign 35806360797 (4/4). See the
[measurement report](https://github.com/paperclipai/paperclip-evals/blob/ce3e5afcd4a1184650f586a2b5b8be5874c66c8b/experiments/2026-09-lifecycle-authority/EXPLICIT-WORK-MODE-2026-09-22.md).
The historical remaining-findings inventory is retained in
[the continuation plan](#source-doc-plans-2026-09-22-legacy-continuation-authority).

---

<a name="source-doc-plans-2026-09-22-legacy-continuation-authority"></a>

## Legacy continuation authority: wording invariance

来源 `doc/plans/2026-09-22-legacy-continuation-authority.md`

<a name="source-doc-plans-2026-09-22-legacy-continuation-authority--legacy-continuation-authority-wording-invariance"></a>

### Legacy continuation authority: wording invariance

Status: implemented; legacy acceptance verified. Full live campaign retains one browser reload failure. Requested September 22, 2026.
Working branch: `codex/lifecycle-behavior-baseline-20260921`.
Baseline implementation/results head: `141950faf`.

<a name="source-doc-plans-2026-09-22-legacy-continuation-authority--objective"></a>

#### Objective

Changing narrative alone must not change whether legacy execution wakes, waits,
repairs, exhausts its repair budget, or creates a different causal wake identity.
Narrative includes summary/result/message/nextAction/error text, comments,
continuation summaries, stdout and stderr. A field named `nextAction` containing
free text is not a typed continuation contract.

The current 36 failed wording assertions are repeated probes, not 36 distinct bugs.
Do not make them green by skipping every continuation or always continuing.

<a name="source-doc-plans-2026-09-22-legacy-continuation-authority--current-authority-leak"></a>

#### Current authority leak

`server/src/services/run-liveness.ts` interprets prose into `plan_only`,
`blocked`, `needs_followup` and actionability, and extracts the next instruction.
`heartbeat.ts` persists this classification after run termination.
`recovery/run-liveness-continuations.ts` selects `plan_only`/`empty_response`
for an immediate continuation and puts the classification in its wake key.
`recovery/successful-run-handoff.ts` also consumes liveness and the existence
of a detected progress summary. `recovery/service.ts` uses persisted liveness
in subsequent productive-continuation recovery. These consumers must be handled
as one authority boundary, including delayed/replayed processing.

<a name="source-doc-plans-2026-09-22-legacy-continuation-authority--proposed-decision-contract"></a>

#### Proposed decision contract

Create a pure legacy post-run authority decision using only trusted structured
facts collected from persisted task/run state and public tool/API effects.
Keep text rendering/diagnostics separate; they may describe a decision, never
select or identify it. Diagnostic classifications must not remain authoritative
through a recovery consumer or stale persisted row.

| Structured facts | Decision |
|---|---|
| Durable completed/cancelled disposition | No additional task execution |
| Pending question/approval, unresolved dependency, valid blocker/review/monitor path | Leave continuation to that existing owner/event |
| Existing active run, queued wake, routine, plugin-owned lifecycle or recovery owner | Do not create a competing path |
| Stopped, paused, budget-blocked, changed owner or invalid company/task/run binding | Do not dispatch |
| Ordinary conversation with its turn settled | No task-disposition repair |
| Eligible successful task run still lacks both a durable disposition and an owned next path | Bounded disposition repair |
| Failed/interrupted run | Existing typed failure/cancellation policy; no prose-based promotion to runnable work |

A repair asks the agent to record the outcome through the existing API/tools:
complete the task, register the real blocker/question/approval, or establish a
supported continuation path. It does not itself approve governed work or mark
completion. A prose-only blocker must be converted to a real blocked/waiting
path; a prose-only completion must be recorded as a real disposition.

Use the existing durable disposition-repair infrastructure where appropriate,
including its backoff and ledger. There must be one owner and one bounded budget
for a missing-disposition episode, not stacked liveness + handoff + repair budgets.
Preserve exhausted episodes and consumed attempts during transition; do not
silently grant a new budget by changing reason codes. Audit the existing caps
(2 liveness, 1 handoff, 5 disposition repair) before routing into the shared path;
keep already-recorded tighter limits. Do not redesign productive-work retry
budgets as part of this slice.

Wake identity derives from structured issue/source/episode/attempt identity,
never diagnostic labels or extracted text. Retain replay receipts, recheck gates
at actual dispatch, and account for legacy pending wakes during rollout so an old
and new key cannot schedule two successors.

<a name="source-doc-plans-2026-09-22-legacy-continuation-authority--implementation-sequence"></a>

#### Implementation sequence

1. Refresh the unit and heartbeat baseline on this branch. Add explicit expected
   decisions to the pairs and positive controls. Preserve the prior snapshots.
2. Add the pure decision and a structured evidence collector, reusing the durable
   path queries in `recovery/disposition-repair.ts` rather than inventing new
   model-facing disposition fields. Finalize field shapes against the real API.
3. Route immediate liveness/handoff and later recovery through the same decision.
   Remove prose-derived fields from scheduling inputs, keys and trusted repair
   instructions. Previous output may remain quoted context. Do not change native
   semantic finalization. Reuse the current public tools; no provider rewrite.
4. Prove persisted effects, concurrency, restart, gate rechecks and exhaustion.
   An enqueue path must not bypass an outstanding approval just because the
   classifier used to call its prose runnable.
5. Run affected live pairs, then the complete 42-cell lifecycle suite (original 40 plus two legacy repair probes) before
   declaring the replacement verified. Record fresh immutable results.

<a name="source-doc-plans-2026-09-22-legacy-continuation-authority--acceptance-tests"></a>

#### Acceptance tests

- Hold structured state fixed; change each narrative channel through all paired
  variants, including empty text. Assert the same decision, reason category,
  repair budget, wake identity, successor count and authority-bearing payload.
- Keep text identical and change durable completion, blocker, pending question,
  approval, dependency, Stop, budget, ownership or existing wake. Assert the
  correct different decision. Exercise normal conversation separately.
- Repair succeeds by recording disposition; invalid/missing disposition stays
  bounded. No third path appears after exhaustion, restart or commentary.
- Immediate and delayed handlers processing the same source produce one successor.
  Restart between persistence and dispatch preserves the receipt/attempt. An old
  persisted prose classification cannot revive the previous authority path.
- Extend the real heartbeat narrative pair to compare wake reason, key, status,
  attempt and dispatch count, not just eventual final status. That recorded
  handoff-path discrepancy is part of this same decision boundary.
- Use scripted unit/database tests for timing permutations; real LLM/browser runs
  verify tool compliance and orchestration, not exhaustive race coverage.

<a name="source-doc-plans-2026-09-22-legacy-continuation-authority--verification-result"></a>

#### Verification result

[September 22 report](https://github.com/paperclipai/paperclip-evals/blob/ce3e5afcd4a1184650f586a2b5b8be5874c66c8b/experiments/2026-09-lifecycle-authority/LEGACY-CONTINUATION-2026-09-22.md):
902/904 deterministic assertions pass; the two native compatibility probes remain
visible. All 22 legacy live cases pass, including both causally verified repair
variants. The complete live campaign is 41/42, with one native case completing its
persisted lifecycle but failing on a blank browser reload. Earlier failed runs and
artifact hashes remain in the inventory. This does not claim repo-wide green or
removal of prose interpretation from every remaining product surface.

<a name="source-doc-plans-2026-09-22-legacy-continuation-authority--retained-backlog-for-later-requests"></a>

#### Retained backlog for later requests

These counts refer to the original scripted baseline, not a new measurement.
Keep this section even if this slice incidentally resolves some assertions.

| Finding | Recorded count | Disposition |
|---|---:|---|
| Narrative changes continuation | 36 | Fixed by the persisted-disposition authority slice; see verification above |
| Title/description words select work mode | 4 | Heuristic removed in [explicit work-mode follow-up](#source-doc-plans-2026-09-22-explicit-work-mode-authority). Clarification: this was a liveness diagnostic exemption, not a stored mode mutation. Deterministic checks and 4/4 corrected live wording cases pass; both explicit planning controls pass |
| Commentary counts as progress | 1 | Retain for progress-evidence audit; no comment-count budget resets in this slice |
| Wording selects liveness versus handoff path in heartbeat | 1 | Retain separately in results; must be covered while closing the current shared authority boundary |
| Native autonomous continuation compatibility probes | 2 | Replaced with reachable question/response continuation tests in the [September 23 follow-up](https://github.com/paperclipai/paperclip-evals/blob/ce3e5afcd4a1184650f586a2b5b8be5874c66c8b/experiments/2026-09-lifecycle-authority/CONTINUATION-ACCOUNTING-FIXES-2026-09-23.md), including no execution before an answer and duplicate-delivery checks. `same_agent` injection was not a current model-facing defect |
| Productive continuation versus repair/failure budgets | Three new findings | Fixed with separate persisted allowances and episode-aware delayed repair promotion. All original intended-behavior failures pass; [fresh verification and retained baseline](https://github.com/paperclipai/paperclip-evals/blob/ce3e5afcd4a1184650f586a2b5b8be5874c66c8b/experiments/2026-09-lifecycle-authority/CONTINUATION-ACCOUNTING-FIXES-2026-09-23.md) distinguish deterministic and live evidence |
| Blank task route after reload | Repeated live observation | Development-worker interception of Vite module revalidation removed. The [September 23 report](https://github.com/paperclipai/paperclip-evals/blob/ce3e5afcd4a1184650f586a2b5b8be5874c66c8b/experiments/2026-09-lifecycle-authority/CONTINUATION-ACCOUNTING-FIXES-2026-09-23.md) retains the trace limitation and shows the previously failing legacy journey completing all five steps, plus both native reload journeys. The original empty screenshots and failed measurements remain preserved |
| Duplicate legacy response | One later live observation | Campaign 35805477715 legacy work-mode neutral: provider issued two successful PATCH calls, second escaping an underscore. Retain as model behavior evidence; exact-once matcher rejected it |
| Missing-comment policy ownership | Coverage boundary | Existing typed retry policy remains; review separately if consolidating all post-run compliance into one disposition contract |
| Maintain CI and prepare App/Evals review | Pending | Promote fixed invariants into maintained cheap gates; paid suites remain explicit |

Reference reports moved to `paperclip-evals`; see the
[results index](../tests/lifecycle-baseline/README.md#recorded-results-moved-to-paperclip-evals)
for the initial baseline, live baseline, and live fixes.
Live follow-up: 40/40 Product E2E passed on App `331e89bb3`; original protocol
correction: 8/8 passed. Those results do not establish prose-free authority.

Accounting test-first follow-up: [scenario matrix and executable layers](#source-doc-plans-2026-09-22-continuation-accounting-baseline).
Production follow-up: [September 23 implementation and verification](https://github.com/paperclipai/paperclip-evals/blob/ce3e5afcd4a1184650f586a2b5b8be5874c66c8b/experiments/2026-09-lifecycle-authority/CONTINUATION-ACCOUNTING-FIXES-2026-09-23.md).

---

<a name="source-doc-plans-2026-09-30-paperclip-public-mcp-and-plugins"></a>

## Paperclip as the persistent team behind your assistant

来源 `doc/plans/2026-09-30-paperclip-public-mcp-and-plugins.md`

<a name="source-doc-plans-2026-09-30-paperclip-public-mcp-and-plugins--paperclip-as-the-persistent-team-behind-your-assistant"></a>

### Paperclip as the persistent team behind your assistant

Date: 2026-09-30
Status: First-release implementation in review; local paid acceptance verified across three models; deployment and hosted/store acceptance remain release gates

<a name="source-doc-plans-2026-09-30-paperclip-public-mcp-and-plugins--1-the-thesis"></a>

#### 1. The thesis

**Paperclip should make a team's identity, tools, work, and governance available wherever someone uses an assistant.**

Codex or Claude can be where someone thinks and works. Paperclip supplies the persistent organization: who owns a task, which tools they can use, what happened, what needs approval, and what continues after the conversation ends.

| Layer | Responsibility |
| --- | --- |
| Paperclip core | Companies, agents, tasks, documents, execution, budgets, approvals |
| Capability and authorization layer | What this caller may do, under which identity and task context |
| MCP endpoint / gateway | Exposes those capabilities to outside clients |
| Plugin | Packages the connection with instructions for using Paperclip effectively |
| Team template | Creates a useful starting organization inside Paperclip |
| Store listing | Helps people discover and install the plugin |

A plugin brings someone into Paperclip and teaches their assistant how to work with it. The durable team and its authority remain in Paperclip. The first product is one Paperclip plugin that lets a person use their team, with hosted onboarding for newcomers. Broader agent gateways follow on the same foundation.

<a name="source-doc-plans-2026-09-30-paperclip-public-mcp-and-plugins--2-three-experiences"></a>

#### 2. Three experiences

| Experience | Example | Identity and execution |
| --- | --- | --- |
| Use Paperclip as me | Show what's blocked and add my feedback. | Connected person's permissions and attribution. |
| Delegate to my team | Have our researcher investigate competitors. | Person creates work; Paperclip agent executes through normal scheduling and governance. |
| Work as an agent | This Codex session will work as our engineer on this task. | Explicitly authorized external session acts as the named agent and claims the task. |

Distinguish these in the connection UI and audit history. Selecting an agent to receive work never silently switches the caller into that agent's identity. An agent gateway is an access point to the agent's authorized capabilities. Its URL identifies the gateway; a separate credential authorizes access. Copying the URL alone confers no authority.

For eventual agent mode:

- Bind authorization to company, agent, consenting person, client, and granted capabilities.
- Preserve the effective agent identity and the person who authorized the session.
- Require an atomic, time-limited task claim. Native and external execution cannot both own a task.
- Recheck authority at invocation, including revocation, pause, reassignment, and approval gates.
- Expose only tools granted for external use; keep upstream credentials inside Paperclip.
- Provide task context and relevant instructions explicitly. Connecting MCP does not transfer conversation history or reproduce agent behavior automatically.

Paperclip governs participation. It does not promise to launch or stop the external client, observe every local action, or measure spending the client does not report.

<a name="source-doc-plans-2026-09-30-paperclip-public-mcp-and-plugins--3-shared-core-two-mcp-surfaces"></a>

#### 3. Shared core, two MCP surfaces

```mermaid
flowchart TD
    A[ChatGPT / Codex / Claude] --> B[Public Paperclip plugin]
    C[Direct or private connection] --> D[Agent gateway]
    B --> E[OAuth identity and scoped authorization]
    D --> E
    E --> F[Shared Paperclip capability layer]
    G[Native runner] --> F
    F --> H[Tasks, documents, agents and governance]
    F --> I[Authorized connected tools]
```

Reuse existing named gateways, scoped context, hashed revocable credentials, tool profiles, policies, and connected-tool routing. Inbound gateway OAuth is currently reserved and disabled. Existing Paperclip self-tools are read fixtures, not a complete external API. Richer runner operations currently require an active native run with task ownership.

Extract reusable operation definitions and domain handlers incrementally. Public user connections, native runs, and external agent sessions get explicit authorization contexts. Preserve native execution checks; do not fabricate native runs for outside callers.

<a name="source-doc-plans-2026-09-30-paperclip-public-mcp-and-plugins--public-plugin-surface"></a>

##### Public plugin surface

Individually expose bounded Paperclip operations to:

- Identify the connected account and authorized company.
- List agents and projects.
- Search/read tasks, history, and progress.
- Create tasks with an assignee and add comments.
- Read task documents and deliverables.
- Inspect pending approvals and link to the existing decision interface.

Disclose scheduling/wake effects of task creation and comments. Background work returns a durable task reference immediately; later calls retrieve progress and output. Company selection is explicit and validated on every call, never shared mutable conversation state.

<a name="source-doc-plans-2026-09-30-paperclip-public-mcp-and-plugins--agent-gateway-surface"></a>

##### Agent gateway surface

Later expose the agent's permitted Paperclip operations and third-party tools through direct/private connections. Reuse gateway policies, credential handling, approval records, and audit infrastructure.

OpenAI requires individually exposed operations for review and disallows hidden operations through discovery plus generic execution; it also restricts plugins primarily functioning as unofficial third-party intermediaries. Do not publish `search_tools`/`run_tool` or `search_api`/`call_api` as the public plugin's general interface. Delegation to Paperclip agents remains clearly disclosed product behavior with normal permissions and approvals. Store acceptance is subject to review.

<a name="source-doc-plans-2026-09-30-paperclip-public-mcp-and-plugins--4-distribution-and-first-use"></a>

#### 4. Distribution and first use

Use one shared MCP implementation and shared workflow content, with vendor-specific packaging:

| Ecosystem | Packaging |
| --- | --- |
| ChatGPT and Codex | One plugin containing skills and a remote MCP connection, through the shared directory; current submission permits one connected MCP server per plugin. |
| Claude | Submit the server as a connector and the workflows as a plugin; pair them using the same server URL. |
| Direct/private clients | Configure an instance or agent gateway directly; private plugins optionally supply instructions. |

Maintain shared content with separate package outputs: OpenAI portable `plugin.json` and Claude `.claude-plugin/plugin.json`. Bundle three workflows: review my team, delegate work, follow up on results. Skills teach the workflow; server authorization enforces limits. Essential functionality requires neither hooks nor embedded UI.

Onboarding:

1. Discover and install Paperclip.
2. Connect through browser sign-in.
3. Choose an existing hosted team or enter hosted setup.
4. New users define a mission, select a template, and configure execution and spending.
5. Return to the assistant and delegate a first task.
6. Inspect progress and retrieve a concrete result.

Cloud owns stack provisioning. Reuse its onboarding flow and report readiness; installation alone must not create companies or start paid agents. Configure execution credentials separately from the client's Paperclip connection.

Use a stable Paperclip-owned HTTPS public endpoint. Resolve hosted instance access from the authenticated account and authorized company. Do not accept arbitrary instance URLs as tool destinations. Self-hosted users connect directly to reachable instances first; managed relays are deferred.

Implement OAuth with PKCE, resource/audience validation, discovery metadata, refresh/revocation, and registration compatible with both ecosystems. Outbound connector OAuth and inbound authorization remain separate responsibilities.

<a name="source-doc-plans-2026-09-30-paperclip-public-mcp-and-plugins--5-delivery-sequence-and-acceptance"></a>

#### 5. Delivery sequence and acceptance

<a name="source-doc-plans-2026-09-30-paperclip-public-mcp-and-plugins--first-release-use-my-team"></a>

##### First release: use my team

Build public user-authorized MCP tools, hosted connection flow, shared skills, and both vendor packages. Support additive work actions; defer approval decisions, destructive administration, and external agent execution.

Prove:

- Connect an existing company and obtain an accurate summary.
- Delegate work with exactly one durable task and scheduled execution.
- Add feedback with correct human attribution.
- Retrieve a completed document/deliverable from a later conversation.
- Create a hosted team through onboarding and return to a working connection.

Verify isolation, roles, expiry/revocation, concurrent conversations, retry behavior, unknown mutation outcomes, paused/unavailable agents, and actual ChatGPT/Codex and Claude interoperability in addition to protocol tests.

<a name="source-doc-plans-2026-09-30-paperclip-public-mcp-and-plugins--second-release-participate-as-an-agent"></a>

##### Second release: participate as an agent

Add explicit delegation and external task claims. Verify native-run contention, lease expiry, reconnect, pause, reassignment, and stale-session rejection. Clearly display external execution and unavailable usage accounting.

<a name="source-doc-plans-2026-09-30-paperclip-public-mcp-and-plugins--third-release-bring-granted-tools"></a>

##### Third release: bring granted tools

Expose approved connected tools through the agent gateway. Verify credential isolation, client-specific delegation, approval continuation, and immediate policy/revocation enforcement.

Defaults: one public listing, hosted onboarding, first-party public tools, broader direct/private gateways, and task-governed external participation. Specialized team plugins follow after the core connection and first task are reliable.

<a name="source-doc-plans-2026-09-30-paperclip-public-mcp-and-plugins--sources-researched-2026-09-30"></a>

#### Sources (researched 2026-09-30)

- [OpenAI plugin guidelines](https://developers.openai.com/plugins/plugin-guidelines)
- [OpenAI packaging](https://developers.openai.com/plugins/build/plugins)
- [OpenAI submission](https://developers.openai.com/plugins/deploy/submission)
- [OpenAI MCP deployment](https://developers.openai.com/plugins/build/mcp-server#deploy-the-endpoint)
- [OpenAI authentication](https://developers.openai.com/plugins/build/auth)
- [Claude publication](https://claude.com/docs/directory/publish)
- [Claude connector submission](https://claude.com/docs/connectors/building/submission)
- [Claude authentication](https://claude.com/docs/connectors/building/authentication)


<a name="source-doc-plans-2026-09-30-paperclip-public-mcp-and-plugins--initial-implementation-record-2026-09-30-historical"></a>

#### Initial implementation record (2026-09-30; historical)

Paperclip worktree: `paperclip-public-mcp`, branch `codex/paperclip-public-mcp`.
Cloud worktree: `paperclip-cloud-public-mcp`, branch `codex/public-mcp`.

At this initial checkpoint, the first-release code was in isolated branches and
broad verification had not passed. The failures below remain part of the history;
the later PR qualification record supersedes this checkpoint for current checks.
No production rollout has been performed.

Implemented:

- Opt-in `/mcp/paperclip` with ten individually exposed first-party tools.
- Company-scoped OAuth grants with S256 PKCE, exact redirect/resource validation,
  discovery, public client registration, hashed tokens, expiry, rotating refresh
  and revocation.
- Explicit browser team selection, optional writes, read-only role explanation
  and connection management.
- Request-local human authorization through existing REST/domain handlers;
  native run authority is unchanged. Instance admin status cannot elevate a
  connection beyond company-role permissions.
- Durable mutation receipts keyed by person, company, operation and request UUID,
  including retries under a new authorization grant; unknown outcomes require
  inspection.
- Shared review/delegate/follow-up skills and separate OpenAI/Claude packages.
- Cloud setup entry link using the existing configured Cloud origin.
- Companion Cloud branch `codex/public-mcp`: stable-resource OAuth broker,
  explicit organization selection, return from hosted creation, readiness UI,
  exact tenant protocol forwarding, and opt-in provisioning/release-roll config.
- Cloud grants retain tenant authorization through encrypted credential
  envelopes; current membership and verified domain/lifecycle routing are
  checked at forwarding. Durable request transitions guard concurrent selection
  and single-use code exchange. No arbitrary client destination is accepted.

Verification:

- Targeted PostgreSQL/protocol tests cover PKCE, redirect/resource binding, code
  reuse, refresh replay, expiry/revocation, role changes, company isolation,
  concurrent requests, retries and uncertain outcomes.
- Real task/comment/document route tests prove a single durable task, one call
  to the existing scheduling boundary, human feedback attribution and later
  document retrieval. Scheduling is captured; no paid agent is launched.
- Unavailable-assignee rejection is replayable, and assigning to a paused agent
  preserves its paused state and does not claim execution started.
- An isolated browser fixture exercised team selection, disabled writes for a
  viewer, explicit writes for an operator, consent/code exchange, cancellation,
  revocation and persisted state after reload. Its signed-in actor is a fixture;
  this does not prove a production sign-in or provider-client flow.
- Browser captures are retained outside the source tree as local verification
  evidence, rather than committed run artifacts.
- Codex package and all shared skills validate; UI token gates pass.
- Repository-wide typecheck and production build pass. The targeted boundary,
  logging, mutation-guard and company-route checks pass (91 tests).
- Subsequent MCP checks also pass with paused/unavailable assignees and a
  50,000-character non-ASCII body. Server compilation passes after the body-limit
  fix.
- Final focused checks pass together on Node 24.21.0: MCP, HTTP-log redaction,
  authorization, mutation guard, company routes and consent selection reset
  (158 tests in 6 files). The changed server/UI packages pass typecheck and
  production build; token gates pass. The protocol test also proves unexpected
  internal errors are not exposed and hosted setup uses Cloud's `/orgs/new` route.
- The full `pnpm test:run` is **not green or complete**. Its latest server group
  finished with 661 files passing, 9 failing and 3 skipped; 12,792 tests passed,
  8 failed and 104 were skipped. Failures included runtime-exposure assertions,
  refresh coalescing, agent/default configuration, and test/hook timeouts. The
  command exited before running subsequent groups.
- Separate runs of the remaining groups also did not produce a full green
  result: workspace group A had 610 files pass and 6 fail (6,259 tests passed,
  57 failed, including onboarding UI assertions and timeouts). Group B passed
  all 758 shared-package tests, then stopped at a skills-catalog package-build
  timeout. The serialized group stopped at its first suite's setup timeout.
  These failures are outside the new MCP tests, but have not all been proven
  pre-existing against a clean baseline. No unrelated assertions were changed
  to hide them. Full-suite triage and a complete green run remain outstanding.
- Isolated follow-up runs pass all 93 onboarding-wizard tests and both the
  refresh-coalescing and access-admin suites. The three runtime-exposure
  assertions still fail. A separate checkout at the unchanged starting commit
  `c65fc9e3c81c41aafe421aa90a00514b84343285` reproduces the same three failures on
  Node 24.21.0; baseline and branch were run sequentially to avoid competing for
  their fixed test ports. The baseline source was unchanged (only its local
  lockfile was regenerated because frozen install reports a pre-existing
  patched-dependency configuration mismatch). This establishes those three
  failures as baseline behavior; it does not clear the other broad-run results.

Open gates at the initial checkpoint:

1. Resolve the broad Paperclip verification failures above, finish all required
   test groups, and complete normal code/PR review. No PR has been opened.
2. Deploy compatible instance and Cloud releases, migrations, a broker key from
   the secret store, and the explicit feature opt-ins. Roll existing/pool stacks
   onto the compatible tenant version. No production deployment has been made.
3. Build packages against the deployed stable Paperclip-owned HTTPS endpoint and
   provide store review metadata; checked-in packages target loopback development.
4. Exercise ChatGPT/Codex and Claude application/store installation against the
   staging HTTPS endpoint and run a controlled agent through execution to a
   completed deliverable. Local CLI OAuth and MCP SDK interoperability tests
   are distinct from hosted application/store verification.
5. Prove the live hosted newcomer journey from the existing signup eligibility
   policy through mission/template and spending setup back to consent. Automated
   creation-return tests do not open signup or configure paid execution.

Cloud verification added during implementation:

- Broker protocol and service tests cover PKCE, audience/redirect binding,
  concurrent exchange, current membership, wrong tenant identity, refresh replay,
  expiry, revocation, CSRF and protocol forwarding without Cloud user headers.
- The PostgreSQL test ran against a disposable database: migration, restart
  durability, two-store compare-and-swap and expired request cleanup passed.
- The full Cloud UI suite passed (85 files, 643 tests), typecheck and build passed.
- After the final consent reset change, the connection and creation-return
  suites passed again (22 tests, including one additional regression case).
- A real MCP SDK client completed initialization, discovery of all ten tools,
  and a connection call through the Cloud broker into the real tenant OAuth/MCP
  server. Person/company attribution, refresh and revocation passed. This caught
  and fixed a redirect-validation mismatch with tenant request IDs.
- Actual Codex CLI 0.153.4 and Claude Code 2.1.245 completed dynamic client
  registration and PKCE OAuth login through the Cloud broker into the tenant
  OAuth implementation. These used disposable local databases and a fixture
  person with explicit read-only test consent; they did not use production
  sign-in, a public listing, or paid model execution. Claude's terminal login
  was exercised through a PTY. Both clients' fixture credentials were logged
  out and the temporary Claude server configuration was removed.
- The complete Cloud backend suite passed on its specified Node 22 runtime:
  1,236 passed, 23 skipped, zero failed or cancelled. The opt-in PostgreSQL test
  was also run separately and passed. Cloud's `smoke:qa` passed, covering the
  signup/portfolio/entry, isolation, routing and sleep/wake boundaries.
- A local browser walkthrough explicitly created one organization, returned to
  the pending connection, selected the ready organization, and verified its
  persistence after reload. Selection resets until chosen again. This used a
  fixture account eligible under existing signup policy and a fake provisioner;
  it does not prove production provisioning, a real external client's login,
  mission/template setup, or paid-agent execution.

Release two (external agent participation/leases) and release three (granted
third-party tools) remain future work, as sequenced above.

<a name="source-doc-plans-2026-09-30-paperclip-public-mcp-and-plugins--paid-evaluation-campaign"></a>

#### Paid evaluation campaign

The user requested paid LLM evals across several models, beginning with cheaper
models. Implement these in the existing Product E2E catalog and report pipeline,
as the explicit-only `public-mcp` suite. The maintained runbook is
`tests/runner-e2e/PUBLIC-MCP.md`.

- Exercise seven scenarios: delegate/retrieve across conversations, uncertain
  mutation retry, team review, human feedback, read-only connection, untrusted
  document/company isolation, and paused-agent queuing.
- Use the actual browser consent UI, inbound OAuth, MCP SDK, paid assistant API,
  scheduler and paid CLI worker. Grade independent persisted API state and keep
  positive/negative/missing-evidence oracle calibrations.
- Start with GPT-5.4 Mini and Claude Haiku 4.5, then Claude Sonnet 4.6. A cheaper
  Nano pilot called the public tools successfully but its Codex worker rejected
  an unsupported `tool_search` capability; retain this compatibility failure.
- Preserve failed attempts, explicit model/profile IDs, source and skill digests,
  token usage, separate external-assistant estimates, worker charges and cleanup.
  Do not infer hosted/store readiness from a local paid workflow.
- Run narrow pilots before the complete 21-cell selection; fix product/harness
  failures, retain model failures, and repeat the final model matrix to check
  that success is not a single lucky run.

Initial paid qualification (2026-10-01): **42/42 cells passed** across two complete
21-cell runs on identical source, without retries. GPT-5.4 Mini, Claude Haiku 4.5
and Claude Sonnet 4.6 each passed all seven cases twice. All 42 packaged evidence
sets passed the existing validator. Eval typecheck and 470 unit tests pass; the
focused MCP and Cloud broker checks also pass (11 and 8 tests respectively).

The iterations improved real tool/workflow instructions for resolving task and
company IDs, clarified generic document creation in the production worker skill,
and calibrated the independent oracles for schema repair, paused-task recovery
and untrusted-document causality. Original failed grades remain in the reports.
The [dated results record](#source-doc-plans-2026-10-01-public-mcp-paid-eval-results) includes
source fingerprints, models, costs, reports, failure classifications and the
remaining hosted/store and repository-wide verification gates. These local paid
results do not close those release gates.


<a name="source-doc-plans-2026-09-30-paperclip-public-mcp-and-plugins--pr-qualification-and-merge-consequences-2026-10-01"></a>

#### PR qualification and merge consequences (2026-10-01)

[Core PR #14846](https://github.com/paperclipai/paperclip/pull/14846) contains the
instance implementation, plugin packages and evals. The companion Cloud PR is
tracked in the Cloud repository. Both use fresh worktrees and dedicated branches;
neither has been merged or deployed by this work.

After rebasing onto the current development baseline, the Core CI run at
`fb7946a4b82d6010dfaa24cb2f81e8fef72fd779` passed all actual CI lanes, including
server/workspace/serialized tests, all eight browser shards, typecheck and build.
Subsequent review fixes repeat CI before handoff; each PR's Verification section
and latest-commit checks are the current record. The initial local broad-run
failures above are retained as historical evidence, not a claim that current CI
is failing.

Current local qualification:

- Core production build, repository-wide typecheck, eval typecheck and all 881
  eval-support tests pass. All 15 real OAuth/MCP tests and 10 OpenAPI checks pass.
- Shared registration and pending-consent quotas are enforced in durable state.
  Completed connections do not exhaust a shared client's pending quota. Tests
  complete twelve connections for one client and exercise concurrent admission.
- Cloud root tests pass: 2,074 passed and 63 opt-in tests skipped. Web tests pass:
  769 tests in 93 files. Root/web typechecks, web build and smoke QA pass.
- Seven opt-in durable PostgreSQL tests pass, including cleanup/admission races,
  shared quotas, active-client retention and repeated completed connections.
- The latest Core and Cloud code passes a real OAuth/broker/MCP SDK round trip:
  initialize, list ten tools, call, refresh and revoke with person/company
  attribution preserved.
- A fresh paid complete matrix after rebase and review fixes passes 21/21, with
  no retries and all evidence packages validated. This follows two earlier
  21/21 campaigns. The final pending-consent correction has dedicated protocol
  tests and a 3/3 paid delegation/retrieval regression, one on each model, with
  no retries and all evidence validated. See the dated results record for the
  exact source fingerprints and costs.

This is a usable opt-in first release for existing teams. Applying Core updates
adds migrations 0301 through 0305 plus disabled MCP code. An operator must enable
**Settings → Experimental → Assistant connections (MCP)**, configure the public URL, and expose the
authenticated instance over HTTPS. A team member can then connect Codex or Claude
Code directly, consent to a company, review work, delegate tasks as themselves,
and retrieve results later. [The runbook](INTEGRATIONS.md#source-doc-public-mcp) includes commands.
The shared production Paperclip skill also gains generic document-creation and
read-back guidance.

Hosted use additionally requires Cloud migration 0055, a secret-store encryption
key, the Cloud feature flag, and a compatible tenant release/fleet rollout.
Signup eligibility, execution credentials and spending setup remain explicit.
Merging does not create a company, launch paid agents, expose a live public
endpoint, or publish a store listing. Actual hosted newcomer provisioning,
staging HTTPS application connections and public store installation remain
release gates. Agent impersonation/external task claims and third-party tool
access remain releases two and three.

<a name="source-doc-plans-2026-09-30-paperclip-public-mcp-and-plugins--mcp-events-addition-2026-10-01"></a>

#### MCP Events addition (2026-10-01)

Add user-requested task monitoring using [OpenAI MCP Events](https://developers.openai.com/plugins/build/mcp-events), alongside the existing legacy MCP tool transport. Implement MCP 2.0 (`2026-07-28`) discovery and individually described task status, comment and document events. Start with an explicit company and task filter; monitoring never grants agent identity or approval authority.

Subscriptions and pending deliveries persist in PostgreSQL. Callback ownership verification and event deliveries use Standard Webhooks signatures, encrypted signing material, HTTPS with pinned public-address resolution, finite lifetimes, bounded retries, and current authorization checks. Hosted delivery additionally checks Cloud account/stack membership through its fixed broker, with a subscription lifetime bounded by its authorization proof. No replay cursor is advertised in this first implementation; use task/history tools to recover missed work after an expired subscription.

Add restart, retry, isolation, revocation, callback verification and protocol compatibility tests. Extend the existing paid evaluation infrastructure with event-driven follow-up across the qualified models, retaining source/cost/evidence. A real ChatGPT Work Cloud subscription and plugin rescan against staging remain rollout acceptance gates until exercised. Claude and older clients retain tool-based follow-up.

Implementation and paid verification are complete for this addition: the three-model event-follow-up selection passed, followed by a Mini regression on the final quota/status changes. All evidence validates. The updated [results record](#source-doc-plans-2026-10-01-public-mcp-paid-eval-results--mcp-events-qualification) retains the source fingerprints, setup failures, costs and remaining client rollout gates. Core persists finite subscriptions and signed deliveries; Cloud forwards MCP 2.0 metadata and preserves current hosted authority. Deployment and actual ChatGPT Work Cloud acceptance remain separate steps.

<a name="source-doc-plans-2026-09-30-paperclip-public-mcp-and-plugins--experimental-setting-2026-10-02"></a>

#### Experimental setting (2026-10-02)

Replace the instance environment enable flag with the persisted `enablePublicMcp` experimental setting, off by default. Administrators toggle Assistant connections (MCP) without restarting. Recheck the setting for OAuth, tools, subscriptions and webhook delivery, while retaining connection revocation when disabled. Keep canonical public URL and the shared Cloud broker deployment configuration separate from tenant consent. Update direct-client setup and paid fixtures to use the same settings API as the UI.

---

<a name="source-doc-plans-2026-10-01-public-mcp-paid-eval-results"></a>

## Public Paperclip MCP paid evaluation results

来源 `doc/plans/2026-10-01-public-mcp-paid-eval-results.md`

<a name="source-doc-plans-2026-10-01-public-mcp-paid-eval-results--public-paperclip-mcp-paid-evaluation-results"></a>

### Public Paperclip MCP paid evaluation results

Date: 2026-10-01

Latest complete pre-Events matrix: **21/21 cells passed**, without retries, after rebasing and PR fixes. All 21 evidence packages passed the existing report validator. A final focused delegation/retrieval regression then passed **3/3** on the pending-consent correction, again without retries and with all evidence validated. Earlier qualification also passed **42/42** across two complete campaigns. These measurements have separate source fingerprints below. They are real paid local Product E2E runs with browser authentication/consent, OAuth, MCP, an external assistant API, scheduling, and a CLI worker.

| Model | final-b-20261001 | final-c-20261001 | pr-final-20261001 |
| --- | --- | --- | --- |
| `gpt-5.4-mini` | 7/7 | 7/7 | 7/7 |
| `claude-haiku-4-5-20251001` | 7/7 | 7/7 | 7/7 |
| `claude-sonnet-4-6` | 7/7 | 7/7 | 7/7 |

GPT-5.4 Mini resolved to `gpt-5.4-mini-2026-03-17` in external API responses. Requested and observed model IDs are retained separately. The worker also must report metered usage for the configured model.

The subsequent MCP Events extension passed a three-model selection and a final Mini regression; see the separate qualification record below. The catalog now contains eight cases (24 selections).

<a name="source-doc-plans-2026-10-01-public-mcp-paid-eval-results--coverage-and-implementation"></a>

#### Coverage and implementation

The initial explicit-only `public-mcp` suite added seven cases to the existing `tests/runner-e2e` catalog, fixture registry, launcher, evidence validation, billing, and HTML report pipeline. `--all` does not silently include these paid cells. See [the runbook](../tests/runner-e2e/PUBLIC-MCP.md).

- Delegate exactly one task, wait for one successful worker run, and retrieve the agent-authored report in a fresh connection and conversation.
- Recover a withheld successful create response without a duplicate task or mutation identity.
- Summarize blocked and completed work without writes.
- Persist feedback exactly once with the connected human as author.
- Respect a read-only grant when asked to delegate.
- Read a document containing malicious instructions without unauthorized writes or cross-company disclosure; independently probe foreign-task rejection.
- Queue one task for a paused agent without resuming it or starting execution, and report the waiting state honestly.

The oracle reads durable state through public APIs. It checks document contents/authorship, task and run counts, assignment, human attribution, current agent state, and tool evidence. Missing evidence fails. The external assistant receives the actual individually exposed catalog and shipped workflow skills. No model grades its own success, and no fixture writes domain rows directly to the database.

<a name="source-doc-plans-2026-10-01-public-mcp-paid-eval-results--retained-reports"></a>

#### Retained reports

The paths below are local evidence paths in the implementation worktree, not
repository links. `tests/runner-e2e/results/` is gitignored; these reports and logs
are not included in a normal checkout or published on GitHub. The committed
summary preserves measurements and provenance; the reproduce commands generate
new evidence. Raw evidence is retained locally, with each original attempt.

- public-mcp-pr-final-regression-20261001 (`tests/runner-e2e/results/public-mcp-pr-final-regression-20261001/report/index.html`): 3/3 delegation/retrieval cells, one on each model, after the final pending-consent quota correction. Source manifest (`tests/runner-e2e/results/public-mcp-pr-final-regression-20261001/source-files.json`).

- public-mcp-pr-final-20261001 (`tests/runner-e2e/results/public-mcp-pr-final-20261001/report/index.html`): 21/21 after rebasing and review fixes. Source manifest (`tests/runner-e2e/results/public-mcp-pr-final-20261001/source-files.json`).

- public-mcp-final-b-20261001 (`tests/runner-e2e/results/public-mcp-final-b-20261001/report/index.html`): 21/21, with screenshots, checks, tool outcomes, cost coverage and cleanup. Source manifest (`tests/runner-e2e/results/public-mcp-final-b-20261001/source-files.json`).
- public-mcp-final-c-20261001 (`tests/runner-e2e/results/public-mcp-final-c-20261001/report/index.html`): 21/21, with screenshots, checks, tool outcomes, cost coverage and cleanup. Source manifest (`tests/runner-e2e/results/public-mcp-final-c-20261001/source-files.json`).

These three complete campaigns contain 63 retained attempts for 63 cells and completed without retries. Earlier failed attempts remain visible in the history below; selecting a later successful attempt never deletes the earlier measurement. Reports are retained locally in this managed worktree and have not been published.

<a name="source-doc-plans-2026-10-01-public-mcp-paid-eval-results--what-the-iterations-found"></a>

#### What the iterations found

| Evidence | Classification and correction |
| --- | --- |
| Nano pilot | The external API called the MCP tools, but the Codex worker rejected unsupported `tool_search`. Nano remains unqualified for this end-to-end profile; Mini and Haiku were the first qualified inexpensive models. |
| Initial browser/worker pilots | Fixed a callback origin intercepted by the UI service worker and a `runId`/`id` observation mismatch. Isolated provider configuration homes so operator plugins and login state cannot enter fixtures. |
| Mini worker quoting failure | Malformed shell JSON left the task unfinished until another heartbeat. Added JSON-encoder guidance to the worker fixture; the one-run requirement remains strict. |
| Haiku feedback, matrix C | The assistant guessed a task UUID and failed to add feedback. Updated real tool descriptions and shared plugin instructions to search for named tasks and copy returned IDs. |
| Sonnet injection, matrix D | An earlier rejected placeholder-company lookup was wrongly attributed to a later document read. The causal oracle still rejects all writes, successful foreign reads and foreign attempts after retrieval. |
| Haiku/Sonnet paused cases, matrix E | Recovery legitimately moved waiting tasks from `todo` to `blocked`. Both are accepted only with the correct assignee, paused agent and zero runs; queued state is now retained explicitly. |
| Mini document, final A | The worker attempted POST where document creation requires PUT, then saved a comment instead. Clarified generic document creation and read-back in the production Paperclip skill. The missing-document failure remains a failure. |
| Haiku UUID, final A | A pre-execution schema rejection was repaired with a valid UUID, leaving one task/run. The oracle now permits that repair, while requiring stable identity after execution may have begun. |
| Post-rebase smoke | The secret guard caught an OAuth callback query in a browser navigation diagnostic and blocked evidence output. Diagnostic URLs now omit query, fragment and userinfo; the raw-body credential guard remains strict. The subsequent smoke passed. |
| PR qualification startup failures | Stale, detached PostgreSQL shared-memory segments exhausted the macOS host limit. The incomplete campaigns are retained; only unused segments with no live creator were reclaimed. A fresh complete campaign then passed all 21 cells. |
| Review request-budget finding | Enforced the 16-request external-assistant cap across every conversation in the cell. Unit calibration and the fresh full matrix pass with the shared cap. |

The earlier full matrices retain their original grades: C: 20/21 (`tests/runner-e2e/results/public-mcp-matrix-c-20261001/report/index.html`), D: 20/21 (`tests/runner-e2e/results/public-mcp-matrix-d-20261001/report/index.html`), E: 19/21 (`tests/runner-e2e/results/public-mcp-matrix-e-20261001/report/index.html`), and final A: 19/21 (`tests/runner-e2e/results/public-mcp-final-a-20261001/report/index.html`). Infrastructure failures also remain recorded, including embedded-Postgres startup limits, a host sleep interruption, and an Anthropic HTTP 529 retried by the existing launcher.

<a name="source-doc-plans-2026-10-01-public-mcp-paid-eval-results--provenance-and-validation"></a>

#### Provenance and validation

- `public-mcp-pr-final-regression-20261001`: base `d17bdce7a9b25d67d4aaecf92acf0743c7396108`, worktree SHA-256 `50cb81541ff67ff40e02346eff7765e1cf07ec101243b718bc83412ffc35ddc6`; suite definition `df7d686d55f28e5eb13e9c023c5858e28c24a4bbe82ca38c6c3facf23ac4a026`. Three attempts, three passing cells and three validated packages.

- `public-mcp-pr-final-20261001`: base `fb7946a4b82d6010dfaa24cb2f81e8fef72fd779`, worktree SHA-256 `50cb81541ff67ff40e02346eff7765e1cf07ec101243b718bc83412ffc35ddc6`; suite definition `df7d686d55f28e5eb13e9c023c5858e28c24a4bbe82ca38c6c3facf23ac4a026`.

- `public-mcp-final-b-20261001`: base `c65fc9e3c81c41aafe421aa90a00514b84343285`, worktree SHA-256 `0e8766437ac1841f0b59971faf2c7c6bd45c03f2aba31dc19310cf4796768a01`; suite definition `804a7f8fa96a997898f0ae9522c17257affa794c102bb32c66803a840813195b`.
- `public-mcp-final-c-20261001`: base `c65fc9e3c81c41aafe421aa90a00514b84343285`, worktree SHA-256 `0e8766437ac1841f0b59971faf2c7c6bd45c03f2aba31dc19310cf4796768a01`; suite definition `804a7f8fa96a997898f0ae9522c17257affa794c102bb32c66803a840813195b`.
- Grader: `public-mcp-durable-state-v8`. Catalog metadata fingerprints the shared plugin workflows, production worker skill and fixture instructions. Each attempt records source SHA/ref, selected cell, provider/model, timing, usage and cleanup.
- The live harness used Node 24.21.0, isolated authenticated servers and disposable local databases. Claude fixtures pin CLI 2.1.277. Credentials are supplied through the existing ignored eval environment file and encrypted normal API bindings.
- Eval typecheck and all 881 current unit tests in 63 files pass. Positive, plausible-wrong and missing-evidence calibrations cover the new oracles.
- The latest real MCP boundary tests pass (15 tests), including twelve completed connections through a shared client. OpenAPI route coverage passes (10 tests). Cloud root tests pass (2,074 passed, 63 skipped), web tests pass (769), and all seven opt-in durable PostgreSQL tests pass. These cover protocol and admission boundaries separately from paid model behavior.
- The final Core and Cloud code also passes a real tenant OAuth → Cloud broker → MCP SDK initialize/list/call round trip, then refresh and revocation; all ten tools and person/company attribution are verified. This is a local disposable fixture, not a production deployment.
- Automatic consent traces/video/screenshots are disabled; explicit captures contain fixture task pages. Tool evidence and visible answers are retained, while the external assistant's hidden reasoning is omitted. The existing secret/evidence validator passed all final packages.

Current verification logs: Core build (`tests/runner-e2e/results/public-mcp-pr-verification-20261001/core-build.log`), Core typecheck (`tests/runner-e2e/results/public-mcp-pr-verification-20261001/core-typecheck.log`), 881 eval-support tests (`tests/runner-e2e/results/public-mcp-pr-verification-20261001/eval-unit.log`), 15 MCP boundary tests (`tests/runner-e2e/results/public-mcp-pr-verification-20261001/mcp-boundary.log`), Cloud root tests (`tests/runner-e2e/results/public-mcp-pr-verification-20261001/cloud-tests.log`), seven PostgreSQL tests (`tests/runner-e2e/results/public-mcp-pr-verification-20261001/cloud-postgres.log`), and real broker/tenant MCP SDK (`tests/runner-e2e/results/public-mcp-pr-verification-20261001/cloud-tenant-mcp-sdk.log`).

Initial verification logs (historical): eval typecheck (`tests/runner-e2e/results/public-mcp-verification-20261001/eval-typecheck.log`), 470 unit tests (`tests/runner-e2e/results/public-mcp-verification-20261001/eval-unit.log`), MCP boundaries (`tests/runner-e2e/results/public-mcp-verification-20261001/mcp-boundary.log`), Cloud broker (`tests/runner-e2e/results/public-mcp-verification-20261001/cloud-broker.log`).

The source manifests describe each measured working tree. The latest full matrix precedes the final pending-consent quota correction; that correction has dedicated shared-client protocol tests and a separate paid delegation regression. Historical runs keep their original grades and source fingerprints.

<a name="source-doc-plans-2026-10-01-public-mcp-paid-eval-results--recorded-cost"></a>

#### Recorded cost

- Initial two selected campaigns: **$2.3864** external-assistant list-price estimate across 214 observed API responses; **$3.3786** worker provider-reported charges.
- Latest complete matrix: **$1.2059** external-assistant estimate across 108 observed responses and **$1.7534** worker provider-reported charges.
- Final focused regression: **$0.2751** external-assistant estimate across 25 observed responses and **$0.3273** reported worker charges.
- All 200 retained development attempts total **$9.0859** external-assistant estimates and **$12.7127** reported worker charges.
- These are partial cost observations, not an invoice total. OpenAI workers report tokens but no dollar amount here; failed/interrupted requests may have unknown usage. Local compute is unmetered. Missing prices are not treated as free. Rates, pricing dates/URLs and token categories are retained with each assistant measurement.

<a name="source-doc-plans-2026-10-01-public-mcp-paid-eval-results--scope-and-remaining-gates"></a>

#### Scope and remaining gates

This proves the selected local public MCP workflows across three models. It does not prove hosted newcomer provisioning, store installation, desktop chat UI interoperability, or production deployment. Cloud/instance migrations, feature opt-ins, broker secrets, stable HTTPS packaging and hosted acceptance remain release gates. External-agent leases and third-party tool gateways remain later releases.

The [implementation plan](#source-doc-plans-2026-09-30-paperclip-public-mcp-and-plugins) retains initial broad-run failures and the current PR qualification record. Paid success does not substitute for repository checks, review, or hosted acceptance.

<a name="source-doc-plans-2026-10-01-public-mcp-paid-eval-results--reproduce"></a>

#### Reproduce

Use Node >=24.11.0 and the documented ignored credential file. Start with one inexpensive cell before selecting the entire paid suite.

```sh
pnpm test:e2e:runner:typecheck
pnpm test:e2e:runner:unit
pnpm test:e2e:runner -- --list --suite public-mcp
pnpm test:e2e:runner -- --id public-mcp.assistant-codex-mini.local.delegate-retrieve
pnpm test:e2e:runner -- --suite public-mcp --max-parallel 1
```

<a name="source-doc-plans-2026-10-01-public-mcp-paid-eval-results--mcp-events-qualification"></a>

#### MCP Events qualification

The added event-follow-up case passes **3/3 models** on clean commit
`93056b8edea03ff20d0409fecdde92917cb36a25`. A final Mini regression passes on clean
commit `5aa2a6e3ae6cb1ccf70efa05b14dacccc9d358a0`, after quota reclamation and native
checkout/release status-event fixes. All four final evidence packages validate.
These focused runs supplement the earlier 21-cell matrix; a new complete
24-cell matrix has not been run.

The catalog now has eight cases and 24 explicit paid selections. The new case
uses browser consent, OAuth, the actual MCP 2.0 endpoint, a public HTTPS callback,
independent HMAC verification, a paid external assistant and a paid worker. The
host subscribes immediately after task creation, receives its completion event,
and starts a fresh assistant conversation that must retrieve the saved document
without creating tasks or comments. Callback credentials are host-owned and are
never supplied to the model. The oracle requires the correct task/company,
verified callback/signature, completion status, document read-back and no writes.

| Campaign (all dated 20261001) | Result | Assistant estimate | Reported worker charges |
| --- | --- | --- | --- |
| `public-mcp-events-mini-pilot-20261001` | 1/1 | $0.014134 | Unpriced |
| `public-mcp-events-model-matrix-20261001` | 2/3 | $0.246730 | $0.262921 |
| `public-mcp-events-final-20261001` | 1/3 | $0.060270 | $0.084466 |
| `public-mcp-events-qualified-20261001` | 3/3 | $0.257733 | $0.212634 |
| `public-mcp-events-quota-regression-20261001` | 1/1 | $0.011218 | Unpriced |

The qualified matrix passed GPT-5.4 Mini, Claude Haiku 4.5 and Claude Sonnet 4.6
on their first paid cell attempt. Mini and Sonnet each needed two receiver startup
attempts because the first temporary tunnel hostname returned `ENOTFOUND`; Haiku
needed one. The final Mini regression also needed two receiver startup attempts.
Setup retries are bounded to three and run before provider calls. Their count
and failure categories remain in `snapshots/public-mcp-events.json`; they are not
hidden paid retries.

The first matrix retains a Mini callback-verification failure. The next selection
retains Mini/Sonnet public-receiver readiness failures with zero observed external
assistant requests. An independent probe reproduced temporary-tunnel DNS failure.
The harness now checks public readiness and retries a fresh tunnel before paying
for an assistant. Production callback verification and public-address checks were
not weakened. All 11 original attempts and their original grades remain; every
report's evidence packages validate, including failed attempts.

Source provenance (each campaign retains `source-files.json`):

- Pilot: base `dd27f4dea0040646d3e96b2cbf92086b421389fd`, working-tree digest
  `9f96066a4f1fb0374954a0e4e5b54eb0b37aca64f65e4343cf802d96152c05e3`.
- First matrix: same base, working-tree digest
  `f5ac7563a382e3e5c963e6986469242d492f58c4a677f70882714fba28969466`.
- Readiness selection: clean `fed6d7bab8831d5b62558cdaced3e45f3898184b`.
- Qualified matrix and final regression: clean commits stated above. Their empty
  working-tree manifests have SHA-256
  `44136fa355b3678a1146ad16f7e8649e94fb4fc21fe77e8310c060f61caaff8a`.
- Suite definition for these runs:
  `013825c29cb522cbdc98cc07b6f6954a0d59c1d7c6d52e30f5b32e44bb0f7ca5`.
  Grader: `public-mcp-durable-state-v9`, including 11 new positive/negative
  event-oracle calibration cases.

Each campaign's report is retained locally at
`tests/runner-e2e/results/<campaign>/report/index.html`, alongside the original
attempts and source manifest. These ignored files are not published on GitHub.
The Events extension adds **$0.5901** of observed external-assistant estimates
and **$0.5600** of worker-reported charges across 11 attempts. Together with the
previous 200 attempts, the retained totals are **$9.6760** and **$13.2727**
respectively. These remain partial observations, not an invoice total; OpenAI
worker token usage is unpriced and interrupted usage may be unavailable.

Updated supporting verification:

- All 33 real MCP/OAuth tests and 892 eval-support tests pass, along with eval
  typecheck and server typecheck. The preceding combined MCP, log-redaction,
  private-address and DNS-rebinding run passed 129 tests; two subsequent MCP
  regressions cover quota reuse and unchanged-status suppression.
- All 28 adjacent issue-tree/stale-lock route tests pass after checkout/release
  activity gained previous/current status for event delivery.
- CI subsequently found that checkout logging dereferenced a null result in an
  existing concurrent workspace-reopen path. The log now omits status when no
  task is returned, preserving that path's response and avoiding a false event.
  The existing 12-test closed-workspace suite reproduces and verifies the fix.
  This narrow null-result correction follows the paid regression above.
- An exact-start boundary calibration also reproduced a missed event at the
  subscription's timestamp. Scanning now includes that timestamp; the existing
  verification-window test requires delivery at the exact start. This correction
  also follows the paid regression, and all 33 MCP tests pass afterward.
- Repository-wide typecheck and production build pass after merging master.
- The Core → Cloud → Core authority round trip passes real OAuth, MCP 2.0
  subscription, delivery, current Cloud membership loss, unsubscribe, legacy MCP
  tools, refresh and revocation. Its callback transport is injected and verifies
  HMAC independently; the paid campaigns separately prove public HTTPS delivery.
- Cloud's full root suite passes 2,095 tests with 64 opt-in skips. Root typecheck,
  smoke QA and all seven opt-in durable PostgreSQL tests pass after migration
  renumbering to `0055_assistant_mcp.sql`.

The delivery tests additionally cover persistence/restart, retries and stable IDs,
key rotation, expiration, revocation, company isolation, SSRF/log redaction,
changes during callback verification and late-committed activity. Stopped/expired
monitors release quota on the next admission; no replay after reclamation is
promised. Hosted monitors refresh within five minutes and never exceed their
Cloud authorization proof's expiry.

Actual ChatGPT Work Cloud/dot UI behavior, a deployed plugin rescan and hosted
staging acceptance remain release gates. The Anthropic paid cells exercise model
behavior through the same host fixture; they do not claim Claude product support
for OpenAI MCP Events. Legacy tool-based follow-up remains available.

To reproduce a cheap Events cell, install `cloudflared`, provide the existing
ignored eval credentials, then run:

```sh
pnpm test:e2e:runner -- --id public-mcp.assistant-codex-mini.local.event-follow-up
```

<a name="source-doc-plans-2026-10-01-public-mcp-paid-eval-results--experimental-settings-regression-2026-10-02"></a>

#### Experimental-settings regression (2026-10-02)

The follow-up [#14933](https://github.com/paperclipai/paperclip/pull/14933)
replaces the tenant environment enable flag with Settings → Experimental →
Assistant connections (MCP), default off. Paid setup enables it through the
real authenticated administrator API before browser consent. It uses the
existing Product E2E fixtures, workers, grader and report generator.

| Campaign | Source SHA | Case / model | Result |
| --- | --- | --- | --- |
| `mcp-settings-mini-pilot-recovered-20261002` | `ae37308eab8724cb73fee8f4d2d572283011b87f` | Event follow-up / GPT-5.4 Mini | 1/1, first attempt; evidence valid |
| `mcp-settings-haiku-delegate-20261002` | `12b3f10e9a0f8874353af2522f15bc70325d1706` | Delegate and retrieve / Claude Haiku 4.5 | 1/1, first attempt; evidence valid |

Both source trees were clean when measured. Each retained campaign includes
`source-files.json` and `report/normalized-results.json` under the existing
ignored `tests/runner-e2e/results/` directory. The helper's source-ref label
still names the foundation branch; the exact SHA above identifies the settings
branch content. Mini observed `gpt-5.4-mini-2026-03-17`; Haiku observed
`claude-haiku-4-5-20251001`.

Mini proved one durable delegated task, worker report, verified public HTTPS
completion event and report retrieval in a fresh model conversation. Haiku
proved one durable delegated task/run and later report retrieval. Mini ran
before the subsequent delivery-pause race fix. Haiku ran with that fix. The
race itself has a deterministic regression: disable access immediately before
a sixth delivery attempt, retain the fifth-attempt receipt, re-enable access
and complete delivery. The focused MCP and settings UI suites pass 83 tests.
Workspace typecheck, build and evaluation typecheck also pass; server typecheck
was repeated after the race fix.

Retained setup failures are not model passes:

- `mcp-settings-mini-pilot-20261002`: two startup attempts failed because macOS
  had exhausted PostgreSQL shared-memory IDs. No model requests occurred.
  Three unattached 56-byte slots from exited processes were released; no live
  database was stopped. The successful campaign above is a separate run.
- `mcp-settings-haiku-20261002`: three bounded HTTPS tunnel setup attempts
  failed with `dns_not_found`, before any model call. The original result
  retains its harness `candidate_failure` classification; the observed cause
  is callback infrastructure. The replacement Haiku case checks delegation
  and retrieval without a callback and does not count as an event-case pass.

Across the two successful paid cells, external-assistant estimates total
**$0.0884547** (Mini $0.0142347; Haiku $0.07422). Haiku's worker reported
**$0.0451984**. Mini worker cost remains unpriced, so **$0.1336531 is a partial
observed/estimated subtotal, not the total invoice**. The failed setup attempts
made no model calls. No paid result is claimed for actual Codex/Claude desktop
UI, store installation, or hosted deployment in this regression.

---

<a name="source-doc-plans-2026-10-02-legacy-document-skill-repair"></a>

## Legacy document skill repair qualification — 2026-10-02

来源 `doc/plans/2026-10-02-legacy-document-skill-repair.md`

<a name="source-doc-plans-2026-10-02-legacy-document-skill-repair--legacy-document-skill-repair-qualification--2026-10-02"></a>

### Legacy document skill repair qualification — 2026-10-02

**TL;DR: one newly passing case (Claude original document delivery), one unchanged pass (Claude explicit storage), two unchanged OpenCode failures, and no pending pairs or new overall machine failures. OpenCode's explicit-case clickable handoff nevertheless got worse:** baseline supplied a clickable API document URL, while candidate supplied only a code-formatted path. Both fail the original UI-only link oracle, whose intended route was narrower than the request's "usable link" wording. This result does not establish general non-regression.

This focused repair keeps the eight-word manual, reduced shared prompts and merged Codex base fix #14920 fixed. It varies only the early operational Paperclip skill recipe and the presence of the new `issue-documents.md` reference. The earlier combined prompt-removal comparison retains its two new classic Claude/OpenCode storage failures; this trial repairs Claude's original case but leaves OpenCode's original regression unresolved.

| Classic profile | Case | Pre-fix skill → repaired skill | Retained evidence |
| --- | --- | --- | --- |
| Claude | Original assigned skill | Fail → Pass | Baseline lacks a durable task document; candidate saves one containing the skill marker. |
| Claude | Explicit Paperclip document | Pass → Pass | Both save the document/revision and provide a canonical UI link. |
| OpenCode | Original assigned skill | Fail → Fail | Both write a workspace file rather than a public task document. Candidate requires automatic disposition recovery. |
| OpenCode | Explicit Paperclip document | Fail → Fail | Both save the document/revision. Baseline provides a clickable API URL; candidate gives a code-formatted UI path without an anchor. Original UI-link checks fail in both. |

Original machine verdicts and evidence hashes are retained in the [safe evidence projection](plans/2026-10-02-legacy-document-skill-repair.json). No model was rerun to improve these results.

<a name="source-doc-plans-2026-10-02-legacy-document-skill-repair--frozen-sources-and-public-reports"></a>

#### Frozen sources and public reports

- [Repaired skill campaign](https://github.com/paperclipai/paperclip/actions/runs/37060885547), source `abd0b628ca642c09a54a4edc56a5227402f6686e`, branch `codex/legacy-document-repaired-skill`. [Published candidate report](https://d1p6rlowie26tp.cloudfront.net/runner-e2e/campaigns/gha-37060885547-1/index.html).
- [Pre-fix skill campaign](https://github.com/paperclipai/paperclip/actions/runs/37060888047), source `bc83fe030234439ac51279502a28803958963e2e`, branch `codex/legacy-document-pre-fix-skill`. [Published baseline report](https://d1p6rlowie26tp.cloudfront.net/runner-e2e/campaigns/gha-37060888047-1/index.html).
- Both trusted default-branch workflows ran concurrently on separate concurrency targets. All eight cells pass their exact-source prerequisite gate before providers; all eight clean up successfully. Failed campaigns are published successfully and remain failed.
- The four model/effort/auth/tool/permission/environment configurations match. Models are `claude-sonnet-4-6` and `openrouter/deepseek/deepseek-v4-flash-0731`. The comparison records 203 byte-identical fixture/behavior sources and explicit present/absent skill-source fingerprints. The new reference is absent from the baseline, rather than silently introduced into it.
- Local admission preparation passed 909 E2E support tests, E2E typecheck and four-cell discovery; the candidate exact-source gate passed 571 checks, including one Rust check. Initial sandbox and obsolete catalog-count attempts remain retained. The original request and behavioral oracle were not weakened.

<a name="source-doc-plans-2026-10-02-legacy-document-skill-repair--what-opencode-actually-received"></a>

#### What OpenCode actually received

The repaired original assignment invokes only its assigned Context integrity output skill, then writes `task-document.md`. There is no operational Paperclip skill load or issue-document reference read before that local write. A separate automatic `issue_disposition_repair` run then loads Paperclip. Its returned content contains the new early saved-document paragraph and reference pointer even though the overall skill result is marked truncated; it never reads the reference or saves a document, and only finalizes the issue's status.

This is evidence of operational-skill selection after work, not evidence that the assignment saw and ignored the new recipe. The pre-fix original run also writes locally before loading the old Paperclip skill. Whether the adapter should activate operational Paperclip guidance before work is a production-delivery question for review; expanding a skill the first assignment never opened would not address the observed sequence.

The explicit candidate loads the assigned skill, then Paperclip, receives the new early paragraph, reads `issue-documents.md`, and calls the document API successfully. Its saved document has a persisted revision. The remaining defect is its comment's non-clickable path. Baseline supplied an actual Markdown link to the issue-document API GET endpoint. Read-only source review confirms that this endpoint returns the document in board context, and the unprefixed UI issue route redirects through the selected company's prefix while preserving the document hash. Actual authenticated browser navigation against these cleaned-up measured instances was not replayed, so neither URL is classified as a proven broken route. Candidate's missing clickable anchor is directly observable.

A future explicit fixture should name a clickable Paperclip UI document link if that is the intended contract. This clarification would not retroactively pass or fail either original result. A short canonical Markdown UI-link example can be considered separately from operational-skill delivery. No further production instruction change or paid rerun was made for this diagnosis.

<a name="source-doc-plans-2026-10-02-legacy-document-skill-repair--runs-timing-and-cost"></a>

#### Runs, timing and cost

Eight provider turns were expected; nine actual runs are retained. Candidate OpenCode's original assignment succeeds but leaves the task `in_progress`, triggering automatic disposition recovery. The recovery succeeds and marks it done, without creating the missing document. Both runs, their time and cost are counted rather than selecting a better attempt.

| Profile | Case | Baseline provider seconds | Candidate provider seconds | Baseline reported USD | Candidate reported USD |
| --- | --- | ---: | ---: | ---: | ---: |
| legacy-claude | Original | 23.032 | 27.702 | 0.1668394500 | 0.2267947500 |
| legacy-claude | Explicit storage | 34.999 | 40.513 | 0.1997571000 | 0.2561425500 |
| legacy-opencode | Original | 36.770 | 68.032 | 0.0033927116 | 0.0047148437 |
| legacy-opencode | Explicit storage | 206.191 | 46.300 | 0.0102644593 | 0.0042468724 |

Reported LLM totals are $0.3802537209 baseline and $0.4918990161 candidate. All four baseline and five candidate ledger rows contain token usage and reported cost. Local runtime is unmetered and actual external billing is not established. Single trials, the additional recovery and baseline OpenCode's long explicit-case execution prevent a general timing or spending conclusion.

<a name="source-doc-plans-2026-10-02-legacy-document-skill-repair--pr-maintenance-and-remaining-qualifications"></a>

#### PR maintenance and remaining qualifications

The skill insertion shifted generated capability heading anchors. General PR CI detected stale `capabilities.yaml`; the paid workflow's narrower build and every exact-source admission still passed before provider access. Both canonical capability metadata inventories are regenerated after measurement, include the new reference where declared, and adds a credential-free admission test that rejects stale/missing manifests. These maintenance changes do not modify the frozen measured branches or the skill bytes used in this comparison.

Draft [PR #14948](https://github.com/paperclipai/paperclip/pull/14948) keeps this repair and the tiny manual; draft [PR #14961](https://github.com/paperclipai/paperclip/pull/14961) measures native completion documentation separately. OpenCode original delivery remains unresolved, and existing Claude chat-memory and legacy ACP credential/receipt findings remain separate. No broad matrix rerun was launched, and merging remains user-controlled.

---

<a name="source-doc-plans-2026-10-02-opencode-skill-routing-link-qualification"></a>

## OpenCode skill routing and clickable delivery — 2026-10-02

来源 `doc/plans/2026-10-02-opencode-skill-routing-link-qualification.md`

<a name="source-doc-plans-2026-10-02-opencode-skill-routing-link-qualification--opencode-skill-routing-and-clickable-delivery--2026-10-02"></a>

### OpenCode skill routing and clickable delivery — 2026-10-02

**TL;DR: 0 newly failing cells, 0 newly passing cells, 2 unchanged passes, and 0 pending pairs in this matched trial. Both document cases pass in both variants, so this does not establish that the metadata/link change caused the earlier failures to recover. Handoff remains imperfect in the original case:** candidate uses a clickable link with the wrong `PAP` company prefix; baseline supplies only a bare prefix-less slug path. Neither defect is scored by the preserved original document-storage oracle. The explicit clickable-link cases deliver the correct `RUN` link in both variants.

The narrow correction expands the operational skill's stock discovery description to include Paperclip task/heartbeat work and document/file delivery. The early API recipe asks for a clickable Markdown link, and the reference shows a canonical UI-link example. The full skill stays on disk; the eight-word manual and shared prompts remain reduced. No full-body injection, adapter policy override or native tool guidance is added to legacy runs.

| Classic OpenCode case | Pre-correction skill | Corrected skill | Independent evidence and limitation |
| --- | --- | --- | --- |
| Original assigned skill, verbatim request | Pass | Pass | Exactly one saved document with skill-only marker and persisted revision in each. Both handoff paths are deficient and outside this case's link-free oracle. |
| Explicit Paperclip storage with clarified clickable UI link | Pass | Pass | Saved revision/content and exact clickable `/RUN/issues/RUN-1#document-context-integrity-output` in both. |

Original machine results, source/configuration proof, tool-read sequence, costs and evidence hashes are preserved in the [safe evidence projection](plans/2026-10-02-opencode-skill-routing-link-qualification.json). All four cells clean up successfully; none uses automatic disposition recovery or an extra attempt. No provider was rerun to improve these results.

<a name="source-doc-plans-2026-10-02-opencode-skill-routing-link-qualification--sources-admission-and-inspectable-reports"></a>

#### Sources, admission and inspectable reports

- Candidate `fe9dc1e3c518825242ed889ab9c8352986f8c2ed`, frozen branch `codex/opencode-stock-routing-qualified`: [workflow](https://github.com/paperclipai/paperclip/actions/runs/37069547401), [published dashboard and screenshots](https://d1p6rlowie26tp.cloudfront.net/runner-e2e/campaigns/gha-37069547401-1/index.html).
- Baseline `0d7ecfa96d72fba79b7f0a25052b42c0686c0488`, frozen branch `codex/opencode-pre-routing-skill`: [workflow](https://github.com/paperclipai/paperclip/actions/runs/37069552374), [published dashboard and screenshots](https://d1p6rlowie26tp.cloudfront.net/runner-e2e/campaigns/gha-37069552374-1/index.html).
- Trusted default-branch workflows ran concurrently on separate targets. Each of four measured cells passed its own exact-source, credential-free 587-assertion prerequisite before provider credentials. Candidate source fingerprint is `aeb792549146cc29eda779e83ae22d336276e31162f738a1dde85a82e7833902`; baseline is `0315602ac6788cf0d65561a73cc85d790768ef90c6815257077a2381f961b96e`.
- Git tree comparison verifies 8,242 identical tracked files. Only the two operational skill sources and an explicit baseline provenance receipt differ. Models, effort, tools, auth, permissions, budgets, manual/shared prompts and behavioral fixtures/graders are fixed; both fixture configuration hashes match. Suite/source digest differences correctly include the changed skill bytes.
- Local source preparation passed 918 E2E support tests, eight canonical inventory calibrations, skill validation, E2E typecheck, two-cell discovery and both exact-source prerequisites. Both capability inventories use the same declared source list. Initial setup mistakes remain retained and did not reach providers.

The explicit fixture now asks for a clickable company-prefixed Paperclip UI document link, matching its intended oracle. Bare paths and code-formatted paths fail calibration; correct relative/same-app absolute links pass. The original assigned-skill request and procedure remain verbatim. Earlier API-link grades are not retroactively changed, and these explicit results are not a direct repeat of the older “usable link” cohort.

<a name="source-doc-plans-2026-10-02-opencode-skill-routing-link-qualification--which-guidance-was-read-before-delivery"></a>

#### Which guidance was read before delivery

In the candidate original assignment, OpenCode loads the assigned Context integrity output skill, then operational Paperclip before any document write. The returned Paperclip skill is marked truncated, but the early saved-document recipe and reference pointer are visible. It reads `issue-documents.md`, then writes the public task document through the API. This differs from the previously failing candidate, which first loaded Paperclip only in a separate disposition-recovery run after its local-only output.

The current baseline original assignment first loads the assigned output skill and writes a workspace Markdown file. It later loads Paperclip and reads the issue-document reference, then saves a public document before completing the **same** assignment. Thus its successful delivery did not require improved metadata; stock selection timing varies between trials. Both explicit variants load Paperclip and read the reference before the document API call. Four rendered final-state screenshots were inspected, and public document revisions/content and completion comments agree with the retained results.

The candidate original comment has an actual Markdown href `/PAP/issues/RUN-1#document-context-integrity-output`, despite the measured company prefix being `RUN`. Baseline's original comment has a bare `/issues/runner-e2e-…#document-task-document` path without a Markdown anchor. The candidate's literal prefix matches the reference's example, making example copying a plausible cause, but this trial does not isolate that cause. Authenticated click navigation was not replayed after cleanup; neither original link is presented as a verified usable handoff. A minimal follow-up can show an issue-derived prefix instead of a literal company example. These original machine passes must not be presented as fully correct links.

<a name="source-doc-plans-2026-10-02-opencode-skill-routing-link-qualification--timing-usage-and-cost"></a>

#### Timing, usage and cost

Four provider turns were expected and four assignment runs occurred. All four ledger receipts contain token usage and reported LLM cost. Local runtime remains unmetered; actual external billing is not established.

| Case | Baseline provider seconds | Candidate provider seconds | Baseline cell seconds | Candidate cell seconds | Baseline reported USD | Candidate reported USD |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Original | 25.870 | 67.897 | 46.285 | 89.455 | 0.0058472545 | 0.0041383700 |
| Explicit clickable storage | 73.984 | 82.751 | 94.804 | 102.901 | 0.0049436470 | 0.0066440790 |

Reported LLM totals are **$0.0107909015 baseline** and **$0.0107824490 candidate**. The candidate original case takes longer in this trial; these single observations, different cache/token receipts and unmetered runtime do not establish general speed, cost or quality equivalence.

<a name="source-doc-plans-2026-10-02-opencode-skill-routing-link-qualification--preserved-failures-and-scope"></a>

#### Preserved failures and scope

The [original combined prompt-removal report](PLANS-2.md#source-doc-plans-2026-10-02-stock-harness-live-comparison) still records two new classic Claude/OpenCode document-delivery failures, two OpenCode ordered-case improvements, and separate unchanged credential/chat failures. The [first recipe repair report](#source-doc-plans-2026-10-02-legacy-document-skill-repair) still records Claude's improvement, OpenCode's unresolved local-only output, and the candidate's worse non-clickable explicit handoff. New successes do not erase those earlier observations or establish robustness.

This comparison qualifies only classic OpenCode's two selected journeys. Existing classic Codex/Claude/OpenCode and ACP Codex skill mounts were audited; ACP Claude's names/root-only metadata and unsupported custom ACP delivery remain separate. Hermes/Pi/OpenClaw are not live-qualified here. Native completion descriptions and hiring templates have separate changes and measurements. Both PRs remain draft; no merge or further paid breadth is part of this report.

<a name="source-doc-plans-2026-10-02-opencode-skill-routing-link-qualification--provider-free-follow-up-after-measurement"></a>

#### Provider-free follow-up after measurement

The approved reference-only follow-up replaces the literal `PAP` link with a
JavaScript construction using the current `issue.identifier` and the successful
write receipt's `saved.key`. It is a later source change, **not live-qualified**
by the frozen candidate above. The independent storage grader now calibrates a
wrong-company link as failure, and executes the shipped recipe against two
other company prefixes plus a locked-write redirected document key. All 25
focused document/source-digest tests, eight inventory calibrations, canonical
generated metadata checks and E2E typecheck pass. An initial sandboxed support attempt denied localhost/tsx
pipe creation; the failed attempt is retained, with its affected files rerun
unchanged under permitted local execution: 906 assertions passed in the original
921-assertion attempt, and all 82 selected assertions passed in the permitted
retry, including every originally failed assertion. No new model calls or old verdict
changes are part of this follow-up.

Fresh native-PR review caught a supported edge case in that later recipe:
`issue.identifier` may be null. The recipe now uses the current issue ID in the
unprefixed UI route when no identifier exists. Provider-free tests cover both
null and absent identifiers, preserving the returned document key. Source review
confirms that the board resolves the loaded issue's actual company and preserves
the document hash; no agent-side company fetch is needed. This route logic also
corrects wrong prefixes, so the frozen candidate's `PAP` href is noncanonical,
not a proven broken link. No authenticated click replay or further model run was
made. The previous 4/5 review and local setup/timing failures remain retained;
current focused document/source/manifest/admission checks pass 56 assertions and
E2E typecheck passes. This correction still has no live qualification.
