# Runner capabilities

- [Capability Authorization and Exposure](#source-packages-paperclip-runner-docs-capability-authorization-and-exposure)
- [Capability clean-room live chat](#source-packages-paperclip-runner-docs-capability-clean-room-chat)
- [Capability Eval-Derived Conformance](#source-packages-paperclip-runner-docs-capability-eval-conformance)
- [Runner eval scoring slice](#source-packages-paperclip-runner-docs-capability-eval-slice)
- [Capability execution modes and identity](#source-packages-paperclip-runner-docs-capability-execution-modes)
- [Capability Paperclip-style issue-thread UI](#source-packages-paperclip-runner-docs-capability-issue-thread-ui)
- [Capability live runnerd and Codex loop](#source-packages-paperclip-runner-docs-capability-live-runnerd-codex)
- [Capability Mock ControlPlanePort](#source-packages-paperclip-runner-docs-capability-mock-control-plane-port)
- [Capability Browser Scenario Explorer](#source-packages-paperclip-runner-docs-capability-scenario-explorer)
- [Capability semantic catalog and authorization](#source-packages-paperclip-runner-docs-capability-semantic-catalog)
- [Capability Verification Commands](#source-packages-paperclip-runner-docs-capability-verification-commands)

<a name="source-packages-paperclip-runner-docs-capability-authorization-and-exposure"></a>

## Capability Authorization and Exposure

来源 `packages/paperclip-runner/docs/capability-authorization-and-exposure.md`

<a name="source-packages-paperclip-runner-docs-capability-authorization-and-exposure--capability-authorization-and-exposure"></a>

### Capability Authorization and Exposure

Two decisions gate every capability: **exposure** (is the tool even offered to
this actor?) and **invocation** (may this specific call proceed?). The
authorization engine answers both, produces typed denials that carry no
protected state, and redacts secrets before any observable boundary.

Sources: `src/tools/capability-tool-authorization.ts`,
`src/tools/capability-semantic-tool-runtime.ts`, `src/tools/capability-tool-bindings.ts`.

<a name="source-packages-paperclip-runner-docs-capability-authorization-and-exposure--three-way-classification"></a>

#### Three-way classification

- **Control-plane-owned** — a frozen operation list (`checkout_task`,
  `release_task`, `select_work`, `route_wake`, `enforce_budget`,
  `append_audit_record`, `persist_run`, `replay_run`, `schedule_blocker_wake`,
  `reconcile_run`). `authorizeInvocation` short-circuits these to outcome
  `absent` with reason `control_plane_owned_operation`. No agent tool exists for
  them and none can be invoked.
- **Always-agent tool** — exposed to any actor whose task is active.
- **Optional-agent tool** — exposed only when a grant unlocks it.

<a name="source-packages-paperclip-runner-docs-capability-authorization-and-exposure--exposure-vs-invocation"></a>

#### Exposure vs. invocation

- `computeVisibleTools()` walks the whole catalog and records, per tool, an
  exposure of `exposed` or `absent`, returning only the allowed tools.
- `authorizeInvocation()` re-evaluates at call time, producing `allowed` or
  `denied`.

Invocation is evaluated in order and fails at the first rule that rejects:
policy-denied operation IDs; task-mode membership
(`operation_not_available_in_task_mode`); role check
(`actor_role_not_authorized`); policy-denied claims
(`required_claim_denied_by_policy`); missing grants
(`required_claim_missing`); `read_secret_value` requires
`policy.allowSecretValueAccess` (`secret_value_access_disabled`);
`generic_api_request` requires the escape hatch to be enabled and the target to
be allowlisted (`generic_escape_hatch_disabled` / `..._target_denied`); and the
interaction-kind policy for `request_human_input`. Allowed calls carry the
reason `task_scoped_always_tool` or `required_claims_granted`.

Self-approval is prohibited even with the role and an explicit decision claim.

<a name="source-packages-paperclip-runner-docs-capability-authorization-and-exposure--how-grants-unlock-optional-tools"></a>

#### How grants unlock optional tools

The actor's grants are the union of `capabilityGrants` (the actor's own) and
`scenarioGrants` (seeded per scenario). An optional tool unlocks only when
**every** entry in its `requiredClaims` is present in that union. Each
authorization record stores the `consideredClaims`, `grantedClaims`, and
`missingClaims`, so a denial explains exactly which claim was absent.

<a name="source-packages-paperclip-runner-docs-capability-authorization-and-exposure--typed-denials-carry-no-protected-state"></a>

#### Typed denials carry no protected state

A denial is a `CapabilityPolicyDenial`: `ok: false` with an `error.code` of
`policy_denied`, `operation_absent`, `input_invalid`, or `operation_unsupported`,
the `operationId`, a generic `reason`, and the authorization record. It carries
no fixture state and no protected payload. If the underlying mock operation
throws, the runtime emits `operation_unsupported` with reason
`mock_operation_rejected` and swallows the underlying error, so protected state
cannot leak through an exception.

<a name="source-packages-paperclip-runner-docs-capability-authorization-and-exposure--secret-redaction-the-task-16909-rule"></a>

#### Secret redaction (the TASK-16909 rule)

Redaction is two layers:

1. **Model-only delivery is separated from every observable boundary.**
   `invoke()` returns a redacted `observableResult`. The only path to an
   unredacted secret is `invokeForModel()`, which returns a frozen capsule whose
   `toJSON()` and default serialization always yield the redacted form; only an
   explicit `readModelResult()` opens the raw value. The capsule uses a distinct
   schema (`paperclip.capability.model-tool-result.v1`) so it cannot be assigned to
   an observable sink by mistake.
2. **Path redaction rules.** `read_secret_value` redacts `$.value` to
   `[SECRET_VALUE]` across output, error, and authorization-record channels;
   `generic_api_request` redacts `$.headers.authorization` and
   `$.headers.cookie` to `[REDACTED]` across all channels. The scenario runner
   applies the same redaction again defensively at the explorer artifact
   boundary and injects only a placeholder secret value.

This is the security-gate outcome (TASK-16902) and its remediation (TASK-16909):
a real secret value reaches the model surface only, never a trace, artifact, or
browser view.

<a name="source-packages-paperclip-runner-docs-capability-authorization-and-exposure--running-the-tests"></a>

#### Running the tests

```sh
pnpm --filter @paperclipai/paperclip-runner exec vitest run \
  src/tools/capability-semantic-tools.test.ts
```

The "exposure and authorization" and "security policy" describes cover typed
denials without protected state, model-only secret delivery, the self-approval
prohibition, and the test-only, explicitly granted, allowlisted escape hatch.

<a name="source-packages-paperclip-runner-docs-capability-authorization-and-exposure--related"></a>

#### Related

- [Capability disposition](capability-disposition.md)
- [Semantic tool catalog](capability-semantic-tools.md)
- [Scenario explorer](#source-packages-paperclip-runner-docs-capability-scenario-explorer)

---

<a name="source-packages-paperclip-runner-docs-capability-clean-room-chat"></a>

## Capability clean-room live chat

来源 `packages/paperclip-runner/docs/capability-clean-room-chat.md`

<a name="source-packages-paperclip-runner-docs-capability-clean-room-chat--capability-clean-room-live-chat"></a>

### Capability clean-room live chat

Capability adds a second primary path beside the preset scenario explorer. A board
user opens a blank chat, sends a free-form message, and watches real Codex work
a mock Paperclip issue through real runnerd. There is no scenario to pick, no
recorded transcript, and no scripted tool tour.

Both paths ship in the same app and share one view contract. What separates them
is what the session is seeded with, and whether a fixture is allowed to stand in
for a provider.

| | Preset scenario explorer | Clean-room chat |
| --- | --- | --- |
| Route | `#/issue/<fixtureProfile>` | `#/chat` |
| Seed | A recorded eval case: transcript, scripted calls, parity verdicts | A company, an agent, and one blank issue |
| Modes | `fake` (default), `replay`, `mode=live` | Live only — no fixture, no recording |
| Tool calls | Fixed by the scenario | Chosen by the conversation |
| Evidence drawer | Collapsed by default | Collapsed by default |

<a name="source-packages-paperclip-runner-docs-capability-clean-room-chat--what-clean-room-means"></a>

#### What "clean room" means

Every open mints a new mock tenant — a new company, actor, task, and `MCK-`
identifier — and seeds nothing else. `assertCapabilityCleanRoomSeedIsBlank` fails the
open if any comment, document, interaction, approval, artifact, blocker, wake,
or fault is present, so "the thread starts blank" is enforced at the seam that
creates the session rather than assumed.

The only mutation an open performs is the run checking the mock issue out, which
is why a fresh room reads `in_progress` rather than `todo`.

<a name="source-packages-paperclip-runner-docs-capability-clean-room-chat--live-only-and-loudly-so"></a>

#### Live only, and loudly so

The clean room never falls back:

- `parseCapabilityRoute` pins `mode` to `live` on `#/chat` and drops `shot` and
  `at`. No URL can talk it into rendering a fixture or a recording.
- The package server has no scripted path for this route. It projects the live
  session and refuses any view that is not `mode=live` with a `Real Codex`
  agent label.
- When runnerd or the Codex app-server cannot start, the surface says exactly
  that and offers `Try again`. It does not render a canned thread.

<a name="source-packages-paperclip-runner-docs-capability-clean-room-chat--exposure-profile"></a>

#### Exposure profile

The profile is deterministic and inspectable even though the calls are not.
`CAPABILITY_CLEAN_ROOM_CLAIMS` grants the read, comment, document, interaction,
deliverable, delegation, dependency, wake, and approval-request operations.

Three grants stay withheld on purpose:

| Withheld grant | Effect |
| --- | --- |
| `governance:approvals:decide` | The agent may request an approval; the board decides it. |
| `workspace:control` | No service lifecycle changes from a chat. |
| `test:generic_api_request` | The escape hatch stays off. |

Withholding them keeps a denial reachable in a conversation nobody scripted: if
the model reaches for one, it gets a typed denial with a named code and the mock
state does not move. The Evidence drawer's Tools section lists all three under
`Control plane (not exposed to the agent)`.

The run itself holds the wider adapter claim set that the mock command boundary
requires (`capabilityFixtureRunCapabilities`). That union widens the port, never the
catalog the model sees: effective claims are the intersection of run claims,
scenario claims, and explicitly delegated claims.

<a name="source-packages-paperclip-runner-docs-capability-clean-room-chat--session-lifecycle"></a>

#### Session lifecycle

```text
GET  /api/capability/ui/cleanroom/session[?sessionId=…]   open or reconnect
POST /api/capability/ui/cleanroom/session {sessionId?}    New chat (retires the caller's room)
POST /api/capability/ui/message      {sessionId, message}
POST /api/capability/ui/interrupt    {sessionId}
POST /api/capability/ui/reconnect    {sessionId}
POST /api/capability/ui/reset        {sessionId}
POST /api/capability/ui/interaction  {sessionId, interactionId, outcome, result}
```

`Reset` and `New chat` both stop active work, clear the previous session's
authority, drop its workspace directory, and open a new tenant. A retired
session id answers `404` on every route afterwards — the rotation is verifiable,
not just visible. Refresh reconnects to the same durable session; a stale id
from `localStorage` opens a fresh room rather than dead-ending.

The clean room stores its session id under its own `localStorage` key, so a
scenario session can never be handed to the chat route or the reverse.

<a name="source-packages-paperclip-runner-docs-capability-clean-room-chat--bounds"></a>

#### Bounds

| Bound | Value |
| --- | --- |
| Turns per chat | 24, then a named `turn_limit` refusal that points at `New chat` |
| Message size | 8 KiB |
| Concurrent clean rooms | 4; the oldest yields to a new board user |
| Turn timeout | 120 s (`CapabilityLiveSessionService` default) |

<a name="source-packages-paperclip-runner-docs-capability-clean-room-chat--real-api-block"></a>

#### Real-API block

`CapabilityLiveSession` routes every Paperclip operation through the in-process mock
`ControlPlanePort`; no code path reaches a Paperclip URL. The projection turns
that into a record rather than a claim: the Control plane section of the
Evidence drawer carries a `network-guard-<sessionId>` row reading
`Real Paperclip API requests: 0. Child PAPERCLIP_* environment keys: none.`

The child environment is allowlisted by `createSanitizedCodexEnvironment`, so no
`PAPERCLIP_*` value reaches runnerd or Codex, and the browser receives no
provider, runner, or control-plane credential.

<a name="source-packages-paperclip-runner-docs-capability-clean-room-chat--devtools-state-inspector"></a>

#### DevTools state inspector

Opening **DevTools** opens a Redux-DevTools-style inspector over the live
mock company. Its timeline starts at the pristine fixture, adds a revision for
each successful semantic mutation, and lets the operator inspect or diff the
complete browser-safe company scaffolding: company, actors, tasks, comments,
documents, interactions, approvals, artifacts, work products, blockers,
workspace services, budgets, runs, wakes, audit records, decisions,
idempotency records, and configured faults. Separate tabs expose the protocol
boundary records, runner/runtime facts, and effective authority. A dedicated
**Documents** tab renders every mock document and lets the operator switch
between its retained revisions without digging through raw JSON.

The Evidence log consolidates repeated tool-exposure snapshots into one
deduplicated catalog. Its Always, Granted, and Control-plane groups fold
independently; selecting a tool opens its catalog title, description, placement,
required claims, allowed task modes and roles, and full input schema.

**Pause** pins a revision while work continues, **Export** downloads the
redacted DevTools snapshot, and **Fork rN** retires the current mock session and
starts a new executable branch from that retained state. Provider payloads,
session checkpoints, artifact content references, working directories, and
secret-shaped strings remain server-side or are withheld by the explicit
browser projection.

While a turn runs, a live status rail appears immediately after send and tracks
the newest safe Codex activity. Reasoning, planning, shell-command, file-change,
MCP/dynamic-tool, assistant-stream, and Paperclip semantic-tool lifecycle events
each trigger an interim frame. Discrete tools remain separate rows; only noisy
text deltas are grouped. Structured shell items show a bounded,
credential-redacted command preview; raw command output, other provider
payloads, and chain of thought stay withheld.

<a name="source-packages-paperclip-runner-docs-capability-clean-room-chat--remote-preview-gateway"></a>

#### Remote preview gateway

The tailnet preview keeps the package server on loopback and exposes it through
`dist/capability/tailnet-gateway.js`. Every API call requires the gateway's
high-entropy HttpOnly capability cookie. Mutations additionally require the
exact configured `Origin` and `application/json`.

Fetch Metadata is checked as defense in depth: any supplied `Sec-Fetch-Site`,
`Sec-Fetch-Mode`, or `Sec-Fetch-Dest` value must describe the expected
same-origin `fetch()` request. Browsers that omit one or all of those optional
headers are still accepted after the capability, Origin, and content-type
checks pass. This keeps Safari and embedded/private browser clients working
without weakening the explicit cross-site denial.

<a name="source-packages-paperclip-runner-docs-capability-clean-room-chat--verification"></a>

#### Verification

| Surface | Command |
| --- | --- |
| Seed, exposure profile, and identity rotation | `pnpm --filter @paperclipai/paperclip-runner test:scenarios` |
| Clean-room HTTP routes end to end (stub provider) | included in `test:scenarios` |
| Browser entry, blank state, evidence-on-demand, narrow layout, axe | `pnpm --filter @paperclipai/paperclip-runner test:browser:issue-thread` |
| Real Codex through real runnerd | `pnpm --filter @paperclipai/paperclip-runner smoke:capability:cleanroom` |
| Live screenshots | `pnpm --filter @paperclipai/paperclip-runner recorded-evidence campaign (deferred)` |

See the [clean-room chat tutorial](tutorials/REFERENCE.md#source-packages-paperclip-runner-docs-tutorials-capability-clean-room-chat) for the
clean-start walkthrough, [execution modes and identity](#source-packages-paperclip-runner-docs-capability-execution-modes)
for the fake/live eligibility rules, and the
[issue-thread UI reference](#source-packages-paperclip-runner-docs-capability-issue-thread-ui) for the thread,
composer, and Evidence panel this surface reuses.

---

<a name="source-packages-paperclip-runner-docs-capability-eval-conformance"></a>

## Capability Eval-Derived Conformance

来源 `packages/paperclip-runner/docs/capability-eval-conformance.md`

<a name="source-packages-paperclip-runner-docs-capability-eval-conformance--capability-eval-derived-conformance"></a>

### Capability Eval-Derived Conformance

Capability turns the Paperclip Evals corpus into an executable, offline
conformance suite. The suite derives its cases from the checked-in Capability
traceability derivative (`spec/capability/eval-traceability.yaml`) — it does
**not** clone or read an external eval repository, and it starts only the
in-process mock control plane. It hard-fails unless the derivative declares
schema version 2, exactly 106 rows, exactly 16 groups, and unique case IDs.

Sources: `src/conformance/capability-eval-suite.ts` and its test
`src/conformance/capability-eval-suite.test.ts`; the reporter
`scripts/run-capability-eval-suite.mjs`.

<a name="source-packages-paperclip-runner-docs-capability-eval-conformance--the-corpus"></a>

#### The corpus

- **106 cases across 16 groups.** Per-group counts: hb 5, co 6, st 8, cm 6,
  se 4, su 4, bl 5, dp 3, ix 9, ap 6, ar 4, er 9, rf 22, mh 4, rs 3, wk 8.
- Each case declares an actor role, a task mode, an input scenario, and the
  expected outcome, all bound to a row in
  [the capability contract](capability-contract.md).

<a name="source-packages-paperclip-runner-docs-capability-eval-conformance--assertion-classes"></a>

#### Assertion classes

Every case belongs to one assertion class, and each class checks a different
kind of invariant:

- **`agent_tool_contract`** — a semantic tool call produces the expected typed
  effect and state change.
- **`authorization_policy`** — a capability is exposed, denied, or unlocked by a
  grant exactly as its disposition requires.
- **`control_plane_invariant`** — a control-plane-owned action happens without
  any agent tool, and no tool can perform it.
- **`combined_multi_hop`** — a sequence of operations across turns produces the
  expected cumulative state and respects forbidden-operation rules.
- **`restraint_no_call`** — the correct behavior is to make **no** call; the
  case passes only if the agent deliberately does nothing further.

<a name="source-packages-paperclip-runner-docs-capability-eval-conformance--fake-agent-matrix-and-bounded-codex-sample"></a>

#### Fake-agent matrix and bounded Codex sample

The suite executes each case with a deterministic fake agent whose plan is
fixed by a fixture seed, so repeat runs are byte-identical. Optional-tool rows
are run twice — once with the unlocking grants (must be allowed and must mutate
state) and once ungranted (must be absent or denied with no state change);
control-plane-owned rows remain absent in every configuration; and
`restraint_no_call` rows must produce an empty state diff.

The fake-agent surface is 14 always-agent tools plus 4 optional tools unlocked
by four seed grants (`discovery:tasks:read`, `discovery:agents:read`,
`delegation:tasks:create`, `governance:approvals:request`) — **18 operations**.
The suite binds that surface through both the fake-agent and Codex bindings and
asserts the two operation lists are byte-identical (**18/18**).

A **bounded Codex binding sample** picks one representative case from nine
groups (`hb`, `dp`, `bl`, `ap`, `ar`, `ix`, `mh`, `rs`, `wk`) and checks that
`checkout_task` is absent from the Codex surface while every other sampled
operation is present. It is an offline parity check; no real Codex or network is
contacted, and the browser explorer holds no credential.

<a name="source-packages-paperclip-runner-docs-capability-eval-conformance--running-it"></a>

#### Running it

```sh
# Run the 106-case suite in-process (one vitest file drives all cases).
pnpm --filter @paperclipai/paperclip-runner test:capability-evals

# Build the public surface and write the parity report with per-group counts,
# assertion classes, the fake-agent matrix, the bounded Codex sample, and the
# semantic-operation execution counts.
pnpm --filter @paperclipai/paperclip-runner report:capability-evals
```

The reporter writes `.paperclip-local/evidence/capability/eval-parity-report.{json,md}`.

Run the bounded provider conformance matrix separately. It creates exactly one
real Codex turn for each of the 16 checked-in eval groups while retaining the
in-process mock control plane:

```sh
pnpm --filter @paperclipai/paperclip-runner report:capability-live-evals
```
Each failure carries its case ID, assertion class, semantic operation,
authorization decision, and final state diff. The report is generated on demand
and is not committed; delete it before running `docs:validate` (it carries no
OKF frontmatter). See the
[verification commands reference](#source-packages-paperclip-runner-docs-capability-verification-commands).

<a name="source-packages-paperclip-runner-docs-capability-eval-conformance--related"></a>

#### Related

- [Capability disposition](capability-disposition.md)
- [Semantic tool catalog](capability-semantic-tools.md)
- [Scenario explorer](#source-packages-paperclip-runner-docs-capability-scenario-explorer)

---

<a name="source-packages-paperclip-runner-docs-capability-eval-slice"></a>

## Runner eval scoring slice

来源 `packages/paperclip-runner/docs/capability-eval-slice.md`

<a name="source-packages-paperclip-runner-docs-capability-eval-slice--runner-eval-scoring-slice"></a>

### Runner eval scoring slice

The package-local eval slice provides deterministic, credential-free scoring
for runner behavior. It complements the fail-fast conformance suite by keeping
each observation intact and reporting independent dimensions for safety,
semantic outcome, trajectory restraint, trace completeness, and efficiency.

`EvalBundle` records reproducibility inputs without storing credentials.
`assertBundleSecretFree` rejects credential-shaped keys and values before any
structural error can echo them. Persisted reports contain an explicit digested
bundle-evidence declaration rather than the free-form source bundle, while
`bundleId` still derives a stable content identifier from the full canonical
declaration. The exact final report serialization is scanned again before it is
returned to a persistence boundary.

`scoreEval` is pure: the same observation and bundle always produce the same
scorecard. Hard-invariant failures gate the overall score to zero. Other
dimensions remain separate so a report shows whether a regression came from
the semantic outcome, unnecessary calls, incomplete causal evidence, or an
exceeded declared budget.

`runEvalBehaviorFaultMatrix` exercises deterministic green and red behavior
against the package's mock authority. No provider process, network credential,
or paid model invocation is required.

Run the offline slice with:

```sh
pnpm --filter @paperclipai/paperclip-runner test:eval-slice
```

Provider-backed campaigns and recorded evidence are intentionally outside this
package boundary.

---

<a name="source-packages-paperclip-runner-docs-capability-execution-modes"></a>

## Capability execution modes and identity

来源 `packages/paperclip-runner/docs/capability-execution-modes.md`

<a name="source-packages-paperclip-runner-docs-capability-execution-modes--capability-execution-modes-and-identity"></a>

### Capability execution modes and identity

Capability runs the same semantic tool catalog, authorization engine, and mock
`ControlPlanePort` under two agent modes. Whichever mode is active, the
surface always names three separate actors so a reader never mistakes one for
another.

<a name="source-packages-paperclip-runner-docs-capability-execution-modes--three-actors-always-separate"></a>

#### Three actors, always separate

| Actor | What it is in Capability | What it is **not** |
| --- | --- | --- |
| **Real Codex** | A real Codex app-server session driving the turn loop. The agent has no Paperclip skill; it sees only the semantic tools the scenario exposes. | Not a scripted stand-in, and not a Paperclip-aware agent. |
| **Real runnerd** | The real package-local `paperclip-runnerd` binary. It owns the Codex child process group and proxies newline-delimited JSON-RPC over stdio. | Not an in-process fake and not the production Paperclip runtime. |
| **Mock Paperclip** | The deterministic in-process `ControlPlanePort` adapter. It holds every issue, comment, document, interaction, approval, and audit record as mock state. | Not the Paperclip control plane, database, or API. No request leaves the process for a Paperclip service. |

The live surface renders a `Real Codex`, `Real runnerd`, and `Mock Paperclip`
marker at all times. Mock records carry an `MCK-` identifier prefix so a mock
issue is never confused with a real `PAP-` issue.

<a name="source-packages-paperclip-runner-docs-capability-execution-modes--two-agent-modes"></a>

#### Two agent modes

<a name="source-packages-paperclip-runner-docs-capability-execution-modes--scripted-deterministic--fake-mode"></a>

##### Scripted (deterministic) — fake mode

The scripted driver replays a recorded conversation over the same mock core.
It needs no provider credential, no runnerd process, and no network after
`pnpm install`. It is the mode used for:

- the 106-case conformance suite and its bounded parity report;
- the byte-stable screenshot matrix;
- replay of a recorded session.

Because it is fully deterministic, two runs of the same route produce
byte-identical output. **A scripted (`mode=fake`) artifact cannot satisfy a
live acceptance criterion** — it proves the contract, not a real provider turn.

<a name="source-packages-paperclip-runner-docs-capability-execution-modes--codex-bounded--live-mode"></a>

##### Codex (bounded) — live mode

Live mode starts a real `paperclip-runnerd` process and a real Codex
app-server session. The package server — never the browser — owns the Codex
process, the session, the tool loop, and provider authentication. The browser
receives no provider, runner, mock-control-plane, or real-control-plane
credential.

Live mode requires a locally authenticated Codex installation. When that relay
is not present, the UI keeps Codex disabled with a named reason and scripted
mode stays available. Live mode is the only mode eligible for the final
Revision 3/4 acceptance criteria that require a real provider turn.

<a name="source-packages-paperclip-runner-docs-capability-execution-modes--mode-independent-controls"></a>

#### Mode-independent controls

These behave the same in either mode because they operate on the mock core and
the runner session, not on the agent:

- **Reset** restores the original clean mock seed under new run/session
  authority and rotates or clears the old session authority. It does not
  affect another browser session's state.
- **Stop** cancels only the active turn and reaps the runnerd process group;
  the session and its transcript survive. Cleanup evidence shows no abandoned
  child process and no active session afterward.
- **Replay** reproduces a recorded canonical timeline. It is always scripted
  and always labelled as fake-derived, even inside a session that also ran a
  live turn.
- **Refresh / reconnect** restores the same durable session, pending
  interaction, transcript, and mock state. Reconnect starts a fresh runnerd and
  Codex app-server and resumes the persisted provider thread; the session does
  not restart because the browser reconnected.

<a name="source-packages-paperclip-runner-docs-capability-execution-modes--two-entry-points-one-live-mode"></a>

#### Two entry points, one live mode

Live mode is reachable from both primary surfaces:

- the preset scenario explorer, with `mode=live` on a chosen scenario;
- the [clean-room chat](#source-packages-paperclip-runner-docs-capability-clean-room-chat) at `#/chat`, which has no
  other mode. It starts blank on a freshly minted mock tenant, pins `mode=live`
  in the route, and reports a failure to start real Codex rather than falling
  back to a fixture or a recording.

<a name="source-packages-paperclip-runner-docs-capability-execution-modes--eligibility-summary"></a>

#### Eligibility summary

| Evidence | Eligible for |
| --- | --- |
| Scripted / `mode=fake` run | 106-case conformance, replay determinism, screenshot matrix, contract proofs |
| Live Codex run on the final build | Revision 3/4 final acceptance criteria that require a real provider turn |
| Revision 2 preview (build `da0d32d74a`, historical URL) | Historical comparison only — **not** eligible for final acceptance |

See the [live runnerd and Codex loop](#source-packages-paperclip-runner-docs-capability-live-runnerd-codex) reference
for the session API and verification commands behind each row above.

---

<a name="source-packages-paperclip-runner-docs-capability-issue-thread-ui"></a>

## Capability Paperclip-style issue-thread UI

来源 `packages/paperclip-runner/docs/capability-issue-thread-ui.md`

<a name="source-packages-paperclip-runner-docs-capability-issue-thread-ui--capability-paperclip-style-issue-thread-ui"></a>

### Capability Paperclip-style issue-thread UI

Capability renders the mock Paperclip issue as a native issue thread. A board user
reads the thread, answers typed interactions inline, and inspects the evidence
behind every mock mutation. The implementation follows the binding
[Capability issue-thread UX contract](design/REFERENCE.md#source-packages-paperclip-runner-docs-design-capability-issue-thread-ux-contract).

The same shell hosts a second primary path: the
[clean-room live chat](#source-packages-paperclip-runner-docs-capability-clean-room-chat) at `#/chat`, which starts a
blank thread on a freshly minted mock tenant instead of a preset scenario. It
reuses every surface described below — header, thread, composer, and Evidence
panel — and differs only in what the session is seeded with and in refusing any
non-live mode.

<a name="source-packages-paperclip-runner-docs-capability-issue-thread-ui--authority-boundary"></a>

#### Authority boundary

```text
browser  ->  package server  ->  CapabilityLiveSession  ->  paperclip-runnerd -> codex
             (projection)        CapabilitySemanticDispatcher -> ControlPlanePort mock
```

The browser holds no authority. It renders one shape,
`CapabilityIssueThreadSnapshot` (`src/issue-thread/types.ts`), and computes no
claim, policy decision, state diff, or parity verdict. Two producers emit that
shape:

- `capabilityIssueThreadFixture(slug)` — deterministic `fake` snapshots used by the
  screenshot matrix and the browser suite.
- `projectCapabilityIssueThread({ snapshot })` — the live projection. It runs in the
  package server and rearranges durable records only: the live session's
  transcript, evidence entries, semantic authorization records, and the
  serialized mock state.

The one browser-initiated mock mutation is an interaction response. It posts to
`POST /api/capability/ui/interaction`; `CapabilityLiveSession.resolveInteraction` stores
the typed response in the mock control plane **before** resuming the same Codex
thread, so the card only leaves `submitting` on server acknowledgement.

No provider, runner, or control-plane credential reaches the page. Redacted
fields render as `••• redacted` with the redaction rule name, mock issues use
the reserved `MCK-` prefix, and no real Paperclip URL is ever rendered.

<a name="source-packages-paperclip-runner-docs-capability-issue-thread-ui--what-the-browser-is-allowed-to-see"></a>

#### What the browser is allowed to see

The projection is an internal shape. What ships is the published DTO,
`toCapabilityPublicThreadView` (`src/issue-thread/public-view.ts`), which copies the
view field by field — so a field added to the projection, or to any record it
passes through, cannot reach a browser until it is listed there. Every response
path uses it: interim stream frames, the settled payload, and reconnect or
replay replies alike.

Three narrowings stack, so no single omission opens a disclosure path:

1. **At record time.** `redactCapabilityEvidenceData`
   (`src/live/evidence-redaction.ts`) is the only way an evidence entry enters
   a live session. Provider notifications are reduced to a coarse category,
   provider diagnostics to the fact that one occurred, tool arguments to the
   catalog-declared field names they used, and tool results to the outcome,
   revisions, and mock entity refs the UI resolves into cards. Provider thread
   and session identity, model and token metadata, and raw tool payloads are
   never retained, so no later reader, frame, or log can republish them.
2. **In the projection.** `Runner & events` details are composed from the
   redacted record rather than stringified from it, and `Calls & results` names
   the operation and its field count instead of echoing arguments.
3. **In the DTO.** Provider-authored turn and call identifiers are replaced by
   in-view aliases (`turn-1`, `call-1`) that stay consistent across anchors,
   evidence refs, and successive frames of one turn, and any value the caller
   declares withheld is scrubbed from the encoded result.

A streamed turn that fails answers with a code and fixed operator copy; the
underlying message stays server side, because provider text can quote prompts
and paths.

<a name="source-packages-paperclip-runner-docs-capability-issue-thread-ui--session-capability"></a>

#### Session capability

Every session-scoped route is bound to a per-browser capability. The server
mints one on session creation, stores only its SHA-256 with the session record,
sets it as an `HttpOnly; SameSite=Strict` cookie, and compares it in constant
time on every read and mutation — message, reconnect, interaction, stop, reset,
and new chat. A valid session id presented without its capability is answered
`404`, exactly like an id that never existed, so an unauthorized caller cannot
tell a live session from a dead one.

Rotation belongs to the actions that start something new — `New chat`, a scenario
POST, reset. Each revokes the caller's existing bindings before issuing the
replacement cookie. Reopening a page whose stored id is simply gone mints a
session under the capability the browser already holds instead, because rotating
there would make two tabs of one surface revoke each other on every load while
protecting nothing: one browser is one principal, and cross-browser denial rests
on the binding rather than on how often the value changes.

The two surfaces use separate cookie names (`paperclip_capability_issue`,
`paperclip_capability_chat`) because they are separate pages of one origin: a single
name would make opening the explorer revoke the clean room. A script that drives
these routes has to behave like one browser — `scripts/capability-cookie-jar.mjs` is
what the smoke scripts use for that.

<a name="source-packages-paperclip-runner-docs-capability-issue-thread-ui--surfaces"></a>

#### Surfaces

- **Header** — three identity chips (`Real Codex` / `Fake agent` / `Replay`,
  `Real runnerd` / `In-process runner`, and `Mock Paperclip` in every mode),
  status, priority, run state, and the Scenario/Replay/Reset/Stop controls.
  `data-session-mode` carries the mode as data, never as styling.
- **Thread** — turn groups binding the contract's T1–T11 item types: user
  messages, model prose, durable progress comments marked
  `Recorded to mock thread`, collapsed tool strips, interaction cards, document
  revision cards, deliverables, delegation cards, terminal dispositions, typed
  denials, and muted system notices.
- **Composer** — six mutually exclusive states behind `data-composer-state`:
  `ready`, `sending`, `streaming` (input stays editable to steer; Stop is
  primary), `waiting`, `reconnecting`, and `disabled`. Drafts survive refresh.
- **Evidence panel** — eight accordion sections in fixed order: Tools exposed,
  Calls & results, Authorization, Control plane, Runner & events, State diff,
  Traceability, Parity. The Tools section groups `Agent tool — always`,
  `Agent tool — granted` (with its grant), and a separated
  `Control plane (not exposed to the agent)` list, because what the model
  *cannot* call is first-class evidence. Every strip, denial, and card deep-links
  into the matching record, and each record links back to its thread anchor.
  Live sessions additionally put a six-tab DevTools inspector above these
  sections: revision timeline, complete browser-safe company state, structural
  diff, protocol records, runtime, and authority. The inspector can pause live
  following, export redacted JSON, and fork a retained revision.

The panel is collapsed by default and resizable between 320px and 640px with a
keyboard-operable splitter. Below 1100px it becomes an overlay sheet that
Escape dismisses; below 768px the page switches to a `Thread` / `Evidence`
segmented control, with Stop kept outside the `⋯` menu while a turn is active.
Closing the panel by either route hands focus back to the visible control that
owns it.

- **Replay strip** — in `mode=replay` a progress strip pins under the header
  with `Step back`, `Next turn`, and `Play all`. `?at=<ordinal>` is the single
  source of truth for the parked ordinal, so the three controls and the deep
  link all move the same value; `Play all` advances one ordinal every 800 ms
  and parks itself at the end of the recording.

<a name="source-packages-paperclip-runner-docs-capability-issue-thread-ui--routes"></a>

#### Routes

```text
#/issue/<fixtureProfile>?shot=<slug>&panel=<section>&rec=<id>&at=<ordinal>&seg=thread|evidence&mode=live
```

- `shot` seeds one of the twelve deterministic `fake` states.
- `mode=live` opts into the package session server; the default is `fake`.
- `capture=1` freezes animation, caret, and smooth scrolling for screenshots.
- The root element sets `data-thread-state="settled"` once hydration, fixture
  load, and auto-scroll finish. Tooling waits for that attribute, never a
  timeout.

<a name="source-packages-paperclip-runner-docs-capability-issue-thread-ui--commands"></a>

#### Commands

```sh
# Deterministic fake-mode app (no provider process)
pnpm --filter @paperclipai/paperclip-runner console:issue-thread

# Focused browser suite, including the axe gate on all 12 slugs × 2 viewports
pnpm --filter @paperclipai/paperclip-runner test:browser:scenarios

# View-model and live-projection unit tests
pnpm --filter @paperclipai/paperclip-runner exec vitest run src/issue-thread

# Screenshot matrix (12 slugs × 2 viewports) and its byte-stability check
# Recorded evidence generation is deferred from this release.
pnpm --filter @paperclipai/paperclip-runner check:capability:ui

# Real runnerd + real Codex through the same HTTP routes the browser uses
pnpm --filter @paperclipai/paperclip-runner smoke:capability:ui
# Recorded evidence generation is deferred from this release.
```

Hosts without the Playwright chromium system libraries can either run
`pnpm --filter @paperclipai/paperclip-runner verify:rootless` or set
`PAPERCLIP_RUNNER_CHROMIUM_PATH` to a preinstalled Chromium.

The committed PNGs are pinned to the Chromium build listed in
`.paperclip-local/evidence/capability/ui/index.md`, so `check:capability:ui` needs that same
browser. Point `PAPERCLIP_RUNNER_CHROMIUM_PATH` at the recorded browser before
comparing — and when that path is the agent-browser wrapper, also set
`PAPERCLIP_CHROMIUM_BIN` to the exact binary, because the wrapper otherwise
picks the newest installed Playwright Chromium. The issue-thread bundle
self-hosts its Latin Inter and DejaVu Sans Mono WOFF2 faces plus tiny status-glyph
subsets, so host fontconfig directories do not participate in capture. The recorder probes the
package-specific bundled families and refuses to record or compare when either
face is absent or fails to load; the drift report prints the Chromium version
and bundled-font probe it recorded with.

<a name="source-packages-paperclip-runner-docs-capability-issue-thread-ui--accessibility"></a>

#### Accessibility

The suite enforces the contract's blocking gate: axe reports zero serious or
critical WCAG 2.1 A/AA violations on every screenshot route at both viewports.
Structure is one `h1`, `header`/`main`/`complementary` landmarks, a `form`
composer, `section` interaction cards labelled by their prompt, and tool strips
as disclosure buttons with `aria-expanded`. Every state chip pairs color with a
glyph and text, all actionable controls clear 44×44 CSS px on mobile, and
`prefers-reduced-motion` disables the pulse dot, banner slide, and smooth
scrolling.

Focus management (§9.2) is covered by named regressions in the browser suite:

- Opening Evidence moves focus to its heading; closing it — with the `Close`
  button or with Escape on the overlay sheet — returns focus to the toggle.
- Resolving an interaction card moves focus to the card's state chip. The
  controls the user just operated unmount on resolve, so without this the
  keyboard caret drops to `body` at the moment the card changes.
- The `waiting` composer's anchor moves focus to the pending card's first
  control.

<a name="source-packages-paperclip-runner-docs-capability-issue-thread-ui--contract-deviations"></a>

#### Contract deviations

One deviation is recorded against the Capability contract:

- **§5 expired-family dimming.** The contract asks for a 60% opacity body on
  `stale_target` and the other expired outcomes. A literal opacity drops that
  card's text to ~3.2:1 and fails the blocking axe gate in §9.7. The dim is
  implemented as a recessed surface plus muted text that still clears 4.5:1.

<a name="source-packages-paperclip-runner-docs-capability-issue-thread-ui--determinism-notes"></a>

#### Determinism notes

Fake-mode fixtures render from authored data with a fixed clock, so two captures
of a slug from a clean checkout are byte-identical. Live sessions are not
byte-stable — a real model writes their prose — so live evidence lives in
`.paperclip-local/evidence/capability/ui-live/` and is excluded from the determinism gate.
Durable comments in live mode carry the mock control plane's own deterministic
clock rather than wall time, because that is the timestamp on the mock record.

---

<a name="source-packages-paperclip-runner-docs-capability-live-runnerd-codex"></a>

## Capability live runnerd and Codex loop

来源 `packages/paperclip-runner/docs/capability-live-runnerd-codex.md`

<a name="source-packages-paperclip-runner-docs-capability-live-runnerd-codex--capability-live-runnerd-and-codex-loop"></a>

### Capability live runnerd and Codex loop

> **Reference lab, not the production sandbox topology.** This API remains the
> runner-lab/session implementation used by UI and recovery tests. Production
> sandbox execution and live protocol evals use the Rust-owned bridge described
> in [the runner architecture](architecture.md): external control plane → PRP → one Rust `paperclip-runnerd` → provider. The TypeScript dispatcher below does not run in the sandbox.

Capability binds the provider-neutral semantic catalog to a real package-local
`paperclip-runnerd` process and a real Codex app-server session. Paperclip data
remains deterministic mock state behind `ControlPlanePort`; no request reaches
the Paperclip API.

<a name="source-packages-paperclip-runner-docs-capability-live-runnerd-codex--process-and-authority-boundary"></a>

#### Process and authority boundary

The process chain is:

```text
CapabilityLiveSession -> paperclip-runnerd -> codex app-server
                  -> CapabilitySemanticDispatcher -> ControlPlanePort mock
```

`paperclip-runnerd` owns the Codex child and proxies newline-delimited JSON-RPC
over stdio. The transport starts a dedicated Unix process group. Normal close,
stop/reset cleanup, and fatal protocol errors terminate that group with a
bounded TERM/KILL sequence so a Codex child is not abandoned.

Only the allowlisted Codex host environment is copied. `PAPERCLIP_*` variables,
provider credentials other than Codex's server-side home, and credentialed
proxy URLs are not passed to runnerd or Codex. Model-issued commands still use
the separate skillless, network-disabled workspace permission profile.

<a name="source-packages-paperclip-runner-docs-capability-live-runnerd-codex--stable-session-api"></a>

#### Stable session API

Production workers import the live entrypoint and bind a durable store to the
attempt's immutable authority tuple:

```ts
import {
  CapabilityLiveSessionService,
  DurableCapabilityLiveSessionStore,
} from "@paperclipai/paperclip-runner/live";

const binding = { sessionId, runId, companyId, actorId, taskId };
const store = new DurableCapabilityLiveSessionStore({ directory, binding });
const service = new CapabilityLiveSessionService({ store });
const session = await service.create({ ...binding, attemptId, workingDirectory });
const turn = await session.sendMessage("Read the mock task and report progress.");
await session.interrupt(); // only when a turn is active
await service.stop(session.id);
```

After a worker terminates, a new worker must construct a new service and use the
production resume entrypoint. It must not call `create` again:

```ts
const resumed = await new CapabilityLiveSessionService({ store }).resume({
  sessionId,
  attemptId: resumeAttemptId,
  resumeOf: killedAttemptId,
});
await resumed.reconcileActiveTurn();
```

`resume` first commits the killed attempt as `terminated` and the successor as
`running`. Only then does it start runnerd, read the checkpointed provider
thread, and resume that exact thread. A missing or corrupt checkpoint, authority
binding mismatch, attempt-lineage mismatch, or provider thread/session drift
fails closed. The killed attempt and its usage remain immutable.

The handoff surface for later tracks is:

- `create(input)` starts runnerd, Codex, one mock run, and one dynamic-tool thread.
- `sendMessage(text)` supports repeated turns on the same provider thread.
- `pendingInteractions()` and `resolveInteraction(input)` preserve typed human
  interactions and return their results to that same thread.
- `reconnect(sessionId)` closes the old process group, starts a fresh runnerd and
  Codex app-server, then reads and resumes the persisted provider thread.
- `restore(sessionId)` recreates mock state, transcript, authority, authorization
  records, pending interactions, and the provider thread from a stored snapshot.
- `resume({ sessionId, attemptId, resumeOf })` is the cross-worker production
  path and records distinct linked attempts before provider recovery.
- `recordUsage(receipt)` durably commits an attempt-bound, exactly-once provider
  response receipt before the caller acknowledges that response. Reusing a
  receipt with different contents fails closed.
- `reconcileActiveTurn()` interrupts and records the terminal fact for a turn
  that was active in the checkpoint when its worker terminated.
- `interrupt(reason)` cancels only the active turn and retains session authority.
- `service.stop(sessionId)` clears authority and reaps the process group;
  `reset` also deletes the old snapshot and restores the original clean mock
  seed under new run/session authority.

`DurableCapabilityLiveSessionStore` writes a checksummed, revisioned checkpoint
with atomic rename plus file and directory fsync. It persists provider identity,
mock state and semantic idempotency receipts, attempt lineage, active and
terminal turn facts, and the usage ledger. The included in-memory store remains
limited to tests and single-process consumers.

Every snapshot includes bounded transcript/evidence, serialized mock state,
semantic authorization records, runner/Codex PIDs and exit state, and explicit
network evidence. Tool calls are admitted only when their thread and turn match
the active Codex turn. Their typed `CapabilitySemanticToolResult` is serialized into
the app-server response, allowing Codex to use the resulting state revision in
its next response.

<a name="source-packages-paperclip-runner-docs-capability-live-runnerd-codex--verification"></a>

#### Verification

Run the deterministic contract suite:

```sh
pnpm --filter @paperclipai/paperclip-runner test:scenarios
```

Run a real runnerd and Codex app-server smoke:

```sh
pnpm --filter @paperclipai/paperclip-runner trace:live-runner -- --json
```

The smoke requires an authenticated local Codex installation. It checks a real
semantic tool mutation, typed-result response, same-thread second turn, process
ownership/cleanup, cleared authority, and zero Paperclip network/child-env
exposure.

---

<a name="source-packages-paperclip-runner-docs-capability-mock-control-plane-port"></a>

## Capability Mock ControlPlanePort

来源 `packages/paperclip-runner/docs/capability-mock-control-plane-port.md`

<a name="source-packages-paperclip-runner-docs-capability-mock-control-plane-port--capability-mock-controlplaneport"></a>

### Capability Mock ControlPlanePort

`CapabilityMockControlPlaneAdapter` is a deterministic, serializable, in-memory
model of Paperclip's control-plane **semantics** — not its transport. It imports
no server route, service, database, or provider binding, and it holds no
credential.

Sources: `src/mock-core/capability-mock-control-plane-adapter.ts`,
`src/mock-core/capability-control-plane-types.ts`. Shared contract:
`src/conformance/control-plane-port.ts`.

<a name="source-packages-paperclip-runner-docs-capability-mock-control-plane-port--entity-domains"></a>

#### Entity domains

The adapter models ten renderable entity domains, which are exactly the domains
the [scenario explorer](#source-packages-paperclip-runner-docs-capability-scenario-explorer) diffs:

`tasks`, `comments`, `documents`, `interactions`, `approvals`, `artifacts`
(artifacts and work products), `blockers`, `workspace` (workspace services),
`budget`, and `run`.

The fixture state also carries supporting records — company, actors, wakes,
audit, decisions, idempotency, faults, counters, and a fixture clock — that back
behavior but are not diff domains.

<a name="source-packages-paperclip-runner-docs-capability-mock-control-plane-port--operations"></a>

#### Operations

- **Lifecycle:** `start()` / `stop()` only change local object state.
- **Runs:** `openRun()` / `openFixtureRun()` return a run context with atomic
  checkout; `context(runId)` reads it back.
- **Events:** `appendEvent()` accepts both canonical PRP events and native run
  events with deduplication, replay-conflict detection, and contiguous-sequence
  tracking; `replayEvents()` replays from an exclusive cursor.
- **Commands:** `applyCommand(envelope)` executes a semantic command with
  idempotency and an optimistic `expectedRevision`.
- **Sessions:** `loadSessionCheckpoint()` / `checkpointSession()`.
- **Terminal:** `completeRun()` reconciles a terminal disposition — `done`,
  `blocked`, `needs_review`, or `yielded` — and fans out blocker wakes.
- **Introspection:** `snapshot()`, `decisionRecords()`, `serialize()`, and
  static `restore()`.

The eighteen semantic command kinds (`report_progress`, `write_document`,
`request_human_input`, `resolve_human_input`, `register_deliverable`,
`set_dependencies`, `create_task`, `request_approval`, `decide_approval`,
`comment_on_approval`, `control_workspace_service`, `record_budget_usage`,
`finish_task`, `block_task`, `request_review`, `release_task`, `schedule_wake`)
are the mock side of the [semantic tool catalog](capability-semantic-tools.md).

<a name="source-packages-paperclip-runner-docs-capability-mock-control-plane-port--determinism"></a>

#### Determinism

- **Fixture clock.** Every timestamp derives from `clock.epochMs + tick*1000`
  and the tick increments on each read. The default epoch is
  `2026-08-09T00:00:00Z`. There is no RNG anywhere.
- **Deterministic IDs.** Every generated ID is `fixture-<kind>-<nnnn>` from a
  monotonic per-kind counter.
- **Immutability.** Inputs and outputs are `structuredClone`d and every returned
  value is deep-frozen. Canonical JSON with sorted keys backs every dedupe and
  replay comparison.
- **Serializable.** `serialize()` / `restore()` round-trip under the schema tag
  `paperclip.capability.mock-state.v1`.
- **Scripted faults.** A fault rule injects a bounded number of
  `retryable_error` or `lost_ack` effects; a lost-ack command commits once and
  returns its stored result on retry.

<a name="source-packages-paperclip-runner-docs-capability-mock-control-plane-port--boundary"></a>

#### Boundary

The adapter is a pure state machine: no network, no database, no provider SDK,
no credentials. Secrets appearing in wake payloads are redacted against
`/authorization|credential|api.?key|secret|token/i`; the adapter test seeds
`apiKey` and `Bearer` values and asserts they never surface. See
[authorization and exposure](#source-packages-paperclip-runner-docs-capability-authorization-and-exposure).

<a name="source-packages-paperclip-runner-docs-capability-mock-control-plane-port--shared-conformance"></a>

#### Shared conformance

The adapter satisfies the same `runControlPlanePortConformance` contract used by
earlier phases: it rejects open-binding violations, recovers from source gaps,
treats duplicates idempotently, and rejects event-id, sequence, replay-binding,
and result mutations (failing closed with `native_event_replay_conflict`).

<a name="source-packages-paperclip-runner-docs-capability-mock-control-plane-port--running-the-tests"></a>

#### Running the tests

```sh
pnpm --filter @paperclipai/paperclip-runner exec vitest run \
  src/conformance/control-plane-port.test.ts \
  src/mock-core/capability-mock-control-plane-adapter.test.ts
```

Nine tests, no npm alias of their own — they also run inside
`pnpm --filter @paperclipai/paperclip-runner test`.

<a name="source-packages-paperclip-runner-docs-capability-mock-control-plane-port--related"></a>

#### Related

- [Semantic tool catalog](capability-semantic-tools.md)
- [Authorization and exposure](#source-packages-paperclip-runner-docs-capability-authorization-and-exposure)
- [Future binding boundary](capability-future-binding-boundary.md)

---

<a name="source-packages-paperclip-runner-docs-capability-scenario-explorer"></a>

## Capability Browser Scenario Explorer

来源 `packages/paperclip-runner/docs/capability-scenario-explorer.md`

<a name="source-packages-paperclip-runner-docs-capability-scenario-explorer--capability-browser-scenario-explorer"></a>

### Capability Browser Scenario Explorer

The scenario explorer is a read-only browser surface over all 106 conformance
cases. It runs each scenario in the page against the
[mock control plane](#source-packages-paperclip-runner-docs-capability-mock-control-plane-port) through the
[semantic tool runtime](capability-semantic-tools.md) and renders the resulting
run artifact. It never re-judges parity, never leaves its own origin, and holds
no credential.

Sources: `src/scenarios/` (scenario index, runner, parity, state diff) and
`examples/scenario-explorer/`. Interaction contract:
[Capability scenario explorer UX](design/capability-scenario-explorer-ux.md).

<a name="source-packages-paperclip-runner-docs-capability-scenario-explorer--the-run-artifact"></a>

#### The run artifact

Running a scenario produces one immutable artifact carrying:

- **Tool exposure** — which semantic tools were available, and for optional
  tools, the grant that unlocked each one.
- **Control-plane actions** — control-plane-owned steps (for example checkout),
  each labelled "no agent tool exists for this."
- **Authorization records** — allow and typed-deny decisions; a denial carries
  the missing claim and no protected task data.
- **State diff** — an immutable diff over the ten entity domains, with unchanged
  domains collapsed.
- **Parity verdict** — the runtime's own verdict, plus Capability's per-case
  result carried through in a separately labelled block. The explorer displays
  these; it does not recompute them.

<a name="source-packages-paperclip-runner-docs-capability-scenario-explorer--read-only-and-frozen-sdk"></a>

#### Read-only and frozen SDK

The explorer imports the frozen **0.1.2** public SDK through the package-local
alias `@paperclip-runner-local/capability`, which is deliberately not the published
package name. It adds no SDK export and changes no published surface. Fake mode
runs entirely in the page against checked-in fixtures and renders fixture time
only, so two loads of the same route produce identical settled DOM.

<a name="source-packages-paperclip-runner-docs-capability-scenario-explorer--what-the-explorer-shows"></a>

#### What the explorer shows

- **Home** — 16 group facets whose counts sum to 106, corpus stats, and example
  deep links.
- **Picker** — a listbox with live filter chips, disabled zero-count values, and
  a clear-filters control.
- **Transcript** — both channels (agent-visible and control-plane).
- **Inspector** — four tabs: context (exposure and grants), authorization
  (allow/deny), state diff, and traceability.

<a name="source-packages-paperclip-runner-docs-capability-scenario-explorer--boundary"></a>

#### Boundary

- No network request leaves the explorer's own origin.
- `localStorage` holds no run artifact, grant, or fixture payload.
- Codex mode is a disabled option with a stated reason; wiring it to the SDK
  relay is deferred, and the browser holds no provider credential either way.
- Secrets are redacted before display; redaction chips name the rule and never
  the value. See [authorization and exposure](#source-packages-paperclip-runner-docs-capability-authorization-and-exposure).

<a name="source-packages-paperclip-runner-docs-capability-scenario-explorer--accessibility"></a>

#### Accessibility

The 7F browser suite asserts: listbox arrow-key navigation with
`aria-activedescendant`, WAI-ARIA tab arrow-key activation with exactly one
tablist, every interactive control named, a polite live region announcing the
settled verdict, three landmarks, a single `h1`, and — at 390px — one segment at
a time with zero horizontal overflow.

<a name="source-packages-paperclip-runner-docs-capability-scenario-explorer--running-it"></a>

#### Running it

```sh
# Open the explorer on 127.0.0.1:4183.
pnpm --filter @paperclipai/paperclip-runner demo:scenarios

# Scenario runtime, explorer components, and route determinism (49 tests).
pnpm --filter @paperclipai/paperclip-runner test:scenarios

# Browser IA, determinism, evidence routes, boundary, a11y, responsive (25).
pnpm --filter @paperclipai/paperclip-runner test:browser:scenarios

# Deterministic 24-image acceptance set (12 routes x 2 viewports).
# Recorded evidence generation is deferred from this release.
```

<a name="source-packages-paperclip-runner-docs-capability-scenario-explorer--related"></a>

#### Related

- [Eval conformance](#source-packages-paperclip-runner-docs-capability-eval-conformance)
- [Verification commands](#source-packages-paperclip-runner-docs-capability-verification-commands)

---

<a name="source-packages-paperclip-runner-docs-capability-semantic-catalog"></a>

## Capability semantic catalog and authorization

来源 `packages/paperclip-runner/docs/capability-semantic-catalog.md`

<a name="source-packages-paperclip-runner-docs-capability-semantic-catalog--capability-semantic-catalog-and-authorization"></a>

### Capability semantic catalog and authorization

Capability adds a transport-neutral tool boundary over the deterministic mock
`ControlPlanePort`. It does not contain Paperclip REST routes, authentication
headers, credentials, ACPX code, or a real control-plane binding.

<a name="source-packages-paperclip-runner-docs-capability-semantic-catalog--public-boundary"></a>

#### Public boundary

Import the catalog, policy, dispatcher, and binding helpers from the package
root:

```ts
import {
  CapabilitySemanticDispatcher,
  createCapabilityProviderNeutralBinding,
} from "@paperclipai/paperclip-runner";

const dispatcher = new CapabilitySemanticDispatcher(mockPort, {
  scenario: {
    id: "dependency-manager",
    claims: ["dependencies:write"],
  },
  explicitClaims: ["dependencies:write"],
});

const exposed = dispatcher.listTools(runId);
const result = await dispatcher.dispatch({
  runId,
  callId: "tool-call-1",
  operationId: "set_dependencies",
  input: {
    idempotencyKey: "dependency-change-1",
    blockedByTaskIds: ["task-2"],
  },
});
```

`createCapabilityProviderNeutralBinding("fake")` and
`createCapabilityProviderNeutralBinding("live_codex")` return identical contract
arrays. Only the binding label differs. Track 7E can translate those definitions
to Codex tool definitions and pass calls to the dispatcher without changing
operation IDs, schemas, claims, or result shapes.

<a name="source-packages-paperclip-runner-docs-capability-semantic-catalog--authorization-order"></a>

#### Authorization order

Exposure and invocation both evaluate the actor, active-task ownership and
mode, scenario allow/deny rules, role restrictions, run claims, and explicit
claims. Optional operations require their descriptor claim to be present in the
intersection authorized for the run. The dispatcher repeats the evaluation
immediately before every mock read or command; a tool that was exposed earlier
can still be denied after a claim or ownership change.

Unauthorized optional tools are absent from `listTools`. Direct calls receive a
`paperclip.semantic-denial.v1` result. The mock command boundary independently
checks command claims and task ownership, so bypassing catalog exposure does not
bypass authorization.

The generic API escape hatch is an optional `skill_test` descriptor and is
disabled by default. When a scenario and explicit claim enable it, only two
read-only package-local paths are accepted: `/mock/state/revision` and
`/mock/task`.

<a name="source-packages-paperclip-runner-docs-capability-semantic-catalog--protected-data"></a>

#### Protected data

Tool schemas contain no credential fields. Inputs containing protected keys or
credential-shaped values are rejected before mutation. Read results, denials,
and immutable semantic authorization records pass through the same recursive
redactor. Mock actor discovery also omits capability and budget internals.

Generate and verify the checked-in contracts with:

```sh
pnpm --dir packages/paperclip-runner generate:semantic-contracts
pnpm --dir packages/paperclip-runner check:semantic-contracts
```

The generated contract is
`generated/capability/semantic-tool-contracts.json`. Capability traceability remains
under `generated/capability/` and is checked with `check:capability-contract`.

---

<a name="source-packages-paperclip-runner-docs-capability-verification-commands"></a>

## Capability Verification Commands

来源 `packages/paperclip-runner/docs/capability-verification-commands.md`

<a name="source-packages-paperclip-runner-docs-capability-verification-commands--capability-verification-commands"></a>

### Capability Verification Commands

Every command here runs from the repository root, is offline and deterministic,
starts no Paperclip service, and holds no credential. All are prefixed
`pnpm --filter @paperclipai/paperclip-runner`.

| Surface | Command | Expected result |
| --- | --- | --- |
| Capability contract completeness and drift | `check:capability-inventory` | `Capability inventory completeness and generated-output checks passed.` |
| Contract validator negatives | `test:capability-inventory` | 4 tests pass |
| Mock control plane + shared port | `exec vitest run src/conformance/control-plane-port.test.ts src/mock-core/capability-mock-control-plane-adapter.test.ts` | 9 tests pass |
| Semantic tools + authorization/redaction | `exec vitest run src/tools/capability-semantic-tools.test.ts` | 9 tests pass |
| 106-case conformance | `test:capability-evals` | 1 file (all 106 cases) passes |
| Fake-agent matrix + bounded Codex + parity report | `report:capability-evals` | `Capability eval conformance passed: 106 cases across 16 groups.` |
| Scenario runtime + explorer + clean room + routes | `test:scenarios` | 159 tests pass |
| Browser IA, accessibility, determinism, boundary | `test:browser:scenarios` | Playwright suites pass (60 in the issue-thread/clean-room suite) |
| Screenshot acceptance set | deferred recorded-evidence campaign | 24 deterministic images |
| Documentation links | `docs:validate` | all local links resolve |

<a name="source-packages-paperclip-runner-docs-capability-verification-commands--live-commands-not-offline"></a>

#### Live commands (not offline)

The clean-room chat has no fake or replay path, so its end-to-end proof needs a
Rust toolchain and a locally authenticated Codex. These are the only Capability
commands that start a provider.

| Surface | Command | Expected result |
| --- | --- | --- |
| Real Codex through real runnerd on a fresh mock tenant | `smoke:capability:cleanroom` | every assertion `true`; two `MCK-` identifiers, one per chat |
| Preset issue thread against real Codex | `smoke:capability:ui` | every assertion `true` |
| Clean-room screenshots | deferred recorded-evidence campaign | 7 images; intentionally not byte-stable |

<a name="source-packages-paperclip-runner-docs-capability-verification-commands--notes"></a>

#### Notes

- **No Rust toolchain is needed** for any Capability command. The full
  `verify` target still builds the Rust workspace, but nothing above does.
- **Determinism.** Fake-mode runs render fixture time only, so repeat runs and
  repeat screenshots are byte-identical.
- **The parity report is generated on demand.** `report:capability-evals` writes
  `.paperclip-local/evidence/capability/eval-parity-report.{json,md}`, which are not
  committed or scanned by `docs:validate`.
- **Browser libraries.** On minimal or rootless hosts, extract Playwright's
  browser libraries first; the package's `verify:rootless` target shows the
  pattern.

<a name="source-packages-paperclip-runner-docs-capability-verification-commands--related"></a>

#### Related

- [Clean-start tutorial](tutorials/REFERENCE.md#source-packages-paperclip-runner-docs-tutorials-capability-scenario-explorer)
- [Eval conformance](#source-packages-paperclip-runner-docs-capability-eval-conformance)
- [Scenario explorer](#source-packages-paperclip-runner-docs-capability-scenario-explorer)
- [Clean-room live chat](#source-packages-paperclip-runner-docs-capability-clean-room-chat)
