# Plans cited by the research snapshot · 5

[第 1 部分](PLANS.md) · [第 2 部分](PLANS-2.md) · [第 3 部分](PLANS-3.md) · [第 4 部分](PLANS-4.md) · **第 5 部分** · [第 6 部分](PLANS-6.md)

本页保留上游快照的资料。Demo 当前只提供 Claude 与 Codex 的独立代理入口。

- [Cursor Cloud on native Paperclip Runner — 2026-10-28](#source-doc-plans-2026-10-28-cursor-cloud-native-runner)
- [Kimi Code native Runner integration — 2026-10-28](#source-doc-plans-2026-10-28-kimi-code-runner-integration)
- [Antigravity setup and two-turn file journey](#source-doc-plans-2026-10-29-antigravity-journey-to-eval)
- [Zero-downtime web deployments](#source-doc-plans-2026-10-31-zero-downtime-web-deploys)
- [Control-plane restart chaos loop: make tasks survive server restarts](#source-doc-plans-2026-11-06-control-plane-restart-chaos)
- [Durable ownership and reconciliation for restart safety](#source-doc-plans-2026-11-07-durable-ownership-and-reconciliation)

<a name="source-doc-plans-2026-10-28-cursor-cloud-native-runner"></a>

## Cursor Cloud on native Paperclip Runner — 2026-10-28

来源 `doc/plans/2026-10-28-cursor-cloud-native-runner.md`

<a name="source-doc-plans-2026-10-28-cursor-cloud-native-runner--cursor-cloud-on-native-paperclip-runner--2026-10-28"></a>

### Cursor Cloud on native Paperclip Runner — 2026-10-28

Owner: the lead integration agent in this task; delegated owners cover the Cloud
API client and this research/acceptance record. The lead owns integration,
qualification, review, and the final handoff.

Original source baseline: `25f1070fbdabd96b26cdf199e624a77905f3ca37`.
Current qualification checkout branch: `codex/cursor-cloud-qualified-base`.
Target: a reviewable PR with experimental, local-first native Runner support.
Merge, package publication, production rollout, and automatic conversion of
existing agents are separate actions, not completed or implied by this record.

Current delivery: [Runner core PR #18068](https://github.com/paperclipai/paperclip/pull/18068)
and dependent [product PR #18069](https://github.com/paperclipai/paperclip/pull/18069).
Neither PR is merged. Product PR #18069's Verification section owns the latest
candidate, check status and final acceptance decision.

<a name="source-doc-plans-2026-10-28-cursor-cloud-native-runner--hosted-placement-correction--2026-10-30"></a>

#### Hosted placement correction — 2026-10-30

Native Cursor Cloud uses a provider API controller. Cursor hosts the model and
commands; Paperclip runs only its qualified API client and bounded private artifact
stager. This placement has no Paperclip Computer, lease, task checkout or host
provisioning command. It is derived from the validated native Cursor profile and
persisted with the admitted run; recovery retains that backend and placement.
Earlier Cursor profiles retain their admitted workspace binding as identity;
recovery does not reopen that workspace or allocate a Computer. Known backend
and driver contradictions fail closed, while historical missing driver values
remain recoverable.
The generic managed-sandbox-only policy and local Computer denial stay intact.
Kubernetes-only execution remains unsupported in save, Test, inventory and run
admission. An unavailable Computer does not advertise local Legacy execution.
Legacy direct agents retain their existing selection and execution behavior.

Ordinary native setup clears the Computer binding and explains Cursor's hosted
environment. Save/reopen and Test use the same account/configuration contract as
run admission. The Cloud front door must pass the exact authenticated native-run
callback to the tenant; Core still enforces live run authority and per-turn scope.

The ordinary Cloud card is available only with native rollout and a qualified
controller. A server-held new setup draft can use that managed API default before
model selection. It keeps its setup hold and does not inherit another harness's
model or permissions. Unsaved automatic Test uses the advertised native default;
saved Legacy agents still require an explicit conversion.

This correction requires fresh hosted acceptance on its final image. Local and
synthetic checks do not qualify that deployed journey or erase prior failures.

<a name="source-doc-plans-2026-10-28-cursor-cloud-native-runner--review-correction-checkpoint--2026-10-29-2025-utc"></a>

#### Review correction checkpoint — 2026-10-29 20:25 UTC

All six original acceptance gates have passed on their recorded candidates;
these results do not establish a pass for subsequent runtime changes.

| Gate | Retained live evidence |
| --- | --- |
| C1 Ordinary setup | Fresh Advanced → Paperclip Runner setup, saved reload and real catalog Test on `27172d6ee899`; saved trial retested on `3f4d92f3751e` |
| C2 Task and C6 artifact | `cursor-cloud-local-20261028-artifact-sonnet-2`, source `b18b743cd45d`, eight strict matchers and exact registered/downloaded bytes; owned remote cleanup confirmed |
| C3 Continuation and C5 replay | `cursor-cloud-local-20261029-followup-sonnet-11`, source `7591c52a8c32`, two runs on one owned Agent, one answered question, one injected stream cut and matching-cursor reconnect, unique ordered events, settled receipts and owned cleanup |
| C4 Active Stop | `cursor-cloud-local-20261029-stop-sonnet-3`, source `27172d6ee899`, independently observed foreground command, ordinary UI Stop, terminal cancellation, 15-second quiet window, zero accounting debt and owned cleanup |

The original failed Stop attempts remain failed: Stop-1 lacked the required
standard final API/screenshot package, and Stop-2 did not complete its observation
window after a status-read timeout. Stop-3 does not establish Stop-2's cause.

Final review corrections cover semantic planning, bounded status-read recovery,
atomic artifact staging and checkpoint acquisition. The planning repair retains
the pinned Paperclip context and tool restrictions while using the Cloud default
harness. Its two separate rejection gates have RED/GREEN proof; 2,390 affected
tests and Core typecheck pass, with an additional real-Rust/private-facade Plan
control. The Cloud driver, checkpoint and artifact suites pass 45, 38 and 15
controls respectively. Completed Product E2E support checks pass 4,905 tests
(two skipped) plus 137 source-contract tests. These are controlled results.

The explicit Cloud suite now also registers the ordinary semantic
`plan-revise-accept` cell. Its oracle requires draft/revision continuity and a
fresh owned session tied to approval of the exact revised confirmation. The
existing same-Agent follow-up oracle remains unchanged. The new Plan cell and a
fresh artifact cell are **unattempted at this checkpoint**, pending final source,
artifact and local-trial readiness. Historical artifact staging byte identity is
invalidated by the staging repair. Preserve the earlier grades and record the
new runtime identities and evidence impact before carrying other passes forward.

The local trial is intentionally stopped during dependency/source refresh; its
database was backed up before the additive upstream migration. No new provider
work has started in this review-correction phase. Existing experimental-model
acknowledgment and unpriced-cost limits still apply. No merge, publication or
deployment is implied.

<a name="source-doc-plans-2026-10-28-cursor-cloud-native-runner--historical-pre-qualification-snapshot--2026-10-29"></a>

#### Historical pre-qualification snapshot — 2026-10-29

The following is the retained **pre-qualification snapshot**,
with production source `77b423471668d1ad55cbd4b66841d8a2b3acadf9` and Core
`53112a12cbd8d4850ff6d88b9d739f93b49f28f9`. The latest candidate and live
verdict belong in Product PR #18069's Verification section; keep the dated
snapshots here as historical evidence. A later passing attempt never rewrites
an earlier failed grade. Core has a fresh exact-head 5/5 review; current checks
and final live qualification are still pending.

The combined source contains the reviewed asynchronous Cloud authority fix,
safe checkpoint retirement for fresh sessions, ordinary Advanced Runner setup
forwarding, and the reproduced title-editor readiness/navigation fixes. Before
this combined candidate, Product `b0296016d5be` passed recursive typecheck and
build, and `3a4a7c558d73` passed all 1,000 native-session-executor tests.
New focused checks passed: 25 Core checkpoint archive controls; 13 Product
replacement/relay/non-Cloud controls; five relay/artifact cases; 341 UI cases,
then 232 affected editor/detail cases after the cached-route fix; UI typecheck
and token gates; and the unchanged original title-outage browser test. These
are bounded code gates, not complete live acceptance. Build and typecheck the
combined frozen source before another paid attempt.

The saved local trial retains the real private key binding, native Cloud runtime
and explicit Sonnet model. Its earlier save/reload and key/catalog Test passed.
The trial is temporarily paused to isolate the qualification bundle and callback
port. Restore its ordinary idle state, serving candidate and callback listener
after the live campaign, then retest ordinary setup and saved configuration.
Candidate `b18b743cd45d` retains the earlier ordinary task and exact artifact
passes. Continuation, full replay and active Stop remain unqualified at this
snapshot; the next Sonnet-11 attempt has not been activated.

Native create is working again. On 2026-10-29 a bare HTTP control and the unchanged
client plus original observer each returned 201, completed the exact expected
reply, and independently confirmed owned Agent/Run absence after deletion.
The official [Multiple services degraded incident](https://status.x.ai/history?incident=automations%2Fps_d25569b21cabd283)
covered Cloud Agents on 2026-10-28 from 21:15 to 23:13 UTC. The three late failed
minimal controls occurred inside that window. This is the likely explanation
for those HTTP 500 responses; request-level causation remains unproven. No
credential, account, model, SDK, request-schema or header change was needed to
restore successful creation.

The tenth continuation attempt reached a successful first turn, answered its
semantic question, committed a matching interrupted terminal and settled the
explicitly unpriced accounting receipt. Its second local turn failed before a
second native create at the local Runner authority-rotation boundary. The
bounded cold-handoff repair passes real Rust/private-facade checks. The original
failed/cleanup-failure grade remains retained. The next paid attempt requires
exact source/artifact readiness; active Stop remains held until strict
continuation/full replay passes. Both PRs stay draft while gates remain open.

<a name="source-doc-plans-2026-10-28-cursor-cloud-native-runner--release-outcome-and-authority"></a>

#### Release outcome and authority

An operator selects Cursor Cloud in native Runner, saves an API-key binding and
explicit model, assigns an ordinary task, sees real provider activity, and gets
an independently verified result through Paperclip. Cursor executes in its hosted
environment; the first Paperclip controller/Runner acceptance environment is the
local development stack. Local-first does not mean that Cursor's model or tools
execute on the operator's computer.

The user authorized implementation and a reviewable PR. On 2026-10-28 the user
also approved the experimental exception below and selected local-first delivery.
This adds a native integration for a harness already available through the legacy
direct adapter. Preserve that adapter, historical records, and saved runtime
selection. Do not migrate existing agents as a side effect.

**Authorized experimental exception:** the Cloud interface does not acknowledge
the effective model or instruction digest before starting the first prompt.
Proceed with explicit submitted model selection, recorded exact instruction
content/digest, visible experimental treatment, and honest evidence labels.
Do not describe a submitted value or an SDK echo as a native acknowledgment.
This exception does not relax company authorization, semantic-tool policy,
credential isolation, Stop fencing, result acceptance, or existing budget gates.

Native Cursor permission requests, native questions, native plan decisions, and
fixed per-run dollar enforcement are unsupported in this release. Paperclip
semantic tools remain a distinct contract. Cursor-native tools are not governed
by a Paperclip per-command approval callback.

Authentication uses an explicitly bound Cursor user/service-account API key.
Authenticated catalog, repository access and real hosted execution were observed
on 2026-10-28. Task and artifact acceptance passed on the candidate recorded below.
Record binding identifiers only;
never put key values in this plan or evidence. Select the acceptance model from
the real account's catalog and record it before a paid attempt. It is a test
choice, not a product allowlist. No paid calls were made by the research owner.
The user explicitly delegated disposable repository/model selection and approved
the test spend on 2026-10-28. The initial operational reservation was $10 for the
small acceptance cells. The user subsequently delegated proportionate test
spending. Actual spend remains unknown; do not infer it from prompt count or
call the reservation a provider-enforced limit. Each campaign permits one
attempt per cell and no automatic paid retries. This is a planning limit, not a native
Cloud dollar cap: provider cost remains unknown until a billing receipt is
available. Diagnose the first divergence before another paid attempt.

<a name="source-doc-plans-2026-10-28-cursor-cloud-native-runner--architecture-and-compatibility-boundaries"></a>

#### Architecture and compatibility boundaries

- Provider-owned code owns HTTP v1 requests, SSE decoding/replay, native identity,
  status mapping, model parameters, provider errors, and cancellation.
- Native Runner owns normalized events and the semantic transport. The selected
  design is a Node sidecar behind the existing Rust Codex-style facade, following
  the OpenCode pattern. A public MCP relay forwards to the sidecar-owned Unix
  HTTP bridge, which emits `item/tool/call` through Rust and existing PRP to Core
  authority, then returns the result. Do not add a parallel PRP command. Controlled transport checks and real tools in the recorded C2 candidate
  exercised this bridge. The remaining live cells retain separate gates.
  A cloud VM cannot call the local controller's loopback address. Choose and
  record the relay's authentication, reachability, expiry, and cleanup contract
  before a live run. Do not substitute SDK in-process custom tools: those are
  local-agent functionality.
- The controller remains authoritative for company/run/session identity,
  authorization, audit, revisions, budgets, task completion, and durable effects.
  A replayed or late remote call must pass current source-run authority.
- New provider-neutral shared fields require a concrete consumer and an absent/
  disabled-provider behavior. Keep Cursor payloads and SDK types in provider code.
- Persist the durable Cloud agent ID separately from each Cloud run ID and the
  local Paperclip run/session identity. Recovery must observe the existing run
  before creating paid work. Refresh scoped MCP credentials on continuation.
- Stop must cancel the owned Cloud run, verify provider terminal state, close
  local stream/relay resources, and fence later effects. A local socket close or
  terminal Paperclip row alone does not prove remote work stopped.
- Preserve legacy direct invocations, transcripts, cancellation, and finalization.
  A direct run starts no runnerd process or PRP connection. Visiting/saving an
  existing agent does not change its runtime.
- The first supported controller platform is the actual local host used for
  acceptance; record OS/architecture and installed runtime identity when tested.
  SSH, Daytona, self-hosted Cursor workers, all-platform claims, and fleet rollout
  are outside this campaign. Source execution alone does not prove packaging.

<a name="source-doc-plans-2026-10-28-cursor-cloud-native-runner--research-dossier"></a>

#### Research dossier

Research date: 2026-10-28, with a primary-source refresh on 2026-10-29. Public
documentation is mutable; the original inspected shipped SDK is exactly
`@cursor/sdk@1.0.28`. The refresh inspected `@cursor/sdk@1.2.0` and the unchanged
OpenAPI digest below; it found no request-schema or transport change needed
for the observed successful v1 creates. Evidence labels below distinguish
**documented**, **source-observed**, **unverified**, and **product-qualified**.
The dossier describes the inspected provider contract. Authenticated observations
and exact product results are recorded separately in the ledger below.

Official references:

- [Cloud API reference](https://cursor.com/docs/cloud-agent/api/endpoints) and
  [OpenAPI schema](https://cursor.com/docs-static/cloud-agents-openapi.yaml).
- [API authentication and rate limits](https://cursor.com/docs/api).
- [TypeScript SDK](https://cursor.com/docs/sdk/typescript).
- [Cloud environment setup](https://cursor.com/docs/cloud-agent/setup),
  [capabilities](https://cursor.com/docs/cloud-agent/capabilities), and
  [secrets/network](https://cursor.com/docs/cloud-agent/security-network).
- [Local CLI ACP](https://cursor.com/docs/cli/acp), a separate interface.

The Cloud API is v1 public beta: durable agents contain per-prompt runs. Creation
starts work immediately. Follow-ups, steering, SSE, cancellation, artifacts, and
usage have first-class APIs. Replay is run-scoped and retention-bounded. Agent
git state spans runs, so it cannot independently attribute a change to one turn.
The downloaded OpenAPI SHA-256 is
`dd3b836c4e95ad68892274280e53c348619cdd2051988793d2a85e8213d9a489`.
Current prose and schema differ on agent `IDLE` and some newer fields; preserve
unknowns and verify actual responses rather than assuming agreement.

Installed SDK findings, reproducible by inspecting its distributed
`dist/esm/options.d.ts`, `cloud-api-client.d.ts`, and `642.js`:

1. The Cloud run constructor assigns its model from a caller argument. `send()`
   passes the chosen input; a fresh get/list does not. `run.model` and
   `result.model` therefore do not establish provider model admission.
2. Cloud model validation checks catalog membership/aliases and tolerates some
   discovery failures. It is not native model acknowledgment.
3. The status mapper handles `CREATING`/`RUNNING`, `FINISHED`, and `CANCELLED`;
   every other value maps to error. It does not recognize the documented active
   `WAITING_FOR_BACKGROUND_WORK` state. Unmodified reuse is unsafe.
4. This Cloud SDK chunk has no steering implementation. A provider-owned HTTP
   client or a deliberately qualified SDK upgrade must cover the chosen API.
5. Host callback `customTools` are local only; per-send Cloud use is rejected.
   Tool restrictions are also local only. Cloud MCP means a reachable remote
   server or a server process inside the VM.
6. The inspected public Agent/Run API responses have neither an effective-model
   field nor an instruction-digest receipt. There is no pre-prompt admit phase
   or native human-decision response endpoint in that schema.

The SDK chunk SHA-256 is
`67a4eacc8435774d52a1d0f0a2d608c00b7f4f62ffa9cb46fe0b71523304a7bf`.
No workstation path is needed to understand or reproduce these findings: inspect
the published package version and named distribution files.

<a name="source-doc-plans-2026-10-28-cursor-cloud-native-runner--capability-inventory"></a>

#### Capability inventory

`Required` means part of this release; `Outside` means discovered but not part of
this campaign; `Unsupported` means no product promise. Controlled checks establish
their tested boundary; authenticated observation and product qualification are
distinct evidence levels. Exact candidate identities and failed attempts are
in the ledger. Cloud v1 means the documented API as researched above; SDK means
the exact inspected 1.0.28 package.

| Capability/field | Exact harness/version/mode | Native evidence | Transport/wrapper | Runner mapping | Durable product/UI | Qualification | Loss/reason/next action |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Auth/key identity | Cloud v1 | Authenticated catalog and hosted work observed | Bound Bearer auth | Native admission implemented | Saved secret reference/Test | C1 passed | Required; no credential value in evidence |
| Entitlement/repository access | Cloud v1 | Private fixture access and hosted clone observed | Typed API errors | Actionable admission failure | Reopen/reconnect | C1/C2 passed | Required setup |
| Protocol/version discovery | Cloud v1 beta | Documented; mutable | Strict v1 client and SSE decoder | Versioned driver/launch profile | Diagnostic identity | Controlled checks and live traffic | Retain exact candidate; no provider version negotiation claim |
| Model catalog/parameters | Cloud v1 | Authenticated catalog observed | HTTP discovery and explicit submitted values | No model fallback | Saved model/params | C1 passed; explicit Sonnet submitted live | Qualification model is not an allowlist or effective-model acknowledgment |
| Exact model acknowledgment | Cloud v1 / SDK | Source-observed absent/echo | No receipt | Submitted identity only | Visible experimental limit | Unsupported | Authorized exception |
| Default/Auto routing | Cloud v1 | Documented | Provider routing | Preserve caller choice | No fixed-model claim | Unverified | Outside acceptance model |
| Agent/Plan modes | Cloud v1 | Agent request observed | Always explicit Agent mode | Plan rejected | Agent-only Cloud configuration | Agent observed in C2 | Native Plan decisions unsupported |
| Reasoning/context params | Cloud v1 | Documented catalog shape | Per-model values | Preserve values | Selected configuration | Unverified | Outside required cells |
| Exact instructions on create | Cloud v1 | No digest receipt | Full inline text and submitted digest | Content bound to checkpoint | Experimental limit | Controlled serialization; C2 behavior observed | Native acknowledgment unavailable |
| Instructions on continuation | Cloud v1 | No digest receipt | Current full revision or fixed per-turn control guidance | Active digest changes fenced | Saved current instructions | Controlled revised/unchanged-turn checks | Required C3 remains unqualified |
| Assigned skills | Cloud v1 | Bounded text assets inline | Virtual read-only file bundle | No local path/mount assumption | Submitted instruction bundle | Controlled asset checks | Binary assets, scripts by local path and persistent directory unsupported |
| MCP discovery/execution | Cloud v1 | Authenticated SDK discovery and real tools observed | Scoped HTTPS relay to private Unix bridge | Normal Rust/PRP semantic transport | Authorized Core receipts | C2 passed; real question observed in C3 | Required real tool result |
| MCP refresh/reconnect | Cloud v1 / SDK | Run-scoped inline configuration | Re-supply on every turn | Fresh expiring tool capability | Current source-run authority | Controlled follow-up/revocation checks | Required live C3 remains unqualified |
| Runtime secrets | Cloud v1 | Key and scoped callback auth observed live | Bound auth key and scoped MCP headers only | Reject other selected process variables | Hosted shell secrets configured in Cursor | C1/C2 passed; controlled rejection checks | Hosted envVars unsupported |
| Host callback tools | SDK 1.0.28 Cloud | Source-observed local only | No Cloud callbacks | Use relay | No callback claim | Unverified | Unsupported route |
| Assistant text/boundaries | Cloud v1 | Real SSE and durable PRP rows observed | Typed SSE | Ordered canonical events | Task transcript | C2 passed | Required normal task |
| Thinking visibility | Cloud v1 | Documented event | SSE | Existing visibility policy | Policy-controlled rendering | Unverified | Outside required cells |
| Tool identity/arguments/results | Cloud v1 | Real tool names, statuses and bounded results observed | SSE with stable call identity | Builtin facade; Core raw-argument policy retained | Activity and semantic receipts | C2 passed; controlled projection checks | Native truncation/redaction is not lossless raw capture |
| Tool errors/partial deltas | Cloud v1 | Running frames and argument updates observed | Bounded typed projection | Consistent repeated starts accepted | Native activity and error status | Controlled projection/Stop observer checks | No broader lossless-delta promise |
| Shell output/background work | Cloud v1 / SDK | Native command traffic observed | Active/background status handling | Preserve active wait | Running until terminal proof | Controlled status checks | C4 must observe actual pending command |
| Native permission approval | Cloud v1 | No API callback | Native tools auto-run | No interception | Explicit limitation | Unverified | Unsupported |
| Native question | Cloud v1 | No response contract found | No API callback | None | No supported claim | Unverified | Unsupported |
| Native plan decision | Cloud v1 | No response contract found | No API callback | None | No supported claim | Unverified | Unsupported |
| Semantic tool authorization | Paperclip native | Existing controller contract | Run/session/company/agent/epoch-bound relay | Normal semantic dispatcher | Durable audit/effects | C2 accepted effects; controlled negative/expiry checks | No parallel authorization path |
| Semantic questions/approval/plans | Paperclip native | Separate existing contracts | Normal semantic relay | Structured question delivered | Real browser answer persisted | Question and answer observed in C3 | Complete continuation still unqualified; no native equivalence or broader decision claim |
| Todos/plans/revisions | Cloud v1 | Rich events not qualified | Provider translation | No invented capability | Existing generic surface only | Unverified | Outside required cells |
| Active steering/queue | Cloud v1; SDK absent | Provider API documented | Not exposed by this driver | Descriptor explicitly disables both | No active steering/queue promise | Unsupported in this release | Ordinary follow-up is separate |
| Ordinary follow-up | Cloud v1 | Documented | Existing Agent/new Run | Stable session identity and refreshed callback | Same task continuation | Controlled same-Agent and governed-yield tests | Required C3 awaits live confirmation of the bounded timing repair |
| Interruption/replacement | Cloud v1 | Cancel/new-run primitives | Provider-owned sequencing | Ownership fence | Stop then continue | Unverified | No implicit simultaneous turn |
| Load/resume/history | Cloud v1 | Durable Agent/Run API observed | Exact owned identity lookup | Saved deadline and cursor; durable terminal acknowledgment | Persisted separate Agent/Run IDs | Controlled native crash/recovery checks | Ambiguous follow-up identity remains fenced |
| Fork/compaction | Cloud v1 | Not qualified | No promised route | None promised | None promised | Unverified | Outside/unknown |
| SSE replay | Cloud v1 | Real event IDs and exact cursor reconnect observed | Last-Event-ID | Ordered source-sequence deduplication | Durable event/effect identity | Controlled checks; partial live C5 transport proof | Full C5 requires normal two-turn settlement |
| Expired replay | Cloud v1 | Documented 410 | Exact owned terminal lookup | No new paid prompt; bounded reconciliation | Incomplete history remains explicit | Controlled expired-stream check | No live retention-expiry claim |
| Subagents/children | Cloud v1 | Custom agents documented | Rich identities not qualified | No attachment promise | No invented parent/child UI | Unverified | Outside required cells |
| File edits/diffs | Cloud v1 | Tools/git documented | Provider stream/git snapshot | Activity only until proven | Independent result check | Unverified | Do not trust agent summary |
| Images/inbound media | Cloud v1 | Images documented | Prompt attachment | Bound existing input | No broader media claim | Unverified | Outside required cells |
| Artifacts | Cloud v1 | Native listing and signed download observed | Exact-host HTTPS and bounded bytes | Verified private staging and relative Core reference | Registered/downloadable result | C6 passed; exact 24 bytes/SHA/MIME | Core containment, symlink and hash guards retained |
| Usage/cache/subagent totals | Cloud v1 / SDK | Authenticated token response observed diagnostically | Client usage API available | Quantitative production facade not wired | Usage/cost unknown | Production accounting unsupported | Confirmed terminal closure settles explicitly unpriced; receipt/budget controls pass |
| Settled dollar cost | Current SDK docs | Documented eventual fields | API/schema divergence | Unknown until receipt | No fabricated zero | Unverified | Outside fixed-dollar guarantee |
| Per-run dollar ceiling | Cloud v1 | No enforcement contract | No admitted native cap | Existing budget gates only | Explicit limitation | Unverified | Unsupported |
| Idle/heartbeat/retry behavior | Cloud v1 | Partial documentation | Stream/recovery policy | Bounded activity | Quiet idle state | Unverified | No idle polling loop claim |
| Cancel/terminal status | Cloud v1 | Cancellation and terminal API reads observed | Exact Run cancel plus lookup | Unconfirmed termination stays fenced | Durable cancellation | Cleanup observed; native Stop/recovery controls pass | Required active-work C4 unrun |
| Late callbacks/effects | Paperclip native | Existing authority contract | Expiry/revocation and current actor authority | Fence stopped generation | Stale mutation rejected | Controlled relay/authority checks | C4 still requires bounded live observation |
| Native process/VM cleanup | Cloud v1 | Hosted lifecycle opaque | Delete plus independent exact Agent/Run 404 | No host-PID proof | Exact API absence recorded | Observed after retained campaigns | No physical remote VM cleanup claim |
| Local relay/stream cleanup | New integration | Exact owned process exit observed | Socket close/expiry | Bounded shutdown and receipt acknowledgment | No lingering owned local work | Packaged/native controls and live cleanup | Required C4 still unrun |
| Config/command discovery | Cloud v1 | Limited API inventory | Provider-specific | No arbitrary CLI promise | Normal configuration | Unverified | Outside required cells |

<a name="source-doc-plans-2026-10-28-cursor-cloud-native-runner--finite-acceptance-ledger"></a>

#### Finite acceptance ledger

These six cells are the release's ordinary-user denominator. Each live attempt
must name the exact application/Runner commit, dirty state, client/profile
identity, local OS/architecture, provider API contract, credential binding,
model/params/mode, fixture/grader revision, run IDs, cost/reservation, and cleanup.
Keep original failures and new attempts together. A later patch requires an
evidence-impact decision before carrying a prior pass forward.

| Gate | Local-first cell | Required independent observation | Candidate/attempts | Verdict | Next action/owner |
| --- | --- | --- | --- | --- | --- |
| C1 Setup | Fresh configure; save/reopen/Test/reconnect | Correct saved runtime/model/binding; useful credential failure; real account test; no launch merely on read | Served `ed4ef4796586` passed save/reload, explicit Sonnet and real key/catalog Test with only the authorized effective-model acknowledgment warning. Ordinary UI cleared the paused manager. The trial is temporarily paused during the current campaign. The ordinary Advanced Runner mapping is now repaired and controlled; its final browser acceptance remains pending | Passed on recorded saved trial | Restore the final app/callback, complete ordinary setup and reopen/Test; configuration Test does not prove native create succeeds |
| C2 Task delivery | Ordinary task using real semantic tools | Provider activity; exact submitted content; authorized tool result; durable task finish accepted by controller; independently checked output; cleanup | `cursor-cloud-local-20261028-artifact-sonnet-2`, source `b18b743cd45d`, explicit `claude-sonnet-4-5`, all 8 matchers passed; result SHA-256 `eea3414ff54c7de99f4fc533cd4d88d415bc501dc56e95aa73a8c8f7fe09f270`; original failed campaigns retained below | Passed on recorded candidate | Assess pending recovery changes before carrying this pass forward |
| C3 Continuation | Follow-up on existing task/session | Same Cloud agent, distinct Cloud run; current instructions/tool grants; visible reply and durable result without duplicate work | Seven failed live campaigns (1/2/3/4/7/9/10) retain original grades. Attempts 5/6/8 stopped at local infrastructure. Sonnet-10 completed the first turn and accounting settlement but failed local authority rotation before a second native create; the cold-handoff repair passes controlled real-boundary checks. The separate stale-response repair passed 60 Cloud cases, including 14 old-driver red controls | Unqualified | Build and freeze the combined candidate, then one bounded Sonnet-11 attempt; no automatic paid retry |
| C4 Stop | Stop while provider work is actually pending | Cancel exact run; observe provider terminal state; close local resources; later relay calls/replays cannot mutate task; bounded observation recorded | Supporting controlled cancellation and race checks pass; no live active-command Stop has been attempted | Unqualified; live cell unattempted | After C3/full C5 passes, verify real pending command identity before ordinary UI Stop |
| C5 Replay | Disconnect/reconnect and retention expiry | Resume cursor; stable order; no duplicate effect/reply; expired stream reconciles through known run without a new paid prompt | Failed campaigns retain exact cuts/cursors and ordered unique events. Sonnet-10 recorded one cut, matching-cursor 200 reconnect and 61 unique ordered canonical events, but failed before second-turn admission | Partial transport proof; unqualified | Requires normal two-turn completion on the new frozen candidate |
| C6 Artifact | Download provider-produced result | Listed relative artifact; safe retrieval; independently verified bytes; usable Paperclip result access after settlement; cleanup recorded | Same Sonnet-2 result as C2; one registered/downloaded artifact, exact 24-byte fixture and MIME verified; SHA-256 `475af2a29ebe3347d92d24efaa58ee6e50a96c1e25297a4410ea12407aa5c1d9`; exact owned Agent and Run each returned 404 after cleanup | Passed on recorded candidate | Keep the original artifact bytes/receipt and repeat if the output path changes |

Pre-qualification snapshot total: **3 passed on recorded candidates and 3
unqualified of 6 required**. See Product PR #18069 Verification for the later
current verdict. C1 retains its saved-trial candidate; C2/C6 retain their original
candidate identities. C4 has no live attempt. At this snapshot the release was
not qualified.
A user-approved 30-day key now authenticates to the real Cloud model catalog and
is bound privately in the ready local trial. The user approved the callback
tunnel and access to the new private README-only fixture repository. Both are
configured, and a fresh authenticated repository preflight confirms access.
The saved product Test passed after reopening across a controller restart. An
initial Test failure was traced to test-drive intentionally discarding ambient
PAPERCLIP_* routing variables; saving auth.publicBaseUrl in its isolated instance
configuration supplied the callback origin. This was setup repair, with no
production-code change or provider prompt. Task delivery retains its earlier
pre-prompt and hosted failures alongside the passing Sonnet artifact attempt.
The first four continuation attempts retain their original failed grades and
exact owned Agent/Run absence after cleanup or later reconciliation. The fourth
keeps its original cleanup-failure grade. Later blocks and create failures are
recorded separately below. The direct controls and latest cleanup report no
remaining active owned native work. No accepted Run ID existed for the create
500 controls, so no Run lookup or Run-404 evidence was invented.
The original cleanup-uncertainty grades remain retained. Hosted billing is
unknown; no zero-cost claim is made.
No source, simulation, protocol test, or screenshot qualifies a live cell.

Required supporting verification, reported separately from those six cells:

- Credential-free client/driver checks cover status mapping, SSE chunking and
  duplicates, transient errors, unavailable features, cancellation races, unknown
  usage, replay expiry, and malformed provider data. They must exercise the
  selected implementation rather than mirror its internals.
- Semantic relay checks prove source-run/company binding, denied operations,
  credential expiry/revocation, tool-result delivery, and no late mutation.
- Focused regressions preserve legacy Cursor Cloud and another existing native
  provider, with absent/disabled integration behavior.
- Exercise the clean installed package/runtime resolution used by the local
  release. Record actual installed artifacts and dependencies. A source checkout
  or startup probe alone is insufficient.
- Before PR-ready handoff run `pnpm -r typecheck`, `pnpm test:run`, and
  `pnpm build`; report any unrun checks precisely. Run relevant token/map/catalog
  checks if those owned surfaces change. Follow the repository PR template and
  resolve applicable review feedback.

<a name="source-doc-plans-2026-10-28-cursor-cloud-native-runner--resumable-state-and-next-gate"></a>

#### Resumable state and next gate

| Item | Verified state | Owner | Exact next action |
| --- | --- | --- | --- |
| Research | Official docs and original SDK 1.0.28 inspected; SDK 1.2.0/OpenAPI refresh on October 29 confirms unchanged successful v1 requests | Research owner | Keep original and refreshed findings tied to their evidence dates |
| Experimental exception | User-approved 2026-10-28 | Lead | Preserve honest admission/cost limits in product and PR |
| API client | Implemented by client owner; supporting controlled wire proof reported separately | Client owner | Preserve exact pinned contract and run live acceptance |
| Native driver/semantic relay | Earlier real C2 tools passed; current cold-handoff repair passes real Rust/private-facade tests. Generation/authority fencing now passes 60 Cloud controls | Lead | Build and freeze the combined exact artifact identity |
| Credentials/model/budget | Real key privately bound; catalog/repository access and hosted execution observed; scoped tunnel approved; cost unknown | Lead | Preserve explicit model and owned cleanup for each paid attempt |
| Candidate/evidence | Production source `77b423471668`, Core `53112a12cbd8`; controlled repair gates above pass. Final combined build, current CI and live gates remain pending at this snapshot; both PRs draft | Lead | Freeze exact source/artifacts, run C3/full C5 then C4, prove private package closure and restore the trial; record the current ledger in Product PR Verification |

Native create is available again under unchanged requests. The remaining gates
are exact-candidate artifact readiness, continuation/full replay, active
Stop, current private package proof and the saved local trial restoration.
Latest-head CI must also be green. A generic retained-Codex replay ACK test has
an unchanged local failure; its bounded investigation is recorded below and
must not be silently relabeled as passing.
Each paid task must be small, have a known output,
retain run/evidence identity, and have cleanup already wired. Diagnose the first
divergence before another paid attempt. Record active jobs and cleanup obligations
here before interruption; there are no active provider jobs recorded by the
research owner.

The driver-owned supporting check used the real sidecar stdio, Cloud HTTP/SSE
client with a controlled peer, private Unix MCP bridge, and exact accepted Core
tool result. It covers fresh creation, same-Agent follow-up, a revised idle
instruction bundle delivered once, unchanged follow-up without repeated bundle,
strict active recovery identity, replay cursor deduplication, initialized MCP
session isolation, ambiguous initial-create recovery without another prompt,
Stop cancellation plus native terminal lookup, killed-owner stale-socket
recovery through the actual initialized driver under umask 022, persisted
absolute deadline cleanup, expired relay rejection before
mutation, provider-owned artifact discovery, verified artifact bytes, and
reconciliation HTTP 401/403/404/422 preserving uncertain initial-create identity.
The final local command ran the four driver/asset/artifact/proxy test files with
default Vitest deadlines; all 26 passed in 4.18 seconds. The proxy fixture uses
explicit bounded five-second readiness waits. Earlier attempts had four
default-five-second test timeouts and one default-one-second readiness timeout
during host contention; they remain failed supporting attempts, and no
production or repository-wide test timeout was increased. Client token usage
retrieval exists, but the production facade does not deliver those receipts, so
its descriptor marks production usage accounting unsupported and the UI must
retain unknown usage/cost. A follow-up whose HTTP response loses the native Run
identity remains deliberately fenced: it is not retried or cancelled by guessing
an Agent's unrelated latest Run. This limitation needs explicit live evidence or
an improved provider identity contract before stronger recovery claims.

<a name="source-doc-plans-2026-10-28-cursor-cloud-native-runner--local-milestone-evidence--2026-10-28"></a>

#### Local milestone evidence — 2026-10-28

Entries below retain earlier state and pending decisions at each milestone.
The ledger above is the dated pre-qualification snapshot; the later current
release decision is recorded in Product PR #18069 Verification.

<a name="source-doc-plans-2026-10-28-cursor-cloud-native-runner--native-create-recovery-and-local-cold-handoff--2026-10-29"></a>

##### Native create recovery and local cold handoff — 2026-10-29

The independent bare HTTP control returned 201/FINISHED with the exact expected
31-byte reply. The paired original client/observer control did the same. Both
had independently verified owned Agent and Run 404 responses after cleanup.
Their comparison receipt SHA-256 is
`4991f87568eb2619277ba062bb9b1c27d16eb5425edcf78e736e17b24d6e6d07`.
The official incident window and these unchanged successful requests support a
service-outage explanation for the earlier late 500 responses, without proving
a request-level vendor root cause. Usage and cost remain unknown.

Sonnet-10 on source `f7bfb75f794a567175d9938d2c8c0ad4dea4669a` reached
first-turn success, one applied question answer, the matching canonical
interrupted terminal and accounting-ready receipt sequence 4. The second local
turn failed at `native_runner_prp_run_rotation_unavailable` before a second
native create. One SSE cut and matching-cursor reconnect returned 200; 61 unique
canonical events stayed ordered. The original FAIL/cleanup_failure result is
retained with SHA-256
`963c331d5061836560774d8ffc06d82a42d2c3a4ae2b9324e7ff9e9d89b3b2ff`.
Later exact owned Agent/Run lookups returned 404; all six owned local process
identities exited, the fixture PostgreSQL stopped and the callback port was
released. Reconciliation does not rewrite the original grade.

Repair `45ab2610fa7d1d2f9731cd88dcacb87e4c32c222` admits locally owned
Cloud cold authority rotation separately from warm recovery. The new authority
refreshes current instructions; same-authority recovery retains the admitted
instructions. The Rust backend accepts that changed Cloud instruction field
only after confirmed owned shutdown and a freshly validated receipt have
atomically persisted durable prepared state. Every other provider-profile field
remains exactly compared; ambiguous stop, foreign ownership and retained ACK
debt stay fenced. Real Rust/private-facade cases verify distinct per-turn process
and Run identity with the same Agent, fresh relay/tool grants and exact
instruction serialization. The final merged candidate passed 9 facade cases,
14 existing transport controls, 12 Cloud Rust and 7 native Cloud cases, and 107
profile/history controls. Published identity bytes remain unchanged; new current
identities account for the changed bound source inputs.

One generic retained bare-Codex replay case failed at the existing two-second
old-authority ACK fence (`native_cleanup_maintenance_unproven`); its cohort was
18/19. The unchanged isolated case also failed using a pristine upstream Rust
binary with the merged controller. Selected controller ACK and maintenance code
is byte-identical to upstream. That mixed-controller experiment does not prove
a full pristine baseline, and an instrumented diagnostic pass does not replace
the unchanged failure. No timeout, guard, oracle or skip was changed. Generic
ACK latency work is deferred; local verification remains nongreen for that
case and latest-head CI is required.

The Product `3a4a7c558d73` title-editor CI failure occurred after a successful
heading click and before the first textarea fill. No outage or persistence
assertion ran. Seven relevant source paths match pinned upstream; a loading
readiness remount is a hypothesis awaiting deterministic reproduction. The
separate Core review race allowed a delayed old native read to settle a newer
turn. Repair `9283dcdb3207` passed 60 Cloud tests, including 14 controls that
independently failed against the original driver. Captured logical/native
authority fences launch, reads, stream output, errors and Stop. Controlled
passes do not substitute for current live qualification.

<a name="source-doc-plans-2026-10-28-cursor-cloud-native-runner--reviewed-setup-fresh-replacement-and-editor-repairs--2026-10-29"></a>

##### Reviewed setup, fresh replacement and editor repairs — 2026-10-29

Core `53112a12cbd8` adds the checkpoint owner's archive helper through the
existing vendor boundary. It acquires the existing exclusive lock, validates the
exact binding/session/owner and admits only pristine idle or confirmed terminal
state with no pending create, deadline or terminal ACK debt. It archives only
the exact checkpoint and durably syncs the destination chain. Live ownership,
foreign/corrupt/missing or ambiguous state stays fenced. All 25 filesystem and
lock controls passed; directory durability and pristine-history audit gaps were
repaired before the commit. Published provider identities remain unchanged.

Product `9550dc119d` calls that helper before moving generic continuity state.
The real-driver server regression first failed with the original checkpoint
already-exists error, then passed with exact old checkpoint preservation and a
fresh Core session open. The 13-case cohort covers positive replacement,
active/foreign/unacknowledged/live-owner refusal, relay cleanup and non-Cloud
compatibility; five relay/artifact cases and direct server typecheck also passed.
No PostgreSQL or real provider was used for these controls.

Product `5d16e75d84` forwards ordinary Cursor Cloud Advanced Runner selection to
both Run Test and Finish setup. Its regression first observed the missing
Runner field. The same commit retains the active loading title editor until
editing actually ends, using the existing InlineEditor editing callback for
single-line edits. The unchanged Product and pinned upstream UI both reproduced
the original editor replacement before the fix. The repaired actual-hook case
retained the same connected/focused input and saved through the ordinary path.
All 341 affected UI cases, UI typecheck and token gates passed. The unchanged
browser case then edited a title through a simulated outage, recovered its write
and preserved it on reload: 1/1 passed, 5.6 seconds, no retry. The initial command
collected zero tests because of an anchored title filter; that harness failure
is retained separately and is not a browser-test pass.

Product `77b4234716` keys the early editor by issue. A separate red regression
proved that navigation from actively edited A to cached B while preferences
were pending reused A's input. The fixed case retires A, preserves B's own
input/focus/draft through readiness and keeps A's stored draft separate, with no
save on cancellation. The two affected files passed 232 tests, UI typecheck and
token gates. The earlier unchanged browser pass retains its original patch
identity; this later edit changes only cross-task editor lifetime.

Earlier Core `314b9a2cc894` CI failed because a Rust integration constructor
omitted the new optional launch-profile field. The separate test-only None fix
passed workspace test compilation and the integration case, and Core `9283`
Rust CI passed. Core `9283` also retained an unclassified decision-expiry timing
failure (nextWakeAt 90 seconds earlier; 2,092 passed, one failed, four skipped).
Product `b029` retained an E2E failure after a verified first continuation when
the reloaded conversation was still loading; the later always-allow scenario
never ran. Do not silently call these old failures green or infer a cause.
Require the final exact-head checks and reviews.

<a name="source-doc-plans-2026-10-28-cursor-cloud-native-runner--final-local-handoff-and-unresolved-native-create--2026-10-28"></a>

##### Final local handoff and unresolved native create — 2026-10-28

All later campaigns and direct controls below pin served source
`ed4ef4796586723c47ba39cc4e0620dc489e4123`. Product code
`146376c108f82c4130cabd112d6566a5f44b453a` has identical production, Runner and
README bytes. Its only other differences are four test-only chat brief fixture
files. Those files do not change the Cloud live definition or runtime inputs.
A deterministic partial-write regression first failed, then atomic publication
at every brief writer passed. Full credential-free support passed 4,725 tests
with two skipped, plus 137 Node checks. E2E typecheck passed. Full recursive
typecheck passed at merged code `e1aeeaa2e4`; the later fixture-only change was
covered by the E2E typecheck. Current Core and Product code CI/review passed;
this final documentation update still needs its own latest-head gates.

The separate older full repository test run was stopped at its exact owned
coordinator after about 2 hours 35 minutes, with exit 130 and known failures.
It remains partial and not green. The host had exhausted its System V semaphore
capacity. That fact does not establish the cause of every earlier test failure.
No unaffected local suite was rerun for this documentation update.

| Later campaign | First measured boundary | Native work and retained grade |
| --- | --- | --- |
| Sonnet-5 | Local package-manager resolution | No fixture/native job admitted; no canonical live result. Retain the local tooling block |
| Sonnet-6 | Sandboxed tsx IPC listener denied | No fixture/native job admitted; no canonical live result. Retain the local tooling block |
| Sonnet-7 | One native create POST returned HTTP 500; exact proposed Agent GET returned 404 | No accepted Run, question, SSE stream or cut. Original candidate-failure result retained; cleanup passed after ordinary Board intervention |
| Sonnet-8 | Embedded PostgreSQL initdb exited 1 while host semaphore capacity was 87,381/87,381 across 5,140 sets | Zero native requests. Keep the original failed/cleanup-failure grade despite later local retirement; the exact failing syscall stderr was not retained |
| Sonnet-9 | One native create POST returned HTTP 500 after host recovery; exact proposed Agent GET returned 404 | No accepted Run, question, SSE stream or cut. Original candidate-failure result retained; cleanup passed after ordinary Board intervention |

Canonical result SHA-256 values remain:

- Sonnet-7: `d39a52de698ed89289d78ac598edaa645c03cba2b99aac3517feaf817d8e3671`.
- Sonnet-8: `847c7d6732b70a20b31c47ee6d23b0032e2c02399050769e12ae82d63cf63907`.
- Sonnet-9: `bc8b717e6c24645301354edb63b364c57a0e129604d627e2d96d6cc87a8bf723`.

The 500 campaigns do not test the repaired terminal accounting or cancellation
composition. Their capture remains pending without a matching committed
terminal. Vendor usage and dollar cost remain unknown, not measured zero.
Each create was issued once. No automatic paid mutation retry occurred.

Three minimal native controls omitted MCP. Bearer and Basic auth each returned
HTTP 200 from `/v1/me` for the same hashed user and key metadata. Sonnet minimal
create returned HTTP 500 under both schemes. A catalog-supported
`gpt-5.4-mini` Bearer control also returned 500, with a generic provider message
and no provider error code. Its create response arrived in about 7.23 seconds;
the exact proposed Agent lookup returned 404 in about 0.25 seconds. Request
metadata matched except for fresh ownership identity and selected model.
All three direct controls had one create POST, no cancel or DELETE, no
mutation retry, no accepted Run identity and no remaining active owned work.
No Run lookup was fabricated when the provider supplied no Run identity.

These controls show that the failure persists without Paperclip MCP, across
both successful authentication schemes, and across Sonnet and the selected
Mini model. They do not identify an account, repository, entitlement,
provisioning or service root cause. Read-only account UI inspection showed a
connected GitHub account and no visible blocking notice; it supplied neither a
confirmed cause nor a campaign billing receipt. No account setting or payment
was changed. No additional native creates are planned.

| Diagnostic evidence | SHA-256 |
| --- | --- |
| Same-identity auth/create comparison | `75fb7a722f9593c464dba4dd19b8299c644c0cd88d1a9eb8558edde1451a1bd1` |
| Minimal Sonnet Bearer control | `da538d42435d2fdbaa8609c0e081996f321df536245942feae369f9e3ca9e599` |
| Minimal Sonnet Basic control | `0f58432420baae4017ed34b686e80a6414ba58a0f47ea1c873205513c6d2fcee` |
| Minimal Mini Bearer control | `546a36f418f15eb403e31876f3b920d31eb80529af35d05a027dabb512c11a59` |
| Sonnet/Mini comparison | `5223faf425827ab4cefdd1a7cca739f35ba84538b73ed4eb6db36491ba8d0453` |

Final ordinary UI verification retained the explicit native Cloud/Sonnet and
private secret binding across save/reload, then passed the real no-prompt
key/catalog Test. The only warning was the user-approved lack of independent
effective-model acknowledgment. Clearing the paused manager through the UI
persisted `reportsTo: null`; the trial is idle and server health/recovery are
ready. Temporary plaintext credential material was removed after the encrypted
secret and real Test were validated; the valid 30-day binding remains available.
The private local app and separate callback listener remain running for the
user's test drive. No callback exposure of the board or general API was added:
public root and API probes returned 404, unauthenticated callback POST returned
401, and callback GET returned 405 with `Allow: POST`.

The final sanitized trial-state receipt has SHA-256
`a66701bc674e43bc0150b233c7ae962d32437f19823b0c21df82aec82e40f5a6`.
The private screenshot shown to the user has SHA-256
`e38c7e65561e333b1b9237c92fbdca6ce6c919bdcf9512c7936342189434b93e`.
Neither a ready configuration Test nor this screenshot qualifies C3/C5/C4.

The latest private Runner archive and compiled-consumer proofs passed on the
recorded macOS arm64 host with Node 26.4.0. The tarball has 1,696 entries,
14,031,063 bytes and no bundled `node_modules` or symlinks. Extracted stdio/Unix
MCP checks exercised a synthetic accepted tool result, terminal retention and
ACK, clean exit and socket removal. The separate compiled consumer loaded 175
modules inside its extracted closure and made zero parent or child provider
requests; no turn was submitted. These prove the tested private package
closure, not ordinary public installation or live Cloud acceptance.

| Current package/runtime artifact | SHA-256 |
| --- | --- |
| Private Runner archive | `eb7fbb3d65752de71bbc29f411e5d2c62904184134fdfe3a3b8791cb30901d7c` |
| Local daemon | `519ca52449ec584311107460f155d6b951272001447e15e9a4ac1790989463cc` |
| Cloud CJS proxy | `15e1c48df44e4e3bc48eb8814430cf2e37c800c4c4c8c00915bee8a8b8fe8c23` |
| Cloud ESM proxy | `1a1c92e3985f2af42baff74a6f30e08075709980289f1c1b595fd902acf16eeb` |
| Full compiled transport | `be516371bbd21d7f3a0b4d16713166b43e02b22bf67d67823bedd3ce52dc9590` |
| Compiled 175-module closure | `d65d92fe16a8486e7468b60a4ffa75b504b1eb6fa2ca2d56d31ab9151e1133f5` |
| Observed 26-file Node dynamic closure | `ce8e6d8d7e9845600a853d7d675810268c29126b6deaafdcc1337a4213c05c48` |

Node is still an operator-supplied observed host runtime, not a newly bundled
or pinned release distribution. The archive proof report has SHA-256
`a1aecad1bbf8054aa86006251d8ac606a4f2eed33b0265bdee225bc13dbbe20a`;
the compiled-consumer report has SHA-256
`89f8fa290e840439707df57311cfdd5cd4a89fddb323de6f1b9afa3160d3017e`.
Earlier archive identities below remain historical. Source, package, CI and
controlled proof do not replace the three unqualified live gates. No merge,
public package publication or production rollout was performed.

<a name="source-doc-plans-2026-10-28-cursor-cloud-native-runner--earlier-controlled-repair-evidence"></a>

##### Earlier controlled repair evidence

The controlled reproduction separated transport delivery from the governed-wait
deadline. Actual Rust/private Node proxy cases delivered the applied question
response and canonical interrupted terminal with both immediate and 18-second
cancellation, without a Stop command. The same real backend under
`executeNativeSession` passed immediate cancellation but failed the 18-second
case at `governed_wait_provider_terminal_unproven`. Cloud permits 20 seconds
for cancellation; the generic governed drain allowed 15 seconds.

Core repair `9c54295c5060` adds a trusted, optional terminal-drain bound to the
existing cancellation result. The Cloud backend supplies 30 seconds from its
20-second cancellation budget plus handoff margin. Other providers retain the
15-second default. The runtime validates the bound, preserves the existing
operation cap and consumption-owner abort, and still requires the matching
canonical terminal. The same real governed case now passes at both delays.
Fourteen negative, default, operation-cap and recovery controls, 326 affected
unit cases and eight bundle/Grok checks passed. Missing, foreign and explicitly
unconfirmed terminal evidence still fails. No accounting or budget fence changed.
Copilot advances to immutable v73 because shared identity inputs changed; v72
bytes and decoding are preserved. Grok v8 bytes are unchanged. This asserts no
new Copilot or Grok live qualification. Fresh Core review and CI are required.

Old Product head `3115d0bf2c` also failed its Copilot v71 source attestation and
the two already-repaired Cloud launch fixtures. One browser test copied whole
page text instead of YAML. Its unchanged isolated case passed, then its complete
six-case browser file passed on the aligned Product source. The original CI
failure remains retained and its cause is unclassified; new-head CI is still
required. No speculative UI or browser-test edit was made.

The fourth continuation campaign used clean source `de3c7d6b6c27`, with the
same explicit Sonnet selection, omitted parameters, fixture repository/ref,
allow-unpriced opt-in, deadlines and zero automatic retries. Full build passed
and its build stamp matched the source. All source and test files matched
Product `cacb45fd5bfd`; only this qualification document differed. The Runner
package source and exact CJS/daemon bytes were unchanged from the previous
packaged proof.

The exact question tool was applied. An interrupt command was issued, followed
by a Stop command issued about 15 seconds later. Those command timestamps do
not establish completion times or a fast interrupt acknowledgment. The exact
native stop receipt records `providerExitConfirmed: true`, `remoteStopped: true`
and status `FINISHED`.
The matching Node checkpoint retained its interrupted terminal-delivery batch.
No canonical turn terminal reached Core before the governed-wait drain failed.
The checkpoint's later last-write time is not asserted to be terminal creation
time. The 15-second drain and 20-second Cloud cancellation bounds require a
controlled composition check; the live timing alone does not prove its cause.
This is a candidate terminal-handoff divergence; it is not evidence of a
provider provisioning failure. No eligible replay frame was cut, no answer or
second run completed, and C4 remained on hold. Missing canonical evidence
correctly leaves accounting pending; do not weaken that boundary.

The ordinary result remains FAIL/cleanup_failure, SHA-256
`2965928841f50408cc07eb705c9a785680acf2a106735a37ab9a9f1a4f3536f7`.
Its original cleanup could not confirm deletion. Later independent exact owned
Agent/Run lookups both returned 404. That reconciliation does not replace the
original grade. The wrapper restored the exact original CJS and released the
callback port and source/dist freeze. No further paid work is active.

Before that attempt, the accounting repair passed ten focused tests, including
nine scenarios through the actual PostgreSQL receipt, ledger and budget path.
Matching completed and interrupted terminals settle as complete and explicitly
unpriced, with no fabricated counters or zero dollar cost. Allow-unpriced
permits the next reservation only after ledger settlement; block still blocks.
Missing, foreign and explicitly unconfirmed terminals, capture failures and
replaced recorders retain pending debt. Saved canonical evidence also restores
collection closure on recovery. Generic receipt, ledger and budget code is
unchanged. Full recursive typecheck passed at Product `cacb45fd5bfd`.

The third continuation campaign on `69edecfd84ae` saved and independently
verified explicit allow-unpriced policies before dispatch. It discovered the
correct MCP server, created the exact structured question and received the
browser answer. The committed matching `turn.interrupted` carried
`error: null` and `status: interrupted`; native cancellation was confirmed and
the exact owned Node process had exited. Nevertheless, Core emitted incomplete
Cursor accounting because numeric usage was absent. The run remained pending
with no accounting receipt, and the normal budget gate paused the company.
The original ordinary result is FAIL/candidate_failure, SHA-256
`0326c611f99557fbcd0fb6dcda6bacdbcda6f4fe8079189abef2f0cd748d9596`.
Cleanup passed; independent final Agent/Run reads returned 404, the exact
shipping CJS was restored and the callback port was released. One real cut and
cursor reconnect occurred, but no second run completed, so C3/C5 remain
unqualified and C4 is unattempted.

This is an accounting-producer defect. A confirmed matching committed terminal
must close collection as explicitly unpriced when Cursor supplies no numeric
usage. Missing or mismatched terminals, explicitly unconfirmed provider
termination and capture failures must remain pending. Receipt, ledger and
budget enforcement retain their existing contracts. Prove these boundaries
through the actual accounting path before another paid campaign; do not mutate
the failed measured company to bypass its pending incident.

The second continuation campaign on `9683ba4678ee` found the run-bound catalog,
created the required structured question and received the real browser answer.
Its next run could not enqueue because the fixture company and agent policies
blocked unpriced usage. A budget incident paused the company after the first
unknown-cost turn; retrying the response could not bypass that policy. The
original result remains FAIL/candidate_failure, SHA-256
`1dfdd92bef4e69dd09bfde0eb7294f219d5a8bfd8e9803b4e747c2e33791aa93`.
Cleanup passed and exact owned Agent/Run each returned 404. The original CJS was
restored. C5 again exercised a real cut/reconnect, but no second turn completed.

This is a qualification-policy mismatch, not a reason to change production
budget enforcement. The bounded fixtures now require explicit
`PAPERCLIP_CURSOR_CLOUD_ALLOW_UNPRICED_QUALIFICATION=1`, upsert only their owned
company and agent monthly billed-cent policies, and verify both saved policies
before dispatch. Each remains active with a 1,000-cent known-cost hard stop;
unknown pricing is explicitly allowed under the user's test-spending approval.
It is not a provider dollar cap. Cost reporting remains unknown. Missing opt-in,
failed readback and changed guards block setup. The red controls, 71 passing
fixture/registration cases, 19 strengthened budget controls and full E2E
typecheck are retained. No production default changed. The separate saved local
trial received the same explicit policy through the public API and verified
readback; its actual vendor cost remains unknown.

Only fixture policy/evidence changed after `9683ba4678ee`; the model prompt,
provider CJS and native daemon are unchanged. Retain all prior grades at their
original definition hashes and run a fresh company/Agent campaign. Do not
unpause the failed measured company or relabel its result.

The first live continuation/replay campaign failed its required question on
`62fb0252e931`. Cursor queried unrelated inherited account MCP namespaces, both
requiring authentication, and never selected the injected `paperclip` server.
It then ended with objective unsatisfied and no structured question. The
ordinary fixture retained its failed grade and cleanup passed; exact Agent/Run
reads returned 404. No second run or Stop attempt occurred. One real SSE cut
reconnected to the same owned run using the exact cursor, with ordered unique
retained events, but this does not pass the complete C3/C5 contract. Original
CJS bytes were restored after finalization.

Code and retained C2 traffic identify a product guidance gap. The request names
the injected server, but model-facing instructions did not identify it. C2
found it by a broad tool search; C3 selected similarly named account servers.
Neither unrelated name comes from the repository, and the current semantic
question tool remains available. [Cursor's SDK documentation](https://cursor.com/docs/sdk/typescript)
confirms that Cloud also loads account/team MCP servers; local setting-source
filters do not apply. The repair now binds one provider server-name constant,
directs discovery to that server on every turn, distinguishes semantic questions
from native callbacks, and explains controller-managed authentication without
VM REST credentials. Two serialized-request regressions first failed; all 46
Cloud cases then passed. This is a supported correction hypothesis, not a claim
that model causality has been proved. Keep the outcome oracle unchanged and use
a fresh campaign because active checkpoints reject instruction-digest changes.

Core CI also exposed a real Copilot source-attestation mismatch after shared
bridge/contract changes. The immutable identity advanced to v72 while preserving
the original v71 bytes and decoder. Eighty-six identity/compatibility controls
passed. This refresh does not assert a new Copilot live qualification. The final
Core source has a green full build, 436 selected TypeScript cases, 33 native
backend integrations and eight bundle/profile checks; fresh remote gates for
that source remain pending. Earlier Copilot CI and local failures stay retained.

A further recovery race was reproduced during review: the native run could
finish between two startup reads, causing Rust to reject the valid terminal
batch against an older active-turn cache. The repair validates active state and
terminal delivery from one snapshot and updates the cache only after validation.
The proxy likewise returns one captured state view after the queued checkpoint
commit. Both native and proxy red controls reproduced the mismatch; all 33
native integrations and 46 Cloud/facade cases then passed. A paused-write test
also proves thread/read cannot return the random terminal receipt before it is
durable: the response stays blocked while disk remains running, then returns
the exact receipt found in the committed checkpoint. Preserve these controls
and the earlier review grades; a new review is still required for this repair.

The saved local test-drive was restarted on `abb79acfb016` and returned healthy.
The ordinary UI retained the explicit Sonnet model and organization-secret
reference, passed the account/catalog Test with its expected experimental
warning, and completed Finish setup. Independent API state confirms
`paperclip_runner`, provider `cursor_cloud`, model `claude-sonnet-4-5`,
`secret_ref`, lifecycle `ready` and idle status. Setup sent no provider prompt.
The callback-only tunnel again returned 404 for root/API and 401 for an
unauthenticated native-run request. This validates C1's saved setup on the
repaired application; the later Stop receipt repair changes no setup behavior.

Final inspection found one related Stop receipt gap: shutdown could close Node
before Rust consumed its retained terminal batch, blocking a later same-Agent
turn. Retained Node/Rust red controls reproduced it. The repair retains the
batch through the shutdown receipt, persists and acknowledges it before process
exit, avoids double settlement, and retries a matching receipt on attachment.
All 33 native backend integrations and 46 controlled Cloud/proxy/facade cases
passed, as did Node typecheck and unchanged Grok v8 identity. The complete
repaired candidate must be rebuilt before the remaining live cells.

Both recovery findings now have retained red/green controls. Recovery arms the
saved absolute deadline before any read, retries only transient read failures
under that obligation, and aborts pending reads during Stop. Terminal delivery
is persisted privately before publication. Rust imports and deduplicates that
delivery into its durable outbox, saves the receipt, then acknowledges the Node
checkpoint. New work cannot supersede unacknowledged terminal delivery. The
actual Rust regression reproduced the lost-turn failure and then passed crash
before final delivery and partial final delivery with lost acknowledgment. All
32 native backend integrations and 362 selected TypeScript cases passed. Node
typecheck and the existing Grok v8 immutable identity passed; no Grok identity
refresh or new Grok live qualification is asserted.

The selected CI launch fixture now builds a private proxy, because that lane
does not contain a shared dist bundle. Its missing-dist failure and two passing
real-facade controls are retained. The product test roots also preserve short
Darwin socket paths while using the platform temporary directory elsewhere.
Stop qualification now observes the exact native delayed command, joins its
identity to an unfinished Core execution, and checks again immediately before
UI Stop. Retained native traffic showed argument-free running frames followed
by running argument updates for the same call. The observer accepts consistent
updates and rejects completion, changed ownership, stream loss and expiry.
Its original failures and 73 passing focused controls remain recorded.

Evidence impact: the recovery repair changes terminal settlement and the Rust
artifact identity. Rebuild and qualify final settlement through the remaining
two-turn continuation cell. It does not change provider artifact discovery,
download, staging, Core file verification or registration, so retain C6's exact
Sonnet-2 artifact evidence. C2 keeps its original candidate identity; do not
relabel that result as a new run. The Stop prompt and observer changed, so only
the new fixture can establish C4. No live replay or Stop pass exists yet.

`cursor-cloud-local-20261028-artifact-sonnet-2` passed on source `b18b743cd45d`.
The same explicit Sonnet model, omitted parameters, repository/ref, fixture and
deadlines were used after the path repair. All eight ordinary matchers passed:
continuity, exact final marker, task done, run succeeded, native/local execution,
exact registered artifact bytes and MIME, and cleanup. Independent saved state
contains one accepted result with objective satisfied and one registered,
downloadable 24-byte artifact. Its SHA-256 is
`475af2a29ebe3347d92d24efaa58ee6e50a96c1e25297a4410ea12407aa5c1d9`.
The exact owned Cloud Agent and Run each returned 404 after cleanup. The
canonical result SHA-256 is
`eea3414ff54c7de99f4fc533cd4d88d415bc501dc56e95aa73a8c8f7fe09f270`.
This passes C2/C6 for this candidate; vendor cost remains unknown.

The production stager now returns a path relative to the admitted artifact root
for both fresh and repeated staging. The provider's 33 focused controls passed.
The product regression first reproduced the exact rejection through the actual
Core file reader, then passed normal/repeated handoff and post-staging hash
tamper rejection. A static test import initially failed the server TypeScript
root boundary and emitted eight unwanted source-side files. Only those
untracked emitted files were removed; the established dynamic test import fixed
the compile boundary. Full builds then passed in both the serving checkout and
the independent Product PR checkout. The latter also passed full workspace
typecheck, 1,085 focused tests across 18 files, 46 E2E support tests, token gates
and map gates. These do not replace the unresolved full test gate.

The repaired CJS proxy is
`dbb219296765add55e7568c4494885f64b9ca5cd7a09128247929995a5e20aa6`.
Its 1,696-entry private tarball (14,012,533 bytes) has SHA-256
`b25e463011ab6cab7c2b2d9dd53c1b91422025441ab68a66ed0a03880731e551`.
The controlled extracted-package protocol and shutdown proof passed. A first
parity check used the wrong working directory, changing esbuild's source labels;
the unchanged check from the canonical package build directory matched both
shipped bundles exactly. No runtime bytes changed during the live attempt.

Core review at this stage scored 3/5 and identified two recovery defects:
terminal checkpoint persistence can precede durable delivery of terminal events,
and recovery reads can fail before the saved absolute deadline is armed. The
Core owner is repairing both with regressions. Continuation/replay and Stop are
held until the repaired candidate is built and its evidence impact is recorded.
Diagnose any new divergence before another paid attempt.

Campaign 5 (`8e4c587102`, explicit `gpt-5.4-mini`) created the exact expected
24-byte file, but native artifact download metadata was rejected before Core
registration. A separate small native diagnostic observed the actual signed
download host, `agent-stores.s3.us-east-1.amazonaws.com`, and independently
verified six expected bytes. The client now accepts that exact host, retaining
the existing HTTPS and bounded-download restrictions. The original red host
regression and failed product grade remain retained. Both owned native Agent
and Run were independently absent after cleanup.

Campaign 6 (`3050fa41a933`, same Mini model) independently downloaded and verified
the expected native file. Cursor made no semantic task calls and ended with
Paperclip requiring review. The ordinary 600-second fixture deadline graded
the attempt FAIL; its cleanup matcher passed and exact owned native Agent/Run
lookups returned 404. File creation/download alone does not pass C2 or C6.

One explicit model control uses the same runtime, fixture, repository and
deadlines with catalog model `claude-sonnet-4-5`, omitting model parameters.
Official MCP SDK discovery observed 56 tools through the exact owned callback,
including completion, artifact discovery and registration, without invoking a
task tool. Sonnet called the semantic tools and supplied correct file metadata.
The downloaded and staged 24 bytes match the fixture, but Core rejected the
absolute staged reference with `paperclip_runner_file_handoff_path_denied`.
The provider stager must return a reference relative to its admitted artifact
root; Core's existing containment, symlink and hash checks remain authoritative.
This is an observed integration defect. Preserve the original campaign result
and run a real stage-to-Core regression before a new hosted attempt.

The current clean private Runner tarball has 1,696 entries, 14,012,523 bytes,
and SHA-256 `bd7b95a988f2ebebdc4fe2e52f19638d4cfb825d3538b89405c1f861e46818e3`.
Its CJS proxy is `fd6ab6b82b66e5b9bd1a60f70ddca34b7fb44d24c21827c77376931afa52640d`;
its daemon is `ba78c864a2a688e53d82e26a2c048ad1ab803c4715c1b847324e84a074deffec`.
After installing only the declared selected dependency closure in an extracted
consumer, the actual compiled transport, Rust daemon and guarded Node proxy
opened and closed successfully: 175 loaded modules remained inside that
consumer, no vendor request occurred, exit was zero and the owned socket was
removed. A sandboxed listener attempt failed with EPERM; the unchanged check
passed with local-listener permission. This is package-boundary proof, not a
public Paperclip install or a passing live task. Rebuild identity after the
pending stager repair before carrying it forward.

The Core PR uses fixed fetched master `d30c8f42b842` and independent dependencies.
Its full workspace build, 357 focused TypeScript cases, 129 Rust integration
cases and eight bundle/profile checks passed. Its CJS matches the serving
candidate; its independently compiled daemon has different bytes, so binary
equivalence is not claimed. The full repository test gate remains unresolved:
a frozen two-file control passed all 981 native executor cases and the original
chat authority case, but found 21 other chat failures (2,581 passed overall).
Diagnostics and baseline classification are in progress; the failed grade stays
in the record.

Campaign 3 (`cb5cc2493a`) reached private PRP admission, then failed session open
because the outer Runner launch allowlist omitted six private Cloud config/relay
bindings. Its original failure is retained. The corrected regression reproduced
the exact error through transport, sanitized spawn, Rust and the built Node
proxy, then opened/closed that entire chain without any provider request. Four
spawn-boundary controls and the full launch check passed. Reserved configured
environment prefixes remain blocked.

Current master `7f10cc058568` was integrated before the first hosted prompt,
preserving its Stop, recovery, human-input and E2E evidence changes. Only an
additive documentation conflict required resolution. Its declared editor
dependencies were installed with pinned pnpm 9; the resolved dependency lock
was retained privately and the tracked lockfile restored per contribution rules.

Campaign 4 (`5de3610003`) reached real Cloud work and delivered 16 semantic calls
and results to Core. Native discovery emitted some `Invalid arguments` results,
but subsequent dispatch succeeded; those errors do not establish an MCP outage.
The concrete remaining failure was internal `call_api` traffic sent to the
callback-only origin, repeatedly returning 404. The six-minute provider deadline
cancelled the run. The later cleanup readback confirmed its exact owned Agent
and Run absent; this reconciliation does not replace the original failed grade.
No useful artifact or accepted finish was obtained.

Two observed defects are repaired on candidate `8e4c587102`: Core authority now
uses the actual selected private listener for internal HTTP calls, and the
provider facade preserves native tool names, actual status and bounded/redacted
result output. Native calls use the builtin facade without inventing MCP/process
transport or widening raw argument logging. Six Core routing controls and real
Rust/PRP tool projection checks passed. The official MCP SDK also completed exact
discovery and tool calls through the callback route, relay and Unix bridge.
Returning GET 405 instead of 404 removed unsupported-stream error notifications;
this was protocol noise, not a demonstrated cause of the failed task. Cleanup
now independently verifies remote absence and retains authorization failures.
The combined 18 MCP/observer checks and E2E typecheck passed.

The required full build passed on `8e4c587102`. Earlier full test runs that spanned
source changes remain incomplete and are not green qualification. Two failures
in such a run passed individually in fresh processes on this frozen candidate;
cache versus test-order effects remain unresolved pending full-file controls.
One existing Rust receipt-limit check failed under the concurrent target and
passed unchanged in isolation; its exact cause is not asserted. All 31 native
backend checks passed. Keep these original failures in the verification record.

Candidate `2264a82646dda33e159bf1b95c528f4e383b987c` froze the Runner and
product integration in two local commits. The first `task-artifact` campaign,
`cursor-cloud-local-20261028-artifact-1`, found a setup divergence before any
provider prompt: `assertHarnessTestPassed` rejected the successful Cloud
account-catalog receipt because the experimental result has warning status.
The normal saved Test reported its correct informational checks, but lifecycle
verification kept the fresh agent paused, so ordinary task dispatch never
started. The original attempt is retained and was stopped for diagnosis rather
than allowed to consume its task deadline. No Cloud Agent/Run ownership notice
existed at diagnosis. Teardown later observed one local queued run, but no
Cloud checkpoint/create intent existed anywhere in the retained private runtime
tree. Interrupting the waiting browser worker retained its original failed grade
and unconfirmed-cleanup result; its server and database exited. This is not a
passing remote-cleanup observation. C1's connection proof remains valid, but
usable fresh-agent admission is not yet qualified.

The lifecycle regression first failed both listed/unlisted model cases (28 other
cases passed). The fix recognizes the informational Cloud account-ready receipt
for the native Runner adapter while preserving the experimental warning and
all authentication/failure guards. All 30 focused cases then passed. This does
not turn the recommended model catalog into an allowlist or claim a prompt
response. Evidence impact: the Runner/runtime package bytes are unchanged;
repeat fresh-agent setup and the artifact cell against the new application
candidate, retaining the original setup failure.

The second campaign, `cursor-cloud-local-20261028-artifact-2`, used candidate
`c011eb97cf10124b679a0c07779137db5750f320`. Fresh-agent lifecycle reached ready
and ordinary task dispatch reached native Runner. Its first divergence was
local PRP admission: `run.prepare` timed out, with zero control-plane connections
and repeated WebSocket 404/500 responses. Startup had advertised the public
callback-only origin to the local Runner. The narrow proxy correctly refused
that unrelated route. No Cloud checkpoint/create intent or remote ownership
notice existed, and no owned Runner/sidecar process remained after teardown.
The original failed result and cleanup-uncertainty grade remain retained; no
provider prompt or vendor cost is asserted from a local running row. Correct
the server's private PRP listener origin while retaining its public callback
origin, then rerun the same bounded artifact cell.

The startup fix now supplies the actual private HTTP listener host and selected
port to PRP registration. Public auth/runtime URLs retain their existing meaning;
remote transports retain their separate advertised endpoints. Twenty-six focused
runtime-origin, HTTP and PRP tests passed, and server typecheck passed. The next
artifact attempt must verify this boundary through the full product.

A test-only replay injector is ready for C5. Its 28 controlled tests exercise the
actual Driver/Client, one SSE cut after a complete native event, exact saved
Last-Event-ID, ordered withheld-frame recovery and deduplication. It preserves
and restores exact proxy bundle bytes and records only owned identity/cursor
digests. This is supporting proof only. A future live treatment must record both
bundle hashes, require the normal product result and grade real reconnect proof;
it adds no provider prompt to the selected continuation cell.

The local restart also reproduced a test-drive bootstrap bug: it used the public
callback-only `server.apiUrl` and stopped after a 404. Bootstrap API and browser
now derive their local origin from the actual started listener. Both IPv4/IPv6
regressions first failed; all 38 CLI tests and CLI typecheck then passed. The
same saved local instance remains the user-facing test environment. Repository
comment-policy cleanup changed no logic; in-memory CJS/ESM proxy bundles remained
byte-identical and the existing Grok identity check still passed. Rebuild and
record the final Rust artifact identity before carrying package proof forward.

The isolated development instance completed the ordinary Cursor Cloud setup path
through Save & exit, roster, agent overview, and Harness / Runtime reload. The
saved agent retained native Runner, repository, explicit model placeholder, and
organization-secret reference. It stayed paused with no provider session or run.
Missing-model and missing-key checks were visible. Test then reported the missing
public callback, before any provider prompt. These are local configuration
controls, not a successful authenticated Cloud setup or task.

That walkthrough exposed two defects now covered by regressions: shared
normalization injected `codexPermissionMode` after valid Cloud conversion, causing
HTTP 422 on save; the generic runtime form also exposed unsupported Thinking
effort. The fixed route regression executes PATCH, GET, resave and actual provider
parsing. Explicit incompatible user configuration remains rejected. Existing
Codex, Claude, Grok, Dot and Pi cases retain their behavior.

Supporting verification on the current source includes:

- 275 Runner tests across provider, native backend/launch/contracts and the
  existing semantic bridge; this includes the 26 driver-owned cases above and
  12 real loopback Cloud-client cases.
- Eleven executor cases cover actual Cloud admission, selected transport and
  credentials, owned artifact root, relay revocation and unknown accounting.
  Three runtime-helper cases exercise private files and a real Unix HTTP peer;
  three relay cases cover authentication, scope, expiry and revocation.
- Three explicit Product E2E cells are discoverable: task/artifact, same-Agent
  question follow-up and active-run UI Stop. Their 86 supporting cases and
  complete E2E TypeScript check passed. Missing configuration blocks before
  credentials or provider work. The suite refuses public history publication.
- Rust provider lifecycle and shutdown tests passed, including a regression that
  first reproduced process reuse and then proved a fresh sidecar with the same
  durable thread. Per-turn product execution does not retain a warm daemon.
- The Grok immutable profile advanced to v8 because its bound shared Runner
  configuration source changed. The historical v7 identity is preserved and
  remains decodable; this is an identity refresh, not new live qualification.
- `pnpm -r typecheck` and `pnpm build` passed. The first build stopped at the stale
  Grok identity; the next exposed invalid new test fixture types. Both failures
  were corrected. An earlier full test run was interrupted; the final
  `pnpm test:run` run is pending and cannot yet be claimed green.
- Token gates, map structural checks, and generated protocol checks passed.

The clean private Runner candidate tarball contained 1,696 entries and no
`node_modules` or symlinks. Its extracted proxy completed real stdio and Unix MCP
framing, exact synthetic tool input/result, controlled HTTP/SSE terminal lookup,
confirmed shutdown, socket cleanup and exit zero. Both proxy bundles matched
source and referenced only Node builtins. This proves that candidate's runtime
closure, not an ordinary public Paperclip installation or live Cursor work.

| Candidate artifact | SHA-256 |
| --- | --- |
| Private Runner tarball (14,012,694 bytes) | `7d06c80239725b36241db7fb96a6127efc757ae367b0f20843641a0544b9ed3d` |
| Packaged local daemon | `4492f56745b93392b89e016d2907478ebabcf1025099f79222d66a38dfc8f083` |
| Cloud CJS proxy | `2ccfd84f1acd7e2d15b85b1b772e46a6497b1febbe80c0fb85d6b4f59e909687` |
| Cloud ESM proxy | `a582f2b9c1075cfc2185b7d9351072dd06c6d4ae1744f7110873945a10053429` |

The observed controller platform was macOS 26.5.2 build 25F84, arm64, with Node
26.4.0. Node remains an operator-supplied runtime. Its observed 26-file dynamic
library closure digest was
`ce8e6d8d7e9845600a853d7d675810268c29126b6deaafdcc1337a4213c05c48`;
it is not a newly bundled or pinned Node distribution. Retest artifact identity
after a build input changes. No merge, public package install, publication, or
deployment has been performed.

The tarball proof was refreshed after the README's hosted-secret guidance changed.
README.md was the only changed extracted entry; all runtime artifact and Node
closure hashes remained identical. The full controlled packaged round trip and
shutdown proof passed again. The earlier tarball digest
`38bc7632101bdc890591dd58dfb9c75a0956a0c5f1db64c55d963af86c01a1ba`
is retained as historical evidence, not the current candidate archive.

Rollback means disabling fresh experimental admission or selecting the existing
legacy runtime for future work. Do not rewrite persisted run selection or erase
history. Existing native runs still need their cancellation, reconciliation, and
finalization paths. No merge, publication, deployment, or live completion claim
has been made by this plan.

---

<a name="source-doc-plans-2026-10-28-kimi-code-runner-integration"></a>

## Kimi Code native Runner integration — 2026-10-28

来源 `doc/plans/2026-10-28-kimi-code-runner-integration.md`

<a name="source-doc-plans-2026-10-28-kimi-code-runner-integration--kimi-code-native-runner-integration--2026-10-28"></a>

### Kimi Code native Runner integration — 2026-10-28

Owner: this chat, with separate provider, distribution, and product owners.
Baseline: `dce004259394486f6361d0c0dd5a33a5272acc0a`.
Branch: `codex/kimi-code-runner` in the existing managed worktree.
Delivery: tested, reviewable PR stack: Runner foundation, shared Core Stop
recovery, product setup and acceptance, then qualified pack delivery. Each slice
must compile and group cohesive behavior for review.
Merge, publication, and production deployment
are separate from this handoff. The user confirmed local plus Daytona acceptance.

<a name="source-doc-plans-2026-10-28-kimi-code-runner-integration--merge-integration--2026-10-30"></a>

#### Merge integration — 2026-10-30

The master integration keeps the existing released Kimi revision 17 and adopts
master's upstream-only release attestation. The old source-bound revision 17
fixture remains immutable historical evidence with no current launch authority.
The pinned Kimi 2.3.3 distribution and platform closure pins are unchanged.
Generated profiles, current digest admission, and shared remote installation
must pass again on the integrated source. Earlier native acceptance and public
packages retain their original source and digest; they do not establish fresh
live or ordinary UI acceptance for this integrated identity.

<a name="source-doc-plans-2026-10-28-kimi-code-runner-integration--release-contract"></a>

#### Release contract

An operator selects Kimi Code in native Runner, saves and reopens its exact
model/environment configuration, tests the runtime, assigns ordinary work, sees
streamed tools and output, receives independently verified files/artifacts and
durable task completion, and can Stop owned work. Existing legacy Kimi agents
and their history retain their current execution path.

- First environment: isolated local macOS arm64; remote: Daytona Linux x64.
- Runtime under investigation: official `@moonshot-ai/kimi-code@2.3.3`, ACP over
  stdio, behind the existing ACPX driver. The ambient Mac binary is 0.41.0 and
  cannot establish the new runtime's compatibility.
- Model: explicit caller-selected identifier, acknowledged before the first
  prompt. Qualification uses authenticated `kimi-for-coding`;
  discovery is never a product allowlist.
- Authentication: explicit company-secret `KIMI_API_KEY` environment binding.
  Qualification uses only the active global login's short-lived access token;
  the provider accepted a real model/tool turn. Refresh tokens and login homes
  are never transferred. Managed Kimi account connections are deferred.
- Instructions: exact composed content must reach native model instructions on
  create and load, with correlated acknowledgment; missing proof rejects prompt
  admission. Current official ACP does not consume this field, so a pinned,
  provider-owned runtime patch is required unless a richer interface proves better.
- Required: model/instruction admission, scoped authenticated tools, streaming,
  semantic questions, permission decisions, cancellation, session continuation,
  terminal settlement, cleanup, clean installation, and the ordinary product path.
  Native question/plan controls are inventoried separately before any claim.
- Deferred unless separately qualified: managed browser login, active steering,
  inbound media, native question/plan controls, native child/background agents,
  first-class child projections, additional OS/architectures, and usage accounting.
  Native ACP reports context occupancy, not usable per-run token/cost totals.
  Dollar budget enforcement is therefore not a qualified capability.
- Spending: proportionate goal-authorized test/provider/infrastructure work;
  record material costs and unknowns, diagnose first divergence before paid retry,
  stop uninformative attempts. No recurring infrastructure commitment.

<a name="source-doc-plans-2026-10-28-kimi-code-runner-integration--architecture-and-ownership"></a>

#### Architecture and ownership

Provider translation and native patch remain Kimi-owned. Shared Runner supervision,
PRP transport, durable decisions, authorization, and task finalization retain
their existing contracts. Distribution is a pinned installed closure with no
fallback to ambient Kimi. Runtime admission remains pending until required live
qualification passes. Provider registration does not migrate legacy agents.

<a name="source-doc-plans-2026-10-28-kimi-code-runner-integration--current-release-state--2026-10-30"></a>

#### Current release state — 2026-10-30

The pending11 campaign is historical baseline evidence. Its final Daytona
Stop/new/resume attempt failed because canonical sandbox reuse left an earlier
lease for the same allocation without an explicit ownership handoff. The run
created all three provider turns and completed the authored reset, but source inspection correctly
rejected ambiguous ownership before file preservation. The original failure and
cleanup evidence remain unchanged; the campaign has nineteen passing distinct
cases, not twenty.

The repair records an atomic server-owned handoff on both lease rows. Recovery
accepts only the complete backward chain of inactive, finalized native owners
with matching company, task, agent, workspace, provider and allocation. Missing,
foreign, active, conflicting or additional owners remain blocked. The exact
producer regression fails before the repair and passes with real file copyback;
all 114 owning recovery tests pass. This is deterministic recovery evidence,
not a replacement for the live Daytona case.

The foundation was reconciled with master
`a8e07500db68f187b19de83823eb7fabf1196021`. Shared permission, turn attribution
and runtime activity changes required new native artifacts and fresh pending14
qualification. Its immutable declaration and Mac/Linux artifacts remain recorded
at their actual source identities. The pending11 nineteen passes remain historical
baseline evidence with no pending14 or later runtime qualification credit.

CI rejected a stale Pi fixture in a shared Rust unit test after candidate13 was
sealed. The corrected test advanced Kimi to pending14 before its shipping build
or live cases. Candidate13 and the original failure remain unchanged.

Pending14 has two accepted local cases: Stop/new and message-marker. Both retain
their original grade, scoped native14 audit and full physical host closure. The
next local Plan-revise-accept attempt failed before its revised model turn at
PRP `run.attach`: `ACPX durable launch profile digest does not match runner startup`.
The sequence stopped. Seven other local cases and all ten pending14 Daytona task
cases remain unstarted. The original failed Plan and earlier zero-capture diagnostic
stay unchanged; the diagnostic has no acceptance credit.

A credential-free owner regression reproduces the cold restore error. New-run
startup authority validates, but the saved launch digest still binds the prior-run
grant. The reviewed native repair proves that exact prior digest by changing only
the candidate run binding, retains full company/model/profile/closure/expiry/session
and artifact checks, and separates bare cold attach from authenticated warm rotation.
Its exact-final baseline fails; five focused tests and all thirty-five owning backend
tests pass. The initial sandbox TCP-bind failures remain recorded separately from
the successful loopback-authorized owning run. These controls are not model acceptance.

The cold repair shipped as pending15 at source
`9e82c00ad8e2eba628a33a2e1857379769ad7128`. All ten local task cases passed
with original grades, scoped native15 audits and physical host closure. The
causal Plan-revise-accept case reused the same native/provider session across its
first and revised runs. No pending15 Daytona model case ran. Its immutable Linux
image was built, independently checked, loaded once and published once at
`sha256:61b097ec5e1c581a0868c174881497fab556c9197d92261595ddc75469d1787f`.
The earlier public-push review rejection and later exact human authorization stay
recorded. This is an original-source artifact, not acceptance of a later runtime.

Master advanced to `0c70cedce9a803bdc201324528abb35e423e7cd0` before remote
qualification. The real reconciliation preserves upstream runtime-context and
sidecar contract generation, confirmation replay and provider-pack contract digest
verification. The critical Kimi inventory now has 58 source inputs. Maintained
identity generation derives pending16, Copilot91 and Grok18; Pi36 is unchanged.
Colliding Copilot88 and Grok15 historical fixtures retain the upstream canonical
filenames while the unmerged Foundation variants remain byte-exact under
branch-qualified names with explicit lineage and no execution authority.

All earlier pending15 passes and artifacts remain historical, source-bound
evidence. They supply zero pending16 acceptance credit. The earlier held qualified16
proposal is obsolete and remains immutable. The reconciled source requires new
native artifacts on both targets, exact installed pack verification and a fresh
20-case local/Daytona matrix with full resource, key and host closure before a new
ordinary qualification proposal. The existing immutable image may be a physical
base only when the normal installer verifies the current full Linux pack and
native daemon; its old pack is not relabelled as current. No new artifact build,
model test or promotion is authorized by this source proposal.

The pending14 zero-model Daytona preflight passed native create/load, HTTPS checks,
raw sandbox absence, complete scoped inventory and child-key revocation/list absence.
It made no model request and supplies zero task-qualification credit. The retained pending15
Foundation, Core and Product exact-head CI and reviews are green; the new private
master reconciliation has no published-head CI claim. Original runner-shutdown attempts and the single successful
failed-jobs-only retry request per Core/Product run remain recorded.

At pending16 source `603756c22b2e39de9b5b5c3c26a0eb23c67604a1`, the
causal local Plan and message cases passed. The next local ask-question case
failed with `native_finalization_missing: session returned no semantic result`.
Its native terminal reported completed/yielded without a semantic result. The
sequence stopped, and original/physical cleanup passed. The original failure is
retained for owner diagnosis. Current acceptance is two passed, one failed and
seventeen unstarted; no paid retry or source repair is claimed here.

A proposed ordinary qualified17 transition is prepared separately and remains
HELD. It must not be applied, built for release or deployed until Root accepts all
twenty pending16 original cases and their full closure at the frozen execution
source. Earlier pending15 local passes remain historical and supply no pending16
credit. This ledger does not claim a pending16 pass count, a qualified17 artifact,
a hosted result or permission to promote.

The held transition changes the top Product source only. Foundation and Core stay
at their reviewed pending16 prerequisite identities; no extra merge or mirrored
generation exists only to make branch metadata equal. The final qualified build
must bind its actual top revision, complete native58 inventory, full pack contract
and exact target artifacts. Ordinary startup and Test must work without a candidate
grant, and retained pending16 identities must remain historical-only for execution.
The actual accepted pending16 evidence and final qualified limitations must be
recorded before the eventual qualified-source commit and artifact build.

Pending qualification uses the existing trusted startup-admission channel with
exact company, model, profile, platform closure, expiry, run and session bindings.
A warm handoff may rotate only the authenticated run identity through the normal
Runner authority transition. Saved agent configuration cannot grant candidate
authority. Ordinary installed and hosted qualified setup must work without that
test authority.

| Required gate | Current evidence | Remaining proof |
| --- | --- | --- |
| Merged native behavior | Cold repair RED/GREEN retained; current master union and pending16 deterministic checks reviewed separately | Freeze reconciled source; build and verify both native targets and current pack contract |
| Local and Daytona acceptance | Pending15 ten local passes; pending14 Plan failure and all original records unchanged | Fresh pending16 twenty-case matrix and full closure; zero carried acceptance credit |
| Credential isolation | Protected startup and private-stdin SSH checks pass; pending14 zero-model preflight closes | Verify normal qualified setup and Test without candidate authority |
| Normal distribution | Maintained closure has eighteen public packages and four daemon targets | Exact qualified-source build, full checks and clean installed consumption |
| Ordinary product setup | Isolated hosted TEST workspace reserved | Installed Mac and hosted Linux setup/Test/save/reopen, assigned skill, download and reconnect |

Delivery remains a tested, reviewable PR stack and the isolated hosted TEST
workspace. Production deployment, fleet defaults, stable publication and GitHub
merge remain outside this handoff.

<a name="source-doc-plans-2026-10-28-kimi-code-runner-integration--historical-pending11-acceptance-ledger"></a>

#### Historical pending11 acceptance ledger

| Required gate | Environment | Observation | Verdict |
| --- | --- | --- | --- |
| Exact model and instructions | local and Daytona | Pending11 pinned native create/load/model/instruction controls passed on both platforms; the current authenticated product matrix remains incomplete | partial |
| Scoped tools and credentials | local and Daytona | Native v6 credential fences passed; the first pending11 Daytona task received its exact full scoped context result and reached the intended unanswered Write | partial |
| Ordinary setup | installed local and isolated hosted test | Ordinary connect/save/reopen/Test/run/reconnect and assigned-skill behavior remain required | unattempted |
| Useful task | local and Daytona | Pending11 local and Daytona file editing passed; ordinary installed and hosted downloads remain | partial |
| Human input and Stop | local and Daytona | All pending11 local human-input and Stop journeys passed; Daytona question, Plan and Write Stop passed; remote Stop/new/resume remains | partial |
| Continuation and child loss | local and Daytona | All pending11 local continuation journeys and authenticated Daytona native worker loss passed; remote Stop/new/resume remains | partial |
| Installed distribution | macOS arm64 and Linux x64 | Pending11 native closures, Mac binaries and immutable Linux qualification image verified; final normal public-package installation remains | partial |
| Regression and repository checks | candidate revision | Prior foundation/product heads passed CI and review; shared recovery and admission controls passed real PostgreSQL owning suites and focused tests; final integrated full checks remain | partial |

Current pending11 totals remain 0 fully passed, 7 partial, 1 unattempted of 8
gates. The two-environment matrix has nineteen distinct passing case records:
all ten local journeys and nine Daytona journeys. Daytona Stop/new/resume remains
required. Four original cases retain Core/source
`0ca0d6b87d6d69b8a900621fb834ed74cb1ae446` and suite V4. Nine later cases retain
source `d721f2f9052e19370985e53a7493e8792e319313` and suite V5. Six Daytona
cases retain source `e972a46e5aedfcb48d7cb61328e81fb70ce7dccb` and suite V5.
A fresh local Plan workflow at that last revision is representative handoff
evidence and adds no distinct case. Each record retains its original expected
terminal state; conversation continuity can finish in review. None is relabelled
as a later source or suite. Original material failures remain failed.

The final local Stop/new/resume result and cleanup passed. Its original strict
audit rejected the server-only `/new` record because that row retains the default
legacy field. A separate reviewed classification verifies the saved human command,
company/task/session generation, the complete two-event terminal record, and the
unchanged server branch that returns before provider selection or execution. It
also checks all three actual provider runs against the exact native Kimi11 model,
profile and scope. The original audit remains failed; the derived classification
has positive and negative controls, including conflicting duplicate rows in both
orders. It does not treat the reset operation as inference.

The next Daytona plan-revision attempt failed during shared agent-directory
adoption before the second provider turn started. Its original failed result,
cleanup failure and raw package remain unchanged. A real PostgreSQL regression
reproduced a metadata-only race: the collection worker changes `nextAttemptAt`
and `updatedAt` between the final predecessor read and the adoption claim. The
repair in code commit `759aad8f4fa8262b8af6e797617c0d89061681be` locks and rereads
the predecessor under the existing agent and lease locks, compares its complete
authority except those two scheduling fields, and retains the original claim
predicates with the locked timestamp. Eighteen real-database controls and server
no-emit validation pass, including competing owners, same-baseline receipt or
checkpoint changes, retirement, canonical changes and foreign scope. The original
incident did not retain its exact failed predicate, so the reproduced race is not
claimed as conclusive incident causality. Closed-field conflict diagnostics will
make a further failure discriminating.

The failed remote campaign's key is revoked. Additional cleanup uses raw sandbox
resource APIs with an explicit verified organization: a toolbox lookup returning
404 cannot establish sandbox deletion. Exact filtered inventory exposed two
archived verification probes omitted by the earlier summary. All eight known
owned allocations, including preflight, now return authoritative resource 404.
The provider list retains stale entries; every returned owned entry was separately
checked through the resource API. The earlier summary and failed cleanup grade
remain preserved. Future campaigns require the corrected raw-resource cleanup
and its real-SDK mocked-HTTP regression before allocation.

A separate host prerequisite failed before any test or model request because
PostgreSQL 18.1 exhausted macOS System V semaphores. Qualification uses a verified
official PostgreSQL 18.6 build with named POSIX semaphores through an isolated,
recorded worktree dependency binding. A fresh migrated control plane reached
health 200 at the actual source revision; a same-cluster SQL check confirmed its
version, database and empty company schema. Owned processes and ports closed.
The binding must be restored before normal package validation. Earlier PostgreSQL
18.1 evidence retains its original environment identity.

The source-mode Product E2E control plane serves the checked-out source. Its
source revision, production-byte baseline and separately compiled Core artifact
are distinct roles. Native Mac binaries and the immutable Linux image retain
actual build source `3a2dc2d78df0da51ef56dd6d898a2993496d3567`; neither is
relabelled or rebuilt for a Core-only ownership repair.

The shared directory repair passed a fresh local and Daytona Plan workflow,
including three native turns, the exact human revision decisions and resource
cleanup. Five subsequent Daytona cases passed: ordinary and structured questions,
structured-question restart, file editing, and restart continuity. The last
Stop/new/resume case failed before reset: the cancelled native turn retained a
workspace preservation obligation, and the saved `/new` message did not cross
that hold. The original failed result and its original cleanup grade are retained.
Independent raw resource checks found one stopped allocation despite an empty
filtered inventory; exact run, organization and ownership evidence authorized
its separate deletion, followed by an authoritative resource 404.

Native admission renewed the real preparation lease and changed the run to native
mode without retiring that earlier ownership. The recorded future expiry can
block workspace recovery after the provider has stopped. The original inspector
log does not identify whether its coordinator, active-control or preparation-lease
predicate fired first. A real PostgreSQL regression reproduces the stale fields
on both local and remote admission. The repair clears `controllerBootId`,
`controllerLeaseExpiresAt` and `executionStage` in the existing row-locked native
admission transaction. The current preparation owner is still validated before
the native coordinator commits. All twenty-eight controls pass, including foreign
and expired ownership, cancellation before admission, transaction rollback, live
preparation recovery and a later workspace synchronization failure. Workspace
preservation, native ownership and physical Stop guards stay unchanged.

The preparation handoff repair passed a fresh local Stop/new/resume workflow at
`a44ebc8abe8ebc766a207a9e68460db9829d6129`: three native runs, one authored
server reset, generation one and a fresh final native session. Original result,
raw evidence, native/control classification and physical cleanup pass. It is a
representative regression check and adds no distinct case.

A second real PostgreSQL regression found that a valid Stop can arrive after a
workspace check has saved a twenty-four to thirty-six second retry delay. The
existing post-cleanup callback did not advance that check when physical Stop
became confirmed. The shared repair records one marker bound to the same run,
recovery generation and closed native/physical receipt digest. Only the normal
post-executor cleanup producer records that evidence. The recovery service can
advance its matching Stop recheck once, preserving retries, window and provider
cooldown. A marker arriving while the worker runs stays pending until its failure
commit, so the notification cannot be lost. File preservation and model admission
remain under their existing owners.

The exact final positive fails against the prior implementation and passes with
this repair. Nineteen final focused controls and typecheck pass. The earlier owning
recovery and run-control suites passed one hundred thirty-two tests; those results
retain their earlier test-module identity. The positive uses the actual resolved
preserve-without-replay writer, saved human `/new` intent, real archive copy-back
and normal explicit continuation admission. It proves timely reset eligibility;
actual browser generation and a fresh native turn still require the final Daytona
case. No blocker, timeout, grading, schema or polling change is included.

The six shared Core source/test changes are a separate prerequisite,
[#18245](https://github.com/paperclipai/paperclip/pull/18245), based on the frozen
Runner foundation. Product retains its Kimi plan, UI, fixtures and provider files.
Product contains the real prerequisite ancestry, including queued-input repair
`5c964f5d3cfd65e493b92c53cfe0c80b0d21f54d`. The final compiled Core must
identify the integrated product source; earlier Core, native and image identities
are retained separately.

A further real PostgreSQL control reproduced an already queued `/new` request
being cancelled before provider admission and its saved wake marked skipped.
The shared dispatch owner now keeps only that exact current human wake deferred
inside the cancellation transaction. It requires the canonical no-execution proof,
matching native preservation action and unfinalized native baseline. The existing
queued-writer guard orders copyback after that commit. Real copyback and the
normal callback then adopt the original input once, including concurrent callback
delivery. Foreign, terminal and unverified requests remain fenced. The unchanged
production patch passed 164 owning tests; final focused controls, the actual
stranded-recovery retry discriminator and no-emit validation passed. A saved prior
session reference remains a hint. The deferred wake prevents a competing automatic
retry; no new retry policy, queue hook or polling was added.

The extra cancelled admission receipt remains in the raw Product E2E evidence.
Kimi suite V6 classifies it separately from the three native provider turns and
the single authored reset. It requires the complete server event receipt and final
public proof of the human command, stopped source, preservation, authorization,
reset and fresh native session. Provider counts, deadlines and earlier grades stay
unchanged. Forty-nine focused controls and narrow typecheck pass. Controlled
Chromium exercised the prior count failure and corrected full flow; that is
fixture calibration, not live model acceptance. The nineteen accepted originals
retain V4/V5. Only the remaining fresh case uses V6, fingerprint
`f7883fff6c2a5fda14571ef150849e3d2514be036fed941e257276e6b956e5d7`.

Next, complete the one remaining Daytona Stop/new/resume case. The local
representative remains valid because the additional event behavior requires a
remote physical termination receipt and preserves local Stop policy. The
controller must check every exact sandbox ID from authoritative run records,
including failed attempts, even when filtered inventory is empty. Retain the
nineteen passing cases only under the explicit source impact record. Qualification
promotion remains held until twenty distinct cases and physical resource and key
closure are verified.
Afterward build the normal four-platform daemon and eighteen-package distribution,
verify ordinary installed local setup, and deploy the exact qualified revision
only to `kimi.test.paperclip.app` for normal configuration, assigned-skill, CSV
download and persistence checks. Those installation and hosted journeys remain
required. Production, fleet defaults, stable publication and GitHub merge remain
outside this handoff.

<a name="source-doc-plans-2026-10-28-kimi-code-runner-integration--earlier-pending11-recovery-observations"></a>

#### Earlier pending11 recovery observations

The following observations retain their original source, artifacts and next-step
context. The current state above supersedes their campaign instructions.

At this earlier snapshot, pending11 totals: 0 fully passed, 7 partial, 1 unattempted of 8 gates.
The current twenty-cell matrix has four passing cells on frozen Core/source
`0ca0d6b87d6d69b8a900621fb834ed74cb1ae446`, pending Kimi11 and suite V4:
local native Write Stop, local native worker loss, local message-marker, and
Daytona native Write Stop. Their original reports retain that identity; sixteen
cells remain. Original failed attempts remain failed. The fixture-only V5 successor
clarifies Plan marker formatting and expands detailed run evidence without
changing their task prompts, graders, Core, native closures, or immutable image.
The remote observer source hash changes with its new diagnostics and remains an
explicit test-identity derivative in the scoped context; full model-facing byte
equality is not claimed. Original Stop did not invoke the fault branch, common
observer functions remain unchanged, and fresh authenticated worker-loss coverage
through the new observer is required before final acceptance. Profile9 results remain
historical support. These grouped gates do not replace per-cell evidence.

The explicit-only `kimi-qualification` Product E2E suite has 20 required cells:
message-marker, plan-revise-accept, ask-question, structured-question-resume,
structured-question-restart-resume, file-edit-validate, continuity-restart, and
stop-new-resume, native pending-permission Stop, and native pending-permission worker loss, each on local and Daytona. Each has one required repetition and
zero automatic paid retries. Historically, all ten profile9 local cells passed
with report packaging and cleanup. Stop retains source `821256d6`, campaign
`local-2026-10-29T14-46-04-979Z`, run `91557abb-b9c0-422d-af1e-f0e82e948e96`.
The other nine retain source `f7ac439e` and their individual campaigns between
15:10 and 15:33 UTC. The qualification-only observer correction leaves all native
runtime/profile/image inputs unchanged. It reads argc-bounded kernel argv while
retaining exact compiled-loader hashes, sealed native bytes, inode, ancestry and
run identity; a real compiled native/ACPX peer proved title mutation, excluded
an environment canary, rejected foreign/ambiguous targets and retired the child.
All ten original result hashes were independently checked. The four earlier local
failures remain unchanged alongside their later diagnoses and cleanup receipts.

Historical profile9 Daytona qualification stopped at its first lifecycle case.
A later independent message-marker control passed all six matchers, durable Done,
native Succeeded and cleanup on source `50736cb6`, run
`0a809b5e-9a82-4590-9283-cbaa359f676f`. That is one case, not the full matrix.
The first launch stopped at
admission because two executable digests were missing; no task or sandbox was
created. With the exact image Node/runnerd digests supplied, the first actual
Stop cell failed before provider startup: setup Test could not reach the global
Kimi catalog. Its failed/cleanup-failed grade is preserved. Six archived Test
sandboxes were subsequently ownership-verified, deleted and checked absent404;
that post-failure recovery does not change the original grade.

Assigned-skill behavior and ordinary connect/save/reopen/Test/run/reconnect remain
separate requirements, including the requested hosted test workspace.

<a name="source-doc-plans-2026-10-28-kimi-code-runner-integration--earlier-state-before-fixture-v5"></a>

##### Earlier state before fixture V5

Four current cells passed with independently checked report hashes, native profile/model identity, terminal state, and cleanup. Local Plan acceptance then stopped because the model omitted the required draft marker in its actual `write_document` input; saved bytes, API reads, and the Plan UI matched that input. The strict marker and revision/approval checks remain. A fixture-only successor makes the literal first-line format explicit and increments the Kimi definition to V5; a later passing response does not establish reliability or alter the original failure.

The first current Daytona worker-loss attempt failed inside its one-shot fault observer. Its original diagnostic erased the failing guard and cannot establish whether a signal occurred. A separate no-network Linux x64 control used the immutable image, actual Kimi and compiled ACPX, and a simulated model. Python 3.13.5 process-handle signaling and all fourteen Linux selector controls passed. The real pending Write was reached, then inspection failed with a missing-file error before any fault signal. Normal Stop retired all seven owned processes, and both controllers independently verified the sandbox absent before the temporary key was revoked. This is diagnostic evidence, not authenticated task acceptance. A second inspect-only control located the exact read: the selector resolved the authenticated parent executable to a deleted Linux memfd alias, then tried to reopen that name instead of its held descriptor. It failed before signaling. Its normal Stop retired all seven processes, and sandbox deletion and key revocation were independently verified. The descriptor correction then passed a same-process Linux comparison: the old selector reproduced that exact error, the corrected selector verified the held executable and its kernel seals, and the unchanged process-handle operation killed only the owned native Kimi child. The unanswered permission expired with `provider_process_lost` and replay disabled; a correctly scoped stale approval failed, no file effect or second model request occurred, and all seven owned processes retired. Sandbox deletion and temporary-key revocation passed independently. All model responses in these controls were simulated. Fresh authenticated worker-loss acceptance remains required. The existing TypeScript wrapper still expected fourteen Python tests after the suite grew to twenty-five. It reproduced that count failure, then passed all four checks after its expected count was updated. This correction changes test accounting only.

Pending Kimi11 and Copilot83 are frozen after the actual lock-refresh prerequisite
was merged. The prerequisite's squash commit has the same complete tree as the
reviewed source. Genuine merges preserved all published identity fixtures and
the managed lockfile; no history-only reconciliation or policy bypass was used.

Fresh pending11 Mac native controls passed. The Linux qualification image was
built, published under an immutable digest, and independently checked against all
42 exported layers, native executable hashes, and installed metadata readers.
These are delivery prerequisites, not the twenty authenticated Product E2E cells.

The first pending11 Daytona Stop attempt reached real inference, one normal UI
Allow once for the scoped empty-input context read, and the exact intended native
Write permission. It failed before submitting Stop. The fixture incorrectly
equated the native turn with the controller envelope turn and tried to parse a
bounded display event as the full tool result. The official encrypted checkpoint
retained the full matching result and its completed delivery acknowledgment.

The run then reached its configured 120-second timeout. Recovery later overwrote
that error after mistaking the remote numeric PID for an unrelated live process
on the controller host. Commit `a24ebd5e7e3fa0d086e91cd3824efd52c8eaee0b`
requires exact current host-authored local process identity before local probes
or clearing. Remote or unknown identities stay under native recovery authority.
Real PostgreSQL tests reproduce both remote collision states, preserve verified
local live/dead behavior, and retain authenticated remote termination handling.

The corrected fixture passed 62 deterministic controls, targeted typecheck,
and the real MCP/sidecar/Core-to-official-PostgreSQL boundary with seven
negative scope/session controls. It positively bridges native and controller
turns through the exact authenticated request and delivered command. It binds
the logical workspace separately from the physical observer lease and retains
the original calibration fixture as version1 beside the new version2 fixture.
The current suite is version4 and remains explicitly pending.

The next controlled attempt, on `23958e5ad07e0b93b8eef098a9d0038c215bad15`,
passed the full scoped context checkpoint proof and reached the native Write.
It then failed before Stop because the UI check counted all visible request
cards: the resolved context request and the pending Write. Its original
failed/cleanup-failure grade, 49 raw files and 65 executable snapshots remain
unchanged. Separate cleanup again verified all owned cloud resources absent and
revoked the temporary key. This is a second failed attempt, not Stop acceptance.

The corrected selector binds the exact target card to the independently verified
native pending callback before and after lookup. It retains resolved history and
the same card after cancellation or expiry. Ten Chromium controls reproduce the
old failure and reject wrong targets, duplicates, changed callback identity and
disabled decisions. The existing native/context controls and targeted typecheck
pass; suite version4 and its promised behavior are unchanged.

Fresh CI also exposed intended-local test fixtures that inserted bare PIDs without
using the real process-metadata writer. Those fixtures now use that writer and
retain their original recovery, contract and concurrency assertions. The separate
unknown-owner test kept its original assertion and exposed a real guard-order
regression: an observed run could lose its ownership warning. The minimal repair
restores the existing observed-owner warning before the unknown-ID hold, without
probing host PIDs or granting clearing, signaling or retry authority. Both unknown
and remote observed-owner controls pass, as do all 65 recovery-module controls and
the original assembled recovery cases. Real remote timeouts retain their errors.

The original failed/cleanup-failure verdict and raw reports remain unchanged.
Separate cleanup verified every owned sandbox absent and revoked the temporary
test key. The fixture's later close error did not establish its retirement seal;
no cleanup check is relaxed. The generic ACPX display clipping metadata defect
is pre-existing and remains a documented limitation; full model-facing delivery
uses a separate acknowledged path.

The repair changes controller recovery and qualification fixtures. It does not
change the Kimi native patch, either closure, the tested Mac binaries, or the
Linux image inputs. A new matrix revision must record the exact reviewed delta
and rebuilt server identity while retaining the original artifact build SHAs.
The next paid action is one corrected Daytona Stop cell after the rebuilt controller and
strict checkpoint/card admission controls pass. Its original grade, raw files and physical cleanup must
pass independent audit before the remaining nine remote and ten local cells.

After all twenty cells pass, promote ordinary admission in a separate reviewable
qualification PR, build the normal four-platform daemon/public-package set, and
verify the installed local UI. Then deploy the exact qualified revision only to
the user-approved isolated `kimi.test.paperclip.app` test workspace and drive the
ordinary hosted configuration, assigned-skill, artifact and persistence journey.
Production, fleet defaults, stable publication and GitHub merge remain outside
this handoff.

<a name="source-doc-plans-2026-10-28-kimi-code-runner-integration--reconciliation-and-earlier-qualification-history"></a>

#### Reconciliation and earlier qualification history

The following records describe earlier candidate states and their original
evidence. The current state above supersedes their next-step and blocker text.

The next shipping prerequisite is now frozen at the existing lock-refresh PR
[#18185](https://github.com/paperclipai/paperclip/pull/18185), head
`9600623783d118a79f8008deb9ab05d80715a15a`. Reconciliation is in progress;
the earlier master freeze below remains historical. The trusted repository
policy permits lock changes only through its maintained refresh branch or
Dependabot. This existing prerequisite contains the exact thirteen-line lock
correction already used by the candidate, with matching reviewed report proof.
It also inherits three newer master changes, including native finalization and
the Antigravity builder. Actual foundation merge conflicts make a genuine
reconciliation necessary. The new behavior and published identity bytes must
survive; no policy exception, mixed-branch rename, or history-only merge is used.

The builder is one of Kimi's 31 attested source files, so that reconciliation
requires a new pending identity, expected version11, and a later qualified
identity, expected version12. No full paid pending10 cell was started. Its
successful Linux build, zero-prompt native create/load proof, complete exported
image integrity checks, and controlled Mac native fence remain evidence for
pending10 only. The exported image is retained without ECR publication. A fresh
build and all twenty live cells will bind the reconciled candidate. Later
unrelated master activity alone does not reopen this prerequisite freeze.

The revised remote fixture also passed the actual maintained MCP-to-checkpoint
boundary and an isolated real PostgreSQL observer check. That check used the
official encrypted checkpoint loader in a read-only transaction, verified the
saved checkpoint remained unchanged, and closed the observer before stopping
its owned database. The integrated observer's bytes match the calibrated source.
These controls are prerequisites for the first live native Stop case; they do
not establish authenticated model behavior or full recovery acceptance.

The shipping baseline is now frozen at master `9f3fc2094f61e311b2c5adb4d5beccefc0199943`.
The reconciled foundation is `7c6cffafa26c70e50c241c71dd536aa79406041d` and
product code is `60f0bb7b3171e773f21fe80fb524d9130e36500f`, with 97 and 77
review paths respectively. Both existing PR branches were updated by fast-forward.
Published master identity bytes win over conflicting unmerged variants; original
candidate variants remain in preserved Git history and their evidence receipts.

Current Kimi10 is pending and hidden from ordinary selection, command digest
`sha256:c8a39af9d580cdb5fe20a3333a566e2f97a1b4ec3a0025cb647d2144df358604`.
The native2.3.3 patch v6 and vendor closures are unchanged. Current dependent
identities are Pi35, Copilot82 and Grok14. Earlier prepared qualified10 and
Copilot82 digests and the `9ba72696` draft image identity are obsolete and must
not be reused. Qualification will promote a new identity only after live gates.

Master adds reachable notification context/helper environment and Unix Runner
FIFO/listener/thread behavior, plus connection/restart ownership fixes. This
changes actual Kimi and native Bash execution, beyond identity text. All twenty
local/Daytona cells will therefore refresh against pending10, preceded by actual
native credential/context controls. Old9 grades and native binaries are not
relabeled as pending10 or as the final release.

The pending10 image build is pinned to product `60f0bb7b`, canonical candidate
content `af2d4e8d8ea38381eb265dfdf8141d23ca31369bcb7ae12db8c6daa1b34a4e15`.
Its source was verified through an anonymous public checkout; no operator or
provider credential is sent to the build. Later test-only changes require a
canonical image-input comparison, not a rewritten image provenance claim.

The foundation PR #18028 at `08a5516b` and product PR #18029 at `6123a67a`
had green CI at those heads. The product review was Greptile 5/5 with one
actionable report configuration load-order comment. That comment is addressed
in the subsequent harness repair; fresh-head CI/review remain required. Both
PRs remain draft because real acceptance is incomplete. Full typecheck and build passed. The
local full test command failed three AI-connection cases after a first 15-second
timeout, then accumulated an idle-transaction/TRUNCATE wait chain in the unchanged
Git-expiration suite. The three connection cases passed separately without
source changes. The full command was interrupted after recording the lock chain;
all owned processes and its database port were independently verified stopped.
This is not a full local test pass or an established explanation of every failure.

Recovery and re-evidence on 2026-10-29:

- The previous checkout and its worktree registration disappeared. The cause is
  unknown. Pushed source was restored into a newly attached managed worktree;
  frozen dependency installation and the full build passed again. Historical
  local pass logs and all ten audited result hashes survived, but the original
  raw report packages did not. Those passes are not reconstructed from logs or
  synthetic calibration evidence.
- Commit `6123a67a` adds an explicit absolute report-root override with unchanged
  default storage, physical output containment, and traversal/symlink rejection.
  Actual final publication was checked across checkout removal, early failure,
  redaction, and missing mandatory evidence. The repair passed 123 focused
  evidence tests, seven sentinel tests, harness typecheck, actual CLI admission
  checks, and independent outside-sentinel preservation. These are harness
  controls, not provider acceptance.
- All ten fresh local profile9 cells passed at exact `6123a67a`, including final
  packaging and cleanup. Their original packages now live outside the checkout.
  Independent collection rehashed all 221 files without mismatch; each owned
  server and embedded database stopped and each temporary data root was absent.
  The 19 retained run records are not a model-call count.
- An independent temporary Cloud TEST credential reached the global Kimi endpoint
  and the exact installed Linux9 runtime passed native startup. The first
  controller attempt then failed before any test body: a Promise resolver
  shadowed the path resolver during event validation. The original failed and
  cleanup-failed grade remains. Credential-free actual-event replay reproduced
  the error and verified the correction. Empty JUnit suites, retained Playwright
  events, and source readiness gates establish that product fixture allocation
  and provider admission were never reached. Owned processes/ports were absent;
  the independent preflight sandbox was deleted and checked404, and the temporary
  credential was revoked and checked absent.
- The corrected controller reached the actual first Daytona cell. That attempt
  failed closed at `remote_native_fixture:lease_metadata`: its fixture selected a
  reusable warm environment, while the native lifecycle observer requires an
  isolated non-reusable lease. The observer guard is retained. Both observed
  owned sandboxes were separately deleted and checked404; its temporary credential
  was revoked and checked absent. The original failed and cleanup-failed grade
  remains; model usage is unavailable. A narrow fixture-producer correction and
  fresh Daytona acceptance are required before qualification.

The follow-up harness repair at `d5fc5c42` changes only the two remote native
lifecycle fixture configurations to isolated non-reusable leases. The eight
other Daytona cases remain warm and all ten local execution inputs are
unchanged. This per-case override is included in the suite fingerprint. The real
fixture-producer regression first failed both lifecycle cases, then passed with
three unchanged controls. The strict remote observer is unchanged. The same
repair loads the normal campaign report setting from its local environment file
after admission, with a credential-free actual-launch red/green regression;
listing and installed-startup admission retain their prior behavior. Focused
catalog/producer/observer/storage checks passed 227 tests with one existing skip,
and harness typecheck passed. Native profile9, vendor closures and image inputs
are unchanged; retain the fresh local evidence at `6123a67a` and pin a fresh
Daytona campaign to the repaired source rather than relabeling old attempts.

Additional profile9 Daytona first divergences and shipping reconciliation:

- Restoring source did not restore its ignored Linux companion manifest/binary.
  The next run failed closed before launch. Exact image9 assets were recovered
  under a Linux-only release descriptor with their original source `5f4c9edc`;
  no other platform binary was invented or relabeled. Actual source, compiled
  Runner and compiled server-vendor readers passed strict manifest/profile/
  closure/binary checks, while the Mac daemon remained unchanged. This proves
  the scoped controller asset recovery, not a complete four-platform release.
- After those assets were restored, a real Kimi turn requested native Read for
  the bootstrap file. Its canonical request had no proven file target and was
  never approved. The lifecycle case timed out and failed session recovery;
  the original failed/cleanup-failed verdict is retained. All observed owned
  sandboxes and temporary credentials were separately retired and verified.
- A bounded real pinned-native control established that approve-reads delegates
  these provider requests; it does not automatically approve native Read.
  The proposed replacement uses server-owned get_task_context, whose empty-input
  schema and active-task authority are independently checked, with one explicit
  fixture-human approval after observer baseline and continuation publication.
  Unknown native Read is still unapproved and unqualified. Native Write must
  remain genuinely pending before Stop/loss. Synthetic proof rows alone do not
  establish delivery: production boundary calibration identified semantic input
  in the durable checkpoint and a delivered result command, rather than a
  semantic result event in the public run log. The checkpoint observer and full
  fresh runtime acceptance remain gates before using this replacement.
- The master merge preserved sealed private-handoff custody ahead of ordinary
  report-root configuration, including after dotenv. Actual private/public
  launch regressions passed 57 tests and a wrong-root mutation failed all four
  relevant cases. A missing upstream tar-stream lock importer was repaired by
  the canonical pinned package manager: exactly thirteen added lines, with no
  unrelated resolution churn. Frozen installation and Runner TypeScript build
  passed. Combined harness checks passed 325 tests with one existing skip, plus
  137 Node tests and six Rust notification controls with one existing opt-in
  ignore. Full repository checks and current-head review remain release gates.
- All ten fresh local9 report packages remain outside the checkout, and the
  explicitly approved 14.8 MB private backup was verified by full checksum,
  byte count and encryption read-back. Future raw payloads have no implied
  upload authorization from that one archive approval.

Material local attempts remain distinct:

- The first profile9 Stop attempt failed its outdated final UI oracle. Inspection
  also found duplicated partial assistant text; the provider-neutral consumer now
  respects the existing nested progress marker. Its retained event regression
  demonstrated red then green.
- A later Stop passed all behavior/cleanup checks but failed report packaging:
  custom screenshot filenames did not satisfy the existing `final-state.png`
  contract. Two capture names were corrected, with positive and missing-final
  packager checks. The original grade remains failed.
- One replacement failed before provider admission because two of its three
  credential-home quorum ports belonged to unrelated listeners dating from
  October 4 and 21. The guard correctly refused ownership. Foreign processes
  were untouched, and separate scoped cleanup verified our processes retired.
- The next local Stop passed behavior, report evidence and physical cleanup in
  33.8 seconds. The following provider-loss attempt reached an unanswered Write
  but refused fault injection: macOS `ps` renders loader bytes differently from
  the pinned argv. An unpaid real guarded-native probe reproduced that exact
  hash divergence. The corrected observer reads argc-bounded argv with those exact byte and
  ownership checks retained; the subsequent real loss cell passed.

Profile9 distribution proof now covers eighteen actual public-layout tarballs,
a clean scripts-disabled consumer, fresh installed CLI setup through the admitted
Node/npm proxy, network-denied reuse, unchanged lockfile and installed native ACP
create/load/model/EOF. No developer login home, refresh token, private database
override or model prompt was used for that packaging proof.

The native Linux image was built from frozen source `5f4c9edc`; later source
changes affect UI and test observers, with image inputs unchanged. An initial
export timed out after image construction and saved no smoke proof. The corrected
job `14af59a4-93be-4f83-990e-e308625ab1cc` completed in 9m40s with timestamped
stages, independently saved native smoke proof and a streaming compressed export.
Image ID is `sha256:139869415cdd7c7cd2a59f21626b8bdbbe0088f17209abf8cdda4f6a80b99718`;
content identity is `4560ebf62a9640e43aff893b1a6dd497746eeb2787732818b62acd911cdb0b7b`.
Create/load instruction acknowledgments and bounded EOF passed without prompts or
credentials. Local collection verified the full archive, source, profile,
closure, pack and daemon hashes. Its published immutable reference is
`public.ecr.aws/q2k8x0v0/paperclip/kimi-qualification-eed3@sha256:bad9994dadf1a55743dabed3cd3f785210131938d4407c8b0ca92a30a922c177`.
A real credential-free Daytona import/native smoke passed in 122.4 seconds on
Linux x64 with 4 CPU, 4 GiB memory and 10 GiB disk, then its exact sandbox was
deleted and checked404. It verified native create/load/model/instruction/EOF
boundaries without a model prompt. No authenticated Daytona task has passed. All
build failures are retained; the rejected IAM expansion
was never applied and no operator/provider token was sent to CodeBuild.

The user additionally requested hosted verification and confirmed an isolated
workspace at `https://kimi.test.paperclip.app`. It was created through the normal
Cloud UI under the existing authorized owner; the shared QA identity lease was
left untouched. It is active and empty on verified Core
`f8484a9f8d1f68e9534fee4f29e00e716dc680f4`, distribution `cloud-40777791731-1`,
not the Kimi build. A singleton TEST campaign enabled Native Runner on only this
workspace with matching applied/desired hashes; fleet defaults stayed unchanged.
Use the maintained Core preview deployment for this unmerged branch, record its
exact serving SHA/image, and qualify the Kimi user journey there. This does not
certify the private Cloud UI composition. No production or fleet-default change
is in scope.

The active remote blocker is now narrowed by independent controls. The same fresh
selected credential verifies through the host catalog path, while the actual
remote metadata helper returns `KIMI_PROVIDER_ERROR`. Installed helper/Node bytes,
profile admission and key/model forwarding match the expected boundary. A fixed
remote GET failed with `ECONNRESET` before HTTP, with sandbox blocking false and
no allowlists. Credential-free controls also reset for example.com, including
direct IPv4 curl, with no proxy variables present. All three diagnostic sandboxes
were destroyed and checked404. No TLS protection was weakened, endpoint switched
or inference attempted during those diagnostics.

[Daytona's current network policy](https://www.daytona.io/docs/en/network-limits/)
says Tier1/2 organization restrictions override sandbox settings. Its essential
service list includes `*.kimi.com` and `*.moonshot.ai`, but not the selected
account's official global `api.kimi.ai` endpoint. This is consistent with the
observations, not a confirmed cause: this key cannot read its organization policy
(HTTP401). It advertises only the public US target. The user was asked to confirm
full egress or another suitable test credential, while the existing TEST Cloud
provider setup is being checked. The global account must not be routed to the
separate CN endpoint as a workaround.

Critical path: establish legitimate Daytona egress to the global Kimi endpoint,
then run ten authenticated Daytona cells. Only after native qualification should
a new immutable profile promote ordinary admission/default packaging, with final
installed artifact/image checks and ordinary setup/assigned skills. Deploy the
exact candidate to the isolated test workspace, complete its hosted journey, and
finish the PR stack. A promotion patch has been prepared and tested only in TEMP;
it is not applied and does not count as qualification.

<a name="source-doc-plans-2026-10-28-kimi-code-runner-integration--evidence-and-first-divergences"></a>

#### Evidence and first divergences

- Frozen root dependency installation passed with the normal network-enabled
  package manager. Restricted-network signature fetch failures were retained;
  no signature gate was disabled.
- Runner TypeScript/Rust typecheck passed before final sidecar registration edits.
  Focused Runner contracts: 297 tests passed. Product setup/admission, token,
  catalog, and route checks have separate passing results; these are not live proof.
- Both locked runtime closures built in 8.4 seconds with 33 required npm packages.
  macOS arm64 installed native metadata and Linux x64 metadata under emulation
  passed create/model/load/EOF; Linux emulation is not Daytona qualification.
- Real bundled ACPX manager admitted exact `kimi-for-coding` and current bound
  instructions with physical cleanup. The first two attempted turns failed before
  semantic tool delivery. The second retained the native 403: account subscription
  lacked Kimi Code entitlement. Native CLI login succeeded, and the user then
  subscribed. Those failures remain failures; no cost counters were available.
- The first entitled turn completed native execution and called the exact MCP
  echo with the instruction-only nonce. Its smoke observer incorrectly expected
  `paperclip_echo` at a handler that receives canonical `echo`. Native arguments,
  MCP receiver error, and terminal completion establish a grading/observer failure,
  not a successful tool round trip. The corrected observer then passed a real
  authenticated semantic echo, native terminal completion, and physical cleanup.
  Its profile2 evidence is retained separately from the final candidate.
- Review found and corrected a real normal-path gap: the packaged sidecar's
  handwritten agent parser omitted Kimi even though direct driver metadata passed.
  Final sidecar checks and real Rust/sidecar product acceptance remain required.
- Native controlled-model probes use the actual pinned Kimi and bundled ACPX.
  They found upstream approval construction omitted `toolInput`; the owned patch
  now carries exact nested and UTF-8 arguments, including empty objects. Denied
  Write caused no file effect, and native HTTP418 remained a typed failed turn.
- The next probe found provider credentials inherited into native Bash. The
  patch filters `KIMI_API_KEY` and private instruction transport from native
  subprocesses while preserving explicitly assigned task variables. Actual ACPX
  always advertises terminal capability, which routed Bash through its own host;
  the final provider patch forces the owned filtered native process path instead.
  Final verification must observe zero `terminal/create` requests and no secret
  in the actual child, rather than merely inspecting a filtered object.
- Bundling exposed a `Function.toString()` source difference that changed patched
  native bytes. The patch now embeds one canonical static helper source; raw and
  archived CJS setup produce the same pinned output. Final source comment removal
  changes its byte identity again before profile4 freeze; old evidence keeps its
  original closure and profile identity.
- Required repository checks remaining: final full typecheck, supported full test
  run with the original infrastructure failure retained, full build, and the
  ordinary setup/save/reopen/Test/run/reconnect path. Token gates and map structure
  currently pass. Setup Test now uses the official authenticated model catalog;
  it does not claim inference, quota, or task execution from a metadata response.

The full repository build passed on candidate profile5. Its first Product E2E
message-marker attempt reached real UI/server/database setup, then stayed paused:
the installed-runtime-only Test warning is rejected by the ordinary agent lifecycle.
No model turn started. This candidate failure is preserved separately from the
retry. The correction performs a fixed-endpoint authenticated model-catalog probe
before reporting a successful Test. A real catalog request accepted the credential
and returned exact `kimi-for-coding`; the official `KimiCLI/2.3.3` client header
is required (a generic client was rejected with HTTP403). The selected ID is never
substituted. The first release also disables native question and plan tools so
only the promised semantic interaction path remains available.

Historical profile8 command digest:
`sha256:53c63af8722894e14d48ed55526f99fcd79e06c86ae1c7aa384ef7ee8c56efd4`.
Native runtime patch v6 SHA256:
`79980aa95c54f325a05cbdf883f74443705db28f3e412a1b5ae22929d939eb66`.
Closure pins: macOS arm64 `6038325abd0431c30097ff1f572a9b29816e1b4da372d8cb86b2ca5d18ea34e7`,
Linux x64 `105d8394adbbc76a953a12cc51b5288eb940ad693291e584f6cdc6407213164d`.
The actual native Kimi plus bundled ACPX controlled-service probes passed seven
requests for instructions/arguments/auth fencing/denial/failure, then nine for
pending-permission Stop and spontaneous owned native-worker loss. Both pending
callbacks aborted, stale approval caused no response/write/new model request,
and workers physically retired within five seconds. The model service was simulated;
these results do not establish authenticated product acceptance.

To retain native macOS Runner acceptance without changing shared IPC state, an
official checksummed PostgreSQL 18.6 build with named POSIX semaphores passed fresh
initialization, normal migrations, SQL empty-database checks, and cleanup. Only
this worktree's unshared native dependency entry was temporarily pointed at that
private build. It was restored before canonical public-package staging. The
accepted database process/version must be disclosed with each affected result;
no database fixture contract or tracked dependency file was changed.

Early campaign cost record: subscription model calls have no reliable native
usage counters; cost is unknown. At that point one cloud job was stopped before
building and no image or Daytona sandbox had been created. Original
403s, the grading defect, credential-boundary failures, and database setup failure
remain separate failed or blocked attempts; none are overwritten by retries.

The Code endpoint for this finite release is the global coding API
`https://api.kimi.ai/coding/v1`, matching the successfully restored account.
Mainland-region routing and managed OAuth refresh are outside this release.
Authenticated qualification binds only the existing login's access token to the
isolated run; refresh tokens and the ambient login home are not transferred.

The second local message-marker attempt reached the real model and tools. Run
`4d394aef-0e6a-49a8-9fb0-873651d0241f` finished in 24 seconds, accepted the finish
contract, saved task Done, and passed physical cleanup. Its original verdict is
failed: progress text and final text shared one provider item, so the visible
final bubble contained both. Native patch v5 now forwards actual turn-step UUID
boundaries. The Kimi projection validates their provenance and order before
passing generic assistant boundaries to Runner. It does not infer boundaries
from text, tools, or HTTP response identifiers. The actual native Kimi/ACPX
controlled peer passed this framing case alongside instructions, tool arguments,
credential isolation, denial, typed failure, Stop, and native-worker loss.

Historical profile7 verification: 162 sidecar/projection/metadata/instruction tests,
144 driver/projection tests, and 18 Rust provider-state tests passed. TypeScript,
Rust daemon staging, bundled entrypoints, and all three affected immutable
profile checks passed. The archived installer passed fresh public downloads,
offline reuse, tamper rejection and cancellation on profile7. Final installed
CLI/server tarballs remain to be rebuilt and checked. The full repository test
run continues against the owned migrated PostgreSQL 18.6 Docker database; the
earlier host semaphore and unmigrated-database setup failures remain retained.

The third local message-marker attempt passed all six independent matchers,
accepted finish, durable Done, and cleanup on profile7/source
`5fe7d496e1603626ceb5838f37c4fecce23580ee`. Campaign
`local-2026-10-28T14-24-09-928Z`, run
`68705f91-d195-4532-9fd4-e8b1826d6ed9`, completed in 45.1 seconds including
cleanup and evidence collection. Its rendered final reply is the exact marker.
The profile7 installed CLI/server tarballs also passed fresh public setup,
offline reuse, exact native create/model/load/instruction receipts and EOF.

Lifecycle authoring then found that native Kimi approval omitted its tool kind.
Patch v6 carries the native tool's existing canonical kind. The actual native
callback now passes shared normalization: exact Write target with Allow once,
Deny and Cancel; missing/foreign workspace contexts offer only Deny/Cancel and
reject acceptance. The complete nine-request controlled native peer passed.
The engine metadata correction and v6 change advance the installed closures.
Profile7 evidence retains its original identity; the affected permission and
installed-runtime paths require profile8 evidence before qualification.

CI found stale dependent provider attestations and fixture expectations. Pi31
attests the changed shared environment/sandbox sources without changing its native
closure. Copilot73 attests historical-profile decoding changes; Grok11 remains
current. Old fixtures stay immutable. Ninety-five Pi/Copilot installation tests
passed with one existing opt-in skip, plus 18 image contract tests and four Grok
identity-generator tests. Kimi lifecycle authoring passed 44 deterministic cases;
the exact Linux pidfd selector passed 14 real cases on native ARM64 Linux and 110
TypeScript observer/contract tests with one existing skip. Linux x64 emulation
returned ENOSYS for pidfd and is retained as an unsuccessful infrastructure
attempt; only actual Daytona Linux x64 can qualify that target.

The rebased profile7 full typecheck/build passed and profile8 full build passed
before the final dependent-provider identity refresh. The local full-test run
was interrupted after unrelated shared-database cleanup failures and stale
migration module errors. A fresh current-build isolated PostgreSQL migration
probe passed. A replacement full run and final checks remain required. Later
focused HTTP tests hit import/hook timeouts while host load was 63/120 with 92%
CPU use; their original failures remain retained, without committed deadline
increases. CI for the corrected source will provide an independent Linux check.

Review branches are published as draft PRs [Runner foundation #18028](https://github.com/paperclipai/paperclip/pull/18028)
and [product setup #18029](https://github.com/paperclipai/paperclip/pull/18029).
The first foundation review was 5/5 with no comments on its exact prior head;
the corrected final head requires a fresh review. Neither PR is ready for merge
until required product acceptance and checks pass.

<a name="source-doc-plans-2026-10-28-kimi-code-runner-integration--2026-10-30-native-behavior-and-cleanup-recovery-accepted"></a>

##### 2026-10-30: native behavior and cleanup recovery accepted

The profile 16 candidate (`e027eb4e…`, SDK 2.3.3, native artifact source
`603756c22b2e39de9b5b5c3c26a0eb23c67604a1`) has evidence for ten distinct
local behaviors and ten distinct Daytona behaviors. These are functional
acceptances, not twenty originally green attempts: local Ask retains its first
failure; the Daytona permission case retains an accounting-observer failure;
the final provider-loss case retains its original cleanup-failure grade.
Fixture/Core sources for the remote evidence are `8bc5ce3b…` and `e7f65045…`;
the fixture-only rebuild changed only build-info among 10,993 compiled files.

The final Daytona case delivered loss to the exact owned native child while
Write approval was pending. Its six matchers passed, including no file effect,
expiry of the original callback, rejection of stale Allow, one failed native
run, blocked task state, and complete native process retirement. Its workspace
recovery completed and confirmed stop, then deliberately queued sandbox
destruction for five minutes later. The test's 120-second environment-delete
wait ended before that ordinary cleanup deadline.

A separate recovery restored the same captured control-plane state to an
isolated working copy and used the normal server, company-secret rotation,
cleanup scheduler, and environment DELETE route. Cleanup became successful,
DELETE returned its documented HTTP 200, and the environment was absent from
the database. No model turn, new run, new lease, or direct domain SQL update was
used for recovery. Both the original and recovery processes, ports, provider
resources, and temporary keys were closed. Root's combined acceptance record
is SHA256 `25d0eae952eab91c6d54abb6850d4abf1b69f1045e7d7bb05333f8b87c184c0a`;
it preserves the original failed grades and distinguishes native proof from
later normal cleanup recovery.

The readiness correction waits for the same agent before changing permission
policy, avoiding invalidation of an in-flight verification. Setup and native
work now have separate finite windows, and remote deadline diagnostics identify
the operation without retaining SDK text. Canonical focused verification passed
223 tests with one existing Linux-only skip on Mac, plus the full fixture
TypeScript check. Native runtime bytes and model/callback limits were unchanged.
Profile 17 public-package installation and the actual hosted walkthrough on
`kimi.test.paperclip.app` remain separate delivery gates; this section does not
claim either has passed.

The cleanup fixture now uses one absolute Kimi deadline at the original test
start plus 660 seconds, within the unchanged 690-second total limit. It leaves
30 seconds for final evidence. Each DELETE request and retry sleep uses only
the remaining time. Other flows retain their 120-second default. The actual
canonical fixture tests passed 73 assertions across three files, including
ordinary deferred cleanup beyond 120 seconds, deadline exhaustion, request
timeout forwarding, and HTTP success versus pending cleanup. This source
correction does not regrade the preserved failed live attempt.

---

<a name="source-doc-plans-2026-10-29-antigravity-journey-to-eval"></a>

## Antigravity setup and two-turn file journey

来源 `doc/plans/2026-10-29-antigravity-journey-to-eval.md`

<a name="source-doc-plans-2026-10-29-antigravity-journey-to-eval--antigravity-setup-and-two-turn-file-journey"></a>

### Antigravity setup and two-turn file journey

This is the conversion contract for the recorded user walkthrough, not a runtime
manifest. The runnable contract and commands live in
[Antigravity agent journey](../tests/runner-e2e/ANTIGRAVITY-AGENT-JOURNEY.md).
Raw recordings and concrete account, company, agent, task, attachment and native
session bindings remain in private evidence. The aliases and hashes below locate
that evidence without publishing an authenticated screenshot report.

<a name="source-doc-plans-2026-10-29-antigravity-journey-to-eval--outcome-and-requested-delivery"></a>

#### Outcome and requested delivery

A person can add a Google Antigravity agent from the ordinary Agents roster,
reuse their saved Google subscription, test and finish setup, save an instruction,
and receive a readable file. A follow-up on the same task preserves and updates
that file, returns to Done, and survives reload.

- Suite: `antigravity-agent-journey` (explicit only).
- Profile: `runner-antigravity`; case: `saved-subscription-two-turn`.
- Execution ID:
  `antigravity-agent-journey.runner-antigravity.local.saved-subscription-two-turn`.
- Entry: the selected existing company's dashboard as its board operator.
- Measured creation: a fresh additional agent and one task with two work turns.
- Excluded: fresh Google signup/consent, API keys, gateways, other models,
  permission/question/Stop interactions, controller or provider loss, remote
  execution and a platform matrix. Registration is not global provider release
  qualification or unattended campaign qualification.

<a name="source-doc-plans-2026-10-29-antigravity-journey-to-eval--source-and-confidence"></a>

#### Source and confidence

The source contains two v1 logs. Both originals remain immutable. On conversion,
the original `render_journey.py --validate-only` accepted 38/38 and 9/9 screenshots.
Images A08, A17, A18, A19, A26, A36, A38 and B09 were inspected directly: ordinary
picker discovery, disabled assignment during preparation, actual readiness, clean
composer, saved instruction, accurate activity statuses and persisted outputs.
The HTML gallery itself remains unverified: the collection host rejected local
file preview. Schema validation, image inspection and gallery interaction are
separate claims.

| Alias | Original title and UTC interval | SHA-256 of original `journey.json` | Original verdict |
| --- | --- | --- | --- |
| A | Fresh Antigravity agent from setup to useful work — native .5; 2026-10-29 16:49:19.943–16:57:04.231 | `2064abfafffae4b77bdff364c6746a513dbd6df01e165fbc5450e36bc71520da` | passed; experience ready; 38 steps |
| B | Antigravity .5 second turn on the fresh agent; 2026-10-29 16:58:08.303–17:00:24.774 | `d34c581a1875032634a6dc5eecff11a94a5f98319e9b555ae0898848957d6942` | passed; experience ready; 9 steps |

Both attempts disclose implementation knowledge. A corrected first finish call
followed a genuinely rejected completion citation; it remains a failed activity.
The native `.5` candidate fixed the earlier global error broadcast, so completed
file edit/read activities stayed completed. Raw instruction and session-load wire
receipts were not archived. The saved Instructions-only nonce and independent
downloaded bytes establish the resulting behavior; they do not manufacture those
missing receipts. No fresh Google OAuth took place in A or B.

Independent private observation followed each browser-only phase. The retained
two-turn summary has SHA-256
`2f4a4b06357fb5b0f1db4e7df10a287114f3a8b45f05f0bb4101cd7c0b8879aa`.
Its actual downloads were independently read again during conversion:

| Turn | Bytes / newlines | Download SHA-256 |
| --- | --- | --- |
| First | 61 / 1 | `e229f07be3a7c6835f91f9bd07f7daf4bd19f839c91f2fdd17161867750d4483` |
| Follow-up | 119 / 2 | `b1bca87da838f17535613f48932a40043b9e31a820a43e4c9740d619e3dfac05` |

That observation binds each attachment to its own run, the exact requested and
effective `gemini-3.8-flash-low`, the same full tagged native conversation, accepted
results, committed finalization, applied Done decisions and released leases. It
also records both owned Runner/sidecar process groups absent and the provider
lifetime fence acquired/released. The first Done decision was later explicitly
superseded when the user reopened the task. Its accepted-result/assessment/Done
lineage and captured first settlement remain valid; requiring the *current*
coordinator pointer forever to equal the first Done would reject a correct
follow-up. The initial overly strict audit failure is retained privately beside
the lineage-aware observation; it is not a new product repair or erased attempt.

Earlier evidence remains separate:

| Alias | Original scope/verdict | Log SHA-256 | Conversion treatment |
| --- | --- | --- | --- |
| P1 | Additional-agent picker/draft only; passed, needs improvement | `e1f89d1771a495d5c9220ab4a3eb48b7f4b010dd448ea1bf4e4cd024487d05d3` | Discovery evidence only; no task or full setup claim |
| P2 | Native Test failed; failed, needs improvement | `fa3b4c02aec713a55371b833172410da816ab1304a9f77c6cb3451c8de07f83d` | Retain package-owner mismatch failure; no task ran |
| P3 | Native .4 setup and first task; passed, needs improvement | `8d56f5bc6b77d627f4b01dea038ee4b42d2e8b42b4b1587bf266e3cf7ada2fc1` | Preserve stale paused composer and erroneous activity errors; readiness and per-call status regressions |
| P4 | Native .4 follow-up; passed, ready | `0474ef042f1430c210d5175d44b7c35a3e5e48b7338d4e74aa0ae3378c4988dc` | Historical .4 only; does not qualify changed .5 runtime |

<a name="source-doc-plans-2026-10-29-antigravity-journey-to-eval--actors-setup-applicability-and-dependencies"></a>

#### Actors, setup applicability and dependencies

The fixed Playwright driver replaces exploration. The product agent and Google
subscription are real. An independent observer checks public records, downloaded
bytes and native lifecycle evidence. No semantic judge is needed for exact bytes,
identity or lifecycle. Synthetic oracle/report controls are labeled synthetic and
perform no provider work.

The UI promise is portable where the same product capabilities exist. Current
native admission has a complete maintained Antigravity closure only on macOS
ARM64. Application hosting and runner environment are separate axes; `.local.`
names agent execution, not whether the application is Cloud-hosted.

| Setup | Product applicability | Implemented / selected | Actual evidence |
| --- | --- | --- | --- |
| Attached self-hosted development target, same-host loopback local macOS ARM64, saved personal Google subscription, exact low model | Applicable with trusted candidate admission, account reuse and native lifecycle capabilities | Selected explicit cell | A+B exploratory live pass on native .5; converted fixed-driver acceptance is a separate attempt |
| Compatible self-hosted staging target with the same local runner capabilities | Same user promise; revision, auth and target prerequisites differ | Remote observer/setup adapter gap; current observer requires same-host loopback | Not run; missing fixture is not an unsupported-product claim |
| Paperclip Cloud with an admitted local macOS ARM64 execution target and equivalent account route | Conditional applicability; actual service/target capabilities must be established | Current config restricts hosting to self-hosted; Cloud adapter gap | Not run; no Cloud qualification |
| Linux, macOS x64, Daytona or another remote target | Current native closure/admission unavailable for this case | Excluded from current execution cell | No platform/remote proof |
| Fresh OAuth, API key or gateway | Meaningfully different authentication/setup variant | Excluded from saved-subscription case | No fresh-auth proof |

Required prerequisites are an attached, exclusively assigned test company and
local environment, exact expected serving revision and deployment mode, a
dedicated signed-in browser profile, and a current trusted operator candidate
admission. Admission remains a server-startup responsibility. Agent configuration,
environment variables or test payloads cannot grant it. The harness checks the
effective target, native version, platform, profile and closure pins rather than
silently switching provider/model/host. Missing or expired prerequisites block
before measured work. It never restarts or resets the attached target.
The selected implementation requires the same-host loopback target to verify
native process retirement through kernel birth identities and all three public
checkpoint lifetime fences. It has no managed-local bootstrap adapter; existing
workspace ownership establishes the test drive before non-paying preflight. The
roster must already contain a nonterminated agent to exercise the additional-agent
entry rather than first-company onboarding.

| Dependency alias | Consumer / phase | Requirement and delivery | Ownership / cleanup |
| --- | --- | --- | --- |
| `browser-operator` | Browser driver; prerequisite | Existing company member with board agent creation/configuration, instructions, task and connection-use rights; dedicated signed-in QA profile | Supplied user/profile retained; exclusive profile lock |
| `google-subscription-owner` | Browser user and connection; prerequisite | Same user as browser identity; existing personal Google subscription and personal default grant, exact private connection binding | Shared saved credential/grant retained; no default change or revocation |
| `product-model-account` | Newly created product agent; measured binding | Existing connection selected through ordinary Google setup; normal managed credential delivery; exact low model | New agent owned by attempt; managed credential refresh remains product-owned |
| `native-candidate-authority` | Attached server/native admission; prerequisite | Approved version/profile/closure/platform/company/model and finite expiry through trusted startup | Operator owns renewal; never copied into prompt or agent configuration |
| `independent-observer` | Harness; observation | Same session's bounded authorized read APIs and owned-file download; local native evidence only where its declared target permits | Read-only; private evidence retained |

Expected MCP connections: **none** for browser driver, product agent, observer or
authoring conversion. Native product tools are not an MCP dependency. No mailbox,
new passkey, billing-management credential, external App or new OAuth registration
is required. Concrete identity/session/cookie/account/connection and target refs
stay in an owner-only private setup file and existing credential store, not in
tracked examples or public metadata. Readiness verifies the consuming identity,
same-user personal grant, selected native capability and accounting policy before
use. Existing auth may refresh normally; fresh consent is outside this case.

<a name="source-doc-plans-2026-10-29-antigravity-journey-to-eval--source-step-disposition"></a>

#### Source-step disposition

`A` and `B` refer to the immutable logs above. Checkpoint names below describe the
contract rather than source step numbers. Waits become bounded assertions; source
timings are evidence, not sleeps. No measured agent/task creation moves into API
fixture setup. Every one of the 47 numbered steps appears once below.

| Source | Observed action/result | Phase / checkpoint | Disposition | Assertion / evidence |
| --- | --- | --- | --- | --- |
| A01 | Open test-drive root, initially loading | measured / dashboard | retain | Selected company dashboard is the entry |
| A02 | Dashboard loads, Agents visible | measured / dashboard | observation | Bound loading wait; ordinary sidebar route |
| A03 | Click Agents | measured / agent-roster | retain | Navigate through visible sidebar |
| A04 | Roster has New Agent | measured / agent-roster | observation | Correct roster creation control visible |
| A05 | Click New Agent; name required | measured / name-agent | retain | Visible dialog and disabled adapter action |
| A06 | Enter distinct name | measured / name-agent | retain | Attempt-owned name enables continuation |
| A07 | Choose adapter | measured / normal-picker | retain + recovery regression | Ordinary grid, Advanced collapsed; durable request identity before forwarding; response bound to future ID/creator |
| A08 | Scroll to Google card | measured / normal-picker | observation | Google Antigravity card outside Advanced |
| A09 | Select Google card | measured / select-antigravity | retain | Configuration action becomes enabled |
| A10 | Configure agent | measured / google-connection | retain | Google-specific connection choices |
| A11 | Find personal saved default | measured / saved-subscription | observation | Exact personal default binding and reuse control |
| A12 | Use saved subscription | measured / saved-subscription | retain | Ordinary connection reuse, pending state |
| A13 | Configure opens with low model and Local | measured / model-environment | observation | Exact selected low model/environment |
| A14 | Run real setup Test | measured / native-test | retain | Prompt-free native runtime check |
| A15 | Connection successful | measured / native-test | observation | Successful check and enabled Finish |
| A16 | Finish setup | measured / finish-setup | retain | Activate the same owned draft |
| A17 | Finishing; assignment disabled | measured / readiness | observation | Never call pending activation ready |
| A18 | Actual ready; assignment enabled | measured / readiness | observation | Same persisted agent becomes invokable |
| A19 | Open first composer; no paused warning | measured / first-composer | retain | Correct agent/model and no stale pause |
| A20 | Escape empty composer | measured / configure-before-work | retain detour | No task created before instructions |
| A21 | Open agent from sidebar | measured / agent-overview | adapt | Follow ordinary Agents roster and search the exact owned name; the recent sidebar list is bounded |
| A22 | Idle/configured; no runs | measured / agent-overview | observation | Same owned Google agent and exact model |
| A23 | Open Instructions | measured / instructions | retain | Entry AGENTS.md and edit controls |
| A24 | Edit existing entry text | measured / instructions | retain | Preserve default instruction text |
| A25 | Add instruction-only marker | measured / instructions | retain | New nonce supplied only in instructions |
| A26 | Save changes; saved state | measured / instructions-saved | retain | Persisted instruction, no unsaved state |
| A27 | Assign Task from agent | measured / task-composer | retain | Same ready agent/model, no pause |
| A28 | Ask for configured marker, omit its value | measured / first-task-prompt | retain | Prompt cannot supply expected first-line bytes |
| A29 | Create task | measured / create-task | retain | Capture exact owned task immediately |
| A30 | Open Recent Tasks entry | measured / open-owned-task | retain | Follow visible newly created task link |
| A31 | In Progress / native work | verification / first-working | observation | Same task/agent; bounded start |
| A32 | Actual 61-byte result card arrives | verification / first-delivery | observation | New attachment correlated to owned first run |
| A33 | Open actual file; first finish rejected | verification / first-file | retain + recovery regression | Read/download actual bytes; preserve genuine rejection |
| A34 | Expand history after finish rejection | verification / activity-status | adapt | Open ordinary More messages when saved history is compacted, then expand activity; match actual native `tool_call`/`tool_result` (`kind: tool`) and canonical `provider_activity` rows while retaining A36 per-call attribution |
| A35 | Done after corrected finish | verification / first-settlement | observation | Own accepted result, committed finalization, applied Done |
| A36 | Completed edit/read, only actual finish failed | verification / activity-status | observation + recovery regression | Completed tools stay completed; do not force live rejection |
| A37 | Reload first result | verification / first-persistence | retain | Durable navigation boundary |
| A38 | Done and actual file survive reload | verification / first-persistence | observation | Exact visible task status plus independent saved bytes |
| B01 | Begin from same completed task | measured / follow-up-entry | retain | First settlement/output preserved before next trigger |
| B02 | Enter preserve-first-line/append-new-line request | measured / follow-up-prompt | retain | New nonce only; original marker not repeated |
| B03 | Send; task reopens/queues | measured / follow-up-send | retain | Same task and agent; exact new run bound |
| B04 | In Progress; existing file read | verification / follow-up-working | observation | Same native conversation; prior file read evidence |
| B05 | Second Done and new attachment | verification / follow-up-settlement | observation | Own accepted/committed Done lineage |
| B06 | Open actual 119-byte file | verification / follow-up-file | retain | Distinct second attachment, both exact lines and bytes |
| B07 | Reload final result | verification / final-persistence | retain | Durable second navigation boundary |
| B08 | Done and updated file persist | verification / final-persistence | observation | Same task, updated actual file, no stale first artifact |
| B09 | Scroll to latest result/viewer | verification / final-result | observation | Final checkpoint image and actual download, no prose-only pass |

<a name="source-doc-plans-2026-10-29-antigravity-journey-to-eval--acceptance-ownership-and-execution-bounds"></a>

#### Acceptance, ownership and execution bounds

The observer is armed before each UI mutation and journals immutable owned
agent/task/run/artifact IDs as they become available. It rejects a wrong company,
agent, task/run, stale first artifact, empty file, missing proof, model mismatch,
conversation mismatch, uncommitted completion, pending lease or uncertain
retirement. Exact synthetic pass/fail/missing-evidence controls calibrate the same
oracle and normal report importer. Visible status checks target the exact task's
property; hidden menu items, SVG titles and narrative “Done” cannot pass them.

The first line derives from a fresh attempt nonce saved only in Instructions;
the second line derives from an independent follow-up nonce. Expected bytes are
computed by the observer. Fixed historical 61/119-byte sizes are source evidence,
not fixture constants for different nonce lengths. Each download must be bound
to its own task/run and actually match the independently computed content/hash.
After each turn, accepted native result, committed finalization and applied Done
decision lineage must agree. Same conversation does not require same physical
daemon: the source retired the first owners and resumed with fresh owners.
The native Runner instance ID is session-scoped in the recorded `.5` runs.
Freshness therefore compares each independently observed primary Runner PID and
OS birth identity, with its exact run and `per_turn` argv verified; changing only
a sidecar or journal digest cannot satisfy that gate.

Exactly two task work turns/runs are admitted in one selected case and one
attempt, with finite whole-attempt/per-turn deadlines, no automatic retries and
the startup authority's TTL. `budgetCents` (at most 1,000) is an observed known-cost
stop threshold, not a hard currency cap. It cannot cap missing prices, unknown
subscription charges or already in-flight usage. The fixture creates no agent
budget policy or QA override: the operator's existing policy and the new agent's
inherited policy remain unchanged. Current budget incidents, held charges and
unpriced-usage rules retain their authority; the fixture does not clear flags,
resume repeatedly or weaken policy. Native Test is a zero-turn
account/model/retirement probe; an unexpected inference edge or extra task run
fails the bound and remains in accounting. Measured token usage and missing
prices survive packaging as unknown cost rather than free work. No recurrence
is requested.

Supplied company, environment, browser user, saved Google connection and default
grant are retained. The ordinary draft POST is forwarded unchanged only after
its safe identity subset is durably journaled: future setup ID, company/name,
origin, intended harness and preflight creator. Serialized private temp-file
fsync, atomic rename and directory fsync keep later interruptions from truncating
that identity. A lost response can be recovered only by exact-ID and creator
readback with unique company/name binding; pending 404 stays unconfirmed. No
historical source request is inferred or reconstructed from a later agent row.
The new measured agent, task and any owned active work are journaled incrementally.
Teardown cancels/stops only owned work, waits for
settlement and physical retirement, then removes or pauses/retains the owned
agent as declared. Retained task history is inspectable; it does not authorize
future dispatch. A forced interruption retains a private ownership receipt for
the existing recovery command. Cleanup failure stays separate from the primary
failure; late cleanup writes a new receipt without rewriting the failed attempt.
An authoritative cancellation before native selection has a separate no-launch
receipt: settled preparation, explicit absence of native ownership, settled
accounting, and the exact environment lease's concrete release time. A lease
marked expired is accepted only for this no-launch variant when its release
precedes preparation settlement. Native success still requires released lease,
captured process births, absence of all owned processes and all three fences.

<a name="source-doc-plans-2026-10-29-antigravity-journey-to-eval--integration-and-handoff-record"></a>

#### Integration and handoff record

The registered catalog/profile/case, measured Playwright flow, independent
oracle and result integration belong in `tests/runner-e2e`, alongside existing
provider-connection target/browser helpers. This is a separate suite because the
existing connection suite requires **fresh** credentials; changing that invariant
would mislabel saved subscription reuse. No second runner, report schema,
dashboard or scheduler is introduced. Private setup/native evidence uses the
existing retained-attempt boundary. Authenticated setup images are never marked
public-fixture screenshots.

Mapped capabilities require actual assertions: `agents/hire`,
`agents/instructions`, `runs-adapters/validation`, `runs-adapters/session`,
`tasks/create`, `tasks/completion`, `documents-artifacts/attachments` and
`documents-artifacts/work-products`. Visiting other surfaces adds no coverage.
The runbook records exact discovery, credential-free calibration, readiness,
run, normal report and owned-resource recovery commands. Fixed-driver live
attempts, serving/driver/report revisions, actual setup, failed attempts, tokens,
unknown prices and cleanup are separate from the historical A+B proof.

Delivery state: source recovered, original logs validated, decisive images and
actual retained file bytes inspected; conversion implemented in the accompanying
case. Credential-free results and any fresh live attempt are recorded in the PR
and normal attempt artifacts. Historical A+B qualifies only its declared
attended local candidate scope. Other hosting/auth/platform cells remain unrun.

---

<a name="source-doc-plans-2026-10-31-zero-downtime-web-deploys"></a>

## Zero-downtime web deployments

来源 `doc/plans/2026-10-31-zero-downtime-web-deploys.md`

<a name="source-doc-plans-2026-10-31-zero-downtime-web-deploys--zero-downtime-web-deployments"></a>

### Zero-downtime web deployments

Current state (2026-11-02 18:31 UTC): cleanup recovery PR
[#18633](https://github.com/paperclipai/paperclip/pull/18633) merged as
`60a99307b3bb1062078d35af6677e3f377d8bab8`. Its final head passed all PR CI,
full local typecheck and build, and seven focused cleanup regressions. Greptile
reviewed that head at 5/5; both review threads are resolved. The duplicate full
local test run was stopped after six chat shards passed, while general suites
were still running. Its incomplete local result is preserved separately from
successful full PR CI.

Canonical Linux release verification failed on the unchanged two-second busy-row
startup test on several consecutive revisions, including the cleanup merge.
The held-row diagnostic completed in 420 ms on macOS without a database lock
wait. Inspection found that `currentNativeControllerIdentity` always called the
server-info snapshot, which synchronously probes Git three times even when the
OS process birth time is available. Controlled one-second delays in real Git
commands reproduced the exact startup assertion failure with real PostgreSQL.
The follow-up separates the constant fallback process birth time from diagnostic
Git metadata. New regressions cover both available and unavailable OS birth time.
The two-second startup limit and release gates remain unchanged. Linux release
verification must pass before the new source can enter hosted qualification.

The follow-up is [#18649](https://github.com/paperclipai/paperclip/pull/18649).
Its first head received two 5/5 reviews and passed every CI test shard except
an existing voice-retention precision test. That test advances its fake clock
automatically while asserting behavior across a one-millisecond boundary. A
controlled 60 ms database-entry delay reproduced the exact failure. Holding the
clock fixed makes the same assertion pass with that delay; the final correction
only disables automatic clock advancement in that one precision test. The
original CI failure and both controlled results are retained. No production
voice code or assertion was weakened.

The earlier ten-roll result remains evidence for its recorded images. Neither
the cleanup fix nor the controller-identity follow-up has reached the staging
fixture. Final acceptance still requires a qualified compatible image pair,
fresh staging replacements, natural idle and browser sleep/wake, followed by the
isolated production canary. Cloud source is `b44304603d`; its private packages
require comparison against the new Core SDK and shared archive. Earlier candidate
Core `42c64d4ec4` differs in SDK; `b9e94b85a6` differs in shared types. Neither is
a valid rollback pair for the cleanup merge. No release gate was bypassed.

The production browser was signed in as Dotta B on the ordinary new-organization
form. No organization was submitted and no production config changed. The only
hosted target changed so far is the pinned staging qualification fixture.
Disposable local PostgreSQL and Moto S3 fixtures passed an independent object
read/write preflight. Docker subsequently stopped; local container qualification
requires restoring that dependency. Hosted acceptance uses real object storage.

Earlier retained evidence and failure history follows.

Date: 2026-10-31. Status (2026-11-02 17:23 UTC): Core #18554 is merged as
`1a6017d6460267ad89d7e1784e2b521c28d8e9ac`. The ten-roll and native-agent
proof used Cloud `461c4aea28`. Separately reviewed Cloud #1091/#1092 subsequently
reached staging as `89dd0cfec2`; their changes concern workspace cleanup and
Agent Computer resource fencing. Railway, fleet and deployment workflow paths
are unchanged. Production remains on its original controller revision; the
next manual controller deployment must use current reviewed master.
Both immutable Cloud distributions built from that fixed source passed packaged
Linux rehearsals through the Railway wrapper: 260 reads, 53 saves, zero failures,
legacy-volume migration, an unready replacement, and removal of both predecessor
homes. Each fixture cleaned its containers. These rehearsals do not exercise an
active agent or an actual browser. The two distributions have distinct image
digests but identical application source; their compatible rollback qualifies
artifact replacement, not compatibility between different source revisions.

The final Core PR has two 5/5 reviews and all required checks passed. One legacy
browser CI shard failed because its deferred-wake fixture observed no queued wake;
the unchanged case passed locally on isolated PostgreSQL and its single CI retry
passed. The original failure remains in the PR evidence. The full local live-agent
journey passed on `cc23019691` before the final non-suspended dispatch refinement;
that refinement passed its three focused Linux regressions, server typecheck,
build and final CI. Do not describe the earlier live run as a rerun of the merge.

The fixed canonical package baseline passed on the pinned migrated staging fixture
using the allowed one-time maintenance path. An actual Chromium tab running the
older UI reconnected, retained an unsaved title edit, and saved it through the new
server; an independent API read confirmed the title. That old tab opened the
Agents page, and all four previously captured asset hashes still match after the
old deployment was removed. Baseline maintenance interruptions are preserved and
are not counted as zero-downtime qualification.

The first ten-roll attempt was cancelled at step one, before Railway replacement.
The controller's pre-existing hot-upgrade allowlist named an older test stack,
so it drained rather than negotiated preservation of the new fixture's active run.
Continuous read/save and browser probes remained healthy, but this is NOT active
execution continuity evidence. The original command completed normally once; its
downloaded output bytes and native terminal were independently verified. The
owned fixture has been added to the existing allowlist without changing fleet
defaults. The normal staging controller workflow is applying that correction.
The rollout harness now checks both canary policy and positive tenant readiness
before submitting a campaign. The cancelled attempt remains failed evidence,
with no automatic campaign retry.
The configuration deployment then failed before Railway submission when Sentry
release registration failed or timed out. Its source checks passed; the original
logs are retained. One unchanged whole-workflow retry preserves attempt-bound
preflight requirements. That retry failed at the same pre-Railway Sentry request.
A read-only Sentry lookup confirms the release exists (HTTP 200). The canary-only
configuration was then applied by redeploying the existing successful controller
deployment: the source and replacement image digests are identical, and health
attests unchanged Cloud `461c4aea28`. Both failed workflow attempts are retained;
no Sentry gate was disabled and no new application release was built in this
configuration recovery. The new active-command attempt and gated sequence are
starting with the corrected controller. The first preflight stopped before task
admission on a missing optional plan's 404. `useIssuePlanDocument` explicitly
maps that response to null; an independent read confirmed no plan on the owned
completed task. The raw response remains recorded and the browser gate permits
only that verified path. The configuration redeploy's actual browser reconnect
was 1.22 seconds, with no probe read/save failure.

All ten Railway replacements are independently qualified. Final continuous proof
passed 12,521 reads and 1,566 saves, with every acknowledged save present exactly
once and all 34 file hashes matching. There were zero HTTP failures. Actual
browser reconnects across the ten deployments ranged from 1.16 to 1.29 seconds.
The old UI assets and original agent artifact remain readable after deployment
ten and provider cleanup. Both traffic observers have stopped cleanly. The first
replaced the webserver while the original eight-minute remote command was
running. Its one execution ID started before replacement and completed afterward
with exit zero. The second replaced the server after completion; a later follow-up
retained the same native/provider session and runner, with accepted native
terminals and finalized accounting for both runs. The 91-byte artifact was
downloaded and independently checked for exactly one start and completion.
Actual browser reconnects were 1.28, 1.16 and 1.25 seconds; continuous reads and
saves have no failures so far. Previously unopened Projects and Skills pages rendered in the
retained old tab. A title draft survived the third cutover and was saved through
the UI, then independently read back from the replacement.

The harness stopped after deployment three on another owned task's expected
missing optional-plan 404. The UI explicitly treats this as null. Both exact task
paths were independently checked, and the provider deployment, package eligibility,
serving identity, removal of the predecessor, browser timing and continuous probe
were revalidated. The failed original receipt remains unchanged alongside an
explicit classification review. The remaining seven replacements continue without
redeploying or retrying deployment three. An announcement also obscured one
sidebar click; its ordinary Dismiss control resolved that retained interaction
timeout. A separate large run-log diagnostic timed out; a narrower public-events
read succeeded and proves the original command's single execution identity.
A later bounded 64-KiB log read succeeded from shared storage after both the
originating webserver and remote sandbox were removed.

The native recovery event records SIGTERM without a retry run, then adoption of
the same runner at controller generation 2. Each of the two runs has exactly one
accepted result and terminal event. The independent accounting inspector has no
findings or pending work; the task totals 52.941 cents across two runs. Including
the earlier no-replacement attempt, staging has three estimated cost events totaling
113.84284 cents. The temporary agent is paused, its secret removed and the prior
company budget restored; all three provider resources are independently confirmed absent. The first delete
was refused while the sandbox stopped; that failure remains alongside the
successful cleanup after a fresh stopped-state observation. Both owned local
PostgreSQL/object-storage containers are removed; test evidence is retained.

Deployment nine also completed, but the local test reader observed the browser
snapshot while its writer had truncated the file. The campaign response was
already parsed and successful; the only non-atomic JSON read in that failing
checkpoint is the local browser report. A concurrent-write regression reproduced
the problem. The reader now retries only local JSON syntax errors for at most
100 ms; persistent corruption still fails, and HTTP/acceptance failures are never
retried. Deployment nine was independently revalidated without redeployment.
Both raw failed sequence receipts and their explicit classification reviews remain;
the ten provider deployments themselves have not been retried. The final staging
driver stopped at the harness failure and is being resumed from the retained
sequence. The normal UI's 256,000-byte run-log read also passes after replacement.

The first repair check stopped before mutation because an unrelated staging
campaign was active. That campaign has finished, and the pinned canary remains
active and unlocked on the qualified final image. Both one-target configuration repair campaigns passed: backup policy was
restored, the temporary marker removed, and durable files/shared assets remained
enabled on the same volume-free image. The current-image eight-minute natural-idle check failed with all browser pages and
traffic probes closed. Bounded SQL diagnosis found three completed native runs
still in agent-file collection recovery. Normal archive of both completed test
workspaces independently passed close-readiness and preserved saved workspace
files. It produced provider-confirmed destruction receipts for the latest leases.
Two copies then completed no-save cleanup, but retained stale retry deadlines;
the earlier run of a reused sandbox still lacks direct termination evidence even
though its validated successor allocation is destroyed. These are source recovery
gaps, not an idle-proof pass. No historical rows were manually rewritten. The
failed idle and cancelled browser lifecycle receipts remain unchanged. Fix
ownership belongs to remote termination proof resolution and agent-directory
cleanup scheduling; no polling cadence or sleep-safety check should be relaxed.

The isolated source branch is now based on current master `97c4dc969e`. The
recovery fix resolves the destroyed allocation through the existing validated
handoff-chain contract at read time; it does not stamp historical leases or infer
stop from task status. Agent-file cleanup also reconciles stale retry deadlines
with a receipt comparison. Both owning service suites passed 169 tests, and the
server typecheck passed. The first new deadline test caught a public guard that
skipped settlement; that failed attempt is retained and the corrected five-case
selection passed. The final seven-case selection passed, including a concurrent receipt change and
cross-company rejection. Repository-wide checks and PR review are pending.
This source has not been deployed and is not covered by the prior ten-roll proof.

Next: review and ship the cleanup fix, complete current-image idle/sleep/wake, then the
isolated production forward/rollback canary. No production deployment has occurred.
Dotta completed the authorized GitHub sign-in; the production browser is back on
the ordinary organization list. The production canary still waits for staging. Its new organization form is
prepared but unsubmitted. Production remains on its original controller revision,
with no campaigns, the single-volume default and continuous deployment disabled. Earlier
staging sleep/wake and natural database-idle proofs remain valid for their image.

Core #18543 merged as `7751fc3107` after 55 successful CI checks, Greptile 5/5
and no unresolved threads. It supplies runtime admission, immutable-cache
retirement, remote agent-file projection, and adoption using validated admitted
Runner instructions without rematerializing retired launch assets. The earlier
`67714af9ff` deleted-bundle failure is reproduced and fixed; the `cd690de4d3`
attempt was interrupted because the unrelated probe task blocked the business
all-tasks-done oracle. The probe now has a separate disposable company; the oracle
is unchanged. All test credentials, buckets and provider sandboxes were cleaned.

The complete retry at `f5915fdc33` exercised both replacements with 523 reads,
53 saves and 53 verified saves, zero probe failures. The original remote execution
survived with the same runner/session and completed once. Saved project tests,
file-reference continuity, and the later useful answer passed. The workflow still
FAILED: its later admission rotated native/provider sessions, and all four public
run records lacked the native terminal contract. These failures remain acceptance
blockers, not successful qualification.

The next slice owns those gaps at existing boundaries: instruction authority
exposes the committed entry digest without reading a disposable cache; heartbeat
session compatibility identifies immutable skill versions rather than their host
paths; the native receipt transaction publishes its accepted terminal contract
without depending on the originating adapter returning. Both regressions failed
before the changes. All 249 affected workspace/session, durable-file and control-
plane persistence tests pass, as does server typecheck. Assembled admission suites
ran 59 passing cases, but native resumption teardown closed every client on the
shared database host, including its fixture's admin connection. This reproduces
on clean master; limiting teardown to the owned database makes all 16 native
resumption cases pass. PR #18552 has a 5/5 review for the initial fix.

The next real attempt at `d2165dec5d` failed before B became ready: startup
recovery tried to lock a run still owned by A, hit a one-second PostgreSQL lock
timeout, and aborted startup. Its credential and bucket were cleaned; provider
cleanup is independently checked after the asynchronous stop/delete transition.
A three-case regression reproduces this for locked issue, run and coordinator
rows. The fix skips those locked rows, schedules the same concrete run through
the existing recovery retry, and avoids a diagnostic write that would wait on the
same lock. All 74 enabled restart recovery tests pass, including the assembled startup
caller; eight Docker-specific cases were not enabled in that run. Real content, skill-version,
model, credential and task boundaries remain compatibility checks.

The real retry at `aae8a53d01` reached a different startup failure: the readiness
gate treated a run still preparing its skill selection as an unmigrated skill
installation. Saved rows show committed version-backed skills and one admitted
run whose exact pins had not yet been published. The new PostgreSQL regression
fails before the fix. Startup now checks installation durability independently
of active run pinning; maintenance eligibility, migration and cache eviction
keep their conservative pin requirements. Missing durable versions still refuse
readiness. All 33 readiness, managed-skill and durable-file tests pass, with server
typecheck. The failed attempt remains failed evidence; its child credential,
bucket and all three provider sandboxes were cleaned and checked. Review also
replaced the whole agent-file manifest read with a scalar SQL digest projection.
PR #18552 merged as `c0550e7010` with all required CI green, Greptile 5/5,
and its scalar-query review findings resolved. The real `a15a12651c` attempt
passed both web replacements: 765 reads, 78 saves and 78 verified saves with
zero HTTP probe failures. The active execution survived once; the first three
turns retained the native/provider session and accepted terminal contract.
The fourth continuation FAILED: the retained Runner was safely suspended with
an empty outbox and no pending terminal, but warm recovery attempted live-idle
reattachment. Its provider state and diagnostics are preserved; all three owned
sandboxes were independently confirmed absent. The next bounded fix reuses the
existing per-turn suspended-receipt restoration for warm admission after cache
loss, preserving physical sandbox binding and ordinary admission fences.
A real PostgreSQL/Linux Runner regression reproduces the exact live error before
the fix. Recovery then exposed a second stale-cache read: source reconciliation
tried to stage new launch assets that the transport deliberately had not created.
The existing remote process launcher now passes its structured launch identity
to asset preparation, so reconciliation preserves the previous authority's
retained launch files. Both new regressions pass: three turns preserve one
provider thread after two cache deletions, including a failed remote state read
and retry. All ten Linux continuity scenarios and 1,067 surrounding boundary tests pass.
The exact `cc23019691` server build passes. PR #18554 has Greptile 5/5; CI and
its second review identified a narrower dispatch boundary: warm receipt
inspection must leave every non-suspended state to the existing live-adoption
checks. A new preliminary-read regression fails before that refinement. The
refinement plus both suspension regressions pass in a fresh Linux fixture, and
server typecheck passes. The first retry reused a container whose deliberately
failed pre-fix case left its live Runner on the ingress port; that infrastructure
failure is preserved. The local wrapper now creates and cleans one container per
invocation. This does not weaken the existing idle check or claim support for
adopting a persistently backpressured Runner.

The live Codex/Daytona attempt at that clean source PASSED on its first attempt,
with no automatic retries: 518 reads, 53 saves and 53 verified saves across both
replacements, zero probe failures, both complete predecessor homes deleted.
The active execution resumes under the replacement and completes once. All four
turns use the same native/provider session with accepted native terminal records.
The final turn runs the saved project and returns the independently checked
output. The original Git commit, untracked workspace reference, prior downloads
and revised files survive. Browser reconnection remains explicitly unqualified
in this API-led continuation case and must pass in the hosted campaign.
Child credential, bucket and local test-home cleanup passed. Independent provider
verification found two archived setup sandboxes left by the harness; those exact
owned residuals were deleted separately and independently confirmed absent,
preserving the failed automatic-cleanup verification. The product journey pass does not prove automatic fixture cleanup. The attempt's
reported-plus-estimated model/runtime cost is about $0.243. Its immutable evidence
is `zdt-live-2026-11-01T15-24-43-429Z` under the private live-evidence directory.

Review also identified save quotas incorrectly applied during cache recovery.
Recovery uses the existing inbound remote projection and preserves path/link
validation without enforcing save quotas on admission. Ordinary saves still reject
oversized changes. Related transport recovery tests passed 71 cases; directory
cleanup/cache-loss tests passed 20 cases after three timing failures in a broad
run. A separate CI attention-retention timeout reproduced on clean master: its
fixed clock fell behind database-assigned updatedAt. Advancing across the saved
deadline fixes it; all 53 tests in that file pass with original timeouts.

Cloud #1102 merged as `461c4aea28` and is serving on the staging controller.
The original enrollment completed using its original qualified image, a retained
detached volume, and the migrated decision key. The post-enrollment probe passed
20 reads and three saves with no HTTP/WebSocket failures and verified all 34 files.
The original browser tab reconnected and persisted a task title. Server logs later
showed old Agents chunks returned 404 and navigation recovered via a page reload:
this is migration continuity evidence, not uninterrupted old-tab asset loading.

Three eight-minute natural database-idle observations failed. A separate bounded SQL
attribution window saw no other app-database sessions; it is diagnostic stimulus,
not idle proof, and does not establish the source of provider activity. The third window, bracketed by closed SQL counter snapshots, recorded 36 transactions and small read deltas on environment setup, leases, environments and plugins; no app-row writes. A later scoped diagnostic found an abandoned ephemeral setup sandbox still
archived at the provider despite a historical cleanup-success row. The normal
verification worker revisited it every five minutes. After deleting that exact
owned sandbox, the product independently stamped its destroyed-resource proof;
no historical row or cleanup evidence was manually rewritten. The fresh provider-metadata-only observation passed: the same single volume-free
web deployment remained serving while Neon automatically suspended after its
five-minute idle timeout. No app HTTP or SQL was used during the observation. Automatic
idle sleep was correctly refused because this development fixture is not eligible
for the free/demo policy. Manual sleep with force disabled passed: the registry
reports sleeping, Railway has no active web deployment or attached volume, and
Neon is idle. The normal organization entry started wake, and Railway became healthy on the
same volume-free service. Post-wake proof passed 21 reads, three saves, a connected
WebSocket and all 34 file hashes. The browser displayed the retained task and saved
a new title, independently read back through the API. Automatic return from the
refreshing entry page was not verified; the browser navigated to the tenant after
readiness. Wake took several minutes while existing shared UI assets were checked.
Private receipts remain under the task's live-test, staging enrollment and hosted
probe directories; no credential or live target identity belongs here.

<a name="source-doc-plans-2026-10-31-zero-downtime-web-deploys--outcome-and-endpoint"></a>

#### Outcome and endpoint

Keep the main Paperclip web/API usable through an app-only Railway deployment.
A person saves or answers while an agent works, sees that execution finish once,
and continues with its saved result after both webserver replacements. Finish at
reviewed/merged changes and a verified forward deploy and compatible rollback on
one internal production canary. Fleet-wide production rollout and online schema
migrations are deferred. One-time maintenance for volume migration is allowed.

<a name="source-doc-plans-2026-10-31-zero-downtime-web-deploys--acceptance"></a>

#### Acceptance

| Case | Required evidence |
| --- | --- |
| Fresh and migrated data | Separate empty server homes share only Postgres, object storage and secrets; acknowledged bytes remain readable |
| A/B overlap | Continuous requests have no deploy-caused failures or lost acknowledged writes; no hidden client retries |
| Cross-process commands | Stop, answer and follow-up arriving at B reach execution owned by A through durable authority |
| Browser | Existing tab reconnects within five seconds and loads a previously unopened page after replacement |
| Agent | Same remote execution; one completion and accounting result; independently verified files |
| Later continuation | Another empty-home replacement after completion can continue the retained session |
| Failure and rollback | Unready B leaves A serving; compatible A/B/A rollback uses current shared data |
| Lifecycle | Repair and sleep/wake retain volume-free shape; idle database suspension remains possible |

Crash recovery is qualified separately from planned zero-downtime deployment.

<a name="source-doc-plans-2026-10-31-zero-downtime-web-deploys--delivery-units-and-ownership"></a>

#### Delivery units and ownership

The lead in this chat owns integration and target deployment; no other deployment
owner has been assigned. Preserve the existing five storage workstreams and their
evidence. PR #18403 is merged; implementation starts from Core `34f8d25089` and
Cloud `936e23c8` in isolated `codex/zero-downtime-web-deploys` worktrees.

1. Extend existing controller replacement / Product E2E owners with a two-server
   proxy, disjoint writable roots, exact artifact identities and retained evidence.
2. Close remaining authoritative agent-file and provider-backup storage gaps using
   existing storage/authorization owners, Postgres manifests and immutable objects.
3. Add readiness and bounded HTTP/controller handoff; durable cross-process work
   hints, ownership and live update reconciliation; retained compatible UI assets.
4. Add persisted Cloud `single-ephemeral` shape, explicit eligibility, migration,
   rollout, rollback, repair and sleep/wake behavior through the existing provider
   and campaign owners. Defaults: readiness `/api/ready`, startup 600 seconds,
   overlap 5 seconds, draining 90 seconds, retained volume/assets 30 days.
5. Qualify locally, then ten consecutive successful staging deployments including
   rollback, then a production canary forward deploy and rollback.

Existing active work must not block replacement HTTP readiness. Shared queues and
row ownership remain durable truth; notifications only accelerate reconciliation.
No permanent idle polling or idle database listeners. Ineligible stacks keep their
current path. Migrated stacks cannot accept disk-dependent configurations. Rollback
never restores stale local volume state after shared state advances.

<a name="source-doc-plans-2026-10-31-zero-downtime-web-deploys--feedback-and-current-state"></a>

#### Feedback and current state

First experiment: create and save through A, start empty-home B against the same
disposable Postgres/S3, read through B, switch traffic, then SIGTERM A under writes.
Qualify harness identifiers, evidence and cleanup before introducing live agents.
Next use the real Runner with deterministic provider, then Codex/Claude Daytona.
Measure one-time setup separately from repeated attempts. Keep failed evidence.

| Item | State | Next action |
| --- | --- | --- |
| Prior prerequisites | #18403 and all five storage workstreams merged | Retain the ephemeral filesystem contract |
| Core implementation | #18518, #18526, #18529, #18530, #18531, #18533, #18543 and #18552 merged; #18554 merged with all required checks and 5/5 reviews; both exact fixed images passed packaged migration and deletion; active hosted output verified | Finish hosted continuation and accounting reconciliation |
| Cloud implementation | #1096, #1098, #1099, #1100, #1101 and #1102 merged; #1102 serving on staging | Verify repeated Railway overlap behavior after Core recovery qualification |
| Staging | Original enrollment complete; migrated data and signing key preserved; volume detached and retained | Sleep/wake and natural database idle pass; verify repair and ten app-only replacements with browser continuity |
| Production | No canary mutation performed | Proceed only after the staging and active-agent acceptance gates pass |

Keep PRs, tested revisions, artifact identities, evidence paths, deployment targets
and unresolved gates here. A green CI/build/deploy status alone is not acceptance.

<a name="source-doc-plans-2026-10-31-zero-downtime-web-deploys--local-characterization-2026-10-31"></a>

##### Local characterization, 2026-10-31

Current source `34f8d25089` with the new source-mode harness: A ready in 12.7s,
B in 10.9s, handoff including shutdown/deletion in 2.5s. 96 reads and 20
acknowledged comment writes passed across overlap; every acknowledged comment
survived once. A saved managed agent file was readable through B only while A's
directory remained; after deleting A's home the same B request returned 404.
The stored absolute path allowed B to read A's directory on the same host.
Overall result: **failed**, with agent-file durable authority a demonstrated
prerequisite. No browser, live agent, managed-cloud auth or packaged build proof.

Private evidence: `/private/var/folders/74/zhncxl_j05xb5_r6_vfbk73h0000gn/T/paperclip-runner-e2e-4Q7BmG/rolling-deployment-evidence.json`.
Setup failures are retained: host embedded Postgres could not initialize;
the first full-server boot lacked the fresh SDK build. Isolated Docker Postgres
and a built SDK resolved those setup failures. No product assertions were reached
in those attempts. The proxy's in-flight write handoff regression passed.

Owned temporary dependencies: Docker containers `paperclip-zdt-postgres-20261031`
and `paperclip-zdt-s3-20261031`, loopback only. Connection files under
`/private/tmp/paperclip-zdt-{database,storage}.json` are private and must never be
committed or uploaded. Each attempt cleans its own database and bucket. Retire
these containers and credential files when local qualification no longer needs them.

<a name="source-doc-plans-2026-10-31-zero-downtime-web-deploys--durable-agent-file-implementation"></a>

##### Durable agent-file implementation

The agent-file service owns a current Postgres manifest and immutable S3 objects.
Managed roots are disposable projections; existing authorization, hash conflicts,
runtime directory merges and activity logging keep their owners. A durable head
remains authoritative if `PAPERCLIP_DURABLE_AGENT_FILES` is subsequently disabled.
Legacy local data must be adopted on its owning server before filesystem removal.
Separate bounded file-transfer connections protect ordinary HTTP and controller
renewals during S3 stalls. No idle polling or listeners were added.

Source-mode evidence (base `34f8d25089` plus uncommitted changes):

- `paperclip-runner-e2e-A05NfC`: 76 reads/16 acknowledged writes, deletion of A's
  full home, saved agent file recovered by B; all checks passed.
- `paperclip-runner-e2e-NcNG3F`: bidirectional A/B edits and stale-write 409 also
  passed. No browser or active-agent claim.
- `paperclip-runner-e2e-zQMAji`: both transfer connections deliberately held;
  unrelated task read completed in 20ms. A failed-write read unexpectedly returned
  200, so this expanded run failed and is retained for diagnosis. Fresh C did
  recover the primary saved file after deleting both previous homes.

Each directory above is under
`/private/var/folders/74/zhncxl_j05xb5_r6_vfbk73h0000gn/T/` and contains
`rolling-deployment-evidence.json`. All owned attempt databases/buckets were
cleaned. Exact lockfile dependencies were installed after initial characterization;
repeat affected qualification before relying on a final receipt.

The failed first write exposed rollback followed by re-import of dirty local
bytes. A private pre-mutation import receipt fixes that retry; committed heads
remain solely in Postgres. The harness also now explicitly seeds process-agent
instructions through the canonical API (agent creation ignores that field).
The corrected run `paperclip-runner-e2e-Xdn96H` passed all eight checks.

Latest source-mode receipt `paperclip-runner-e2e-eGJIqp` passed all nine checks:
114 reads, 23 acknowledged writes, 2,508ms handoff, 31ms unrelated task read while
both storage connections were held. An admitted file save finished after SIGTERM;
C restored both saved files after A and B homes were removed. Cleanup confirmed.
The receipt records the source patch and lockfile digests. No browser, managed
auth, distinct packaged releases or live-agent qualification is claimed.

An earlier passing drain receipt `paperclip-runner-e2e-iW2OCt` took 32 seconds:
Node's listener-close callback also waited for upgraded sockets. HTTP drain now
uses the existing request/promise tracker, while browser and agent sockets retain
their own shutdown owners. Readiness becomes unavailable immediately on SIGTERM.

Verification: full workspace typecheck passed; HTTP drain/idle/readiness 39 tests,
shutdown/WebSocket 28 tests, instructions service/routes 39 tests, and durable
authority/migration/retention six integration cases passed. The repository suite
is running with disposable external PostgreSQL for server tests. Broad storage
regressions initially had five race-fixture failures after the file pool moved;
the affected race cases were corrected to intercept that pool and passed.

Agent object cleanup is explicit bounded maintenance, retaining objects for at
least 30 days and preserving all objects while an agent has no durable head.
It checks current authority under the writer lock and removes all object versions.
This introduces no idle polling. Migration requires stopped writers and refuses
external roots, active runs, or missing legacy files. Every migration page must
pass; no partial page is an instance-wide eligibility report.

<a name="source-doc-plans-2026-10-31-zero-downtime-web-deploys--browser-and-overlap-commands-2026-11-01"></a>

##### Browser and overlap commands, 2026-11-01

Receipt `paperclip-runner-e2e-oYdmER` passed all ten checks using independent
compiled server/UI directories and workspace dependencies: 91 reads, 19 writes,
2,870ms handoff, 1,013ms browser reconnect and 23ms task read during the S3 outage.
The original tab opened Audit after A's entire home/build was deleted, loading
its old lazy chunk from S3 because that chunk was absent from B's directory.
Zero page errors; cleanup confirmed. The preceding `WWdWtO` attempt failed on
an outdated harness label (Activity versus Audit); it remains failed evidence.
This is local-trusted auth, not a released-container or active-agent proof.

Core now validates ephemeral configuration and existing durable data before
readiness, rejects future local-only execution/instructions, initializes new
agent manifests transactionally, and publishes/serves retained immutable UI
assets. PostgreSQL work hints listen only during handoff or active execution.
Durable Stop and runtime-response delivery use existing run authority; request
lifecycle, company membership and privileged approval access are rechecked at
consumption. A's command workers remain alive through controller handoff;
committing the released lease notifies B. Duplicate local Stops join cleanup.
Six PG command-delivery cases passed with a simulated provider; 33 targeted
Stop/recovery cases and 27 coordinator cases passed. Real A/B provider execution,
high-level question delivery and same-turn steering remain unqualified.

Cloud's full suite passed 4,778 cases with 129 gated skips before the latest fresh
canary selection change; its three affected provider cases also passed. Runtime
and direct-listener credentials use the same Neon application role in separate
vault refs. Persisted ephemeral shape survives repair/wake/rollback; explicit
fresh canary IDs leave fleet defaults and existing volumes unchanged. No stack
has been enrolled, detached, deployed or charged for a new hosted test.

The full Core build and typecheck passed before the newest command changes.
The broad suite is still running; it has reported two failures (native bootstrap
Stop's direct embedded-DB fixture, and a workspace-reference conflict assertion).
Do not claim a green full suite. The server has been rebuilt with the current
command changes; packaged maintenance entry is being verified separately.

Remaining gates: large cold directories, real Runner A/B overlap (including
Stop/answer/follow-up), complete bounded shutdown, packaged-release overlap,
existing-volume maintenance orchestration, exact staging/production targets,
review/merge, ten staging deploys and production forward/rollback. Draft PRs are
[Core #18518](https://github.com/paperclipai/paperclip/pull/18518) at `cf31fa7620` and
[Cloud #1096](https://github.com/paperclipai/paperclip-cloud/pull/1096) at `387ebb37`.
Cloud CI passed; Core CI and review corrections are underway. No merge or deployment yet. The same owned worktrees and acceptance remain.

Migration must preserve the original `decision-signing.key` as the stable
`PAPERCLIP_DECISION_SIGNING_SECRET` before removing the volume. Ephemeral startup
now refuses a missing/short value. Fresh Cloud provisioning must supply a stable
key too; the storage master key alone does not preserve decision signatures.

Review round 1 corrected missing decision-key admission, stale runtime answers,
and raw-versus-effective lifecycle policy. Local server typecheck passed using
the installed TypeScript binary (the pnpm shim could not reach its signature
registry in the sandbox). Runtime/config regressions passed 38 tests; startup
shutdown and OpenAPI regressions passed 152 tests. CI's response mock counts and
missing WebSocket mock were fixed; `/api/ready` now has explicit GET/HEAD OpenAPI
contracts. These receipts precede the next commit and do not qualify a live run.
Cloud review corrections cover partial-create retries, legacy shape preservation,
pre-allocation image qualification, actual extra-service detection and protected
storage settings. Fresh ephemeral stacks now initialize a decision key in the
vault before deployment; already-started stacks require their existing key.


<a name="source-doc-plans-2026-10-31-zero-downtime-web-deploys--2026-11-01-overlap-workflow-qualification"></a>

##### 2026-11-01 overlap workflow qualification

Core `0b8fcca44f42d9d43894e728e42fa55545cc3665` and Cloud
`bd772707a0f7398990d0d84a2b75bd242445ffaf` both received fresh 5/5 reviews.
All checks on those pushed heads pass. The Cloud local suite passed 4,795 tests
with 129 explicit skips. The superseded Core full local run was stopped after
three hours after its pushed head passed CI; its historical failures are not
relabeled. Fresh recovery-file verification passed all 75 tests.

The next Core commit adds the explicit Product E2E `rolling-web-deployment`
cell. It reuses the remote workspace, active execution and later retained-session
oracles, with a separate ready-before-handoff receipt. An independent home and
compiled build are used for A/B/C; Postgres, S3 and generated secrets are shared.
Read/save probes perform no HTTP retries. The old five-minute outage suites retain
their contract. The observer captures A before handoff so B cannot adopt before
the baseline is recorded. The normal recovery code owns all leases and replay.

Credential-free evidence: 143 affected harness tests, 120 catalog/fixture/report
tests, E2E typecheck, and map structure checks passed. Discovery selects one
explicit Codex Daytona cell, four expected admissions, one attempt, $10 company
budget and the existing 30-minute limit. This does not establish live execution.

The actual supervisor passed two replacements with no model calls, 436 ordinary
reads and 45 saved/read-back comments, zero request failures, old homes removed,
and owned database/bucket/process cleanup confirmed. B readiness was 18,694 ms;
C readiness was 109,182 ms. Receipt (private local):
`/private/var/folders/74/zhncxl_j05xb5_r6_vfbk73h0000gn/T/paperclip-runner-e2e-meJSIF/replacement-evidence.json`.
It is source/compiled-with-workspace-dependencies, not a released container.
The prior attempt `srF1rz` timed out on C and remains failed; its first replacement
had 107 reads and 11 saves without failures. The initial `Ro7sxQ` setup failed
because a partial TypeScript build had not copied the compiled Runner vendor;
the normal build vendoring step corrected it. All three attempts cleaned up.

Staging read-only discovery and authentication work with AWS `paperclip-dev`
(account `078455283791`); production `paperclip-prod` is also authenticated.
The existing shared `canary-staging` stack is `stack-pool-8fabb27531db`.
Do not assume it is exclusively owned: select a dedicated zero-downtime test
stack or acquire the existing stack operation lock before any hosted mutation.
No hosted mutation or paid model call has occurred for this task yet.

Remaining: live overlap proof; released artifacts; migration/enrollment and
compatible rollback; ten staging deployments; internal production canary.

The active-overlap harness is a separate stacked PR [#18526](https://github.com/paperclipai/paperclip/pull/18526)
on runtime PR #18518 to preserve the repository's review-size boundary. Its first
review found that the checkpoint observer lacked the disposable encryption key
and that forced process cleanup could pass graceful qualification. Both are
corrected; 22 focused tests passed, including actual child shutdown and shared
key decryption/restoration. The earlier model-free receipt remains evidence for
HTTP availability and cleanup, not active checkpoint recovery.

The full harness run at `0f122611a1` completed with 5,814 passes, 17 failures and
four skips. Preserve `/private/tmp/paperclip-zdt-e2e-unit-all-rolling.log`:
four onboarding mock expectations, four unchanged workflow security expectations,
one Pi profile version expectation, three date-expired accounting fixtures,
two report-command timeouts, two process-shutdown races and one host embedded
Postgres startup failure. The complete shutdown file passed in the focused run;
other failures still need base-revision classification. No blanket green suite
or live availability claim is made.

<a name="source-doc-plans-2026-10-31-zero-downtime-web-deploys--current-delivery-state-2026-11-01-0800-utc"></a>

##### Current delivery state, 2026-11-01 08:00 UTC

Runtime PR #18518 merged as `006d5691a6245d5a710e25ba3df6d609754e163a` after
all CI passed and a 5/5 review. The opt-in remains disabled on hosted stacks.
Qualification PR #18526 remains open; Cloud #1096 remains open. No hosted
mutation or paid model test has occurred yet.

Fresh browser receipt `paperclip-runner-e2e-tg3nel` passed all 11 checks:
246 reads, 50 acknowledged/read-back saves, zero failures, 1,058ms browser
reconnect and zero page errors. Both old homes were deleted; C restored saved
files with legacy adoption disabled. Unready B left A serving. The admitted
save and both handoffs now require a graceful exit, not successful forced cleanup.
Cleanup is confirmed. The receipt uses compiled local server/UI and workspace
dependencies at `59e6169af6` plus the smoke's strict-exit patch; it is not a
released-container or live-agent claim.

Qualification exposed an expired/released-lease Stop race: absent a local handle,
a new server could acknowledge a no-op before recovery attached the execution.
Stop now remains pending while an unsettled native execution exists, including
between leases. Three real-PostgreSQL delivery cases pass; the provider edge and
recovery claim are simulated. Server TypeScript compilation and vendoring pass.

The full harness's two report timeouts passed an isolated 42-test file rerun.
Onboarding, workflow-security, Pi and accounting files are unchanged by this
branch versus the inspected master; this is static classification, not a fresh
full baseline run. The qualification PR's CI has one access-service race failure
and is being checked in isolation. All other checks passed on `59e6169af6`.

Cloud now gates overlap on identical, provenance-bound package identities.
Changed or unknown packages use maintenance. Its 376 campaign/compatibility
cases passed; review identified that failed-deploy rollback also needs the same
pause. That correction is in verification. Existing-volume enrollment and the
hosted acceptance sequence remain required work, not deferred scope.


<a name="source-doc-plans-2026-10-31-zero-downtime-web-deploys--current-delivery-state-2026-11-01-0840-utc"></a>

##### Current delivery state, 2026-11-01 08:40 UTC

Runtime #18518 is merged at `006d5691a6245d5a710e25ba3df6d609754e163a`;
Cloud #1096 is merged at `23fdc849029e541355fa4e11234a3b5706b01e84`.
Both passed CI and final 5/5 reviews with comments resolved. Core's Docker and
readiness artifacts have published; its release workflow remains in progress.
No explicit hosted enrollment or stack deployment has been performed by this
chat; automatic release pipelines are separate and need deployed-revision checks.

Qualification #18526 at `f2bcb4c73b` passed all CI checks. Three review findings
are fixed in the next commit: explicit mock-call isolation; pending Stop permits
only fenced reattachment of the original remote execution for cleanup; and the
recovery observer advances its event floor after A is confirmed dead while
preserving the original owner/authentication baseline. Six focused executor cases,
three PostgreSQL delivery cases (provider edge simulated), 19 harness cases and
server/E2E typechecks pass. The fixture initially returned a mock from beforeEach,
which Vitest invoked as teardown; the corrected hook returns nothing.

Three live attempts failed before agent creation: missing built Daytona plugin,
missing development TypeScript loader in isolated controller copies, then invalid
provider credentials. The first two harness setup gaps are fixed. The third
Daytona preflight reported cleanup uncertain; the saved key returns 401, and the
staging manager found no sandbox with that exact attempt label. This does not
prove absence in an unknown old-key organization. The OpenAI key independently
returns 401. A user request to refresh the E2E credential is pending; do not
retry a paid attempt until authentication succeeds. No model execution is claimed.
Private receipts are under `/private/tmp/paperclip-zdt-live-evidence`.

A Linux Runner binary built from `0f122611a1` has SHA256
`681f9709f21abcc90f6e87fd1d0b263c158896b8fb3d30df6786d89723ddfdad`;
its source inputs are unchanged at the qualification head. The pinned Daytona
base image and dynamic library checks pass. The next launcher preflights OpenAI,
uses the authenticated staging manager to mint one attempt-specific Daytona key,
and revokes it during cleanup. No attempt key has yet been minted.

Enrollment implementation is isolated in Core
`/private/tmp/paperclip-zdt-enrollment-20261101` and the Cloud worktree, both on
`codex/zero-downtime-enrollment`. Core's dedicated maintenance process is being
verified: ordinary app writers never start; existing owner migrations verify
shared bytes; the original decision key exports only through a per-attempt
credential after full eligibility. Cloud's locked, audited provider transition
must stop all writers, run this process on the retained volume, preserve its key,
then detach only after a matching receipt and confirmed process exit.

Remaining acceptance is unchanged: live Stop/answer/follow-up and continuation,
packaged fresh/migrated overlap, ten staging deployments including rollback,
repair/sleep/wake and idle suspension, then one internal production canary.


<a name="source-doc-plans-2026-10-31-zero-downtime-web-deploys--current-delivery-state-2026-11-01-0915-utc"></a>

##### Current delivery state, 2026-11-01 09:15 UTC

Qualification #18526 merged as `16787e4167fa94bd968419cf6e6e9e8ebb2748c4`
with all checks green and a 5/5 review. Cloud enrollment #1098 merged as
`316163b28d4f9e811e810a3226ea46b33a273ce7` after 5/5 review and green CI.
Its review fixes explicitly reopen registry routing on completion and allow
same-attempt final-boot retry without reattaching the retained volume. No hosted
stack has yet been enrolled by this chat.

Core enrollment #18529 is at `6d31d1265d`. Twenty focused checks passed,
including a rebuilt plain-Node executable and real PostgreSQL/S3. Owner checks
now block unresolved local working copies even for terminal runs, drain all
expired trace pages, and expire successful key-export authority at the original
deadline. An integration fixture initially failed cleanup because trace expiry
writes activity rows; cleanup now deletes those before their runs. The corrected
run passed. Initial CI failures were a workspace-runtime health probe and an
extra select in a run-dispatch idle assertion; latest-head CI/review is pending.

An independent two-process question-answer probe exposed a real retry delay:
B releases its claim after A inspects it, leaving the owner waiting 30.157s.
The production pending-answer worker now uses a one-second retry in ephemeral
mode; the same probe delivered one command in 1.197s. Ordinary server cadence
is retained. A committed regression is in preparation: real PostgreSQL and two
processes, with only the provider command sink simulated. It checks no repeated
sweeps/inspections after settlement and reactivation by the next committed answer.
The regression and assembled startup suite passed 122 tests. This does not
prove live provider response or active remote execution survival.

The refreshed E2E OpenAI credential remains outstanding. No subsequent paid
attempt has been made. Remaining acceptance still includes live Stop/answer/
follow-up/continuation, packaged overlap with migrated data and large cold
restoration, ten staging deployments including rollback, repair/sleep/wake and
idle suspension, and one internal production canary forward/rollback.


<a name="source-doc-plans-2026-10-31-zero-downtime-web-deploys--2026-11-01-0950-utc-qualification-update"></a>

##### 2026-11-01 09:50 UTC qualification update

Merged: Core runtime #18518 (`006d5691a6`), overlap workflow #18526
(`16787e4167`), prompt native-answer delivery #18530 (`73cd8eb9a5`);
Cloud shape #1096 and enrollment #1098 (`316163b28d`). The staging controller
reports `316163b28d` from `/healthz`. Core maintenance #18529 is at
`a4db955403`; all review findings are resolved and its final CI is running.

The released Linux/amd64 image at Core `16787e4167`, digest
`sha256:e383df8503e8bf160646d7ec42c3eb2d94979fb10b7ef4e6bf01a5057571166f`,
passed authenticated private-mode overlap: 130 reads, 26 acknowledged saves,
zero failures, two full predecessor-container/home deletions, the same browser
session cookie, shared-file reads and unready replacement rejection. Every
normal container exited cleanly. Test PostgreSQL and S3 resources were removed.
Receipt: `/private/tmp/paperclip-zdt-container-eVSi2A/evidence.json`.
This is HTTP session and storage proof; it does not qualify browser rendering,
distinct versions or active model execution. Earlier failed fixtures retain
receipts: local-trusted non-loopback bind refusal, loopback auth-origin rewrite,
and incomplete public-origin configuration. They reached no overlap assertions.

A 1,024-file, 64 MiB cold directory exposed sequential restoration timing out
at 30.065s with 25ms added latency per GET. Receipt:
`/private/tmp/paperclip-zdt-cold-cAEX5q/evidence.json`. The file authority owner
now restores with eight bounded streams, cancelling and awaiting every sibling
on failure. The same real PG/S3 experiment passed in 4.180s (1,025 GETs including
instructions), with the entire predecessor home deleted and local adoption
disabled. Receipt: `/private/tmp/paperclip-zdt-cold-C0DRZV/evidence.json`;
tested source patch: `/private/tmp/paperclip-zdt-cold-restore-tested.patch`.
Eight durable-file regressions passed, including corruption, cancellation,
retained previous projection and successful retry. This qualifies the recorded
size and latency; the unchanged upper storage limits are not a performance claim.

The existing staging volume E2E target was selected after browser access and
idle-agent checks. Its active fleet campaign was allowed to finish; the target
was then pinned through the audited user-managed API. Exact private target,
prior version, audit and resulting version are recorded in
`/private/tmp/paperclip-zdt-staging-pin.json`. No volume has been detached or
hosted overlap sequence started by this chat. Deploy and qualify the merged
maintenance image before calling enrollment; the enrollment/campaign owners
must continue to hold their normal operation leases.

The local paid-run gate is still the saved E2E OpenAI credential returning 401.
The credential file has not changed since August; a refresh request is pending.
No paid model ran and no attempt-specific Daytona credential was minted through
the new launcher. Existing live failure/cleanup receipts remain unchanged.
Still required: active execution and continuation, cross-process follow-up,
migrated packaged overlap, ten staging replacements including rollback, browser
and sleep/wake/idle verification there, and one internal production canary.

<a name="source-doc-plans-2026-10-31-zero-downtime-web-deploys--2026-11-01-1012-utc-hosted-qualification-preparation"></a>

##### 2026-11-01 10:12 UTC hosted qualification preparation

Core maintenance #18529 merged as `d941ed3879`; bounded cold restore #18531
merged as `1d348bbef0`. Both passed all current-head CI and Greptile 5/5 with
no unresolved review threads. This checkout now starts from the latter merge.
Published image and Cloud composition qualification are still pending.

The earlier staging target was superseded: its historical local execution
workspaces require their own migration review. It was unpinned at 09:59 UTC
without a volume or deployment mutation by this chat. The superseded browser
fixture auto-assigned an agent despite the composer showing no assignee;
that attempted run failed. The task was then unassigned, paused and hidden.
Do not count this as successful agent execution or assume it incurred no cost.
Private setup and restoration receipts remain under `/private/tmp/paperclip-zdt-`.

A dedicated staging fixture was provisioned through the normal signup API.
Its concrete host and stack identity remain in the private qualification receipt.
It is pinned through the audited user-managed API, and the existing operator
was added through the audited membership API. Normal organization-launcher
entry reached its dashboard. A separate synthetic fixture owner authenticated
through the normal Cloud entry-code/session flow. The tenant serves Core
`16787e4167` in Cloud distribution `cloud-41292158258-1`.

The fixture contains a paused, wake-disabled agent with 34 synthetic files
(524,936 bytes), all read back through the API, and unassigned backlog task
with one saved comment. The data will exercise volume enrollment and
subsequent replacement. Receipt: `/private/tmp/paperclip-zdt-hosted-fixture.json`.
No hosted enrollment or overlap has yet run; the original volume is attached.
This controlled fixture does not qualify arbitrary historic local workspaces.
The saved E2E model credential remains an external blocker for paid-agent proof.

The published Linux/amd64 maintenance image for `d941ed3879`, digest
`sha256:5370ef6c938a639d5994bb20fb85e0a07b9210b264389b2076cc5890f66ea686`,
passed the real-volume migration rehearsal. A legacy container wrote two files
and generated its decision-signing key on its volume. After confirmed shutdown,
the packaged maintenance entry migrated the files, verified shared objects and
exported that exact original key; unauthenticated status was denied and ordinary
app routes were absent. Both predecessor containers and the entire volume were
then deleted. A new empty-home container retained the original session and read
the migrated files. Two further replacements served 111 reads and 23 saves with
zero failures; unready replacement refusal and clean exits passed. Owned test
resources were removed. Receipt: `/private/tmp/paperclip-zdt-container-7r1Nwv/evidence.json`.
This small-file Core image rehearsal complements the multi-page migration tests;
it does not qualify Cloud routing, large cold folders or active agents.

<a name="source-doc-plans-2026-10-31-zero-downtime-web-deploys--2026-11-01-1029-utc-packaged-cloud-proof"></a>

##### 2026-11-01 10:29 UTC packaged Cloud proof

The exact Cloud composition `cloud-41296664811-1`, Core `d941ed3879`,
digest `sha256:bce104e05623bd365740013c8fbb87680da7e152f9c94bd099884a9a5f6367cc`,
passed the same real-volume maintenance, key preservation, full volume removal
and empty-home replacement rehearsal: 121 reads, 25 saves, zero failures.
Receipt: `/private/tmp/paperclip-zdt-container-JBK8C7/evidence.json`.
This verifies the private Cloud packaging contains the working maintenance entry;
it does not substitute for Railway routing or active-agent acceptance.

The dedicated hosted fixture passed a ten-second authenticated baseline with
19 reads, three saves, one WebSocket connection and all 34 file hashes intact.
Normal browser entry and an issue-title edit persisted. Receipt:
`/private/tmp/paperclip-zdt-hosted-smoke-s1Q33a/evidence.json`.
The first named-stack deployment was refused before creating a campaign because
an existing fleet campaign still reserved the fixture. That campaign completed
at 10:24:40 UTC and skipped the now-pinned fixture. Its operation lease was not
held; the campaign reservation was the actual conflict. The refused workflow
was explicitly retried, and the named-stack request
is deploying the qualified maintenance composition. No hosted enrollment has
started and no controller allowlist has changed yet.

The named-stack request completed at 10:31 UTC with serving commit verification
for `d941ed3879`. A new continuous deployment campaign then started. The controller
restart guard correctly refuses the allowlist change until that campaign finishes.
The original volume remains attached and the fixture is pinned.

Core `1d348bbef0` published its image, but its post-merge Cloud-source check
timed out after 15 seconds in the new cold-folder regression. All other shards
passed. The unchanged test passed locally against the owned PostgreSQL fixture;
the eight-test file took 10.03 seconds. Native `Buffer.equals` retains complete
byte equality while avoiding generic assertion traversal over 40 large buffers.
After that assertion-only change, all eight tests passed in 5.90 seconds, with
the cold-folder case taking 561 ms. The 15-second test timeout and 30-second
production deadline remain unchanged. The original CI failure is retained at
`/private/tmp/paperclip-zdt-final-source-verification-failed.log`; local before
and after logs are `/private/tmp/paperclip-zdt-buffer-test-{before,after}-pg.log`.
A first local attempt failed before tests because embedded PostgreSQL could not
start; the existing external test database enabled the comparison. The failed
post-merge shard was retried once while the assertion fix proceeds through review.

<a name="source-doc-plans-2026-10-31-zero-downtime-web-deploys--2026-11-01-1107-utc-package-compatibility-prerequisite"></a>

##### 2026-11-01 11:07 UTC package compatibility prerequisite

The post-merge source retry passed. The final Cloud composition for Core
`1d348bbef0` is `cloud-41298718800-1`, digest
`sha256:800cb8578368c63e33bdd048786ec66b3e7a9902f0f221d7fe41ea3c35134020`.
It passed the real-volume migration and empty-home rehearsal with 121 reads,
25 saves and zero failures; receipt:
`/private/tmp/paperclip-zdt-container-drdrQS/evidence.json`.

The forward/rollback manifest comparison exposed a real packaging blocker.
The Agent Computer bundle differed only in its embedded Runner source revision
and source map, despite unchanged Runner inputs, SDKs and dependency lock.
The exact-package gate correctly requires maintenance for those two images.
Do not use them as proof of an app-only overlap pair.

The Cloud source-selection owner now selects the last first-parent Runner input
change when the older reviewed ROM pin differs, then proves complete input
equality. The plugin and ROM builder share that selection and keep temporary
history alive through archive verification. Actual clean checkouts of both
released Core commits select `66e8fab9447aa21350f87ddec79fcd027f3e23ad`.
A real shallow-checkout probe selected the same source in 25.6 seconds without
modifying the caller. The focused suite passed 32 cases; full Cloud tests passed
4,830 cases with 129 gated skips and no failures. Rebuilt package equality and
hosted overlap remain unverified. Private receipts are
`/private/tmp/paperclip-zdt-canonical-source-{proof,shallow-proof}.json`.

Core's assertion fix is in #18533, reviewed at 5/5. One CI shard received a
runner shutdown signal, so that cancelled shard and its downstream aggregate
gate were retried. The original cancellation log remains at
`/private/tmp/paperclip-zdt-buffer-pr-cancelled-job.log`.
No hosted enrollment has occurred. After the controller became quiet, the
qualified maintenance image was added to the staging allowlist without an
automatic deployment. An explicit controller configuration restart was then
submitted with a mutation-confirmed deployment identity. The prior busy-campaign
and pending-default checks produced no mutations. Private receipt:
`/private/tmp/paperclip-zdt-controller-allowlist-RzRa7k/receipt.json`.
The paid-agent credential blocker and all remaining acceptance criteria remain.


<a name="source-doc-plans-2026-10-31-zero-downtime-web-deploys--2026-11-01-1115-utc-hosted-enrollment-response-correction"></a>

##### 2026-11-01 11:15 UTC hosted enrollment response correction

Core #18533 merged as `247552fe0719dcc92f7b42c50b658be6f624986d`; Cloud
#1099 merged as `1c5c5133c2d3740fdb716b26c31f038add273b55`. Both latest
heads passed all checks and review at 5/5 with no unresolved findings. Real
ROM-input generation also verified the complete source archive and Linux
dependency lock in 53.1 seconds from a clean checkout.

The staging controller configuration restart succeeded with unchanged source
`316163b28`. The first real enrollment request at 11:08 UTC failed before
provider mutation with `Enrollment requires the owned Railway service domain`.
The registry correctly retains maintenance routing. The original web deployment
and attached volume were not stopped or changed. Railway's scoped domain query
returns the matching service/environment but a null `projectId`. Reproducing
that response in the existing lifecycle test fails identically. The correction
accepts the nullable project field from the project-scoped query while rejecting
explicit project, service or environment mismatches before provider mutation.
The original attempt identity is retained for retry after reviewed deployment.
Private failure receipt: `/private/tmp/paperclip-zdt-enrollment-controller-logs.json`.
No hosted overlap deployment or production canary has passed yet.


<a name="source-doc-plans-2026-10-31-zero-downtime-web-deploys--2026-11-01-1125-utc-exact-release-pair-qualified"></a>

##### 2026-11-01 11:25 UTC exact release pair qualified

Cloud #1100 merged as `abcb017123013f2baa215fd665b4092495de00a1` after
4,831 local tests, 129 explicit skips, typecheck, golden-path smoke and all
latest-head CI checks passed, with 5/5 review and no unresolved findings. Its
automatic staging controller deployment is starting; enrollment retry waits for
that serving revision. The original held deployment and attached volume were
independently confirmed unchanged after the first failure.

The rebuilt pair now has byte-identical Cloud bundles, SDKs and dependency lock:
`cloud-41300941768-1` (Core `1d348bbef0`) and `cloud-41301234904-1` (Core
`d941ed3879`). Both select the same canonical Runner source. The production
`ephemeralPackageOverlap` function accepts this pair. There is no database diff
between the two Core commits. Exact manifest receipt:
`/private/tmp/paperclip-zdt-canonical-pair-proof.json`.

Each exact image passed its own packaged migration, complete predecessor-volume
deletion and two empty-home replacements against real PostgreSQL and S3: 118
reads/24 saves and 116 reads/24 saves respectively, no failures, all owned
resources cleaned. Receipts: `/private/tmp/paperclip-zdt-container-woB7ci/evidence.json`
and `/private/tmp/paperclip-zdt-container-tMUSnD/evidence.json`. Both images were
added to the staging allowlist with deployment skipped, under the normal quiet
guards, before the reviewed controller rollout. The repeated hosted experiment
will invoke the existing fleet workflow driver with exact release references and
a single pinned fixture; it retains campaign/release/serving verification while
avoiding repeated GitHub scheduler waits. No hosted success is inferred from
these local receipts. Active-agent credentials remain blocked as previously noted.


<a name="source-doc-plans-2026-10-31-zero-downtime-web-deploys--2026-11-01-1134-utc-maintenance-entrypoint-qualification"></a>

##### 2026-11-01 11:34 UTC maintenance entrypoint qualification

The corrected controller is serving `abcb017123013f2baa215fd665b4092495de00a1`.
The first prepare reached the durable `preparing` phase and stopped the old
deployment, but Railway's remove call timed out. A read-only provider check
confirmed removal and retention of the attached volume, then the same attempt
resumed successfully to `migrating`. Its healthy maintenance process reported
`blocked` during configuration; no detach was attempted.

Railway's start-command override replaces ENTRYPOINT, whereas the original local
Docker rehearsal replaced only CMD. The maintenance process therefore ran as root
and refused the original UID-1000-owned signing key. An explicit local entrypoint
override reproduced the same blocked status and captured root process identity
and key ownership, without reading key contents into evidence. Failed receipt:
`/private/tmp/paperclip-zdt-container-5nGSUs/evidence.json`.

Cloud #1101 preserves Core's init and entrypoint wrapper in the maintenance
command. With actual entrypoint replacement, the corrected packaged rehearsal
passed original-key preservation, volume deletion and later empty-home recovery:
116 reads, 24 saves, no failures, cleanup confirmed in
`/private/tmp/paperclip-zdt-container-POFr0C/evidence.json`. Twelve lifecycle tests,
root typecheck, the full 4,831-pass suite and ordinary golden-path smoke passed.
The PR is awaiting CI/review; hosted preparation will resume with the same
attempt after deployment. The original live volume remains attached and retained.
No hosted overlap or active-agent acceptance has passed.

<a name="source-doc-plans-2026-10-31-zero-downtime-web-deploys--2026-11-01-1148-utc-reviewed-entrypoint-fix"></a>

##### 2026-11-01 11:48 UTC reviewed entrypoint fix

Cloud #1101 merged as `76f2dedf076ed139af3a7136e988c6748589d50b` with
all latest-head checks passing and no unresolved review findings. The exact image
currently held in staging also passed the corrected Railway-entrypoint rehearsal:
118 reads, 24 saves, zero failures, original signing authority retained, predecessor
volume deleted and all owned test resources cleaned. Private receipt:
`/private/tmp/paperclip-zdt-container-vyIrsD/evidence.json`.

Automatic staging controller workflow `41302710585` passed preflight and is
waiting for the ordinary controller coordination gate. The concurrent app campaign
has completed 16 of 17 targets with one still running; the pinned qualification
fixture is excluded. No cancellation or coordination bypass is permitted. The
serving controller remains `abcb017123013f2baa215fd665b4092495de00a1`.
Enrollment must resume with its original attempt identity after the new controller
is serving. The active-model credential remains unavailable; no paid-agent result
or hosted overlap acceptance is inferred from the local container proofs.


<a name="source-doc-plans-2026-10-31-zero-downtime-web-deploys--2026-11-01-1234-utc-live-enrollment-and-runtime-admission-findings"></a>

##### 2026-11-01 12:34 UTC live enrollment and runtime admission findings

Cloud #1101 reached staging at 12:05 UTC. The owning enrollment attempt completed
migration and authenticated eligibility: 34 agent objects, 12 skill versions,
zero blockers. The original signing key was stored before the volume detached.
The original volume remains retained. Final app boot failed because Railway left
the maintenance start command unchanged when the provider sent null.

The same attempt exposed delayed detach reads, automatic maintenance deployment
after detach, and successful deployment stops whose API responses timed out.
Cloud #1102 handles those provider transitions with bounded ownership-checked
reconciliation, an empty-string start-command reset, and app reconfiguration on
same-attempt boot retry. Root typecheck, 4,835 tests (129 gated skips), ordinary
routing/sleep smoke and 352 focused provider tests passed. Review/deployment is
pending. Tenant routing remains in maintenance; no ten-roll acceptance is claimed.

The user supplied a working credential location; the OpenAI authentication gate
is resolved without exposing the key. Two live attempts exposed premature runtime
admission: fresh run rows still say legacy while workspace preparation runs,
before the native runtime selector commits its decision. Workspace preparation
must validate storage authority; runtime selection must validate the resolved
native warm lifecycle. Two focused regressions failed before this source fix;
all 156 workspace/runtime/ephemeral-contract tests passed after it. Full typecheck
and build passed; the full test suite and rebuilt live cell are running.

A third live attempt mistakenly used the old compiled server and reproduced the
old guard. That retained failure is not evidence against the source fix. The
launcher now records the compiled server hash and rejects that stale guard.
All three completed attempts revoked their owned Daytona credentials and deleted
their disposable object buckets. No paid-agent acceptance has passed yet.


<a name="source-doc-plans-2026-10-31-zero-downtime-web-deploys--2026-11-01-1243-utc-recovery-fix-merged-and-live-cleanup-boundary"></a>

##### 2026-11-01 12:43 UTC recovery fix merged and live cleanup boundary

Cloud #1102 merged as `461c4aea28a1ffc31b1175db42158338dd9de1ae` after
4,853 passing tests (129 gated skips), typecheck, routing/sleep smoke, latest-head
required CI and 5/5 review with no unresolved threads. The optional security
scanner was inconclusive because its sandbox could not start; a rerun request
returned 404. Automatic staging deployment is workflow `41307729362`.

The rebuilt live cell completed two native Codex/Daytona runs. Its first web
replacement then failed while deleting an immutable skill-cache directory in the
stopped predecessor home. The attempt remains failed, with partial estimated LLM
cost $0.1072965 and incomplete usage coverage. The shared harness cleanup now
makes stopped owned directories removable without following symlinks; seven
focused regressions and the E2E typecheck pass. No receipt is accepted without
whole-home deletion. Its leaked remote fixture is being reconciled through exact
company/environment labels and recorded lease IDs; the first delete was refused
while the sandbox was stopping. Original attempt evidence is retained.

Required broad checks exposed separate failures: `pnpm test:run` stopped at a
15-second chat integration timeout (338 passed); that exact test passed in
isolation without changing its limit. Product E2E unit checks reported 5,898
passes and 13 failures in untouched onboarding expectations, operating receipts,
Pi catalog assertions, workflow security assertions and embedded PostgreSQL
startup. These are not counted as passes; baseline attribution is pending.
Workspace typecheck/build and all 156 affected Core tests remain passing.

---

<a name="source-doc-plans-2026-11-06-control-plane-restart-chaos"></a>

## Control-plane restart chaos loop: make tasks survive server restarts

来源 `doc/plans/2026-11-06-control-plane-restart-chaos.md`

<a name="source-doc-plans-2026-11-06-control-plane-restart-chaos--control-plane-restart-chaos-loop-make-tasks-survive-server-restarts"></a>

### Control-plane restart chaos loop: make tasks survive server restarts

Date: 2026-11-06
Target: a local, isolated Paperclip control plane with agent runs in Daytona sandboxes
Fix workflow: `fix-failed-paperclip-run` (one session per failure signature)
Predecessor: `2026-11-04-staging-soak-loop.md` (staging soak campaign, PR worktree `paperclip-staging-test-plan-24ca37`)

<a name="source-doc-plans-2026-11-06-control-plane-restart-chaos--1-why-this-plan-exists"></a>

#### 1. Why this plan exists

The staging soak campaign (2026-11-04 to 2026-11-06) ran about 430 graded tasks
in waves of about 10. It used a fixed task library (sections A to H), mechanical
oracles (U1 to U9), and a dedupe-by-signature ledger. Each new failure signature
went to its own `fix-failed-paperclip-run` session. The campaign merged 42 fixes,
and the hard-failure rate on test tasks fell from 43% to about 0%.

The largest remaining source of failures was restarts. Staging restarted up to
about five times an hour. The campaign summary says "frequent restarts stall
in-flight work". Three fixes in this area merged late in the campaign:

- #19399: lost runner after a restart continues automatically, and Retry is offered.
- #19426: a declined Retry no longer swallows later clicks (the "dead Retry" bug).
- #19431: queued runs start promptly after a restart, and the wait shows a reason.

The campaign could only observe restarts that staging happened to perform. We
could not choose when the restart came, what kind it was, or what each run was
doing at that moment. This plan reverses that: **we cause the restarts on
purpose**, against a local control plane whose runs execute in Daytona. We run
many tasks at once and repeat until nothing breaks.

<a name="source-doc-plans-2026-11-06-control-plane-restart-chaos--2-success-rule-the-oracle"></a>

#### 2. Success rule (the oracle)

A run is **restart-crossing** if any part of it overlaps a control-plane fault:
its queued wake, preparation, provider turn, finalization, or a follow-up. Every
restart-crossing task must meet all of the rules below.

| ID | Rule | Failure means |
| --- | --- | --- |
| **R1** | **Automatic continuation.** If continuing is safe, the task resumes after the server is back, with no user action, and reaches its expected resting state within the task's time budget plus the outage time. | Not robust to restart |
| **R2** | **Durable workspace.** No workspace, durability, or recovery error stays visible at rest. This includes restore, snapshot, finalize, writer-pending, lease mismatch, and stranded lock errors. If such an error appears during recovery, it clears by itself. Files the agent wrote before the fault are present afterwards, and nothing is silently rolled back. | Durability bug |
| **R3** | **Working Retry.** If the task cannot safely continue on its own, it shows exactly one Retry or continue affordance. One click (`POST /api/issues/:id/retry`, and the button in the UI) starts a run that completes the task. "Send a message to continue", a Retry that does nothing, a missing Retry, or a Retry that needs several clicks all fail this rule. | Dead or missing Retry |
| R4 | No duplicate execution. There is at most one active run per issue, no side effect is repeated, and no user message is consumed twice. This is soak oracle U4 and U5. | Replay or duplicate run |
| R5 | No silent stall. A task is never `in_progress` or `queued` with no live run, no queued wake, and no named wait reason for more than 3 minutes after `/api/liveness` reports ready. | Stall |
| R6 | Clean rest. At the end of the wave there is no pending workspace operation, recovery action, orphaned lease, or orphaned Daytona sandbox. | Leak |

The paid "kill at an arbitrary point" probes (`recover-runner*`, see
`tests/runner-recovery/README.md`) were retired because they demanded
**automatic completion** after any kill. For a turn whose outcome is unknown,
automatic completion is not always safe. R1 and R3 resolve this: when automatic
continuation is not provably safe, the correct result is a Retry that works on
the first click. A random kill therefore always has a defined pass condition. It
is never graded "environment, ignore".

<a name="source-doc-plans-2026-11-06-control-plane-restart-chaos--3-topology"></a>

#### 3. Topology

```
 chaos harness (Node script, no LLM)
   ├─ supervisor: owns the server process (start, SIGKILL, SIGTERM, hot restart, outage hold)
   ├─ launcher: creates tasks through the board API
   ├─ observer: polls issues, runs and run events; grades R1–R6; captures evidence
   └─ ledger: one JSONL line per task execution, plus the fault schedule seed

 local control plane (isolated PAPERCLIP_HOME, embedded Postgres, one fixed port)
   └─ dials out to runnerd in each Daytona sandbox (runner ingress, port 43127)

 Daytona: one sandbox per run or lease, holding the real runner and provider (Claude, Codex)
```

- **Use an isolated instance**, not `~/.paperclip/instances/default`. Chaos kills
  and the leftover Postgres state must never touch Dotta's working data.
- **Own the server process.** Reuse the existing supervisor in
  `tests/runner-e2e/server.ts` and `controller-outage.ts`
  (`replaceController`: stop → wait for unhealthy → hold → start → ready, with a
  receipt). It already handles process groups, SIGKILL escalation, and
  embedded-Postgres ownership. Do not use `pnpm dev` (watch mode): when its child
  dies, the dev runner exits too.
- **Readiness.** Use `/api/liveness` and the startup phases
  (`starting → recovering → ready`) to time the outage and the recovery window.
  `startup-recovery-timing.ts` logs each phase.
- **Keep across restarts:** the Postgres data and the instance secret key. A
  restart that loses either one is a different fault (K11) and is graded on its
  own.
- **Concurrency.** Start with 6 concurrent tasks and raise to 12, then 20. The
  limits are the Daytona sandbox quota and provider spend. Settle the quota in
  Phase 0.

<a name="source-doc-plans-2026-11-06-control-plane-restart-chaos--4-fault-menu"></a>

#### 4. Fault menu

<a name="source-doc-plans-2026-11-06-control-plane-restart-chaos--4a-what-the-fault-does-k"></a>

##### 4a. What the fault does (K)

| ID | Fault | How |
| --- | --- | --- |
| K1 | Hard kill, fast return | SIGKILL the server, restart immediately. Hot-restart reconciliation reports `not_requested`. |
| K2 | Graceful stop | SIGTERM (shutdown drain and finalizers run), then restart. |
| K3 | Hot restart | `scripts/request-hot-restart.ts`, then SIGTERM. Runs should be adopted. |
| K4 | Medium outage | Hard kill and hold for 2–5 minutes. This exceeds the 60-second controller lease but stays within the 7-minute runner reconnect grace. |
| K5 | Long outage | Hard kill and hold for 8–20 minutes. This exceeds the reconnect grace, and past 15 minutes Daytona auto-stops idle sandboxes. The runner gives up, so recovery must go through saved work. |
| K6 | Crash loop | Kill again during `recovering`, then a third time just after `ready`. |
| K7 | Kill during the automatic retry | Kill again while the automatic retry or continuation started by R1 is running. |
| K8 | Kill during a user's Retry | Kill between the Retry click (receipt committed) and the start of the new run. |
| K9 | Postgres dies too | SIGKILL embedded Postgres along with the server. |
| K10 | Network partition, no restart | Block the server's outbound traffic to Daytona for 30 seconds to 5 minutes. |
| K11 | Lost local state | Restart with the controller cache and scoped state directory deleted, as on a new container (`remote_reattach_root_missing`). The database is kept. |
| K12 | Rolling deploy | Start a second server on the same database before stopping the first, as in `rolling-deployment-supervisor.ts`. |
| K13 | Restart storm | Restart every 2–4 minutes for an hour with 20 tasks running. |

<a name="source-doc-plans-2026-11-06-control-plane-restart-chaos--4b-when-the-fault-hits-b-run-boundary"></a>

##### 4b. When the fault hits (B, run boundary)

Some faults fire at a **random time**: a seeded random generator chooses the
time, so a failure can be replayed. Others are **boundary-triggered**: the
observer watches run events and status and fires the fault at a chosen
transition. Each boundary below lists the run event or state it fires on.

| ID | Boundary | Fires on |
| --- | --- | --- |
| B1 | Queued, not yet dispatched | Run `queued` |
| B2 | Sandbox acquire or provision | Lease acquire started, sandbox not ready |
| B3 | Workspace restore or prepare | Restore or prepare operation in progress |
| B4 | Runner bootstrap or session open | Native bootstrap events |
| B5 | Mid model turn, streaming | First assistant output event |
| B6 | Mid long tool call | Tool-start event without a tool-end, for example `bench.sh` running about 4 minutes |
| B7 | Waiting on a question or approval | Pending interaction |
| B8 | User message or steering queued during the run | Queued comment exists |
| B9 | Turn done, finalization or sync-out in progress | `workspace_finalize` or sync operation running |
| B10 | Snapshot or archive upload | Snapshot upload begun |
| B11 | Done, before publication | Durable done, reply not yet published (as in the chat-restart cell) |
| B12 | Scheduled-retry backoff | Run `scheduled_retry` |
| B13 | Stop or interrupt settling | Cancel requested, not settled |
| B14 | Parent waiting on delegated children | Parent blocked on children, children running |
| B15 | Routine fire or timer wake | Routine run being created |
| B16 | Reassignment in flight | Assignee changed, old run not ended |

The `finalization-crash-boundary.ts` and `controller-recovery-observer.ts`
modules in `tests/runner-e2e/` already bind kills to some of these boundaries.
Reuse them; do not write them again.

<a name="source-doc-plans-2026-11-06-control-plane-restart-chaos--4c-workload-w"></a>

##### 4c. Workload (W)

Use a smaller subset of the soak library, chosen so the boundaries above occur
naturally:

- **A1:** brief written to an issue document. A short run with no repository.
- **A3:** CSV analysis whose answer can be checked exactly.
- **B1:** Python CLI with tests. Workspace files must survive the fault. The
  harness runs the tests itself.
- **B2:** fix a failing test, plus a revision follow-up. This exercises workspace
  reuse across the fault.
- **B5:** a long `bench.sh` run, which reaches boundary B6.
- **C1:** a comment sent while the run is active (B8).
- **C2:** Stop, then a new direction (B13).
- **A5:** the agent asks a clarifying question (B7).
- **D1:** CEO delegates to children (B14).
- **E1** or **H10:** a routine (B15).
- **C6:** reassignment (B16).

Each task has a deterministic T-oracle, so a restart cannot hide wrong output.

<a name="source-doc-plans-2026-11-06-control-plane-restart-chaos--4d-adapter-a"></a>

##### 4d. Adapter (A)

- **Primary:** native Claude and native Codex on Daytona.
- **Control:** the same tasks with a local runner. This tells apart failures
  that are Daytona-specific from failures in control-plane recovery.
- **Later:** other adapters, once the primary pair is green.

The full cross product is about 13 × 16 × 11 × 2. That is too large to run
exhaustively. Waves therefore sample **pairwise coverage**: every fault paired
with every boundary, and every boundary on every adapter, at least N times. The
remaining slots go to open signatures and random K1 and K13 storms.

<a name="source-doc-plans-2026-11-06-control-plane-restart-chaos--5-harness-testsrestart-chaos"></a>

#### 5. Harness (`tests/restart-chaos/`)

The harness is a script, not an LLM, for the same reasons as the soak harness:
deterministic grading and cheap polling. It reuses the runner-e2e process code.
It does not copy that code.

1. **`config`:** isolated instance path, port, `DAYTONA_API_KEY`, company,
   agents, budget, and concurrency.
2. **`seed`:** creates the "Chaos Lab" company, Claude and Codex agents on
   Daytona, and the `chaos-sandbox` project with a fixture repository. This
   includes `bench.sh` and one failing test. It sets hard budgets.
3. **`supervisor`:** wraps `server.ts` and `controller-outage.ts`, exposing
   `kill(kind)`, `hold(ms)`, `start()`, `waitReady()`, `partition(ms)` (for
   example a pf or iptables rule, or a proxy in front of runner ingress), and
   `wipeLocalState()`. Every action is written to the timeline.
4. **`scheduler`:** a seeded plan of faults and boundaries for each wave. The
   seed and the chosen cells are saved, so `--replay <wave>/<task>` repeats the
   same fault at the same boundary.
5. **`observer`:** polls every 2–5 seconds and evaluates R1–R6 and the
   T-oracles. When a task ends in the R3 state, the observer acts as a user
   would: it calls Retry once through the API, the same call the UI hook makes
   in `useTaskRetry.ts`, and grades the result.
6. **`ui-probe`:** every few waves, a Playwright pass opens one task that is in
   the R3 state, checks that the Retry button is visible, clicks it once, and
   confirms the task continues. The dead-Retry bug (#19426) was in the UI path,
   so checking the API alone is not enough.
7. **`evidence bundle`** (captured at failure time): run IDs and statuses, the
   last 200 run events for each run, the server log around the fault, the
   startup-phase timings, the recovery claim dispositions
   (`claimNativeRestartRecoveries`), workspace operations, leases and their
   Daytona sandbox state, the fault timeline, the seed, and the SHA.
8. **`ledger` and summary:** the soak ledger format, plus the fault, boundary
   and adapter fields. A small dashboard artifact shows pass rate per cell and
   the open signatures.
9. **`sweep`:** at the end of each wave, reconcile Daytona sandboxes against
   leases (R6). Then destroy whatever the harness created.

<a name="source-doc-plans-2026-11-06-control-plane-restart-chaos--6-triage-and-the-fix-loop"></a>

#### 6. Triage and the fix loop

```
wave (N tasks × sampled K/B/A cells)
  → grade R1–R6 and the T-oracles
  → classify failures; signature = component + first causal error + boundary
  → new P signature  → fixer session running /fix-failed-paperclip-run with the bundle and a replay command
  → known signature  → add the bundle to the existing record
  → fix PR merged    → rebase the harness worktree on master, replay that signature 5× plus its neighboring cells
```

- **Classes:** the same as the soak campaign. **P** is a product bug, **Q** is
  agent quality, **T** is a test or harness defect. **E** (environment) never
  applies to the fault we injected. Only an unrelated provider or Daytona outage
  counts as E.
- **Fixers start from the replay.** Each fixer gets `--replay`, so the first
  step of `fix-failed-paperclip-run` (establish the incident) is already done.
  The fixer then writes the smallest red test at the right layer. Usually that
  is a server integration test on embedded Postgres, like the six in #19399, or
  a `native-runner-restart-*.integration.test.ts`. The fix makes it green.
- **Merge authority:** the same as the soak campaign. Fixer sessions merge their
  own PR at Greptile 5/5 with all required checks green, and run `check-pr`.
- **Concurrency:** at most 4 fixer sessions at once.
- **No deploy lag.** Fixes are retested locally as soon as they merge, which is
  the main speed advantage over the staging loop. Staging stays the final
  confirmation (Phase 4).

<a name="source-doc-plans-2026-11-06-control-plane-restart-chaos--7-phases"></a>

#### 7. Phases

| Phase | Output | Exit |
| --- | --- | --- |
| **0. Baseline** | Isolated instance, Daytona key and quota confirmed, Chaos Lab seeded. Run the existing `everyday-workflows.runner-codex.daytona.recover-controller` cell and `controller-replacement-smoke.ts` as they are today. Also run 10 tasks by hand with a K1 kill each, to measure the starting failure rate. | The baseline failure rate is recorded and the first signatures are filed. |
| **1. Harness MVP** | Supervisor, launcher, observer with R1–R6, ledger and replay. Faults K1, K2 and K4 at random times. Workloads A1, B1, B5 and C1 on Claude and Codex. 6 concurrent tasks. | Two waves run without supervision, and the evidence bundles are good enough for a fixer to start from. |
| **2. Boundary matrix** | Boundary triggers B1–B16 and the full K list except K12 and K13. Pairwise sampling. UI probe. | Every K×B pair has been run at least 3 times. |
| **3. Stress** | Concurrency 12, then 20. K13 storms (an hour of restarts every 2–4 minutes). K12 rolling deploys. Overnight runs. | Finish line (§8). |
| **4. Lock in** | Each fixed signature has a red/green regression test in its PR. Stable cells are promoted to explicit runner-e2e cells (`recover-controller` style) for release qualification. Then one confirmation wave on staging. | Recurring regressions are caught in CI, not by chaos. |

<a name="source-doc-plans-2026-11-06-control-plane-restart-chaos--8-finish-line"></a>

#### 8. Finish line

At one pinned master SHA:

1. **500 consecutive restart-crossing task executions** across the sampled
   matrix with **zero R1–R6 failures**. At least 20 of them cross K5 (the long
   outage) and at least 20 cross K6 or K7 (repeat kills).
2. Every K×B cell has at least 5 passes on both Claude and Codex.
3. Two K13 storm hours at concurrency 20 in which every task reaches its
   resting state, and the R3 Retry works on the first click every time.
4. No open P signature remains in the ledger.
5. One staging wave after deploy confirms the result. There, U9 sees no restart
   failure across all restarts in a 24-hour window.

<a name="source-doc-plans-2026-11-06-control-plane-restart-chaos--9-cost-and-safety"></a>

#### 9. Cost and safety

- Hard budget per wave (start at $30) and per night (start at $150). The harness
  refuses to start a wave above 80% of the cap.
- The harness signals only processes it started, using the PID and start-time
  checks in `process-tree-owner.ts`. It never touches the default instance or
  any other dev server.
- The Daytona cleanup sweep runs after every wave and on harness exit. Orphaned
  sandboxes are counted as R6 failures before they are deleted.
- No real credentials are placed in fixtures. The canary secret check (soak U7)
  stays on, because recovery paths replay logs.

<a name="source-doc-plans-2026-11-06-control-plane-restart-chaos--10-decisions-needed-from-dotta"></a>

#### 10. Decisions needed from Dotta

1. **Daytona quota and concurrency ceiling:** is 20 concurrent sandboxes OK, or
   is the cap lower?
2. **Budget:** are $30 per wave and $150 per night acceptable caps?
3. **K5 bar (outage longer than the 7-minute reconnect grace):** is a working
   Retry an acceptable outcome, or must the task continue automatically from
   saved work? The plan assumes automatic continuation is required when the
   last provider turn settled, and Retry is acceptable when the turn was in
   flight. This matches the #19399 rule.
4. **Adapters for the finish line:** Claude and Codex native only, or also the
   ACPX adapters?
5. **K12 rolling deploys:** include them now, or wait until zero-downtime web
   deploys (`2026-10-31-zero-downtime-web-deploys.md`) is the production path?

---

<a name="source-doc-plans-2026-11-07-durable-ownership-and-reconciliation"></a>

## Durable ownership and reconciliation for restart safety

来源 `doc/plans/2026-11-07-durable-ownership-and-reconciliation.md`

<a name="source-doc-plans-2026-11-07-durable-ownership-and-reconciliation--durable-ownership-and-reconciliation-for-restart-safety"></a>

### Durable ownership and reconciliation for restart safety

Status: draft for review, 2026-11-07
Evidence: the 2026-11-06/07 control-plane restart chaos campaign (plan: `doc/plans/2026-11-06-control-plane-restart-chaos.md`). It merged about 69 PRs, #19469 through #19807. The "RC-" IDs below are that campaign's signature IDs.

<a name="source-doc-plans-2026-11-07-durable-ownership-and-reconciliation--recommendation"></a>

#### Recommendation

Stop fixing restart bugs one crash window at a time. Add one shared ownership primitive, one write-ahead intent rule for outside effects, and one reconciler that brings every in-progress record to a terminal state. Then move the existing hand-built mechanisms onto it, one at a time. Gate it in CI with a deterministic crash-point suite, not with random chaos timing.

<a name="source-doc-plans-2026-11-07-durable-ownership-and-reconciliation--why-the-campaigns-bugs-share-one-shape"></a>

#### Why: the campaign's bugs share one shape

A control-plane restart can land between any two durable writes. It leaves an in-progress record owned by a process that is now dead. That record might be a lease, a startup fence, a coordinator claim, a workspace operation, an accounting receipt, a reservation or a deferred wake. Each subsystem decided alone whether it was safe to continue, and none could prove the owner was dead. They fail closed, so the leftover record became a Retry, a company-wide hold, or a run that stays `running` forever.

| Class | Examples (ledger IDs) | Approximate PRs |
|---|---|---|
| A dead owner's fence or lease that only a TTL releases | RC-16/16b/16c, 29d, 39, 41, 42, 47, 50, 57, 62, 64 | 12 |
| Accounting completeness gates company admission | RC-05/06 family, including regressions RC-06k and RC-06m | 8 |
| Work intents (wakes, Retries, comments) end terminally on a temporary refusal | RC-37, 45, 58, s7532 | 4 |
| Retry budgets charged per restart, not per unit of work | RC-22/22b/22c, 40, 60 | 5 |
| Events from an earlier generation break the current turn | RC-15, 20/20b/20c, 33/33b, 59, 61 | 10 |

The repeated reinvention shows up in the code:
- 40 server files reference a boot id.
- About 25 implement process liveness (`isProcessAlive`, `isProcessGroupAlive`, `controllerProcessExited`, `proveLocalWorkspaceOwnerStopped`, and others).
- 15 or more `*ownership*` / `*owner*` modules each carry their own rules.

The accounting fixes regressed each other three times. Twice the cause was an inferred-evidence check that was subtly wrong: key presence counted as proof, and an empty map was not null (RC-06m).

<a name="source-doc-plans-2026-11-07-durable-ownership-and-reconciliation--invariants-the-design-must-guarantee"></a>

#### Invariants the design must guarantee

These become reconciler checks and crash-suite assertions. They should also be added to `doc/SPEC-implementation.md`.

1. **Owned:** every in-progress durable record carries an owner stamp and a generation.
2. **Settled:** a record whose owner is proven gone reaches a terminal state within a bounded time (target: one reconciler pass after boot). Proof is by identity, never by age.
3. **Admission is independent of cleanup:** admitting new work never waits on another run's cleanup or accounting completeness. Only real spend reaching a hard stop, an explicit pause, or an inactive company refuses work.
4. **Exactly-once intents:** an accepted work intent (assignment, comment, Retry, recovery) is delivered exactly once, unless the task is cancelled or a hard stop applies. A temporary refusal defers it and never ends it terminally.
5. **Work-based budgets:** a restart consumes run budget only when the resumed attempt started provider work and made no progress.
6. **Generation fencing:** every runner and provider event carries its generation and turn. Events from an earlier generation are recorded as history and never fail the current turn.
7. **Visible next action:** every non-terminal task has a next action, either automatic or a working control. "Waiting" with no owner is a violation.
8. **Fast turns:** time to first visible agent activity and agent boot stay within their measured budgets (TTFT, time to first text, is reported; since 2026-11-08 the budget judges first activity, because tool-first adapters call tools before writing text). Restart safety work never adds waiting or file transfer before `turn.start` (see "Performance constraint" below).

<a name="source-doc-plans-2026-11-07-durable-ownership-and-reconciliation--performance-constraint-a-turn-must-start-as-fast-as-possible"></a>

#### Performance constraint: a turn must start as fast as possible

When someone messages an agent, the reply has to start as fast as possible. Restart safety must not make turns slow. A turn that spends minutes moving files between the sandbox and the host before the model starts fails this design, however correct it is.

<a name="source-doc-plans-2026-11-07-durable-ownership-and-reconciliation--what-we-measure"></a>

##### What we measure

These are measured for every run and recorded in the run log. With an OTLP endpoint set, they are also emitted as spans on the existing `run.startup.step` / `paperclip.sandbox.startup.*` path in `packages/adapter-utils/src/acpx-engine/startup-timing.ts`. They are never sent to Telemetry (AGENTS.md §5.7).

| Metric | From | To |
|---|---|---|
| **Time to first token (TTFT)** | user message or wake accepted | first deliverable model text. This extends the existing `task.time_to_first_token` (`native-session-executor.ts`) back to the message timestamp. |
| Agent boot | run claimed | provider session ready to accept `turn.start` |
| Critical-path breakdown | | queue wait, admission, workspace preparation and staging, environment acquire, runner launch, session open/resume, `turn.start` to the provider's first event |
| Restart recovery latency | control plane ready | recovered run's next provider event, for reattach and resume separately |
| Turn tail | provider turn completed | run terminal and task updated, including copyback and sync-out |

Each metric is reported by adapter (Codex, Claude/ACPX, OpenCode) and environment (local, Daytona), for warm and cold starts, as p50/p95.

<a name="source-doc-plans-2026-11-07-durable-ownership-and-reconciliation--rules-for-this-design"></a>

##### Rules for this design

1. **Nothing new goes on the critical path.** Intent records, owner stamps and generation stamps are small single-row writes in the transaction the path already uses. The reconciler runs only in the background. It never adds a wait before `turn.start`.
2. **File transfer must not block the next turn.** A follow-up turn on a still-valid sandbox lease uses the workspace that is already there. Sync-out, checkpoints and copyback run after the turn or alongside it, and incrementally. They never run as a full round trip before the model starts. A restart with a live runner reattaches; it does not restage.
3. **Fixed waits become event-driven.** Each one the campaign found is a target:
   - RC-04: graceful drain waits the full 30 s;
   - RC-09: a cold OpenCode attach takes 31–38 s against a 30 s bound;
   - RC-36: `session.open` 30 s;
   - RC-20b: a late Codex turn start of about 27 s;
   - RC-27: a 5-minute orphan reaper.
4. **Phase 0 measures, then sets budgets.** It records a baseline for every metric above. Phase 1 sets p50/p95 budgets per adapter and environment. From then on, every phase's exit criteria include "no regression against the baseline". The on-demand crash-point suite and the chaos soak also report TTFT and restart recovery latency.

<a name="source-doc-plans-2026-11-07-durable-ownership-and-reconciliation--speed-budgets-phase-1"></a>

##### Speed budgets (Phase 1)

Phase 1 sets these budgets from the local baseline in `2026-11-07-ttft-baseline.md`. Each budget is the baseline value times 1.2, rounded up to 0.5 s. The 20% headroom covers the small samples and the shared host of the baseline. Daytona and other remote environments get budgets after their own baseline.

A single run is checked against its p95 budget. When a run exceeds it, the run log gets one `run.performance.budget_exceeded` row (`doc/run-log-events.md`). The TTFT span keeps the full user-visible latency, but the TTFT budget judges it from run creation: time an input waited for its run to exist (for example a comment posted while the previous turn was still running) is not judged, because the baseline measured idle follow-ups. That wait is real user-visible latency, so it is its own measured step: the `comment.to_run_created` span in the run log, `inputWaitMs` in a breach, and its own column ("Wait behind live turn") in the TTFT tables of the baseline driver and chaos reports, next to the full comment-to-first-token TTFT. The p50 budgets apply to aggregates: chaos waves, the baseline driver, and staging. Every later phase's exit criteria include "no regression against these budgets". The table lives in code at `server/src/services/native-runtime/native-speed-budgets.ts`.

Time to first token (s, p50 / p95):

| Adapter | Cold | Warm |
|---|---|---|
| claude | 16.5 / 30.0 | 9.5 / 28.5 |
| codex | 6.0 / 17.0 | 10.0 / 28.5 |
| opencode | 17.5 / 49.0 | 26.5 / 88.0 |

Agent boot (s, p50 / p95):

| Adapter | Cold | Warm |
|---|---|---|
| claude | 9.0 / 20.5 | 3.5 / 16.5 |
| codex | 2.5 / 7.0 | 5.0 / 16.5 |
| opencode | 12.0 / 37.0 | 22.0 / 65.5 |

Restart recovery latency, from `ready` to the recovered run's next provider event (s, p50 / p95). The source is the baseline's run 4, which has 2 samples per adapter and disposition, so the largest disposition row is used:

| Adapter | Budget |
|---|---|
| claude | 15.0 / 22.5 |
| codex | 6.5 / 8.0 |
| opencode | 25.5 / 38.5 |

Since 2026-11-09 this full latency is reported, not judged: the provider's saved-session load (`provider.session.load`) grows with session size and with how many sessions resume at once (Codex at concurrency 6: 3.0–6.3 s of a 5.5–8.5 s recovery). The judged row is Paperclip's own share, `restart_recovery_control_plane`: from `ready` to the start of the provider's session load, or to the next provider event when nothing reloads. It covers claim, prepare, runtime stage and runner launch, which measured 1.2–2.0 s per run with six Codex runs resuming at once (wave `w-20261109T045320-s9807`).

| Adapter | Paperclip share budget (s, p50 / p95) |
|---|---|
| claude, codex, opencode | 2.5 / 4.0 |

These budgets measure the product default `lifecycleMode: per_turn`. Phase 1's TTFT work (runner and provider-session reuse, baseline finding 1) should lower them. Lower budgets go in the same table.

<a name="source-doc-plans-2026-11-07-durable-ownership-and-reconciliation--phase-1-report-only-data-local-chaos-waves-2026-11-07"></a>

##### Phase 1 report-only data: local chaos waves (2026-11-07)

Three local waves (`tests/restart-chaos`, `--env local`, one adapter each, 6 tasks, faults K1 and K2, seed 62) ran on the Phase 1 stack at `9fe186de36`. All 18 tasks passed R1–R6 and crossed a restart. The ownership report ran 13 passes per wave and saw at most 19–23 in-progress records at once.

| Kind | Owner verdicts (record-passes, three waves) |
|---|---|
| `environment_run_lease_active` | alive 196 |
| `issue_execution_lock` | alive 80 |
| `issue_checkout_lock` | alive 80 |
| `wake_request_claimed` | alive 80 |
| `native_restart_recovery_claim` | alive 64 (re-stamped by the new boot) |
| `native_executor_claim` | alive 16 |
| `run_accounting_debt` | unprovable 4 (no owner stamp; transient) |

Invariant violations: **0** for every rule and kind (I1, I2, I3, I4 and I7). No owner was ever proven gone, so I2 never fired.

What the data does and does not show:

- The existing per-subsystem paths settle dead-owner records within about 1 s of `ready`, before the first report pass. A pass every 30 s, triggered by work signals, does not catch those short windows. The crash-point suite (Phase 5) is the tool for them; the report measures records that stay stuck.
- These waves exercise only the run-lifecycle kinds. Remote, workspace and accounting kinds need Daytona waves, K4 and K6 faults, and longer storms. The overnight campaign's failures came mostly from those.
- Track 1 now stamps the PID space on `native_run_finalizations` (#19868) and `heartbeat_runs` (#19871), and the registry reads those stamps. Rows written before them stay `unprovable`. Phase 2 needs the same stamp on every kind it moves before that kind can settle by proof.
- Restart-crossing dispatches exceeded the TTFT and boot budgets because those metrics spanned the outage. The budget check now judges such dispatches only on restart-recovery latency.

<a name="source-doc-plans-2026-11-07-durable-ownership-and-reconciliation--phase-2-data-harsh-local-waves-2026-11-07"></a>

##### Phase 2 data: harsh local waves (2026-11-07)

Storms, crash loops and outages up to 588 s, all unmasked, are in [`2026-11-07-phase2-reconciler-data.md`](PLANS-6.md#source-doc-plans-2026-11-07-phase2-reconciler-data). Existing paths settle most run-lifecycle records within 45 s of `ready`. This is not a bound: one environment lease took 119 s, and some native claims stayed proven gone during a load spike. One leak was found: a claimed wake whose run ended without settling it. The unowned pending-cleanup queue and unstamped accounting rows are the main I1 findings. One Daytona wave found the same claimed-wake leak, remote settling of 76–107 s, and a Retry blocked by the company-wide accounting gate (Phase 3).

<a name="source-doc-plans-2026-11-07-durable-ownership-and-reconciliation--relationship-to-the-zero-downtime-upgrade-work"></a>

#### Relationship to the zero-downtime upgrade work

Separate work moves the control plane toward zero-downtime upgrades on an ephemeral filesystem. PostgreSQL holds execution authority and durable protocol state. Object storage holds workspace archives, provider checkpoints, logs, traces and skill assets. Replacement servers reuse stable encryption and signing secrets. Most of the foundations are on master; #19830 is still open. Entry points:
- `server/src/services/ephemeral-server-contract.ts`
- `server/src/services/heartbeat/upgrade-readiness.ts`
- `server/src/services/native-runtime/native-runner-ownership.ts`
- `server/src/services/native-runtime/native-finalization-reconciler.ts`
- `server/src/services/native-runtime/native-harness-filesystem-independence.ts`
- in paperclip-cloud, `src/fleet/ephemeral-overlap.ts`

This plan builds on that work and must not fork it:

1. **The remote runner keeps running across a control-plane replacement.** The replacement server takes fenced ownership and reconciles durable checkpoints and results. It never starts a duplicate execution. So for remote runners, ownership moves by **fenced handoff** (lease and fence token), not by a process-liveness proof. A different host is never proof that an owner is dead. The `OwnerStamp` in section A records the fence token. `proveOwnerGone` applies only to local processes and to providers that give a platform proof.
2. **Graceful handoff and abrupt death are different paths.** Graceful replacement releases ownership explicitly. Abrupt death during a tool, result acceptance, finalization, or workspace export is recovered by proof or fence expiry. The crash-point suite covers both, including stale-owner fencing and duplicate result and accounting protection.
3. **Obligations stay separate.** Ownership, accepted results, workspace preservation and accounting are separate obligations. Each Phase 0 inventory row names exactly one of them, and settling one never settles another:
   - preserving files never marks a failed run successful;
   - preserving files never clears an unresolved export or recovery hold;
   - preserving files never grants provider-resume authority.

   WEB evidence receipts prove filesystem preservation, not successful remote recovery.
4. **Extend the existing pieces.** Section C extends `native-finalization-reconciler.ts`; it does not add a second loop. Section A starts from `native-runner-ownership.ts` and `controller-process-identity.ts`. Phase 0 includes the upgrade work's record kinds, and its owner reviews the inventory.
5. **External tool effects are not exactly-once.** The design guarantees exactly-once for Paperclip's own records (results, accounting, wakes). A tool's outside effect may run again after a crash. The agent checks before it repeats one; see #19804.
6. **Object storage must stay off the turn path.** Restoring an archive or checkpoint must not delay `turn.start` when a live workspace or runner exists. A cold restore that cannot be avoided counts against the time-to-first-token budget and is reported as its own step.

<a name="source-doc-plans-2026-11-07-durable-ownership-and-reconciliation--design"></a>

#### Design

<a name="source-doc-plans-2026-11-07-durable-ownership-and-reconciliation--a-one-ownership-primitive"></a>

##### A. One ownership primitive

Start from `server/src/services/controller-process-identity.ts`, which #19696 introduced. Today only `sandbox-creation-operations.ts`, `heartbeat/recovery.ts` and `environment-runtime.ts` (#19749) use it. #19713 (`native-dead-controller-result-lease.ts`) and #19717 (`native-workspace-owner-stop-proof.ts`) built their own proofs of the same fact in the same night.

- `OwnerStamp` = `{ host, pidNamespace, bootId, pid, processStartedAt, processGroupId?, generation, scope }`.
- One prover, `proveOwnerGone(stamp)`:
  - A local proof requires the same host and pid namespace, plus either a dead pid or a reused pid (checked against the start time), plus an empty or older process group.
  - A remote proof is delegated to the environment provider: lease termination, sandbox state, or a runner identity marker.
  - The prover returns `gone | alive | unprovable`. `unprovable` never releases a record.
- Every record kind in the inventory below stores an `OwnerStamp` when it enters an in-progress state.

<a name="source-doc-plans-2026-11-07-durable-ownership-and-reconciliation--b-write-ahead-intents-for-outside-effects"></a>

##### B. Write-ahead intents for outside effects

The rule: record an intent before the effect, and record the outcome after it. Recovery reads the intent log, not inferred evidence. Several kinds already do this and should share one shape and one settle path:
- `sandbox_creation_operations` (#18357, #19696)
- the runner's `startupAttempt` with `beforeSpawn` (#19784)
- the controller's `turn.start` journal (#19772)
- workspace operations (#19807)

Effects still to cover:
- copyback stop
- runner release/destroy, partly done in #19749
- reservation hold and release
- workspace staging

<a name="source-doc-plans-2026-11-07-durable-ownership-and-reconciliation--c-one-reconciler"></a>

##### C. One reconciler

A registry maps each ownable record kind to `{ listInProgress, settle(record, proof), invariantChecks }`. One loop runs at startup and every 30 s:
- For each in-progress record with an owner stamp that isn't the current boot, call `proveOwnerGone`. If the owner is gone, call `settle`. If the proof is unprovable, surface an operator action.
- Run the invariant checks (I1–I7). Each violation writes a `recovery.invariant_violation` activity and a run-log event with the record and the rule. The loop repairs a violation when a safe repair is registered.
- Keep the loop sleep-aware: no work when nothing is in progress (see the `sleep-aware-background-work` skill).

This replaces the per-subsystem startup sweeps gradually, by deleting each one once its kind moves onto the registry.

<a name="source-doc-plans-2026-11-07-durable-ownership-and-reconciliation--d-separate-admission-from-accounting"></a>

##### D. Separate admission from accounting

- Admission reads per-run exposure only: reserved plus observed cost. Hard stops use settled or estimated spend.
- A run with unfinished accounting adds its bounded estimate to exposure. It never adds a company-wide gate.
- This finishes the direction of #19497 → #19724 → #19826 and removes the `waitingRunCount` gate, rather than narrowing it again.

<a name="source-doc-plans-2026-11-07-durable-ownership-and-reconciliation--e-work-intent-outbox"></a>

##### E. Work-intent outbox

- Wake requests get a closed set of terminal reasons: delivered, consumed by a later run, task cancelled, or hard stop. Every temporary refusal becomes `deferred` with a reason and a wake trigger.
- Any event that releases a hold (accounting settled, lock released, pause lifted) promotes deferred intents through one function. The reconciler covers any trigger that is missed.
- Consumption is recorded by the comment or intent ID on the run that delivered it. That gives exactly-once delivery: no drops (RC-37) and no double delivery (RC-53).

<a name="source-doc-plans-2026-11-07-durable-ownership-and-reconciliation--f-work-based-attempt-budgets"></a>

##### F. Work-based attempt budgets

Charge an attempt only on a recorded outcome that proves provider work started. An intent alone is not that proof. Use the outcome records from B:

- **Not charged:**
  - a startup intent that is still marked `beforeSpawn`, because no process started;
  - a startup that was spawned but never admitted;
  - a `turn.start` that the provider did not accept.
- **Charged:** an attempt whose provider accepted a turn (the accepted `turn.start` outcome or `turn.started`), and which then made no progress before the next failure. Progress is defined as in #19720: completed work for that turn.

The rules from #19720 and #19747 then become one rule over these outcome records, instead of watermark heuristics. The on-demand crash-point suite asserts this at the pre-spawn and pre-accept crash points.

**Crash-loop bound past the generation limit (2026-11-10, approved by Dotta).** Uncharged restarts used to stop at controller generation 12: from then on every restart charged, before the work rule was checked. In a concurrency-3 restart chaos wave one long task saw 12–15 restarts, most caused by other tasks. A restart that hit before the provider accepted any turn was charged, the budget ran out, and a person had to click Retry (wave `w-20261110T183431-s9106`, t03). The rule is now:

- Each restart claim records `noProgressRestarts` in its `recovery_history` entry: 0 when the interrupted attempt is proven to have made provider progress, otherwise one more than the previous claim's count. A clean-drain claim carries the previous count unchanged.
- Before generation 12 nothing changes.
- From generation 12 on, a restart is not charged only when a durable record proves the interrupted attempt never started provider work (the same `provider_not_started` proof as above, or a resume that never reached execution) and the count is still below `NATIVE_NO_PROGRESS_RESTART_LIMIT` (12). Provider work (progress, or an accepted turn without progress) and unprovable cases still charge, as before.
- When the count reaches the limit, every further restart charges, so the attempt budget runs out and recovery stops with `execution_recovery_budget_exhausted`, which offers Retry. The limit equals the generation limit, so a run that never makes progress is bounded exactly as before; only proven progress resets the count.
- Claims saved by earlier releases have no count and are read as zero. A mid-run deploy therefore gives at most 12 more proven-unstarted restarts before the bound applies, and never charges a restart that the old rule would have credited.

<a name="source-doc-plans-2026-11-07-durable-ownership-and-reconciliation--g-generation-stamping"></a>

##### G. Generation stamping

The runner stamps `generation` and `turnId` on every event. Driver and session code treat an older generation as history. #19718, #19722, #19772 and #19783 each special-cased one variant of this.

<a name="source-doc-plans-2026-11-07-durable-ownership-and-reconciliation--testing-enumerate-crash-points-dont-sample-them"></a>

#### Testing: enumerate crash points, don't sample them

- Add named crash points at each durable write boundary, for example `crashPoint("sandbox.create.after_provider_before_lease")`. In tests, an environment variable makes the process SIGKILL itself at the Nth hit. In production they compile to no-ops.
- An on-demand suite boots the stack once per crash point, runs one task per workload, restarts, and asserts invariants I1–I7. It runs locally or by manual CI dispatch, filtered to the crash points a change touches. It is not a required PR check.
- Keep the chaos harness as a soak test for timing interactions the enumeration misses. Its R1–R6 graders should map onto I1–I7.
- The random waves found 20 ms–1 s windows by luck. Enumeration finds them on purpose, and it finds the windows we haven't hit yet.

**Built (Phase 5).**
- `crashPoint(name)` in `packages/shared/src/crash-points.ts`, with the named points in `crash-point-registry.ts`. `PAPERCLIP_CRASH_POINT=<name>[:<nth>]` arms one point; `NODE_ENV=production` ignores it. Disarmed, a call costs about 4 ns. In-process tests use `armCrashPointForTest`.
- 20 points at the boundaries in the inventory's write-ahead table, from `sandbox.create.after_provider_before_lease` to `accounting.closure.after_commit_before_spool_unlink`. `server/src/__tests__/crash-point-call-sites.test.ts` requires a call site for each one.
- `node scripts/crash-points.mjs [--points <glob>] [--kinds <id>] [--adapters …]` boots one instance and arms each point in turn at runtime (`PAPERCLIP_CRASH_POINT_CONTROL`). It asserts R1–R6 plus I1–I4 and I7 per point, from the Phase 1 reconciler. I6 and I8 come from the run log: a run failed by a stale-generation event, and speed-budget breaches. I5 is a known gap until restart claims record their charge decision; R3 bounds it. The manual CI run is `.github/workflows/crash-points.yml`.
- First full local run (2026-11-08, 14 local points, codex A1, 11.8 min): 11 pass. Work list:
  - `workspace.finalize.after_start_before_copyback` and `…after_copyback_before_done` leave a `workspace_finalize` operation running after the run succeeded (I2 and R6, kind `native_workspace_finalize_attempt`).
  - `wake.claim.after_run_running_before_wakeup_claimed` reports I4 on a wake whose retry delivered the work: the known refusal-regex false positive, which section E removes.
- How to add a point and how to read the results: `tests/restart-chaos/README.md`, "Crash-point suite".

<a name="source-doc-plans-2026-11-07-durable-ownership-and-reconciliation--phases"></a>

#### Phases

| Phase | Scope | Exit criteria |
|---|---|---|
| 0. Inventory and baseline | List every in-progress record kind: table, column, writer, current release rule, current proof. Start from the 43 ownership, lease, sweep and fence modules. Separately, instrument and record the TTFT, boot and restart-latency baseline per adapter and environment, and list everything on the critical path before `turn.start`. | An inventory doc reviewed, with each kind mapped to A–G. A baseline report with the slowest critical-path steps ranked. |
| 1. Primitive and observe-only reconciler | `OwnerStamp`, `proveOwnerGone`, registry, reconciler running invariant checks in report-only mode. No behavior change. | The invariant violation rate is measured in chaos waves and staging. |
| 2. Move kinds over | One PR per kind or small group. Each switches release to the shared path and deletes its bespoke code, with a crash-point test. | Bespoke liveness code removed; crash-point suite green per kind. |
| 3. Admission and outbox | D and E. These change the most user-visible behavior, so they wait until Phase 1 data exists. | No company-wide gate; zero terminal skips for temporary reasons. |
| 4. Budgets and generations | F and G. | One attempt-charge rule; no per-variant stale-event code. |
| 5. On-demand suite | The crash-point suite is runnable locally and by manual CI dispatch, filtered by crash point or record kind. The chaos soak stays available too. | The suite is green on the release candidate; chaos soak 500-pass streak target. |

<a name="source-doc-plans-2026-11-07-durable-ownership-and-reconciliation--risks"></a>

#### Risks

- **Failing open.** A wrong "owner gone" proof releases live work and can duplicate side effects. Mitigation: `unprovable` never releases; a different host never counts as proof; every settle path is compare-and-swap; crash-point tests cover live-owner counter-cases for every kind.
- **Remote proof.** Daytona and other providers vary. Mitigation: the provider plugin contract returns the same `gone | alive | unprovable`.
- **Reconciler cost and idle sleep.** Mitigation: an indexed in-progress query per kind; skip when no kind has in-progress rows.
- **Migration churn in hot files** (`heartbeat.ts`, `native-session-executor.ts`, `budgets.ts`). Mitigation: Phase 1 adds only new code. Each Phase 2 PR is narrow and follows `rules/heartbeat-execution-boundaries.mdc`.
- **Latency regression.** New writes or proofs creep onto the turn path. Mitigation: invariant 8, a TTFT and boot budget check in every phase's exit criteria, and a rule that proofs needing I/O (process listing, provider API calls) run in the reconciler, never before `turn.start`.
- **Telemetry boundary.** Invariant violations go to the run log and activity log, not to Telemetry (AGENTS.md §5.7).

<a name="source-doc-plans-2026-11-07-durable-ownership-and-reconciliation--decisions-dotta-2026-11-07"></a>

#### Decisions (Dotta, 2026-11-07)

1. **Remove the company-wide accounting gate entirely.** Phase 3 deletes the gate; it does not narrow it further. Admission reads per-run exposure and hard stops only. This is a product rule and goes into `doc/SPEC-implementation.md`.
2. **The crash-point suite runs on demand and is not a required PR check.** It is available as a local command and as a manual (`workflow_dispatch`) CI run that can target selected crash points or record kinds. Phase 5's exit criterion changes to "the suite is runnable on demand and green on the release candidate".
3. **Inventory ownership:** one owning agent, with parallel per-subsystem readers (see "Phase 0 ownership" below).
4. **Land the open restart PRs first:** #19727, #19826 and #19829 merge as they are. They shrink Phase 2.

<a name="source-doc-plans-2026-11-07-durable-ownership-and-reconciliation--phase-0-ownership"></a>

#### Phase 0 ownership

One agent owns the inventory end to end. That keeps one schema, one set of definitions for "in progress", "owner" and "proof", and one reviewer of cross-subsystem cases. The owner fans out reading to a few parallel readers, one per subsystem:
- native runtime and runner
- environments and sandboxes
- workspaces
- accounting and budgets
- wake queue and recovery

Each reader fills fixed columns for its modules: table and column, writer, in-progress states, current release rule, current liveness proof, and which invariant it touches. The owner merges the rows, resolves overlaps (one record released by two paths, or two proofs of the same fact), and maps each kind to A–G. Dotta reviews the finished inventory once before Phase 1.
