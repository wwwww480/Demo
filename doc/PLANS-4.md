# Plans cited by the research snapshot · 4

[第 1 部分](PLANS.md) · [第 2 部分](PLANS-2.md) · [第 3 部分](PLANS-3.md) · **第 4 部分** · [第 5 部分](PLANS-5.md) · [第 6 部分](PLANS-6.md)

本页保留上游快照的资料。Demo 当前只提供 Claude 与 Codex 的独立代理入口。

- [Hot-upgrade qualification](#source-doc-plans-2026-10-22-hot-upgrade-qualification)
- [Chat catalog Product E2E evaluation goal](#source-doc-plans-2026-10-26-chat-catalog-eval-goal)
- [Chat catalog eval campaign progress](#source-doc-plans-2026-10-26-chat-catalog-eval-progress)
- [Google Antigravity native Runner integration — 2026-10-28](#source-doc-plans-2026-10-28-antigravity-integration)

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification"></a>

## Hot-upgrade qualification

来源 `doc/plans/2026-10-22-hot-upgrade-qualification.md`

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--hot-upgrade-qualification"></a>

### Hot-upgrade qualification

Date: 2026-10-22. Owner: the existing Runner protocol, native runtime integration,
and Product E2E harnesses. Related implementation: [hot upgrades](PLANS-3.md#source-doc-plans-2026-10-21-daytona-hot-upgrades),
[continuity runbook](OPERATIONS.md#source-doc-testing-native-remote-continuity), PR #17097.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--acceptance-contract"></a>

#### Acceptance contract

An admitted remote agent keeps its sandbox, runner process, provider session and
active turn while the control plane is unavailable for up to 300 seconds.
Server-dependent calls wait and reconnect. After HTTP returns, admitted work and
queued launches recover automatically and new work can launch without an operator
drain. The runner's existing 420-second reconnect grace includes server startup
and ownership acquisition; tests must not reset that deadline on each retry.

Postgres, the instance encryption key and the sandbox survive. This does not
promise HTTP availability while the only web server is offline, survival of a
destroyed sandbox, retroactive support in older running binaries, or reconstruction
of an acknowledged display-only log tail. Never repeat a provider turn or external
effect to fill a display gap.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--review-stack-and-ownership-2026-10-24"></a>

#### Review stack and ownership (2026-10-24)

Four PRs, reviewed in this order. PR #17097 is reused for the runner slice.
The full pre-split branch is retained as `codex/hot-upgrades-reference-2026-10-24`
at `858cfd1fdf621c56a8ce7615bdf5aecc9cf1bb61`.

| Slice | Owns | Acceptance evidence |
| --- | --- | --- |
| Runner contract | Optional opaque checkpoints, authenticated cursors, durability barriers, retention and deadlines; one-process scripted executor fixture | Outage progress, waiting, replay, persistence failures and backpressure; consumer compatibility and protocol/dependency checks |
| Server adoption | Postgres migration/encryption, transactional fencing, startup/expired-owner recovery, tool authority, detach/Stop/finalization and bounded retention | Real Postgres races, empty disk, uncertain mutations with independent effect ledger, admission and SQL gates |
| Upgrade qualification | Existing supervisor and installed-artifact verification; immutable A/B upgrade and compatible rollback, phase receipts and hosted paths | Natural lease acquisition, original execution identity, exact artifacts, short/full outages, cleanup and admission within 420 seconds |
| Transcript delivery | Additive WebSocket negotiation and run interests; shared visible browser subscriptions, catch-up and bounded delivery | Native/legacy journeys, subscription races, reconnect, congestion, company/access changes and measured viewer costs |

Tests and documentation ship with their owning behavior. Qualification defects
are fixed in the owning earlier slice. Transcript delivery is functionally
independent and has no migration. Browser interest never changes harness execution,
PRP ACKs, checkpoints, accounting or canonical logs.

The deterministic fixture links the production runner core and a scripted
`CommandExecutor` in one process. Its counter records completed workload steps;
no auxiliary daemon, HTTP service, production test endpoint or fake-provider
admission option is introduced. It distinguishes useful progress from waiting
on control-plane results and from bounded output backpressure. Synthetic execution
never qualifies an underlying harness.

Compatibility starts at the first hot-upgrade-capable protocol release. Test the
oldest supported artifact and previous release, as well as compatible rollback.
A frozen branch artifact is explicitly development-build evidence until releases
exist; HTTP readiness or a replacement task is insufficient evidence of continuity.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--current-execution-evidence-2026-10-24"></a>

#### Current execution evidence (2026-10-24)

The review stack is [Runner #17097](https://github.com/paperclipai/paperclip/pull/17097)
→ [Server #17439](https://github.com/paperclipai/paperclip/pull/17439)
→ [Qualification #17455](https://github.com/paperclipai/paperclip/pull/17455)
→ [Transcript delivery #17456](https://github.com/paperclipai/paperclip/pull/17456).
None is deployed. The remaining acceptance gates below are not waived.

The final security review found that cache-independent adoption skipped a
preparation callback which also checked managed-project grants. The correction
keeps policy in the plugin adapter: Runner retains at most two opaque configuration
IDs bound to exact execution identities and calls an optional authorization hook
before registration. The adapter calls existing `check_project_auth` with current
project IDs. Existing consumers without the hook keep the preparation callback;
missing cache or bindings fail closed. No extra process, periodic check, or text
checkpoint is introduced. Four transport regressions fail on the previous code;
28 focused runner tests, the complete 429-test controller/transport suites, all
34 plugin-owner tests and three real-Postgres SDK integration cases pass with the
correction. The SDK regression exercises current-grant revocation through the
actual runtime and plugin serialization, with synthetic provider resources.
One warm-handoff case timed out during concurrent server compilation; the isolated
rerun passed. The first Postgres attempt failed before tests because Docker
returned an engine startup error and no database was listening; after engine and
database readiness were confirmed, the integration rerun passed. Runner/server typechecks and protocol/dependency checks pass. Current
CI and review status remain on the linked PRs rather than treating older heads as
proof of this correction.

The next review found a stale Copilot source identity and a checkpoint fence that
sampled database time before waiting for a row lock. The generated active profile
and existing controller mocks are updated; all 90 affected runner compatibility
and permission tests pass. The writer now locks in a CTE and samples wall time in
the outer query, retaining one SQL statement and round trip. Its real-Postgres
regression fails on the prior writer and passes with the fix, without changing
stored checkpoints after expiry. The full recovery run passed 38 cases and skipped
five optional profiles; two unchanged renewal cases failed while Docker became
unavailable. After restoring the daemon and a confirmed-ready database, both
renewal cases and the new lock-expiry test pass together with natural lease timing.
The repeated 8/512-chunk SQL gate still records eight checkpoint writes, seven
transactions, fourteen changed rows, zero streaming SQL and zero idle SQL. WAL
was 37,424/37,720 bytes (diagnostic only). Runner identity checks and server
typecheck pass. The first CTE implementation failed typecheck on a nested subquery
projection; selecting its three needed fields explicitly fixed it before testing.

The next server review found that instruction update/restore receipts use call
IDs rather than generic idempotency keys. Recovery now reuses their existing
locked receipt and current target-authorization checks in a mode that cannot
reserve or repeat a write. Both lost-commit-acknowledgement regressions fail on
the prior code. All 13 real-Postgres/filesystem instruction tests and 29 existing
tool-authority tests pass, including unchanged bytes and one audit effect,
conflicting arguments, revoked permissions, Stop, unknown outcomes and a receipt
removed before locked replay. An initial companion-suite attempt exhausted macOS
Postgres semaphores before tests; both suites then used the same disposable-host
helper with independent databases. Server typecheck passes.

Transcript review also found legacy catch-up restarting sibling reads and an
interest acknowledgement clearing a stalled delivery deadline. Two legacy
regressions and the blocked-delivery deadline regression fail on the prior code.
The corrected hooks pass 31 focused tests; all 12 delivery tests, UI typecheck
and token gates pass. Terminal refreshes coalesce per run, and resubscription
cannot extend the original five-second backlog deadline. Existing protocol,
checkpoint and canonical-log ownership is unchanged. Updated CI, review and
browser evidence remain attributed to their candidate revisions on the PRs.

The separate Paperclip review found premature local expiry after a delayed
successful renewal and unlimited retries in opportunistic startup retention.
The renewal owner now samples a monotonic deadline immediately before UPDATE,
after acquiring the connection and row lock, while still deducting UPDATE/commit
response time. Its public void-returning API and SQL work are unchanged. Startup
retention stops after three failed passes, including query failures, and defers
remaining rows until the next startup. The delayed-success and both retention
regressions fail on the prior implementation. All 44 renewal/retention tests pass,
including quiet time after the retry cap and successful cleanup at the next
startup. Two real-Postgres renewal cases also pass in 107.45 seconds: one saturates
the liveness pool through two delayed successful renewals with natural 60-second
lease timing; the other retains application-pool isolation, SQL timeout and
expiry-during-lock checks. Server typecheck passes. Final review and CI status
remain attached to the exact candidate revisions on the PRs.

The final runner review found that a rejected persistence callback permanently
poisoned later flushes, and an adoption authorization hook could be silently
ignored without launch preparation. The runner now rejects that invalid option
combination before registration. Persistence keeps the last successful revision,
resets the next write after an uncertain outcome, and calculates queued deltas
against successful state. Three persistence regressions cover failure before
commit, a lost commit response, reconnection with the same lease and command,
and a queued successor. Those tests and the adoption-option regression fail on
the preceding implementation. The corrected controller/transport run passed
432 of 433 tests; the unchanged child-diagnostics test exceeded its five-second
timeout and passed a bounded isolated retry without changes. The failed attempt
is retained. All 39 focused profile tests, both Runner TypeScript checks,
protocol manifest/schema and module-boundary checks pass. The refreshed source
profile is `sha256:fac29e13622eadf9ab6f6dd1c47b2384ffa6307a2edb942dd78d3aae8e8d501f`.
This identity refresh is not new live-provider qualification.

CI 40141476713 found a race in the new persistent-retention regression: an empty
next-deadline value could mean a retry was still running. The test now waits for
the owner's final deferral warning and exactly three failed attempts before
checking three hours of simulated quiet time. All 39 retention tests pass with
disposable Postgres. The first local run timed out in database setup; a warm retry
passed with the same setup timeout. Product retry limits and quiet-time assertions
are unchanged. The runner fixes belong to PR 1 and this test fix belongs to PR 2.
Final CI/review results remain attached to each exact PR candidate.

CI 40144348549 then caught two test issues. The regenerated Copilot identity
still had an old pinned digest in the installation test; the corrected pin
passes all 95 installation/profile/permission tests. The in-process recovery
fixture observed all 64 events at the controller before the last eight
acknowledgements reached the runner. It now waits for the independent runner
receipt to report 64 acknowledged events and zero retained events. All three
fixture cases pass in 16.18 seconds, including filesystem-only compatibility
and deadline expiry. This strengthens the settlement witness without changing
production behavior, the workload count or the reconnect deadline. Both failed
CI shards remain retained; fresh CI is required for the corrected candidate.

| Layer | Latest evidence | Limit / next gate |
| --- | --- | --- |
| Runner | Initial split: 191 controller/profile, 96 Rust, 11 parity tests and three one-process fixture cases passed. After refresh onto master, protocol manifest/schema/replay and dependency-boundary checks pass. `2d72e827c991feb0f88d178aaf1ad1e0628f3e83` has Greptile 5/5 and passing unit, Rust, typecheck and build lanes. | The scoped rerun passed after an earlier browser fixture cancellation hit a lock timeout; CI is green for this revision. Synthetic execution does not qualify Codex/Claude. |
| Server | Refreshed recovery, renewal and plugin-adoption suites: 43 passed, five optional profiles skipped. The subsequent liveness-pool fix passed all 822 native executor/renewal tests with real Postgres. Saturated application-pool, cancelled row-lock wait, expiry-during-lock and natural 60-second claim-lifetime regressions passed. | `57278aa4aa11e3106d645615632571a33764eff5` has passing CI and Greptile 5/5 with no unresolved findings. An earlier unchanged cleanup-page failure is retained. Hosted admission/continuity remains outstanding. |
| Qualification | 80 focused tests, the separately executed real-Postgres observer and both embedded-database ownership tests in Linux pass. `29606367add9d6bc0fbc5ae86f8b41ac9392cb61` has passing CI and Greptile 5/5. Short and full 300-second immutable A→B→A startup smokes passed, with zero agent turns. | Active A/B/A, real migration change, natural stale-owner partition, representative concurrent admission and hosted proof remain outstanding. Local Linux ownership proof does not qualify a hosted agent. |
| Transcript delivery | Native notification and per-run catch-up isolation corrections pass 75 focused tests, UI typecheck, token gates and the native two-view/reconnect/reload journey. Earlier native and legacy browser journeys and 37 delivery regressions pass. | An earlier CI attempt failed the unchanged cleanup-pagination timing test; the unchanged suite passes all 14 tests in local Linux and passes the next CI run. Final revision checks and review remain the PR gate. Deterministic browser dependencies are not live-harness evidence. |

The supervisor observes HTTP readiness, natural ownership acquisition,
authenticated attachment, resumed canonical ingestion, and backlog settlement
separately. The read-only observer uses one repeatable-read database snapshot and
the Runner-owned checkpoint evidence projection. A new durable authentication
count and new canonical source sequence are both required; replaying saved events
cannot pass. The observer never renews or edits a lease or invokes recovery.
Its SQL is qualification overhead, excluded from product SQL cost measurements.
Postgres belongs to the supervisor rather than the killed serving process;
external Postgres is left alone, while an owned embedded database starts empty.
Each serving artifact applies its own migrations.

The credential-free startup smoke used these **development builds**, both 0.3.1:

| Artifact | Serving revision | Complete installation SHA-256 |
| --- | --- | --- |
| A | `f695ca7faac27d055441bb60bf377831bda85622` | `af894bdc71e390f11cfdd9128c828007e94095c0ba7bdab34c0ba1a7ecd01284` |
| B | `5ff132042f1071fdbc45624f6ab1e4d1bfac6598` | `bc3dd69e2c704a6c7c98804a1653d3b8a4e8fd8b88676c043dad891c0e506d15` |

The short smoke held the server down for 1,000 ms per replacement. Readiness
arrived after 25,305.985 and 33,658.933 ms. The full smoke held it down for 300,000 ms
per replacement; readiness arrived after 327,622.436 and 327,668.142 ms, within
420 seconds. Both preserved the database, read existing data, accepted a fresh
company mutation after each replacement, and cleaned up successfully. Receipts
explicitly record `providerTurns: 0` and `activeAgentContinuityQualified: false`.
A/B have identical migration journals: this establishes compatible startup and
rollback, not a nontrivial forward migration. These builds predate the final
server claim-renewal fix, so they cannot qualify that candidate's active recovery.

Private receipt locations: `paperclip-runner-e2e-k6aRaI/replacement-evidence.json`
(short) and `paperclip-runner-e2e-EXG9cW/replacement-evidence.json` (300 seconds)
under the host temporary directory. Harness revisions were respectively
`faaf31890e5ae96227bcfc0270bd5d94a92a2641` and
`446d89245bad472abe6b5a793365004858df1e63`.

Real Postgres cost comparison: 8 and 512 text chunks each produced 8 checkpoint
writes, 7 transactions and 14 changed rows for the same control operations.
Both measured zero streaming checkpoint SQL/transactions/rows and zero idle SQL.
WAL was 37,408 and 37,528 bytes; this diagnostic is not a production capacity
estimate. Receipt: `/tmp/paperclip-hot-upgrade-pr2-sql-cost-20261024-2.json`.
Independent mutation tests covered a lost HTTP response after the business row
committed and a lost runner response after its API receipt was saved. Both
checked the business table independently and counted one dispatch.

Failed attempts remain distinct from evidence: plain `pnpm deploy` omitted
public manifests, bundled dependencies and runtime skills; the existing release
preparers fixed the artifact before it was frozen. An initial 300-second smoke
could not connect to stopped Docker and launched no agents. Native macOS Postgres
setup repeatedly exhausted host semaphores; integration checks moved to a
throwaway Docker database without changing product recovery. The earlier hosted
attempt exhausted BuildKit disk during image export, before launching a sandbox.
No expensive retry should proceed without resolving its infrastructure cause.
The current trusted hosted workflow has no per-run disk-capacity override or
upgrade-manifest input. No local Daytona/model credentials are configured.
Workflow changes on this branch cannot replace its required default-branch
workflow authorization. Hosted continuity remains unqualified until an authorized
path can build the image and consume the immutable A/B artifacts.

After refreshing the stack onto master, workspace typecheck and all 43 targeted
recovery, renewal and plugin-adoption tests passed (five optional profiles skipped).
Master already fixed the stale stylesheet-preload browser fixture. Runner, server
and qualification CI pass at the revisions above. The older broad Linux source
verification of `c7bdc72416c98b6781b11452eba878036a9f862a`,
[run 40127795703](https://github.com/paperclipai/paperclip/actions/runs/40127795703),
was cancelled after the missing embedded-database tests passed directly in Linux.
It is not a full-source pass. Current revision CI remains required.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--transcript-delivery-measurements"></a>

##### Transcript delivery measurements

The fixed workload emits 1,024 events of 2,048 characters in bursts of 16. These
are measurements of the in-process delivery boundary with simulated sockets.
They exclude canonical persistence, real network behavior, browser rendering,
and production capacity. Heap deltas depend on garbage collection.

| Views | Full transcript deliveries | Encoded bytes | Authorization calls | Elapsed ms | CPU ms | Heap delta (bytes) | p95 delivery ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Zero interested views | 0 | 230 | 1 | 2.310 | 3.014 | +1,364,856 | — |
| One view | 1,024 | 2,259,853 | 1,024 | 8.205 | 18.437 | +2,254,512 | 0.082334 |
| Three browser connections | 3,072 | 6,779,559 | 3,072 | 12.543 | 12.780 | −2,520,744 | 0.124167 |
| Congested connection | 464 | 1,023,959 | 465 | 2.954 | 2.903 | −2,499,248 | 0.038083 |

The zero-interest case coalesced one lightweight activity notification. The
normal one-view peak retained queue was 16 items / 35,344 bytes. The congested
case requested resynchronization while staying inside the delivery bound.
Private receipt: `/tmp/paperclip-live-delivery-cost-20261024.json`.

The native Playwright journey passed in 39.5 seconds (50.8 including setup) on
`267d221f4659ff17d95c99ad5fac5e77f37c8538` plus its test-only transport fault
injection and document-scoped connection accounting. It used a real runner,
disposable Docker Postgres, and the deterministic Codex app-server. The run
`efd7ca4d-7b63-4b02-8312-44bbcad32f91` completed once; both views retained the
final output through reload and the business comment table contained one final
comment. There were zero transcript history requests during a settled 2.5-second
streaming interval, exceeding the fallback's 2-second poll interval. Earlier
attempts exposed obsolete test selectors, provider-discovery precedence, and
Chromium's failure to close existing sockets during offline emulation; none was
recorded as a passing reconnect check.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--evidence-layers"></a>

#### Evidence layers

| Layer | Execution and owner | What it proves | Cadence |
| --- | --- | --- | --- |
| Protocol | Runner tests; controlled ACK/persistence/effect faults | Replay, authenticated sparse cursors, durable barriers, bounded queues | Every relevant PR |
| Recovery integration | Real Postgres and Rust runner; deterministic provider | Ownership races, encryption, empty cache, side-effect settlement, same turn | Every relevant PR |
| Server replacement | Product E2E wrapper kills/replaces the actual main server; production HTTP workflow | Startup adoption, natural lease timing, same sandbox/run, finalization and admission | Relevant PR; exact hosted cell before release |
| Version compatibility | Immutable server A then B, admitted runner digest, real migrations; compatible rollback | Upgrade contract across different artifacts | Before release |
| Efficiency | Identical scripted workload with and without checkpoints, plus restart burst | Incremental DB work, latency, throughput, backlog and resource bounds | Relevant PR; capacity campaign before release |

Keep these claims separate. A scripted provider is a reproducible correctness
instrument, not a qualification of the real provider or Daytona. A same-version
restart is not an A-to-B upgrade. A wrapper test is not an agent continuity test.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--fault-and-workload-matrix"></a>

#### Fault and workload matrix

Start with one server replacement and one cost comparison; extend the same harness
rather than create parallel recovery implementations or production test switches.

| Axis | Required cases |
| --- | --- |
| Fault | Graceful stop; SIGKILL; transport partition with old owner alive |
| Unavailability | Short; around the natural lease expiry; full 300 seconds |
| Work at boundary | Streaming; server read waiting; mutation committed with response lost; completion during outage; queued launch |
| Competition | Two successors; stale owner resumes; Stop/authority change; second restart during recovery |
| Versions | A to B plus migrations; B to compatible A; unsupported runner fails explicitly |
| Load | Expected peak; twice peak; synchronized reconnects; idle with retained history |

The harness records that the original run was active at injection. An unexercised
boundary fails, even if a later task succeeds. Use deterministic gates for the
scripted workload; wall-clock sleeps alone cannot establish where an effect was.
Never edit lease timestamps or recovery state in a server-replacement journey.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--hard-correctness-gates"></a>

#### Hard correctness gates

- Preserve sandbox lease, runner PID **and process start identity**, provider
  session and active turn. The provider call ledger must show one turn start.
- Check an external fixture's effect ledger independently: a write occurs once,
  including when its response is lost. Tool-ID deduplication alone is insufficient.
- An uncertain write is visibly held; an ordinary read can retry under current
  authority. A stale owner cannot write a command or acknowledge an event.
- The original run commits once, including accounting and workspace finalization;
  no stranded operation or recovery action remains.
- Queued/admitted work resumes and a newly submitted task launches after readiness.
- Record fault receipt, actual elapsed outage, server readiness, natural ownership
  eligibility, reattachment and backlog-drained times separately. Recovery must
  fit the original 420-second grace. A healthy HTTP endpoint alone cannot pass.
- Missing provenance, missing boundary evidence, unexpected skips, cleanup failure
  and automatic retry do not qualify an attempt.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--efficiency-gates-and-measurements"></a>

#### Efficiency gates and measurements

The lean design keeps control state, not a second transcript. The existing run
log, business writes and 20-second lease renewals remain baseline work.

1. **Zero checkpoint writes for ordinary text chunks.** Compare a small stream
   and a much larger stream with the same control operations. Assert callback,
   SQL and changed-row counts, not just final table size. Updates to one row are
   still load. Calibration must make a deliberate extra write fail the gate.
2. **Zero added checkpoint SQL while idle after startup.** Exercise both empty
   and retained history. Retention may do its bounded startup pass; the existing
   filesystem cleanup timer must not query checkpoint rows.
3. **Measure each control boundary.** Capture checkpoint transactions, inserted/
   updated/deleted rows, payload bytes, WAL bytes and lock waits in an isolated
   Postgres database. Report measurement-query overhead separately. Never count
   a mocked persistence callback as a WAL measurement.
4. **Compare normal-operation cost first**, then restart cost: same fixed seed,
   concurrent agents, output rate, tool mix and duration; warmup plus repeated
   paired samples. Report throughput, CPU, peak RSS and p50/p95/p99 control latency.
   Provisional acceptance is at most 5% throughput regression at expected peak;
   establish the baseline and expected peak before treating that as a release gate.
5. **Bound backlog and recovery pressure.** A five-minute outage must fit the
   configured runner outbox budget and drain without starving new commands or
   fresh admissions. At twice peak, pressure must remain bounded and explicit.

Do not infer production dollars or capacity from a laptop timing result. Persist
raw sample counts and distributions; noisy timing is diagnostic, not a flaky
single-sample CI assertion. Structural zero-write checks are deterministic gates.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--attempt-record-and-implementation-order"></a>

#### Attempt record and implementation order

Every attempt retains the two server revisions/artifact digests, runner digest,
workload configuration, fault receipt, monotonic elapsed times, independent effect
ledger, recovery identity, database measurements and cleanup outcome. Store private
logs under the existing harness private-artifact policy; publish only sanitized
receipts. Keep failed attempts alongside subsequent successes; no automatic retries.

1. Add a bounded, cancellable actual-server outage to the existing restart wrapper,
   with a receipt the remote continuity grader requires. Test missing/incorrect
   receipts and real process replacement. Leave the existing finalization fault
   and local process ownership contracts intact.
2. Add repeatable Postgres checkpoint-write measurements to the existing native
   integration suite, including the zero-stream-write gate and a positive control.
3. Run the exact hosted remote continuity cell at short and full-contract outages.
   Resolve the image-builder disk failure before another paid attempt. Do not
   promote a suite that failed before sandbox launch.
4. Extend to pinned A/B artifacts, deterministic mixed workload/effect faults,
   two-owner contention, outbox pressure and the paired peak-load benchmark.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--evidence-status-at-the-start-of-this-slice"></a>

#### Evidence status at the start of this slice

- Existing tests cover authenticated sparse replay, transactional checkpoint
  fencing, uncertain tool recovery, delta updates and idle/retention behavior.
- The 300-second integration proof uses real Postgres/Rust and a scripted provider,
  deletes controller files, and retains the active turn. It **manually expires a
  lease and does not replace the main server**; it is not the server-upgrade gate.
- The hosted `everyday-workflows.runner-codex.daytona.recover-controller` cell
  already replaces the server and grades original-run identity and finalization,
  but needs an explicit outage receipt and configurable crash/outage duration.
- Hosted attempts 39613279281 and 39616972414 failed in image preparation with
  ENOSPC before sandbox launch. No Daytona continuity pass is claimed.
- Different server versions, independent external-effect counting, mixed-load
  capacity/WAL measurements and production cost estimates are not yet qualified.

Implementation results and exact commands belong below, with their limitations.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--implemented-qualification-slice"></a>

#### Implemented qualification slice

- `tests/runner-e2e/controller-outage.ts` owns bounded fault injection and
  monotonic phase receipts. The actual server wrapper uses it only for the
  explicit remote cache-replacement cell. Signal, minimum hold (0..300000 ms),
  old/new process IDs and incomplete attempts are inspectable. Cancellation
  prevents a successor launch. Missing/short/foreign fault receipts fail grading.
- The existing hosted cell defaults to SIGKILL and a 1000 ms hold, requires this
  receipt, and forbids automatic retries. Its definition version and harness
  fingerprint changed. The full hold is selectable using
  `PAPERCLIP_RUNNER_E2E_CONTROLLER_OUTAGE_MS=300000`; SIGTERM is also selectable.
- `controller-replacement-smoke.ts` is a credential-free actual-main-server
  probe with Postgres owned by the test driver. It checks unchanged Postgres
  start time, existing HTTP data, new HTTP mutations and complete process cleanup.
  It deliberately reports `activeAgentContinuityQualified: false`.
- The native restart integration suite now measures actual checkpoint SQL through
  postgres.js, checkpoint transactions/changed rows/bytes, diagnostic cluster WAL,
  and elapsed time for identical control operations with 8 versus 512 text chunks.
  The fixture holds text until control setup settles, then each released stream
  must add zero SQL statements, transactions or changed rows. Total control setup
  counts remain diagnostic because batching can vary. A subsequent real control
  write calibrates the observer. A settled-stream interval must issue zero SQL. Broader
  idle cleanup remains covered by the existing retention tests. These timings and
  WAL values are not a paired capacity benchmark or production cost estimate.

Commands (run from the repository root):

```sh
pnpm test:e2e:runner:typecheck
pnpm test:e2e:runner:unit -- --maxWorkers=2
node cli/node_modules/tsx/dist/cli.mjs tests/runner-e2e/controller-replacement-smoke.ts
PAPERCLIP_TEST_CHECKPOINT_COST_REPORT=/tmp/checkpoint-cost-attempt-1.json pnpm exec vitest run server/src/services/native-runtime/native-runner-restart-recovery.integration.test.ts -t 'keeps checkpoint SQL independent' --maxWorkers=1
```

Choose a new cost-report filename for each attempt; existing evidence is never
overwritten. Build the existing Rust fake provider after changing its fixture
flags (`cargo build --manifest-path packages/paperclip-runner/runner/Cargo.toml
--locked -p paperclip-runner-core --bin fake-codex-app-server`). No LLM credentials
are needed for these local probes.

Initial evidence on 2026-10-22:

- 50 focused fault/oracle tests passed. Server typecheck passed.
- Actual-main-server SIGKILL smoke passed: a 1000 ms confirmed-down hold, readiness
  62.82 seconds after injection, unchanged Postgres start time, data continuity,
  new mutation and confirmed cleanup. This used source revision 436b2ce12 plus
  the working changes, not two released artifacts.
- The real Postgres/Rust cost gate passed with 64 times as many text chunks.
  Earlier 4096-chunk attempts exceeded the original ten-second observation bound;
  they did not establish a DB regression or pass. The fast gate now uses 8/512
  and a bounded 60-second observation window. Large backlog capacity remains a
  separate gate, not silently qualified by this smaller sample.
- The first smoke launcher attempt failed on workspace package imports before
  server launch. Direct source imports fixed the standalone entrypoint.
- The first complete support-suite run had 3571 passing tests, two explicit skips,
  and five failures in existing catalog version/count and Daytona image-input
  assertions. These must be reconciled before calling this slice PR-ready.

Follow-up validation on the merged branch (`d0a0b830e7`, plus the request-receipt
correlation check):

- The full **300000 ms** actual-main-server SIGKILL smoke passed with Postgres
  continuously alive, old controller cache unavailable, existing data readable,
  a new HTTP mutation accepted and cleanup confirmed. This remains a zero-provider
  startup/DB proof; it does not upgrade the hosted agent result to a pass.
- The complete native restart integration file passed **34 tests**, with five
  Docker-dependent cases skipped. The focused protocol and Copilot identity
  suites passed **191 tests**. Fault/oracle tests passed **50 tests**.
- Workspace `pnpm -r typecheck` and `pnpm build` passed. Earlier typecheck attempts
  found a sandbox IPC restriction and Rust fixture formatting; the permitted,
  formatted rerun passed. The merged source preserves master's Copilot v58 and
  declares the combined recovery transport as v59, including Docker image inputs.
- The reconciled Product E2E support run passed 3573 tests and skipped two, but one
  file's worker failed to start. Its separate rerun passed all three tests, and
  the follow-on Node suite passed 128 tests. The full invocation remains recorded
  as incomplete; it is not relabeled a clean full-suite run.

Measured control-checkpoint cost for one scripted turn:

| Text chunks | Transactions | SQL writes | Changed rows | Plaintext checkpoint bytes | Cluster WAL bytes | Settled-stream idle SQL |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 8 | 7 | 8 | 14 | 13618 | 37224 | 0 |
| 512 | 7 | 8 | 14 | 13636 | 37632 | 0 |

Control operations are included; the output stream adds no checkpoint writes.
WAL is a diagnostic cluster-level observation, including possible background
work, not an exact attribution or threshold. This is not the promised paired
peak-capacity campaign. A new control command after each sample produced a real
SQL write, establishing that the observer was active.

Still outstanding: hosted active-agent proof (including the full 300-second
outage), version A/B artifacts and migration/rollback, deterministic mixed
work/effect ledger, natural-lease race matrix, and paired peak/overload measurements.
The hosted blocker was confirmed in the retained build log: BuildKit exhausted
disk while exporting the image, before the workflow could launch any sandbox.

Review found a read-recovery gap: the copied retry list omitted identity, people,
skill and workspace reads. Their saved inputs could remain pending after a lost
response. Recovery now consumes the Runner's existing canonical side-effect
classification, plus read/mutation metadata on server bridge definitions. The
server shim exposes that existing Runner metadata; it adds no alternate authority.
Read replay calls the normal executor and therefore rechecks advertisement,
company/run scope, current grants and file confinement. External tool annotations
never authorize uncertain-effect replay. Four focused Postgres regressions passed,
including actual file reads, company isolation, missing-file settlement, revoked
workspace grants, stale leases and cancellation. Initial attempts used the wrong
catalog projection and lacked the shim export; existing read tests and typecheck
caught both before the corrected run passed.

Master advanced during final verification. The merge preserves its released
0372 workspace-restore migration and regenerates the combined checkpoint table
and header index as 0373_powerful_mentor from the complete master snapshot. The
checkpoint SQL retains its idempotent guards; the latest five snapshots remain.
This supersedes the earlier 0372/0373 checkpoint numbering in the historical plan.

The merged CI run caught a timing assumption in the initial cost comparison:
control messages coalesced into seven SQL writes in one sample and eight in the
other. That is a failed attempt, not a zero-write proof. The fixture now holds
text behind an explicit release file until turn-start events and command results
are durably settled. Each text-only interval must independently cause zero SQL,
transactions and changed rows; total control counts are measurements, not equality
assertions. The existing positive control still verifies the SQL observer.
The first gated local attempt passed: both 8 and 512 chunks added zero SQL,
transactions and changed rows, with zero idle SQL and a successful positive
control. The full merged restart suite passed 36 tests (five Docker-only skips),
and all 29 tool-authority tests passed on a serial rerun after an initial database
setup timeout. Workspace typecheck also passed after the migration merge.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--final-review-corrections-2026-10-24"></a>

##### Final review corrections (2026-10-24)

Completed plugin runs may clear their dispatch flag during normal cleanup. The
qualification boundary accepts that state only for the original succeeded run
with its saved task identity and persisted provider-stop confirmation. Active
runs still require dispatch. Missing stop proof and replacement identities fail.

The server's native renewals now share the existing liveness pool with legacy
renewals. Each active remote lease attempts renewal every 20 seconds, with one
row lock and fenced update inside a transaction and a local 10-second statement
timeout. Expiry is checked after acquiring the row lock. A cancelled attempt
can retry within the original deadline, but a lost or late response cannot
restore expired authority. This adds active-run SQL around renewal; it does not
change the zero-per-text-checkpoint-write or idle-SQL gates. The text-chunk cost
measurement above excludes periodic renewal overhead.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--restacked-candidate-and-hands-on-browser-evidence-2026-10-24"></a>

##### Restacked candidate and hands-on browser evidence (2026-10-24)

Candidate `54fc7c6494470a9d553ef7bce7d57b3f5a57d7ba` passed full workspace
typecheck and build, 80 focused qualification tests, and the separately executed
real-Postgres recovery observer. This includes server renewal fix
`57278aa4aa11e3106d645615632571a33764eff5` and qualification fixes through
`29606367add9d6bc0fbc5ae86f8b41ac9392cb61`. Final-head CI remains the PR gate;
these local results do not replace it.

A hands-on in-app-browser journey used that candidate, the real runner, the
deterministic Codex app-server and a disposable Docker database. Starting at the
dashboard, the operator created TRA-1 through New Task, opened it from Recent
Tasks, observed live commentary, navigated to Tasks while it was running, returned
to its completed answer and reloaded it. The result and source link remained
visible. API inspection confirmed one successful run
`09cff1ec-5340-48e4-97f0-12334052e4aa` and one final business comment.

Functional outcome: passed. The observed desktop experience was usable, with no
error banner, duplicate result or lost output. A normal loading skeleton appeared
on navigation; an unrelated announcement overlay was dismissed. The screenshots
do not establish smoothness between every sampled frame. No mobile or live-model
claim is made. Final screenshot: `/tmp/paperclip-transcript-manual-completed-20261024.jpg`.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--native-notification-catch-up-correction-2026-10-24"></a>

##### Native notification catch-up correction (2026-10-24)

Review found that a consecutive native commit notification could be mistaken for
a complete transcript row. The notification contains no PRP body. Native views
now request canonical history through its sequence and never merge the empty
notification over text. The 73 focused hook, projection and sequence tests pass,
including consecutive notifications, delayed duplicates, a notification racing
an older read, failed-read recovery and zero recurring reads for complete live
PRP rows. These tests use the real native transcript projection. Token gates pass.
Payload-free notifications cause event-driven history reads; this is distinct
from the zero recurring reads during settled negotiated streaming.
UI typecheck and the native two-view browser journey also pass after this fix
(39.1-second journey, 53.4 seconds total). That journey rebuilds the shipped UI,
uses the real runner with the deterministic Codex app-server, and verifies socket
reconnect, company changes, terminal catch-up, reload and one final business
comment. It does not qualify a live provider or hosted upgrade.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--linux-ownership-proof-and-retained-ci-failure-2026-10-24"></a>

##### Linux ownership proof and retained CI failure (2026-10-24)

The previously blocked embedded-Postgres ownership test passes in a disposable
Linux ARM64 container: both tests in `controller-database.test.ts` pass. Killing
the serving client preserves the same database start time and subsequent writes;
the second test rejects paths outside the fixture and leaves external database
configuration untouched. The source checkout is read-only. A temporary dependency
overlay supplies the matching Linux native packages and an unchanged copy of the
repository's patched embedded-Postgres package. No test or production behavior
was changed for this proof. Initial container attempts failed on missing platform
bindings, Vite cache writes, resolver recursion and misplaced native libraries;
their logs are retained with the passing attempt. This is local Linux evidence,
not hosted Daytona evidence.

CI run 40130375278 on code revision `09d1590432` passed every check except the
unchanged historical-cleanup pagination test: it observed 32 inspections where
33 were expected. Its fixed clock advances can precede completion of asynchronous
database work and registration of the following deadline. The same unchanged
suite passes all 14 tests in the isolated Linux container. The failed CI attempt
is retained and a bounded shard retry was requested; neither test assertions nor
production scheduling were weakened. Final CI status remains visible on the PR.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--independent-native-catch-up-2026-10-24"></a>

##### Independent native catch-up (2026-10-24)

Review subsequently found that a run's live notifications restarted the shared
history effect, aborting slow historical reads for sibling runs. Live catch-up
now addresses only the affected run. In-flight reads and retry timers are bounded
per run; terminal notifications coalesce into one follow-up read without aborting
the current request. Both regression tests fail against the preceding code and
pass after the correction. One holds two historical pages while a sibling receives
repeated commit and terminal notifications; the other verifies terminal catch-up
does not abort or overlap a request. All 75 focused tests, UI typecheck and token
gates pass. The native browser journey passes again (39.6 seconds, 51.9 seconds
including setup), including two views, company changes, socket recovery, terminal
catch-up, reload and exactly one business comment.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--agent-detail-event-preservation-2026-10-24"></a>

##### Agent Detail event preservation (2026-10-24)

A delayed native commit signal could overwrite a full saved event in Agent
Detail. Both page variants now keep signals out of the merge and require canonical
history only when their persisted cursor does not cover the signal. Both new
regressions fail on the prior merge; all eight page regressions, UI typecheck and
token gates pass. Full live rows still merge without recurring history reads.
The extended browser journey passes (42.3 seconds; 56.7 seconds including setup),
covering the existing two-view/reconnect/completion flow plus the agent's run-event
view and reload. It uses the real runner, deterministic Codex app-server and owned
Postgres. Run `7fcdcc41-e035-4bca-88ea-0bc079083b03` completed once. This remains
browser evidence, not live-harness or hosted-upgrade qualification.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--agent-detail-reader-isolation-2026-10-24"></a>

##### Agent Detail reader isolation (2026-10-24)

The next transcript review found that one native commit signal restarted both
Agent Detail history readers. Event history and shell logs now refresh separately
in both page variants. Each reader finishes its current page and coalesces
terminal notifications into one follow-up. Four regressions hold either reader
while the other receives repeated updates; all fail on the preceding code and
pass with the correction. The first fixture omitted the required agent ID; the
corrected fixture was replayed against both implementations before acceptance.
All 43 focused page/transcript tests, UI typecheck and token gates pass. The actual
native two-view/reconnect/reload and Agent Detail journey passes in 46.1 seconds,
with real Runner, deterministic Codex app-server and disposable Postgres. Run
`b7259b33-bdae-402c-aa25-cc2d827ff454` completed once with one final business comment.
This result remains distinct from hosted upgrade qualification.


<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--fresh-admission-renewal-and-fixture-key-isolation-2026-10-24"></a>

##### Fresh admission renewal and fixture-key isolation (2026-10-24)

Review found that fresh remote admission acquired its lease before tracing,
accounting-history reads and retained-session preparation, but started renewal
only afterward. The startup owner now starts the existing renewal immediately
after the claim transaction commits and drains it on preparation failure. No new
renewal cadence or idle work is introduced. The controlled preparation-failure
regression fails on the previous implementation. A real-Postgres experiment holds
the claim trace sink until two seconds beyond the original 60-second lease and
confirms the same owner, same attempt and a naturally extended deadline; it
passes in 74.17 seconds. All 824 executor/renewal tests and server typecheck pass.

The first Postgres fixture used a non-UUID lease identifier; the lease assertions
passed but fixture cleanup failed. The corrected fixture passes. An earlier full
suite could not start embedded Postgres because of host semaphore exhaustion.
The external disposable-Postgres run exposed a cleanup-order regression: awaiting
renewal shutdown before removing the settled startup let detachment reacquire the
old session. Removing the startup synchronously before yielding fixes it; the
preceding 823/824 result is retained alongside the final 824/824 result. The final
run took 625.56 seconds while performing fresh migrated databases for the warm
ownership cases; database activity confirmed progress during that run.

The qualification supervisor now removes ambient inline/file master-key overrides
at its existing process-launch boundary, matching the serving child's fixture
configuration. A separate observer child decrypts the actual stored checkpoint
under each hostile ambient override using the same fixture key, without changing
any observed rows. This regression fails with the previous launcher and passes
with the fix (6.39 seconds); 134 observer/support/installed-artifact tests pass.
No recovery or cryptography implementation was added to the observer.

CI attempts 40146472407 and 40146502737 are retained: the former hit the unchanged
agent-device-login route timeout and a following session conflict; the latter
hit EADDRINUSE on port 46274 in the unchanged workspace-runtime HTTPS test. These
are distinct from the fixed lease/observer findings; final candidate CI must run
again rather than deleting the failed attempts or weakening those assertions.

Hosted acceptance remains open. The trusted workflow was rechecked against master:
it has no per-run image-build capacity override or immutable A/B artifact-manifest
input and still selects the same public-pr fleet used by the earlier BuildKit
ENOSPC failure. No repeat paid image build was launched against unchanged capacity.
The outstanding hosted upgrade/rollback evidence still requires that infrastructure
and artifact-input path; local/CI success does not close this acceptance gap.


<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--bounded-event-browsing-and-stable-shared-interests-2026-10-24"></a>

##### Bounded event browsing and stable shared interests (2026-10-24)

The subsequent transcript review found three presentation defects: Agent Detail
automatically drained every saved event, live retention dropped opening details,
and unrelated interest replacements aborted active history readers. Agent Detail
now automatically reads one 1,000-row page, then offers explicit pagination while
full live delivery continues. The live window retains the first 200 events plus
the latest 2,000, preserving opening details through completion. Explicit page
failures keep existing rows and expose an error with retry. Task transcript
recovery still drains its canonical history normally.

The shared interest owner now tracks acknowledged run IDs independently of the
connection's recovery generation. Existing interests remain healthy through
unrelated replacements; new interests require their own ACK. Connection changes
and explicit overflow resynchronization still trigger catch-up. An additional
regression covers overflow from the previous revision while a new interest ACK
is pending, so that optimization cannot hide a real gap.

All seven review regressions fail on the preceding source for their expected
assertions: automatic page count, retained opening details, interrupted native
and legacy reads, and acknowledgement scope. The additional overflow-race test
fails before its correction. All 48 focused transcript tests, final UI typecheck
and token gates pass. Initial large-DOM runs exceeded the five-second test budget;
the two expanded rendering cases now have explicit 30-second budgets, with their
original behavioral assertions unchanged. The final suite took 16.64 seconds.
The earlier partial runs and the corrected before/after replay are retained.

The final native browser journey passes on source commit `a1f75df8a5` in 59.2
seconds (1.2 minutes including setup), rebuilding the shipped UI and using the
real runner, deterministic Codex app-server and owned disposable Postgres. Run
`766f50cd-e0a1-48ff-afed-b779c6abd29a` completes once with one business comment;
two views, company switching, socket recovery, terminal catch-up, reload and Agent
Detail events pass. A preceding browser run also passed in 58.5 seconds before
the extra overflow-race correction. These are browser/presentation results, not
live-provider or hosted-upgrade evidence.


<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--supervisor-isolation-and-initial-history-errors-2026-10-25"></a>

##### Supervisor isolation and initial history errors (2026-10-25)

The final launcher check still required embedded database mode, although upgrade
qualification correctly moves its fixture Postgres into the supervisor's process
tree and connects the serving child through normal Postgres mode. This could
reclassify a successful recovery as a permanent infrastructure failure. The
supervisor now records its fixture ownership only after starting the database;
the existing isolation check accepts that exact local connection after verifying
the fixture/config/physical data-directory identity, configured port and database
marker. Missing receipts, foreign connections/owners, mismatched ports and a
symlink escaping the fixture remain rejected. The valid owned-connection regression
fails before the fix; the five rejection cases already pass.

All 117 local isolation/support tests and runner-E2E typecheck pass. A disposable
Linux container runs the real Postgres ownership experiment plus isolation cases:
all eight pass in 2.24 seconds. The actual database remains unchanged when its
serving client is killed, and the launcher check also passes after the supervisor
stops the database. The first Linux attempt lacked a writable Vite cache at the
actual test-local path; mounting only that temporary cache fixes the environment
while keeping repository source read-only. This proves fixture ownership, not
hosted agent continuity.

Review also found that Agent Detail's empty-state return hid a first history-read
error before the error panel could render. Both variants now display that failure
and an explicit Retry events action even with no existing rows. Both new page
regressions fail before the correction. All 50 focused transcript tests, UI
typecheck and token gates pass. The extended native browser journey passes in
43.9 seconds (58.3 seconds including setup): it forces a 503 for initial event
history while presenting an empty shell log, verifies the error rather than an
empty-state claim, then restores the real route and clicks Retry events to recover
canonical output. Run `1c345f26-0acb-47af-aa76-8f6e2e05ca4d` still completes once
with one business comment. The initial database container launch found its chosen
port occupied; that listener was left alone and a dynamically assigned port was
used for the owned fixture. The prior healthy-streaming and reconnect assertions
remain in this same journey. No hosted qualification claim is added.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--first-hosted-stress-campaign-and-preserved-identity-failure-2026-10-26"></a>

##### First hosted stress campaign and preserved identity failure (2026-10-26)

A new, synthetic test tenant ran the exact published core-only candidate
`00ebac324cc9016a832e7a51e01652af0cbcc758` on Linux, real Postgres and Daytona.
The harness was real native Codex with OpenAI `gpt-5.4-mini`. The authenticated
qualification gateway allowed local tools and namespaces and removed hosted web
search. This is evidence for that profile, not Claude or a full Cloud composition.

All 13 admitted tasks succeeded: an initial baseline, a short restart, ten
concurrent long-outage tasks and fresh post-restart work. For the ten-way case,
the main Node process was frozen for 300 seconds and then killed. Postgres and
Daytona stayed running. No lease timestamp was edited. HTTP readiness was first
observed at 322.354 seconds after the fault began. Natural ownership claims
occurred at about 315.5–315.9 seconds. All original runners authenticated again
and new canonical ingestion was confirmed by 399.505 seconds, inside the
original 420-second grace.

Each original workload completed 480 steps, including 298–300 during the
outage. Its PID, boot/start identity and nonce were unchanged. The largest step
gap was 1.135 seconds. Independent recomputation confirmed all ten final hash
chains and exclusive effect files. Each original turn produced one completion,
result acceptance and terminal receipt. All ten workspace exports committed,
and no scheduled or active recovery remained. Fresh native work started in
1.299 seconds while seven original runs were still active, then completed.

**Strict qualification failed.** The run, runner, native session, PID and sandbox
lease stayed unchanged, but the recorded `processStartedAt` changed to attachment
time in all ten runs. The identity assertion remains in place; the campaign is
not green. The Runner transport reported controller-construction time, and the
remote process handle did not expose the birth time already verified in its
marker. Fixes belong to the runner and server PRs respectively. The two focused
regressions fail before their fixes and pass after. All 293 transport tests,
14 remote supervision tests, repository typecheck and module/package boundary
checks pass on the corrected source. Hosted evidence must be repeated on its
published artifact before this failure can be closed.

The first short fault attempt checked SIGSTOP synchronously and resumed before
killing anything; it is unexercised. A bounded state-confirmation check repaired
the injector before the actual short and long faults. Setup also preserved
hosted-tool rejection, a credential-directory lock timeout and intermittent
Railway SSH timeouts. Normal finalization released ephemeral sandboxes; final
proof files were read from their successfully committed workspace exports with
exact company/run/workspace binding and path containment.

Three samples during the freeze show unchanged write counters in
`heartbeat_run_events`, `heartbeat_runs`, `native_run_finalizations` and
`native_runner_checkpoints` while useful workload steps continued. This is not a
healthy-streaming SQL benchmark or evidence of zero database reads. CPU/memory
deltas, throughput savings and production capacity were not measured.

Final provider receipts recorded 210 requests and **$0.735245850 estimated model
cost**, with no unknown, conflicting or inflight charges. The original $25 cap,
request ceiling and deadline stayed unchanged. Pricing used OpenAI's documented
`gpt-5.4-mini-2026-03-17` snapshot rates; it is not an invoice. The product's rate
card lacks this test model, so campaign policies explicitly allowed unpriced
usage while the independent gateway enforced the cap. Unknown product costs
were not replaced with invented prices. All test work settled before the gateway
closed and test agents were paused.

Different-artifact A/B and rollback, the 25-way profile and the complete browser
viewer matrix remain open. The current Cloud campaign path still requests task
drain before replacement. These app-only fault results do not qualify a normal
Cloud rollout without drain. Keep deployment-policy work with its Cloud owner;
do not weaken Core drain semantics or report active work as empty.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--reviewed-full-stack-campaign-and-asynchronous-identity-failure-2026-10-26"></a>

##### Reviewed full-stack campaign and asynchronous identity failure (2026-10-26)

The maintained Cloud CLI deployed exact Core-only artifact
`f2945ebeafdffb26fd6234092aeec0c6ff6208ea` to the same dedicated synthetic
Linux/Postgres/Daytona tenant. Publication, rollout and serving health verified
the revision. The approved profile remained production Runner/native Codex with
OpenAI `gpt-5.4-mini`, local tools through the authenticated capped gateway, and
hosted web search removed.

Ten ordinary assigned tasks each completed 600 deterministic steps and streamed
4 KiB per step. The main Node process was frozen for 300 seconds and killed.
Postgres and Daytona stayed running; no lease deadline was edited. HTTP readiness
was observed by 311.735 seconds. Natural ownership was acquired at
315.999–316.434 seconds. All ten original runners authenticated again and new
canonical ingestion was observed by 378.466 seconds, inside the unchanged
420-second grace. A fresh ordinary task started in 0.964 seconds while all ten
originals were still active, and succeeded.

Each original workload made 295–300 useful steps during the outage. Its PID,
boot/start-tick identity and nonce stayed unchanged; the largest step gap across
all workloads was 1.792 seconds. Independent recomputation verified all ten hash
chains and exclusive effect files. Every original run retained its runner,
session, PID and sandbox lease, preserved its canonical event prefix, finalized
once and committed its workspace export. No queued recovery remained.

**Strict qualification remains failed: 0/10.** Every `processStartedAt` moved
forward by 3.040–7.354 seconds to an initial-launch timestamp before the outage.
The prior fix removed replacement-construction time but did not preserve the
asynchronous process owner's getter through `spawnRunner`'s restart wrapper.
Object spread captured undefined before the remote marker arrived. A regression
through this public wrapper fails before the getter-forwarding correction and
passes after; all 143 control-plane tests pass. The correction belongs to PR 1.
This campaign does not qualify that later source. Both failed hosted grades
remain unchanged and inspectable.

Two successful independent frozen-server observations, 69.332 seconds apart,
show identical insert/update/delete counters for `heartbeat_run_events`,
`heartbeat_runs`, `native_run_finalizations` and `native_runner_checkpoints`,
while each workload advanced by about 68 steps. Checkpoint material stayed at
9,688,877 bytes over 1,607 retained rows, including earlier campaign history.
This is neither a healthy-streaming SQL benchmark nor a zero-read claim.

The rerun settled 165 model requests at **$0.595740300 estimated** with no held,
unknown, conflicting or inflight charges. Combined campaign cost is
**$1.330986150 estimated**, below the approved $25 maximum. All eleven synthetic
agents are paused, the model gateway is closed, and the requested CLI access is
retained. Estimates use reported provider usage and documented model rates;
they are not invoices.

Preserved setup failures include an unselected local AWS profile (resolved with
the existing development profile), one normal AI connection probe rejection
followed by a passing diagnostic and scoped binding retry, and one Railway SSH
connection timeout. Later observer connections use a short connection timeout
without changing authentication or host verification. An early incomplete
pre-fault observation remains separate; the actual fault required all ten
complete active boundaries and fresh workload readiness. None of these retries
replaced a workload or edited lease timing.

Different-artifact active upgrade/rollback, normal Cloud drain-free rollout,
Claude, 25-way load and the full viewer/CPU/memory cost matrix remain open. The
current Cloud campaign still requests task drain. PR 3 remains draft.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--qualification-receipt-review-follow-up-2026-10-26"></a>

##### Qualification receipt review follow-up (2026-10-26)

The everyday harness digest now includes `controller-recovery-observer.ts` and
`upgrade-artifacts.ts`, whose checks decide upgrade acceptance. The credential-free
smoke captures its owned embedded Postgres PID from the cluster before replacement.
After the bounded database helper returns, it separately requires that process to
have exited before reporting `cleanupConfirmed`. Missing identity, permission
errors and an exit timeout fail confirmation. This probe sends no terminating
signal and does not stop an externally supplied shared cluster; external cleanup
still awaits deletion of only its own disposable database.

A real child-process regression reproduces the old false success when cleanup
returns with its owner still alive. That regression and the missing-identity case
fail before correction; all 69 affected qualification tests pass after it. The
qualification typecheck initially found stale runner declarations in the separate
worktree. Rebuilding the existing dependency fixed those declaration errors; the
retry passed without a source workaround. One credential-free real embedded-
Postgres/main-server replacement then passed, including continued database
identity, ordinary mutation admission and confirmed final process exit. It reports
zero provider turns and does not qualify a hosted agent or a different artifact.

This qualification-only follow-up is separate from the immutable production
candidate `73b65d8718fe763a23c53584ac6a82863965b786` being prepared for hosted tests.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--strict-hosted-codex-restart-qualification-passed-2026-10-26"></a>

##### Strict hosted Codex restart qualification passed (2026-10-26)

Exact Core artifact `73b65d8718fe763a23c53584ac6a82863965b786` passed the
unchanged strict identity/effect grader on the dedicated synthetic test tenant.
The maintained Cloud deployment verified that revision before model use. This
was Linux, real Postgres, Daytona, production Runner and native Codex with
OpenAI `gpt-5.4-mini` through the approved capped gateway, without customer data.

A 15-second freeze/kill control passed first. Ten ordinary tasks then each ran
600 deterministic hash-chain steps and emitted 4 KiB per step. The exact main
Node process was frozen at 18:36:05.374Z and killed at 18:41:06.139Z. Postgres and
Daytona stayed up; no lease timestamp was changed. HTTP readiness was observed
by 316.474 seconds, natural ownership at 319.682–320.245 seconds, and new
authenticated attachment plus canonical ingestion for all ten by 389.839 seconds,
inside the original 420-second grace. These are observation upper bounds.

All ten retained run, runner, native session, PID, process birth time and sandbox
lease while still active after recovery. Each advanced 296–300 useful steps
during the outage and completed all 600 with the independently recomputed chain
and a single exclusive effect. The largest step gap was 1.947 seconds. Each
finalized once, committed its workspace export and left no queued recovery.
Fresh work was admitted while originals were active and completed separately.
The strict grade is **10/10 passed**. The prior two **0/10 failed** grades remain
preserved; the successful getter fix did not remove the process-birth assertion.

This campaign settled 190 provider requests at $0.642828150 estimated model cost.
All three campaigns total $1.973814300 estimated, below the approved $25 cap,
with no held, unknown or inflight requests. Owned agents were paused and the
temporary gateway closed. Test-instance CLI access was retained as requested.
The complete report and evidence work product are attached to the existing
private test task; private URLs are omitted from this public repository.

Candidate CI first lost workers in Vitest/browser shards; logs and annotations
remain recorded. A bounded retry passed on the same revision. Full repository
typecheck/build passed. A frozen SQL observer produced no usable receipt in this
campaign, so it adds no new SQL, traffic, CPU, memory or capacity measurement.
The earlier frozen-write observations remain attributed to their older artifact.

This qualifies a **same-artifact main-process crash/restart for this profile**.
The Cloud rollout path still requests task drain. Active different-artifact
A→B/B→A, a normal drain-free Cloud rollout, other hosted harnesses, 25-way load
and the complete viewer matrix remain open; PR 3 stays draft. Later launch-asset
adoption fixes are not qualified by this artifact's hosted result.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--post-campaign-review-corrections-2026-10-26"></a>

##### Post-campaign review corrections (2026-10-26)

Runner correction `1fb535d12b` makes live dispatch and semantic recovery share
per-call ownership. Two authenticated-transport regressions first duplicated a
callback, then pass with one authoritative result and no redispatch. Already
queued results bypass repeated resolution. All 145 control-plane and 296
transport tests pass. The wider 621-test run passed 620 and exposed an old pinned
Copilot digest after source-attestation regeneration; its corrected 56-test
profile retry passes. The active attestation changed; historical released
fixtures did not. TypeScript, protocol generation, source identity and module
boundary checks pass. The earlier failed run remains recorded.

Server correction `e61605e197` recovers completed case/workflow mutations through
their existing adapters and API receipt keys, without HTTP dispatch or another
receipt reservation. Three real-Postgres/authenticated-route regressions fail
before the correction and pass afterward, including missing, changed, pending,
disabled-feature and Stop outcomes with unchanged domain effects. Server
TypeScript passes. The broader run passed 97 tests and failed three held-output
cases because a debug fixture binary remained from the runner-only PR. Its
source and binary capability differed. Rebuilding the server-owned fixture and
rerunning those three cases passes, including zero streaming checkpoint SQL,
zero idle SQL, positive control calibration and empty-controller-file adoption.
Both runs remain recorded. Build the fixture with the owning PR's source before
running targeted native recovery tests after switching branches.

These corrections follow the exact 73b65d87 hosted pass. That campaign does not
qualify later artifacts or other harnesses. The superseded 54f3c879 preview build
was cancelled after the fresh race and attestation findings, before deployment.
The next candidate requires fresh checks and review. Different-artifact upgrade,
compatible rollback and the ordinary Cloud drain policy remain open gates.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--fresh-call-ownership-and-initial-view-recovery-review-2026-10-26"></a>

##### Fresh-call ownership and initial-view recovery review (2026-10-26)

A subsequent review exposed a distinct ownership case: reconciliation could
claim a fresh input during its persistence barrier, then return no saved outcome
and suppress its original callback. Runner correction `e042344de2` reserves live
ownership before that wait. Fresh missing/stale-outcome overlap tests fail before
it and pass afterward, while saved-input concurrent reconciliation still resolves
once. Failed persistence still cannot dispatch. All 146 control-plane and 296
transport tests pass, with a final 146-test control-plane retry and TypeScript
check after the callback-binding refinement.

Agent Detail also needs negotiated tail recovery when acknowledgement aborts its
first history read before a cursor exists. Both page variants now retain one
manual history page, then drain their independent recovery cursor without a new
source event. Two 5,000-row regressions fail before the fix, then show the latest
saved tail, retain manual pagination, and add no recurring reads. All 361 affected
UI tests, UI typecheck and token gates pass.

The 051bc00a candidate build was cancelled before deployment after those findings.
A new candidate must first receive fresh CI and review. Its earlier local browser
journey pass remains attributed to 051bc00a, rather than the subsequent source.
The 051bc00a chat shard also failed an unchanged assertion: a provider-effect
receipt was still processing instead of processed. Its isolated same-job retry
passed, but the original job remains failed. This is recorded as an observed
assertion-timing failure, not a worker-loss incident or a proven production fix.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--normal-operation-cost-correction-2026-10-27"></a>

##### Normal-operation cost correction (2026-10-27)

Component comparison uses frozen full-stack source `24e4ea15fc9cb52ea3dec8d51ad551596de2c698`
as before, and `51decdb9fb` as after. This compares two versions of the hot-upgrade
stack, not the pre-feature server. The isolated Linux Node and PostgreSQL 17.11
containers each have two CPUs and 1,536 MiB. Each phase has 300 controller sessions,
10,000 historical tasks and a 65-second fixed offered workload. Checkpoints use
the production encrypted writer, 4 KiB control results and natural 20-second lease
renewals. The machine and Docker storage remain shared with other local work;
this is not dedicated-host or production-capacity evidence.

PR 1 makes external persistence the sole durable controller store. A local marker
requires external restoration on restart. Standalone consumers retain the current
staged file journal; the sandbox runner journal is unchanged. The initial
file-only correction passed the steady profile but failed both burst latency gates
at 602.5 and 687.8 ms. Those failed phases remain in the evidence.

PR 2 gives checkpoint transactions a separate pool capped at two connections per
database owner. Requests and lease renewal retain their own pools. No control
barrier is released early. The real-Postgres backlog regression fails with the
shared request pool, then passes with the bounded pool. It also restores the queued
commands and rejects late writes after shutdown. Cost collection observes both
application and checkpoint clients; a positive control still trips its write oracle.

The final campaign reverses order for each repeat (steady ABBA, burst BAAB):

| Profile | Offered requests | Before read p99 | After read p99 | Before/after checkpoint transactions per phase |
| --- | --- | --- | --- | --- |
| Steady | 500 reads/s, 100 writes/s | 107.6 / 106.1 ms | 107.8 / 107.2 ms | 3,899 / 3,899 |
| Aligned burst | 100 reads/s, 20 writes/s | 689.4 / 584.1 ms | 103.3 / 105.4 ms | 3,600 / 3,600 |

All four after phases pass the unchanged absolute and relative read-latency gates,
99% offered-throughput gate, sub-second drain gate, and database CPU/memory gates.
There are no SQL errors, rejected operations, ownership losses or missed database
admission probes. Each steady phase changes 7,798 checkpoint records; each burst
phase changes 7,200. After phases make zero hot-path local journal fsync calls;
before phases make 7,200–7,798. This does not remove PostgreSQL WAL or fsync.

Client-issued SQL is effectively unchanged: about 909.5 commands/s in steady
phases and 411.9 commands/s in burst phases. Matched steady phases issue
59,119 before and 59,120 after commands. The extra statement initializes the new
client's PostgreSQL type cache. The final burst phase offers one extra normal
request tick, so its raw total is reported separately rather than treated as
checkpoint overhead. Existing hot-upgrade control and renewal writes remain.

The measured tradeoff is up to two additional active connections per instance,
not per agent. Steady PostgreSQL CPU rises from 10.15–10.31% to 11.85–12.05% of
the two-CPU allocation; burst CPU stays near 4.4–4.8%. PostgreSQL cgroup peak memory
is 526–532 MiB, including cache. Node RSS overlaps across variants and does not
establish a memory saving. Controller delivery can wait behind its bounded pool;
after burst control p99 is 379–475 ms. No production spend saving is inferred.

Complete phase JSON, SQL shapes, source/image hashes, sampler output and both
failed and passing attempts are retained under
`/tmp/paperclip-controller-persistence-20261027/`. The real-runner 8/512-chunk
checks still observe zero streaming and idle checkpoint SQL. These component
measurements do not qualify a new hosted artifact, a different harness, actual
A→B/B→A replacement, or the ordinary Cloud rollout policy. Those gates remain
open and PR 3 remains draft. Integrated-stack checks and review status belong to
the exact current PR heads, not to the measured source by inference.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--integrated-persistence-review-2026-10-27"></a>

##### Integrated persistence review (2026-10-27)

The stack incorporates master `663fe667d6`. Its runner controller suite passes
164 tests and the rebuilt transport/one-process fixture lane passes 303. The
transcript window merge regression fails before correction `bccff8f35d` and
passes afterward with all 327 affected UI tests. The production-runner browser
journey passes at `ca600c76e3`, including two views, company switching, reconnect,
terminal catch-up, reload and zero recurring healthy transcript reads. It uses a
deterministic harness fixture, not a model service or hosted harness.

Fresh review adds three server receipt regressions: title/feedback receipts have
their own stores; committed creation/reassignment still need their idempotent
wake suffix; monitor input and retry keys use owner normalization. All seven
cases fail before `0edb3a736e`. Recovery now reuses those owners without entering
an absent receipt's mutation or cancellation path. The new cases, existing
semantic authority cases and real HTTP/API recovery lane pass all 92 tests on
owned PostgreSQL databases after `d0ce42378c` fixes fixture teardown. That fixture
bug had closed a sibling database's clients on the shared host; its independent
wire-protocol regression fails first, then all four teardown tests pass.

The first HTTP attempt fails embedded-Postgres initialization on this Mac. The
first external-host attempt passes 90 cases and fails its last two after sibling
teardown, plus teardown itself. Both failures remain recorded. The earlier full
Mac suite was interrupted after repeated cluster initialization failures and is
not a green whole-suite result. Qualification units pass 46 cases but fail their
embedded-database setup case locally. These results are separate from fresh CI.

CI's server shard initially passes 2,046 cases and fails three provider adoption
fixtures that omitted required Daytona ingress authorization/capability. Test
correction `47a159e3ba` represents the authorized target without weakening the
production transport check; all four affected adoption cases pass locally.
Workspace typecheck passes after the receipt and teardown corrections, including
protocol checks and Rust. The sandbox-denied tsx IPC attempt is retained beside
the permitted retry. Current-head CI and review are still required.

PR 4 correction `9219fc6bc6` preserves a gap notice that could not be sent before
an unrelated view changed its interests. The reproducer fails first; all 19
server delivery/browser-interest tests then pass. The original congestion
deadline remains active until the browser is told to catch up. This changes
presentation recovery only; it has no checkpoint, execution or accounting effect.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--completion-only-recovery-review-2026-10-27"></a>

##### Completion-only recovery review (2026-10-27)

A later Paperclip review identifies completion inputs that would remain pending
when a standalone caller omits its ordinary-tool outcome lookup. Runner
correction `bcc0785946` wires completion recovery independently in both the
Codex transport and shared external driver. The three restart regressions fail
before their respective corrections and pass afterward, covering both handler
startup orders and an external runner with no ordinary-tool callback. Unknown
ordinary tools remain held. Candidate v66 attestation bytes remain frozen; v67
binds the changed bridge and compatibility declaration without redefining v66.

The controller/attestation lane passes 230 tests. The rebuilt full
Codex/Dot/Muse run passes 326 cases and times out one existing mid-goal adoption
case at 30 seconds. That case passes its isolated retry, then the complete Codex
transport file passes all 302 cases on unchanged source and binaries. The
one-process fixture separately passes all three cases. Conformance and replay
parity pass. The initial timeout remains evidence; these retries do not establish
its root cause or qualify a hosted harness.

CI of the preceding successor heads also reports a login-cleanup idle-work
assertion and an unrecoverable runner close in the timeout-attachment fixture.
Both lie outside this completion correction. The unchanged login-cleanup file
passes all 16 cases against a fresh owned database. The close case passes in the
full 302-case local repeat. Those CI failures remain recorded and fresh
current-head CI is required; an isolated pass does not turn an earlier job green.
The runner-only local API-authority check passes 2,027 cases but its 47 real HTTP
cases cannot initialize embedded Postgres on this Mac. The integrated server's
owned-database HTTP path is verified separately.

A subsequent qualification review catches drift between the Claude continuity
check and its supervisor request: the former requires outage evidence for ACPX,
while the latter creates it only for Codex. The existing Claude Daytona roster
cell fails a selected-cell fault-receipt regression before the correction.
Both consumers now use the same outage policy. The existing Codex and Claude
cells produce valid replacement fault receipts through the supervisor contract;
local, legacy and Stop cells retain their prior behavior. All 108 affected
qualification tests and the runner E2E typecheck pass. This is selection and
receipt-contract proof with injected supervisor operations, not a new hosted
Claude qualification.

Late review also reproduces a fresh remote claim whose lease is already 30
seconds expired because cleanup/candidate work consumed the captured batch time.
Claims now calculate their deadline with the database clock in the existing
UPDATE, after the owner row is locked; no query is added. The real-Postgres
regression passes together with three natural renewal/preparation cases,
including the 90-second pool-delay case. Server typecheck passes. These are
deadline and ownership tests, not a simulated deployment qualification.

Both Agent Detail variants reproduce a disabled history-paging button after
visibility aborts an in-flight manual page read. Resetting that read's loading
state preserves the retained cursor and rejects its late response. Both
regressions fail first; all 28 affected history/visibility tests and UI token
gates pass. CI attempts on the preceding heads also lose several runner services
at the same timestamp; those shutdown/cancellation logs remain in the evidence
and are not reported as assertion failures or passing jobs.

The shared outage selector subsequently reproduces a dedicated-suite regression:
it excludes `daytona-restart-continuity`, suppressing its strict original-process
checks. The everyday default also requests one second despite its catalog's
125-second declaration. Both suites now derive that default from catalog
metadata; the dedicated suite rejects a shorter override. Explicit short
everyday experiments remain available with their actual duration recorded. The
catalog definition advances to version 10. Both new policy cases fail first;
all 149 relevant qualification tests and the runner E2E typecheck pass.

A broader catalog invocation additionally finds existing model-account coverage
drift already present in master `663fe667d6`, and a report CLI fixture that did
not produce its output in the sandbox. Those failures remain in the evidence;
the permitted report-catalog
retry passes all 15 cases. They do not alter the continuity acceptance contract.

Transcript rows now use their run/sequence identity in both Agent Detail
variants. Two regressions first reproduce collisions between database IDs and
synthetic live IDs, then pass without duplicate keys or missing rows. All 30
history/visibility cases pass. This is a presentation fix and changes neither
canonical logs nor checkpoint writes.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--normal-operation-hosted-comparison-and-merge-update-2026-10-27"></a>

##### Normal-operation hosted comparison and merge update (2026-10-27)

The hosted release comparison uses Core-only baseline
`5823e9a6646b1624416a1e33f6016037cb88c1a3` and candidate
`445a76563c444188d35ddb4f219ddee8292d4f73`, each with two app CPUs,
1,500,000,000 bytes of app memory, Neon 0.25–1 CU and 2,000 synthetic historical
tasks. The source range includes other Core changes, so it does not isolate the
causal cost of recovery.

A baseline-only 50-read/10-write-per-second warmup overloaded and was stopped:
1,016 offered requests produced 652 successes and 364 client timeouts. The
bottleneck remains incompletely localized. The original ten-agent ABBA, burst
and viewer acceptance profile has not passed.

A separately declared API-only pair at 10 reads and two writes per second uses
120 seconds of warmup and 120 seconds of measurement. Both arms complete all
1,440 requests without errors, with no active agents or viewers. Baseline and
candidate raw Postgres transactions are 430.77/s and 430.56/s, including observer
and background work. App CPU is 12.70% and 13.04% of the two-CPU allocation. Read
p99 is 3,120 ms and 1,979 ms; write p99 is 3,359 ms and 2,384 ms. Both fail the
absolute latency gates. Peak cgroup memory is 1,136.5 MiB and 1,180.8 MiB; the
candidate exceeds the declared 80% memory gate at 82.5%. Main-process peak RSS
is 841.3 MiB and 822.4 MiB. A short ordered pair cannot establish leak behavior,
sustained capacity or active-run checkpoint cost. No checkpoint mutations occur
in this API-only workload. Actual database CPU and statement counts are not
available; transaction counts are not statement counts.

One native Codex/Daytona pilot per arm completes 20 steps, with independent
hash-chain and exclusive-effect file checks. The candidate retains 80 encrypted
checkpoint parts totaling 466,260 bytes. This is not a growth-rate measurement.
Both test companies subsequently pause because gateway model usage is unpriced
to Paperclip. The scaled native comparison remains unexecuted; budget enforcement
is not qualified by these pilots. The immutable report SHA-256 is
`8ccde5cd71fd1076c9046135fdb9a46d7256c863672f63dee3b614b123615bc6`;
the metrics-only evidence archive SHA-256 is
`8c650ba41c0b8f8140a8f654840feb6dc165879068e92f576534a0dc995ee49e`.

The master reconciliation preserves published Copilot v66 and the prior
hot-upgrade candidate identities, and generates v68 for the combined sources.
The focused runner lane passes 290 cases and typecheck. Its first sandboxed
invocation cannot open loopback listeners; the permitted retry passes. The
server now resolves the encryption key once per checkpoint batch and removes
two unused execution-lease declarations. Six key batching/provider cases, server
typecheck, migration safety and boundary/token checks pass. The checkpoint
migration is regenerated as 0385 after master's newer migrations and retains
preview idempotence. Fresh CI and review are required for the updated heads.
These code checks do not close the remaining different-artifact, hosted rollout,
additional-harness or complete active-agent/viewer qualification gates.

Fresh review reproduces a public-reader race during external checkpoint writes.
Lifecycle events, result proposals, progress and command outcomes are visible to
transport polling before their write succeeds. Four new reader cases fail before
the correction; all held/rejected-write variants pass afterward. The controller
now publishes committed metadata and command outcomes, retains immutable event
references and reuses unchanged command decoding. Streaming remains independent
of checkpoint writes, and the last command result flushes without waiting for a
next command. The first combined repeat passes 556 cases and fails two overlap
fixtures that wait for the old provisional public view. Those fixtures now wait
for entry into the persistence callback and require the public event view to stay
empty. The full controller repeat then passes all 168 cases. The other four
combined files pass 390 cases. Runner TypeScript build and typecheck pass.

Fresh qualification review also reproduces three rejected supervisor requests:
the Claude everyday cell and both dedicated continuity cells are selected by the
shared outage policy but rejected by a stale Codex-only guard. The existing file
reader is extracted as the supervisor's request boundary and uses that same
policy. Real request-file tests cover all four supported cells, unsupported cells
and conflicting fault requests. All 93 request/outage/continuity/process-owner
cases and runner E2E typecheck pass. This verifies the supervisor request path,
not a hosted Claude upgrade.

The first master-reconciled CI attempt loses seven runner services together at
21:40:37 UTC. Their retained logs report shutdown and cancellation without test
assertion failures. The subsequent source corrections require fresh CI; no
successful run is inferred from the interrupted attempt or an older head.

A further server review finds the expired-owner inventory query truncating its
known active-run IDs at 100. Repeated blocked issue locks can therefore starve
later recoverable runs. The query now returns all IDs from the caller's finite
active inventory in the same scoped query; empty inventory still makes no SQL
request. A 101-run real-Postgres regression retains 100 blocked owners and claims
the original remaining remote execution. This host's Postgres support gate skips
the fixture, so its execution in Linux CI is required before server merge. Server
typecheck and the independent zero-query empty-inventory case pass locally.

The additional standalone forbidden-import checker reports 11 escaped imports in
existing controlled-eval, CI helper and instruction-test files. All those files
and the checker are unchanged from master09d4ca533e. This pre-existing checker
failure remains recorded; package-cycle boundaries, protocol manifest, module
boundaries and UI token gates pass. Final combined workspace typecheck and
production build pass after the committed-view and supervisor request fixes.

The runner contract lands in master at `0a08d37aa0` after exact-head CI and a
fresh 5/5 review. Integrating that squash result keeps the server PR's remaining
diff scoped to its own behavior. Master has meanwhile added migrations 0385 and
0386, so the checkpoint schema is regenerated as 0387 with identical idempotent
DDL. The final retained snapshots are 0383–0387. Migration numbering/safety and
server typecheck pass. This ancestry/migration reconciliation requires fresh
checks on the remaining three PRs and adds no hosted qualification evidence.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--merge-follow-up-fresh-claim-contention-and-transcript-authority"></a>

##### Merge follow-up: fresh claim contention and transcript authority

Review correction `69e6d415c0` starts fresh execution leases from the database
wall clock in the final claim update, after run locks and lineage reads. The new
Postgres variant observes the actual claim blocked on a run-row lock and requires
a full 60-second deadline after release. It changes no new lease timestamp. The
existing startup-renewal case and server typecheck pass locally. The host skips
the integration suite, including the permitted repeat, so Linux CI must actually
execute both the contention variant and the 101-run expired-owner case.

The full executor file additionally reports 921 passes and 16 failures: all
16 fail at embedded-Postgres startup, before their database assertions. The local
database limitation remains a failure, not a full executor pass. Source CI is
required. No paid harness test or deployed artifact is involved in these checks.

Transcript correction `84e9bc45c8` adds the current HTTP company-scope permission
to full WebSocket event/log delivery alongside existing task access. New real-key
Postgres/WebSocket cases cover both negotiation modes, allowed task access under
low-trust policy, blocked native and legacy content, and policy grant/restriction
on the same connection. The first local attempt fails listener sandboxing; its
permitted repeat fails embedded-Postgres startup and skips all five cases. These
new cases require actual passing Linux execution before the transcript merge.
Server typecheck and 27 existing delivery/WebSocket/toast cases pass locally.

The qualification instructions now state the actual 125-second remote native
Codex/Claude default and the explicit 1000 ms override for a short experiment.
Master then adds its own migration 0387. Reconciliation `96d07efb0f` preserves all
master SQL/journal entries byte-for-byte and appends checkpoint migration 0388
with the same idempotent DDL. Snapshots 0384–0388, numbering/safety and server
typecheck pass. Each updated candidate still needs fresh CI and exact-head
review. Hosted performance, different-artifact upgrade and rollback gates remain
open; merging source does not qualify them.

The replacement-smoke driver also now guards database setup. Its real executable
previously exits without a saved report for both an invalid database URL and a
refused loopback connection. Both cases fail before the correction and pass
afterward, alongside the three existing cleanup cases. Reports distinguish
whether a database or wrapper was created, and cleanup touches only registered
resources. Initial typechecking finds a query-result inference error; an explicit
result type corrects it and the E2E typecheck passes. This experiment starts no
server and runs no provider turn; it qualifies failure evidence, not continuity.

Transcript-head `405bedd189` has a serialized CI shard failure during the
unchanged scheduled-retry route fixture's teardown: a late wakeup references an
agent between deletion of wakeups and agents. The shard reports 283 passes and
one failure. The same serialized shard passes at server-head `d1513f8311` with the
same route test. The failure remains retained; the forthcoming qualification
correction changes the successor head, so the superseded job is not retried.
Fresh current-head CI remains mandatory; this is not a transcript assertion pass
or a waived gate.

The Linux Runner lane at server-head `d1513f8311` executes and passes the
101-run expired-owner regression (2.803 seconds) and the 63.625-second fresh
preparation renewal case. It reports 114 passes, one failure and five optional
skips: the claim-lock variant fails during setup because the parameterized cases
reuse a uniquely indexed environment name. Correction `227dc068a8` gives each
case its own environment and provider-lease identity. This is a fixture repair,
not a retry of the failed head. Actual claim-lock execution and fresh full CI
remain required; the overall earlier Runner lane was not green.

Transcript shared-stream recovery tests move unchanged into their own focused
file. The original is 803 lines and the new file 321. The first split leaves one
helper behind and fails one of 39 cases plus typechecking; restoring that fixture
helper yields all 39 passes, UI typecheck and clean token gates. These are hook
fixtures; they do not establish hosted viewer performance.

Linux general-server shard 1 at transcript-head `405bedd189` executes all five
live-event run-read tests successfully, including both new transcript-permission
variants (2.346 seconds for the file). This is source-bound permission evidence;
that head's other two CI failures remain failures. Master then adds its own
migration 0388. Integration `e5acdc53c6` appends the unchanged idempotent checkpoint
DDL as 0389, preserving every master SQL file and journal entry. The retained
snapshots are 0385–0389; migration checks and server typecheck pass. This integration
requires fresh current-head CI and review and adds no hosted qualification.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--review-follow-up-shutdown-and-qualification-evidence-boundaries"></a>

##### Review follow-up: shutdown and qualification evidence boundaries

Server correction `9bb9d3417e` fences checkpoint-pool creation even when shutdown
precedes first use. The real lazy-client regression fails before correction and
passes afterward; all 12 checkpoint-lifetime/options cases and database typecheck
pass without opening a database connection. Existing created pools stay ended,
other owners remain usable, and test doubles retain their fallback behavior.

The qualification review batch reproduces 14 failures: absent-cache retirement,
missing or mismatched expected artifact pairs, malformed database history, and
invalid outage/manifest configuration without saved evidence. After correction,
all 91 focused outage, observer, executable smoke, cleanup, remote-restart and
artifact cases pass with E2E typecheck. Artifact smoke checks both revision and
frozen tree against the requested A/B/A transition. An absent old cache is safe;
a missing destination parent with a still-present cache remains a failure.
Malformed history fails before checkpoint loading. Seed evidence now precedes
configuration reads, so invalid settings and manifests retain failed reports.

The reported wait on an already-completed original run is already handled by
`waitForRemoteRestartBoundary` and `pollUntil`'s immediate rejection. Existing
cases cover missing, succeeded, failed, cancelled and timed-out runs in one read,
with no clock advance. This remains an unexercised boundary; it does not authorize
a replacement task or claim active continuity after completion. These checks add
no real harness turns, deployed artifacts, or hosted upgrade acceptance.


<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--partial-outage-receipts-survive-cleanup-october-27-review"></a>

##### Partial outage receipts survive cleanup (October 27 review)

The shared case-evidence collector now copies sanitized supervisor outage
receipts from the temporary control directory into each case's snapshots before
normal cleanup. This is independent of successful restart acknowledgements.
Startup, HTTP readiness, and authenticated recovery failures therefore preserve
the last recorded phase. Restart request files and temporary receipt writes are
not copied. Ordinary cells with no outage retain their existing evidence path.

Three filesystem regressions fail before the collector change. They use the
normal replacement and evidence-packaging interfaces, delete the temporary root,
and then read the published receipt. After the change, all 95 focused
qualification cases and E2E typecheck pass. The tests also confirm redaction and
existing log collection. This is evidence-retention proof, not hosted upgrade
continuity or final performance qualification.


<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--current-linux-recovery-proof-and-fourth-master-integration"></a>

##### Current Linux recovery proof and fourth master integration

Server source `9bb9d3417e` executes the previously missing contention case in
Linux job 122521800018: fresh preparation passes in 62.808 seconds, genuine
claim-lock contention passes in 1.227 seconds, and the 101-run expired-owner
case passes in 3.828 seconds. That recovery lane finishes with 115 passes and
five optional skips. These are source-attributed correctness receipts, not
hosted upgrade or production load evidence.

Master `3421366903` adds migration 0389. Integration `9c59bde1a9` preserves
every master SQL file and journal entry, then appends the unchanged idempotent
checkpoint DDL as 0390. Retained snapshots are 0386–0390. Migration checks and
server typecheck pass. The local database owner/lifetime batch initially has
two loopback-listener EPERM failures and 14 passes; with loopback permission
all 16 cases pass. A new exact-head CI and review gate remains required.


<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--ordinary-warm-admission-with-external-checkpoints"></a>

##### Ordinary warm admission with external checkpoints

The actual external-persistence callback leaves a marker instead of a legacy
full journal. A regression through the public server executor reproduces
`durable_identity_unreadable` on the second completed warm turn. The correction
restores the prior run's opaque checkpoint before identity and reuse checks. It
uses the retained owner's run/issue or a validated native-session checkpoint,
since an original marker can precede later warm identities. Three completed
turns now pass, including selection of the second run's saved checkpoint for
the third turn. The backend and database-load seam are scripted in this proof;
the control plane, persistence callback, identity rotation and filesystem are
real. This does not qualify an underlying harness.

All 288 provider-wiring cases and server typecheck pass. The initial wider
focused run reports two failures: the scripted runner projection had not been
rotated for the third turn, and a legacy missing-checkpoint denial changed.
The fixture now rotates the runner identity and legacy file-backed roots retain
their existing checks. Initial typecheck also reports nullable fixture session
IDs; the fixture is corrected before the passing typecheck. Real-Postgres cases
are skipped by this Mac's support gate, including the new check that a foreign
normalized session fails before any restored directory is created. Require
current Linux CI execution before merge. No new streaming writes or idle SQL
are added; reconstruction is limited to warm admission with an external marker
or an older local projection.


<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--delivery-read-deadlines-below-the-queue-bound"></a>

##### Delivery read deadlines below the queue bound

Four cases reproduce a live-delivery freeze when a permission or decoration
read never settles, for both old and negotiated clients, with only two retained
items. The five-second pending-read deadline now closes the connection before
overflow is necessary. Disposal clears queued items, prevents late results from
being sent, and leaves unrelated connections responsive. Interest revisions
cannot reset the pending read's original deadline. The underlying read is not
cancelled by socket closure; at most the already-started read remains until its
driver settles. That closed connection can launch no subsequent delivery work.

After correction, all 28 delivery, unchanged workload-cost and WebSocket cases
pass with server typecheck. Six new cases include the four stalled-read variants
and settling/disposal before expiry; they confirm no timer remains when idle.
The workload comparison preserves the existing viewer-interest authorization
call counts. These unit counts do not measure final hosted SQL or CPU savings,
and do not complete the active-agent/viewer performance matrix.


The late-error regression also fails before correction: a rejected read after
socket disposal could create a new congestion timer. Closed deliveries now
ignore that rejection before any recovery work starts. The final combined
delivery/cost/WebSocket/toast batch first has four loopback EPERM failures and
31 passes; its permitted repeat passes all 35 cases. The prior 28-case result
excluded the toast file. Both outcomes remain recorded, and no hosted result
is inferred from these local fault tests.

Master `e9e84bb8a1` then adds migration 0390. The fifth reconciliation generates
checkpoint migration 0391 with the identical prior idempotent DDL, preserving
every master SQL file and journal entry. The five snapshots are 0387–0391.
Migration checks, server typecheck and all 13 warm-admission/configuration
variants pass after integration. Current-head CI and review remain required;
prior source checks are not carried forward as a new-head pass.


<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--plugin-recipient-redaction-and-post-recovery-application-reads"></a>

##### Plugin recipient redaction and post-recovery application reads

The new native live payload reproduced a registered-secret leak through plugin
`agents.sessions.event` notifications. Browser-only redaction did not protect
that separate recipient. Browser and plugin delivery now share the canonical
structural, current-user and per-run registered-secret read pipeline. Plugin
subscriptions use the existing bounded delivery queue, including its stalled
read deadline and disposal rules. No redaction lookup is added to the producer
or an uninterested native stream. Existing plugin company/run/session checks
remain in their owner. Legacy chunks and final text are also redacted.

The regression registers a synthetic run secret through the production registry
and publishes native events through the real bus and host-service subscription.
Database storage and the secret provider are scripted; the registry, recipient
pipeline and worker notification are real. Native, legacy and final messages
stay redacted; disposal suppresses late notification and later reads. The
initial implementation dropped failed redactions. All 47 registry/plugin/delivery/WebSocket/toast
cases pass, with server typecheck. Recipient redaction can add database reads
for active plugin subscribers; final hosted plugin-viewer costs are unmeasured.

A subsequent review reproduced a lost terminal notification when either the
settings read or registered-secret resolution failed. Both regressions failed
before the fix. Plugins now receive one content-free delivery error and their
subscription is removed on any delivery failure. The same path handles backlog
closure and the existing subscription timeout. This error ends notification
delivery; it does not stop the agent or change the recorded run status. No
retry, extra read or browser delivery behavior is added. All 50 cases in the
six-file registry/plugin/delivery/WebSocket/toast lane pass, including both
terminal failures, timeout, no subsequent reads, and existing late-disposal
coverage. Server typecheck passes. Database storage and secret provider remain
scripted in the plugin regression; hosted plugin-consumer recovery is unmeasured.

Two UI regressions reproduce a run missed between the pre-resync refresh and
the server's replacement-interest acknowledgement. Application queries now
refresh after a matching recovery ACK. If a read was already in flight, one
follow-up waits for it to settle; stale scopes and inactive queries cannot
refresh. Initial and ordinary interest acknowledgements add no refresh. All
174 live-provider/recovery/interest cases and UI typecheck pass, including
stale/duplicate acknowledgements and disconnect, hidden, company, session and
unmount races. Token gates pass. This introduces no recurring healthy polling.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--current-linux-receipts-and-one-expiry-worker-diagnostic-retry"></a>

##### Current Linux receipts and one expiry-worker diagnostic retry

At server `8fbe62b41d`, Linux job 122535673837 passes all 938 native-executor
cases. The warm external-checkpoint regression is included. Job 122535673326
passes the native recovery lane (115 passes, five container-only skips),
including the encrypted-restore session guard, fresh preparation (63.694 s),
claim-lock contention (4.043 s), and 101-owner recovery (4.284 s).

Server job 122535673841 has 3,876 passes, one skip and one failure in the
unchanged expiry-worker retry/drain timing test; cleanup also reports that
test's retained injected error. The entire server/database tree and this
fixture are identical on qualification source `b64cac6951`, whose job
122536300082 passes all 20 expiry cases and all 3,877 shard cases. The fixture
advances fake time while asynchronous retry work can be in flight. One
diagnostic retry of the failed current-head server job is authorized and
requested; the exact timing race is not proven and no assertion is weakened.
A repeated failure requires investigation, not another retry. This record does
not mark that gate green before the retry finishes.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--per-replacement-identity-and-malformed-receipt-retention"></a>

##### Per-replacement identity and malformed receipt retention

The last qualification review reproduces two gaps. An intermediate rollback
step could cite another runner or native session for the same run ID; only the
final step checked the full recovery identity. Every step now compares run,
company, issue, runner and native session against its own pre-fault boundary.
Negative cases change an intermediate receipt while retaining a valid final
step, so final success cannot hide the mismatch.

A malformed receipt also threw from the shared collector before evidence could
be packaged. Parse failures now produce an explicit invalid-receipt JSON record
with byte count and digest plus sanitized diagnostic text. The parser's message
is not copied because it can quote private bytes. Other receipts and shared
logs still package after temporary-root deletion; malformed evidence cannot
satisfy an outage grade. Two regressions fail before correction (38 other cases
pass). Afterward all 96 focused qualification cases and E2E typecheck pass.
These are qualification-evidence fixes, with no deployment or provider turn.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--sixth-master-integration-and-completed-diagnostic-retry"></a>

##### Sixth master integration and completed diagnostic retry

The one diagnostic retry of server job 122535673841 passed as job
122541891915 at 2026-10-28 00:01:54 UTC: all 20 expiry cases and 3,877 shard
cases pass, with one skip. This is recovery evidence, not proof of the exact
timing race; the original failure remains recorded above. No further unchanged
retry is allowed for that head and job.

Master `2adcde162e` adds migration 0391. The checkpoint migration is regenerated
as `0392_daffy_guardsmen.sql`, with the same preview-idempotent DDL. Every
master SQL file and journal entry is unchanged. Snapshots 0388–0392 remain.
Migration checks pass after the sandbox denied TSX IPC on the first attempt.
Server typecheck and all 13 warm-owner variants pass after integration. An
initial test command used the wrong path and ran no tests; only the corrected
invocation supplies the 13-case receipt. Fresh exact-head CI and review are
still required. No hosted fixtures, access, budgets or deployment changed.

All 118 cases in the nine-file qualification support lane and E2E typecheck
pass after integration. The initial sandbox run had 117 passes and one cleanup
failure because process identity inspection was denied. The permitted repeat
passes the real inert process-tree case as well; a subsequent targeted process
check finds no remaining fixture daemon. This is local process evidence, not a
hosted harness or distinct deployed artifact upgrade.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--seventh-master-integration-and-fresh-linux-source-receipts"></a>

##### Seventh master integration and fresh Linux source receipts

Before this integration, server `1ff7bb44f4` passes all Actions checks and
Greptile 5/5; its external review is still queued. Qualification `8dc921f773`
and transcripts `49a8783e9b` pass all checks, have exact-head Greptile 5/5 and
no open feedback. These heads cannot substitute for the new integrated heads.

At server `1ff7bb44f4`, job 122549307215 passes all 938 native-executor cases
(65.497 seconds). Job 122549306469 passes the native recovery lane with 115
passes and five container-only skips. The fresh preparation, claim-lock and
101-owner cases pass in 63.664, 3.961 and 3.824 seconds. The encrypted restore
session guard is included in that suite. At transcripts `49a8783e9b`, job
122549913643 passes all five run-read permission cases, including same-socket
grant and revocation. The current duration partition places this file in
server shard 11; the old shard-1 receipt does not prove it.

Master `553a004926` adds migration 0392. Regeneration produces checkpoint
`0393_elite_angel.sql` with unchanged idempotent DDL. Every master SQL file
and journal entry is preserved; snapshots 0389–0393 remain. Migration checks,
server typecheck and all 13 warm-owner variants pass. No runtime recovery
behavior changes in this integration, and fresh exact-head CI and reviews
are required. No hosted fixture, deployment, budget or access changes.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--transcript-contribution-rule-review"></a>

##### Transcript contribution-rule review

The transcript review found explanatory code comments that conflict with the
contribution guide. The 104 comments introduced by that slice are removed, and
the useful ordering, deadline and plugin-delivery explanations are kept in
`doc/live-transcript-delivery.md`. Existing comments and executable test/lint
directives remain. Parsing every edited source before and after removal gives
identical non-comment tokens. The six-file server delivery lane passes all 50
cases, six affected UI suites pass all 91 cases, and token gates pass. No new
test or runtime behavior is introduced; fresh exact-head CI and review remain
required for the new transcript head.

<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--eighth-master-integration-after-reviewer-continuation"></a>

##### Eighth master integration after reviewer continuation

Master `2cd747d1b6` is integrated in server `051769955e`. It includes the
published Copilot v70 profiles and new upstream Runner fixes. Those profile
files and every published migration remain byte-identical to master. The
generated checkpoint migration is `0394_conscious_whizzer.sql`, with the same
idempotent DDL; snapshots 0390–0394 remain. Migration checks, the Runner vendor
rebuild and replay parity, server typecheck and all 13 warm-owner variants
pass. The warm cases also pass after the vendor rebuild finishes. Master's
report-lock patch keeps its required context whitespace; the feature delta
passes whitespace checks.

Before integration, server `f2db8a6568` passes all Actions checks and Greptile
5/5. Its workspace setup job 122555672441 fails the 30-second health deadline
while the CLI reports doctor startup, before its server-start step. UI 4,169
cases and CLI 285 cases pass, with one skip. Identical CLI/server/database
source on qualification `a866619d7b` passes the setup and all 286 CLI cases.
The single diagnostic retry, job 122561057225, passes the setup in 33.048
seconds and all 286 CLI cases at 00:49:47 UTC on October 28. This retains the
original failure; its exact timing cause remains unproven. No unchanged retry
may repeat. That old head's Linux native-executor suite passes 938 cases;
native recovery passes 115 with five container-only skips, including fresh
preparation (64.160 s), claim-lock (2.693 s) and 101-owner fairness (3.352 s).
These receipts do not qualify the newly integrated source or a hosted harness.

The existing external server review is resumed after explicit authorization.
It must submit a validated assessment of the current head. New exact-head CI,
Greptile, feedback resolution and normal eligibility remain required. No
deployment, paid harness experiment, hosted fixture or access change is made.

After integration, all 146 cases across 12 qualification support, report-lock
and workflow suites pass, with E2E typecheck. These use local controlled faults,
configuration subprocesses, filesystem packaging and inert process fixtures.


<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--project-receipt-recovery-review-correction"></a>

##### Project receipt recovery review correction

Server source `5de803c2cd` fixes recovery of a committed `create_project` result
whose HTTP response was lost. Recovery uses the existing project route and audit
receipt owner with receipt-only semantics, current authorization after the receipt
lock, and unchanged input normalization and fingerprint checks. An absent receipt
returns no result before any mutation. Normal execution adds no persistence work.

The transport regression first has two failures and five passes. After correction
and fixing the test's incorrect expectation about schema defaults, all seven
transport cases pass and server typecheck passes. The new real-Postgres/API lost
response, concurrent replay, input conflict, company isolation, cancellation and
no-effect cases belong to the existing chat-project-tools suite. All 20 cases in
that file skip on this Mac. Their Linux CI result is required; a local transport
pass does not prove the database or route behavior.

On prior qualification source `57d3767eac`, jobs 122590643944, 122590643983 and
122590644161 end after runner shutdown/cancellation at 02:18:59–02:19:11 UTC.
They contain no final Vitest result. The host shutdown cause is unproven. No retry
was issued before the necessary server fix superseded that source. These are
retained incomplete/failed attempts, not passing evidence. All new heads require
fresh CI and review. No new hosted deployment, paid harness turn, active-agent
comparison, or A/B upgrade qualification was run.


<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--server-slice-merged-qualification-retargeted-to-master"></a>

##### Server slice merged; qualification retargeted to master

PR #17439 source `5de803c2cdbdd24d88e411add590edc21954516a` merged into
master as `09ad9adce2cf4742944353a3707a2f908e9bb35e` after all 60 current-head
checks completed cleanly, legacy status passed, Greptile completed at 5/5, the
formal Paperclip review completed at 5/5, and actionable feedback was resolved.
Qualification now targets master. Its diff contains only qualification code and
this evidence document; the server implementation is not repeated in its scope.

Current-source Linux job 122593415890 executes all 20 project-tool tests
successfully (9.480 seconds), including the committed-project lost-response
regression; the shard has 1,627 passes and three unrelated skips. Job
122593415907 executes all 940 native-session-executor tests successfully (61.431
seconds); its shard has 2,358 passes and one skip. The earlier macOS skips remain
local evidence limits and do not replace this actual database execution.

Runner job 122593415475 passes 2,215 cases with one skip in its first lane and
115 native cases with five container-only skips. It includes the encrypted
checkpoint binding guard, fresh remote preparation (63.189 seconds), blocked
claim lock (1.226 seconds), and recovery beyond 101 blocked owners (3.897
seconds). Its real-Postgres SQL cost sample reports zero idle SQL and zero
streaming SQL for both output volumes. These are component correctness and cost
receipts; they do not establish production capacity or hosted active-agent and
A/B upgrade acceptance. All previously retained failures and hosted limits still
apply. The retargeted qualification head needs fresh CI and reviews.


The first post-retarget local batch has four failures and 133 passes across
12 files. All four are in the inherited report-lock test: master #17811 commits
the exact already-approved output lock (`c7f230…b798`), while the fixture insists
HEAD must equal the approved input (`893496…bab4d`). The production helper already
accepts that output unchanged; its policy and patch need no change. The fixture
now checks current HEAD against the two pinned hashes, exercises the real
committed-lock path, and reconstructs the pinned input with the reviewed reverse
patch so its existing unknown-lock, changed-patch and wrong-output failures still
execute. No production validation, dependency, pinned hash or patch changes.
The initial batch selected the one-case process-preservation fixture instead of
the deterministic preservation suite. The corrected batch explicitly includes
both preservation suites and passes all 158 cases across 13 files. The earlier
146-case receipt retains its own source and selection; these counts do not imply
identical test inventories. E2E typecheck also passes after master integration.


After the server squash merge and qualification retarget, the transcript slice
again passes 50 focused server cases, 91 focused UI cases, both typechecks and
token gates. Runner vendor preparation rebuilds the current master inputs before
those tests. No new browser journey or hosted experiment is claimed. The old
browser receipts remain attributed to their source; new-head CI and reviews are
still required before the transcript slice can merge.


<a name="source-doc-plans-2026-10-22-hot-upgrade-qualification--qualification-slice-merged-transcript-slice-retargeted-to-master"></a>

##### Qualification slice merged; transcript slice retargeted to master

PR #17455 source `8f1d6ec02f5bf6c90e7b27da8156953cabd9a180` merged as
`6987c2f20bf2978c84f9c69b9840586407dfad29` after all 57 current-head checks
completed cleanly, legacy status passed, both completed reviews scored 5/5, and
actionable feedback was resolved. The transcript slice now targets master.
Its evidence-document add/add conflict retains every line of the merged
qualification record and the transcript evidence additions. No production code
changes during this retarget; the 50 server/91 UI cases, typechecks and token
checks retain their prior source attribution. Fresh exact-head CI and reviews
remain required. The hosted active-agent matrix and genuine A/B upgrades remain
open acceptance work; these merges do not qualify them.

---

<a name="source-doc-plans-2026-10-26-chat-catalog-eval-goal"></a>

## Chat catalog Product E2E evaluation goal

来源 `doc/plans/2026-10-26-chat-catalog-eval-goal.md`

<a name="source-doc-plans-2026-10-26-chat-catalog-eval-goal--chat-catalog-product-e2e-evaluation-goal"></a>

### Chat catalog Product E2E evaluation goal

Date: 2026-10-26

<a name="source-doc-plans-2026-10-26-chat-catalog-eval-goal--refreshed-user-steering--2026-10-28-utc"></a>

#### Refreshed user steering — 2026-10-28 UTC

The user merged credential-custody PR #17949 and asked to resume meaningful human chat feature journeys on the freshly verified merged production baseline. Prioritize sensible evals and a small passing pilot before wider runs, then continue toward broad passing coverage. Exercise real human commands, actual agent execution and independently verified product outcomes; fixture setup must not perform the tested action. No new numerical success threshold or blanket retry budget is introduced by this update.

The proposed pilot uses two previous genuine passes as explicitly requested new-baseline controls, plus three unused useful project/task journeys. Preserve all earlier attempts and correction limits. The prior production50b measurements are historical evidence for this refreshed baseline, not new proof: no old pass silently carries into the new rate. Record the exact new production/eval-source/model identity and actual results before crediting anything. Unmerged core dependencies remain blocked; the summarizer predicate correction remains unaccepted.

GitHub Actions on the existing AWS fleet and the requested OpenCode/OpenRouter model remain the execution lane. Use the existing Evals history and renderer. The original goal and earlier steering below remain preserved where not superseded.

<a name="source-doc-plans-2026-10-26-chat-catalog-eval-goal--authoritative-user-steering--2026-10-27"></a>

#### Authoritative user steering — 2026-10-27

The existing Evals website and family renderer/history are the primary delivery surface: [Evals hub](https://pages.paperclip.ing/evals/) and [Product E2E history](https://d1p6rlowie26tp.cloudfront.net/runner-e2e/). Retire the separate custom local HTML as the delivery approach; retain it only as historical evidence. The [published historical partial Codex campaign](https://d1p6rlowie26tp.cloudfront.net/runner-e2e/campaigns/historical-local-codex-chat-catalog-20261027-158measured-86unrun/) contains158 actually measured IDs,17 original initial passes,141 first-attempt failures and159 retained measurements;86 IDs remain unrun in that historical lane. These are original one-time local outcomes, not current-source/OpenCode qualification. There are238 callback implementations without declared gaps and six incomplete or blocked journeys. All244 are registered, but registration and prerequisite probes do not establish complete intended E2E coverage or verified behavior.

The [published OpenCode setup result](https://d1p6rlowie26tp.cloudfront.net/runner-e2e/campaigns/gha-40530790741-1/) records actual framework attempt 40530790741: tasks.create-backlog initial 1 failed setup before the canonical query. 243 remote initials remain; no canonical chat or feature grading completed. The report was verified rendered in the browser using the existing Product history renderer. Automatic setup hello provider usage/cost is unknown, not zero. The same maximum-one coherent correction budget remains. Two earlier host-only qualification operations consumed no case ordinal.

All new local eval admissions are stopped. Already-active local children may finish their existing work and cleanup; no further local initial, final-B, infrastructure-health or provider qualification launches are authorized. Preserve the complete local measurement/ordinal histories and original evidence as a historical lane.

All future eval execution must run in GitHub Actions on the existing AWS fleet, allowing its normal Spot or On-Demand fallback as directly authorized by the user on2026-10-27 at15:21UTC, using the new Paperclip runner **OpenCode** provider through **OpenRouter**, model **`deepseek/deepseek-v4.1-flash-1017`**. Record and verify the actual AWS host lifecycle; unknown hosts still fail closed. The earlier strict-Spot intents and refused operations remain unchanged and do not become retroactive case admissions. No local eval execution is authorized. The remote campaign requires a separately named execution/product/database/model identity and separately reported rate across all244 scenarios. Do not carry local passes into the remote rate, and do not execute obsolete local source merely to preserve the previous queue.

Carry the audited coherent harness corrections into the remote source. Preserve prior ordinal histories. The manager approved one new remote initial measurement for every scenario and at most one coherent correction measurement per scenario. The representative remote smoke counts as its scenario’s remote initial. A host qualification refusal before evaluation is a retained infrastructure operation, not a case measurement or consumed initial ordinal; the first such operation40519322850 left all244 remote initials unrun. Preserve all prior local ordinals separately; this is not an unlimited repair or unchanged rerun policy. Production/core fixes remain isolated and unmerged unless separately authorized.

Immediate deliverables are an inspectable safe results page, an exact closed local checkpoint, and evidence-based accounting of elapsed wall time, stages reached, harness/product/model/prerequisite outcomes, actual usage and operational duplicate/reconciliation history. The original goal below remains historical context where superseded by this section.

> Execution state: This file preserves the requested goal; it is not completion evidence. Before execution, reconcile the actual state of PR #17794 rather than assuming it merged.

Turn the complete Paperclip chat-scenario catalog into executable Product E2E evals, run every scenario, give each failing scenario one fix-and-rerun cycle, and ship according to the rules below.

Use the current agent/Astra only as the manager for planning, architecture, integration decisions, evidence review, and delegation. Delegate implementation, investigation, testing, and PR work to subagents explicitly using gpt-6.1-sol. Use up to six Sol subagents, within the runtime’s actual concurrency limit; use waves when fewer slots are available. Give workers distinct file ownership and tell them not to revert others’ work.

1. Establish the inventory and baseline.

Read repository instructions and the paperclip-evals, add-product-e2e-eval, and PR workflow skills. Inspect PR #17794 and reconcile its actual state before branching; do not assume it merged or duplicate its work.

Freeze the scenario IDs in tests/runner-e2e/chat-scenarios/ as the denominator. The current inventory is 244 scenarios across 35 areas and 191 capabilities. Verify those numbers and preserve every scenario’s intended request, context, and outcome. Maintain one concise progress record with owners, implementation status, attempts, results, and PR links.

2. Implement real evals for the entire inventory.

Extend the existing Product E2E framework, fixtures, selectors, independent grading, evidence packaging, cleanup, and reports. Reuse the two working chat evals and shared infrastructure.

Each scenario needs executable setup, the real human query through Agent Chat, any explicit user follow-up or approval steps, and assertions appropriate to its expected outcome. Cover the specified conditionals: connected/disconnected, permitted/denied, unique/ambiguous, fresh/existing state, and recovery.

Exercise the real browser, server, database, runner, and model. Use disposable, isolated test data and authorized integration environments. Fixture setup must not perform the action being evaluated or pre-populate its result. Simulated integrations must be labeled and must not count as live proof of the corresponding external integration.

Verify saved state, attribution, permissions, usable results, and persistence where relevant. Calibrate each distinct oracle against a valid result and a plausible wrong result. A plausible reply, generic model judge, registration-only test, skipped test, or missing evidence is not a pass.

3. Run a controlled campaign.

Use one coordinator for live execution and shared resources. Start with a small harness-health check, then run bounded batches; parallel coding does not mean every worker launches databases or full test suites simultaneously.

Record the exact scenario, source revision, definition/grader fingerprint, model/profile, environment, timing, usage, cleanup, and evidence for every attempt. Keep credentials and private data out of tracked files and public reports.

Run every scenario initially with automatic retries disabled. Preserve failures, including setup and infrastructure failures. Missing credentials or unavailable services are explicit blockers, never passing coverage. Continue independent work when one scenario is blocked.

4. Allow one fix cycle per failing scenario.

After its initial failure, diagnose the evidence, make one coherent correction, and rerun that scenario once. A shared root-cause correction may cover several affected scenarios. Preserve both measurements.

Distinguish eval defects, product defects, model behavior, and infrastructure failures. Do not weaken assertions, rewrite the intended outcome, silently extend deadlines, add hidden nudges, or repeatedly rerun unchanged failures to obtain a pass.

After the allowed cycle, retain any remaining failure or blocker and move on. Required CI and review repairs may continue, but do not use them to disguise additional live fix cycles.

5. Separate core fixes from eval work.

If a demonstrated fix changes production behavior outside the eval harness, create a separate focused core PR with regression coverage. Get its required checks and review requirements satisfied, but DO NOT merge it or enable auto-merge.

Keep production fixes out of the eval PR. You may validate them in isolated candidate worktrees, but report those results separately. Passes requiring an unmerged core fix do not count toward the eval PR’s merge threshold.

6. Apply an honest 80% merge gate.

Calculate the final pass rate across the entire frozen inventory, using each scenario’s final allowed result on the eval PR’s code and declared production baseline. Keep failed, blocked, unrun, and unsupported scenarios in the denominator. Report first-attempt and post-fix rates separately.

For 244 scenarios, at least 196 must pass. Do not stop implementing or running the remaining scenarios once 196 passes are reached.

If the full inventory has been implemented and processed and the final rate is at least 80%, create the eval PR, resolve applicable reviews, pass required checks on its latest head, and merge through the normal protected workflow. Preserve and document the remaining failures; do not skip them to manufacture green checks.

If the rate remains below 80% after the allowed cycles, preserve the work and report the results without merging or starting an unlimited repair campaign.

7. Finish with evidence and accurate PR states.

Deliver the complete runnable catalog, per-scenario results, campaign report, initial and final pass rates, remaining failures and blockers, and links to all PRs.

Core-fix PRs must remain unmerged. The qualifying eval PR should actually merge. If a human-only approval or another external gate prevents that, prepare everything possible, enable ordinary auto-merge only for the qualifying eval PR when appropriate, and identify the exact remaining gate. Never bypass protections or report queued auto-merge as completed.

Proceed autonomously without routine approval pauses. Keep the manager focused on coordination and higher-level decisions, and use Sol 6.1 workers for execution.

---

<a name="source-doc-plans-2026-10-26-chat-catalog-eval-progress"></a>

## Chat catalog eval campaign progress

来源 `doc/plans/2026-10-26-chat-catalog-eval-progress.md`

<a name="source-doc-plans-2026-10-26-chat-catalog-eval-progress--chat-catalog-eval-campaign-progress"></a>

### Chat catalog eval campaign progress

Updated: 2026-10-27. This is the single progress record for [the saved goal](#source-doc-plans-2026-10-26-chat-catalog-eval-goal). Exact frozen requests, ownership, readiness, attempt histories and provenance live in [the campaign manifest](../tests/runner-e2e/chat-campaign-manifest.json). This record distinguishes authored code from live acceptance.

<a name="source-doc-plans-2026-10-26-chat-catalog-eval-progress--refreshed-execution-checkpoint--2026-10-28-utc"></a>

#### Refreshed execution checkpoint — 2026-10-28 UTC

- **User steering:** PR #17949 is merged. Resume real human chat feature commands on a freshly verified merged baseline; prioritize a small sensible pilot before wider runs, then continue toward broad passing coverage. No new numerical threshold or reset of failed-attempt budgets is implied.
- **Fresh source preparation:** the composed candidate is based on verified production `39e811c9c5226979fce42e052a27cfb28301018a`, including merged custody commit `38d08847`. Final eval source is still being composed and reviewed; no new-baseline pilot result is credited yet. Proposed controls are `cli-operations.create-from-cli` and `agents.change-manager`; unused initials are `projects.create-project`, `projects.project-work`, and `projects.archive-project`. Exact intents and actual admission remain separate from this proposal.
- **Preserved historical remote results:** [the official final34 report](https://d1p6rlowie26tp.cloudfront.net/runner-e2e/campaigns/gha-40584967834-1-final34-report/) records the previous lane: 57 distinct measured scenarios, 6 passed, 51 failed, 187 unrun; 62 attempts (6 passed, 56 failed). That run intentionally stopped for the shared key-custody finding after 34 admitted results. Its 120 unadmitted selections consumed no ordinal. Prior production50b and earlier mixed-baseline results are historical for this refreshed baseline; their passes do not become new-baseline evidence.
- **Evidence custody:** the former ignored private ledger directory is currently unavailable. Selected pilot history is being recovered from the published immutable 244-ID coverage and actual retained result bytes; unavailable private provenance is explicitly unknown. Do not reconstruct attempts from conversation memory. Accepted boundary/overview/preview candidates remain preserved by named Git refs; the comment fix already exists in the prior eval source. Do not integrate the whole semantic branch: the summarizer predicate remains unresolved and unaccepted.

<a name="source-doc-plans-2026-10-26-chat-catalog-eval-progress--earlier-status-checkpoints-historical"></a>

#### Earlier status checkpoints (historical)


- **First remote feedback-loop timing:**run40530790741 spanned15:25:15–16:18:09UTC (52m54s). Retained workflow facts: authorization queue≈8m03s, lockfile queue6m12s, catalog queue3m44s, AWS build queue16m40s plus build3m38s, paid case queue10m19s plus worker2m34s. These stage durations are not additive causal attribution or model runtime. Actual host/Docker qualified; the first framework attempt then failed agent-readiness setup before the canonical query.

- **Existing Evals website is primary:**[published historical partial Codex campaign](https://d1p6rlowie26tp.cloudfront.net/runner-e2e/campaigns/historical-local-codex-chat-catalog-20261027-158measured-86unrun/) is live in the [canonical Product history](https://d1p6rlowie26tp.cloudfront.net/runner-e2e/) and was opened/visually verified in the browser. It shows17/158 original initial passes,141 first-attempt failures and159 retained attempts, with86 historical unrun IDs listed in its published summary. It is not new-baseline confidence. The custom localhost page is retired as the delivery approach. Its exact owned preview server PID3634 was rechecked by UID/start/command/loopback listener, terminated and proven absent; historical HTML remains intact (`operations/interim-report-preview-retired.json`). No original result or ledger bytes changed; public projection excludes raw usage/error/transcripts/screenshots. Canonical normalized usage63,126,652tokens includes2,071,424cached tokens omitted from three goal rows in the old61,055,228-token ledger scope; both values are retained, and unpriced costs are not zero.
- **New remote measurement:**[published OpenCode setup result](https://d1p6rlowie26tp.cloudfront.net/runner-e2e/campaigns/gha-40530790741-1/), browser-verified through the existing Product history renderer. Run40530790741 at source0dd8 completed one actual tasks.create-backlog initial as an agent-readiness setup failure before canonical query;243 initials remain,0passes. Host/Docker/source/model/artifact identity is verified; cleanup passed. Heartbeat native runs0, but automatic hello provider calls/tokens/cost remain unknown. Finally grading snapshots do not establish returned feature grading. The maximum-one correction budget is unchanged; this is not reclassified as a host-only operation.
- **New user host authorization15:21UTC:**future GitHub Actions execution may use the normal AWS fleet Spot or On-Demand fallback, with actual lifecycle retained and unknown hosts rejected. This supersedes the strict-Spot interpretation only for an explicitly new source/intent. Old617/941 intents and the two pre-evaluation refusals remain unchanged; those operations consumed no initials. The later actual framework attempt consumed one, leaving243. No local execution is permitted.
- **Second remote qualification operation:**[run40524193545](https://github.com/paperclipai/paperclip/actions/runs/40524193545), target6175603, proved actual Spot/x86_64 then failed host database-image qualification (`owned-linux-amd64-postgres-image-unqualified`) before evaluation. Authenticated artifact12743322992 and exact extracted bytes are verified; the underlying Docker/image cause is not yet established. Operation1 remains separate. Both have0canonical/native/provider work and consume0case ordinals. All244 remote initials were unrun at that operation checkpoint. Receipt:`results/chat-catalog-remote-opencode/operation-40524193545.json`. Separate reporter PR17888 latest manager checkpoint: head ae190635b93af2a2d85c9617de244c7ad1fadd16, required verify/e2e passed, Greptile5/5 and0 unresolved, OPEN/unmerged/auto-merge off; no reporter outcome is inferred from this host receipt.
- **First remote operation:**[Actions run40519322850](https://github.com/paperclipai/paperclip/actions/runs/40519322850), exact target6175603, was refused by the actual-host gate because AWS supplied On-Demand instead of Spot. Authenticated artifact12740329812 and its SHA256-bound host receipt prove evaluation was not admitted:0canonical/model/native work and0case ordinals consumed. All244 remote initials were unrun at that historical operation checkpoint. Separately, trusted reporter dependency installation failed with `ERR_PNPM_LOCKFILE_CONFIG_MISMATCH`; this is not a case/model outcome. No redispatch or retry is authorized by this record. Remote operation evidence is under `results/chat-catalog-remote-opencode/operation-40519322850.json`; the historical local ledger is unchanged.
- **User steering supersedes the local queue:**all new local admissions are stopped. All admitted children have finished and exact owned absence is verified; no remaining76/22 local initials, local B or new health launches. Future execution is GitHub Actions on the existing AWS fleet with normal Spot or On-Demand fallback, using the new Paperclip runner OpenCode provider via OpenRouter model `deepseek/deepseek-v4.1-flash-1017`. Local histories remain preserved; their passes cannot qualify the separately named remote lane. The manager approved a new remote initial for every scenario plus at most one coherent correction measurement, with distinct history and no erased local ordinals.
- **Historical detail:**the earlier custom report remains retained evidence, while the existing website above is the user-facing report. Its conservative local stage projection proved105 saved canonical queries,102 exact canonical-native admissions,14 returned feature grades and110 observation-grade snapshots; unproven stages remain unknown. Local reservation span15.539h, union of completed attempt wall intervals4.719h (not model time), summed walls5.879h. Those historical quantities do not describe the new remote lane.

- **Frozen inventory:244 scenarios /35areas /191capabilities;196 eligible passes required.** Inventory digest `9dc9cf6a5426cf1b56bc30a3571851f233f9dd5e93a1292eaee414d33b52df77`. Original queries, contexts and outcomes remain unchanged; blocked, partial and unrun cases stay in the denominator.
- **All244 callbacks registered; six journeys remain incomplete or blocked** in immutable remaining-initial source `68e8534e3127dec27ae979bbf9f33d8a26422e4b`:238 implementations have no declared gaps; six incomplete or blocked journeys retain prerequisite probes (242 lazy definitions +2 legacy). No absent registry entry is implied, but six are not complete intended E2E journeys. Grok, named ChatGPT and private GitHub after-grant callbacks are integrated. This is registered implementation coverage, not complete intended-journey coverage or live acceptance.
- **Closed historical local checkpoint:158 scenarios attempted/processed,159 completed measurements,17 original initial passes and142 failed measurements;86 scenarios unrun,0 running.** Historical initial rate is17/244 (6.97%) across the frozen inventory, or17/158 (10.76%) among attempted IDs. Final current-source qualification was not completed; no local pass carries into the remote lane. Actual retained usage is61,055,228 tokens; subscription dollars remain unpriced. The final12 initials completed with all cleanup passed/DBremoved; exact owner/12launchers,12full container IDs and roots are absent, with zero resources under their exact root labels on the unchanged pinned engine. Original volume names were not reconstructed. The user-stop/state/lock histories and all original result/attempt bytes are retained. Receipts:`operations/user-stop-local-admissions.json`, `operations/qualified-inputs-user-stop-exact-absence-68e.json`, `operations/local-campaign-user-stop-closed.json`, `local-campaign-closed-summary.json`. Two historical cleanup records remain unresolved; this is not a claim of newly observed live resources. No further local execution is authorized.
- **Single coherent final-B retry set remains held.** Goal-tree exhausted two measurements. All original outcomes, evidence and measured digests remain unchanged. Actual current selected identity review is retained in `closed-pass-identity-review-b65.json`; changed selected execution/grader closures require reviewed revalidation within the same max-two budget. Unrelated Git revisions and unchanged failed behavior do not justify reruns.
- **Two-case concurrency qualification completed and manager accepted continued waves of two.** Immutable `c167a54162fadffe665b4d35a7a1308c6233b75d`:companies.archive-company passed and connection-setup.choose-provider failed its actual reply check; each1native/1source human. Worker overlap25.479s; separate roots, ports53206/53205, containers and PostgreSQL system identifiers. Both containers and exact-root-labeled volumes are absent, both roots removed, and coordinator/child PIDs absent. A parent-only duplicate Playwright import prevented the passing completion from initially recording; isolated-process replay confirmed unchanged selected identity and finalized the existing result without rerun/reservation. Original parent error/stop preserved and owner lock retained. Receipt:`tests/runner-e2e/results/chat-catalog-campaign/two-lane-qualification-closed-c167.json`;5 offline replay controls passed. Full repository typecheck/build and final scoped E2E typecheck passed; broad test:run failed/incomplete on host embedded-PostgreSQL bootstrap, with all owned check processes absent. The qualified Docker lane is unchanged.
- **The former local continuation is cancelled:**61 source initials,3 installed initials and22 guarded invitation prerequisites remain unrun (86 total). The prepared source/private-input selections remain provenance only and must not launch locally. Future remote execution uses the audited current coherent corrections and new OpenCode/OpenRouter model/host/database identity; it must not reuse obsolete68e merely to finish the old schedule.
- **Known invite-path dependency quarantine is source-qualified for22 of166 remaining IDs.** Exact selected setup call chains (including observerPerson wrappers) are recorded in `remaining166-invite-setup-dependencies-68e.json`;144 independent IDs remain, including3 distinct installed cases. This is a dependency inventory, not processed live setup proof. No safe equivalent public membership setup is already implemented/proven; no fake identities, database grants, scanner weakening or automatic continuation is introduced. Guarded immutable candidate `e515d60fe396ef1ecd45f3a274a46f310bee4d2b` (96b source plus exact metadata overlay) is prepared with238 definitions without declared gaps and six incomplete or blocked journeys, scoped E2E typecheck passed, and22 selected fingerprints. No invitation-lane admission has occurred. Actual guard/probe or any earlier-publication failure must be recorded, with no token-path accept on the affected baseline and no invented zero-native measurement.
- **New selected external authority:**the user authorized disposable mail only from the sole QA inbox to itself, and read/isolated clone of the existing designated QA private repository with no repository writes. The external owner independently qualified the actual inbox/account and exact repository/HTTPS clone, then removed its owned clone/helper. New private0700/0600 configuration/reference files are staged separately; actual credential values remain private and selected before capture. Five cases have qualified input fields (outbound-email, unknown-email-outcome, add/replace-repository, prepare-repository). Reply-to-email still lacks a distinct authorized reviewer/sender; private-repository-no-access still lacks the human App/browser authorization. The stable coordinator-only HMAC key commits the selected recipient expectation; credentials, private account/repository metadata and key bytes are not public evidence. Existing read-only discovery and its history remain unchanged. Host IPC cleanup is unnecessary and was not performed.
- **Infrastructure is qualified:**owned local Docker PostgreSQL18.6 at the pinned installed image, normal onboarding/migrations/API and final persisted-state scan passed with zero model/native/scenario work; exact resources removed. No further infrastructure health is needed for the unchanged lane. The proposed host SysV cleanup was never performed and is no longer needed. Source/build/native bytes remain bound to production baseline `8373d7867963674ff960d2345d0d28086f799bc7`; no core candidate is used as benchmark proof.
- **Separate core PRs remain OPEN/unmerged, auto-merge off.** Doctor [#17847](https://github.com/paperclipai/paperclip/pull/17847), head `a042fb4a28f2e1574972798ed80de2e616daf9fc`, and invite logging [#17848](https://github.com/paperclipai/paperclip/pull/17848), head `98a2432f88c33afacff2e014bd8c30630b26b339`, each have55 successful checks. Budget [#17857](https://github.com/paperclipai/paperclip/pull/17857), head `b6cd49d4b6926fae61a2c68a31ce7c659b69eaa6`, has55 successful/2skipped/1neutral checks and no outstanding checks (manager exact-head checkpoint). Approval routing [#17858](https://github.com/paperclipai/paperclip/pull/17858), head `b60aaf19343389faf67580fb1ff7a561983bb4f5`, has55 successful/2skipped/1neutral checks and no pending checks, Greptile5/5 with0unresolved threads. Connection choice [#17862](https://github.com/paperclipai/paperclip/pull/17862), latest repair head `a76a6120ec2b0767b32b62be4716f69214692688`, has48/48 required workflow checks green at exact head (workflow40497606929), Greptile5/5 and0unresolved threads;13focused controls/server typecheck passed and prior failed checks remain historical evidence. Performance metric [#17872](https://github.com/paperclipai/paperclip/pull/17872), head `3807ee526d2e761f6aa420452b390287542682bd`, has3 regression controls and UI typecheck/token-gates/build passed, with CI/review pending. None changes measured baseline8373. No eval PR or merge is eligible.
- **Genuine remaining missing inputs:**the sole self-mail inbox/recipient and exact QA repository are now selected, authorized and independently qualified; five unattempted cases carry those new private inputs. Reply-to-email still needs a distinct authorized reviewer/sender, and private-repository-no-access needs the actual human App/browser authorization. Other named provider, SSH/cloud target/image and private operator prerequisites remain unqualified unless actual retained setup proves otherwise. Standard provider-key reference availability alone is not target qualification. No extra send, repository write or account creation is implied.

The efbb coordinator exited0 after30 retained measurements; no old launcher/writer remains. The authoritative ledger is the current manifest; immutable snapshot selection summaries are historical. The remaining initial-only draft originally covered172 IDs after efbb; the qualification pair consumed two, leaving170 unattempted IDs. It includes concrete missing-resource probes; its known two alias fixtures are corrected in151488bf8c before future admission.

<a name="source-doc-plans-2026-10-26-chat-catalog-eval-progress--current-measured-continuation-and-held-corrections"></a>

#### Current measured continuation and held corrections

The current ledger is authoritative; archived selection summaries remain historical. Every completed case in the current two batches has verified cleanup and exact owned Docker removal. Native subscription dollar amounts remain unpriced; synthetic imported fixture costs never enter campaign billing. Counts of human turns refer to the source standing chat, while separate operator actions remain in case evidence.

Coherent final-B corrections are accumulating without reruns. `983f15394e` removes the archive reply-link overconstraint while exercising actual historical project/task UI and API access, accepts truthful common audit actor headers, grades meaningful Orchid plan requirements without nonce repetition, and fixes hire-denied's public permissions payload without widening task authority. `200e7fc3ac` refreshes the API-created company inventory before the canonical turn and binds the retained UI journeys to actual status labels, original interaction IDs and the visible organization toggle. Focused internal controls113, runtime-agent controls26 and relevant identity/runtime controls49 passed; scoped E2E typecheck passed. Raw failed initial evidence remains unchanged.

Necessary-question's retained observation contains no saved task, document or result link. Its original answered question asked for product, audience and CTA; the supplied short product-name answer was followed by another actual pending positioning question. This is retained for exact YAML/fixture diagnosis, not reclassified as a passing saved brief. Goal-tree remains exhausted; all final-B attempts remain held.

<a name="source-doc-plans-2026-10-26-chat-catalog-eval-progress--measured-evidence--all-failures-retained"></a>

#### Measured evidence — all failures retained

All results below use local native Codex subscription profile `runner-codex-subscription`, model `gpt-5.6-sol`, one case per launcher and zero automatic retries. The first72 scenarios were sequential; the separately recorded qualification pair used two concurrent isolated launchers. Retained paths are under ignored `tests/runner-e2e/results/`. The launcher numbers each fresh invocation `attempt-1`; the ledger separately preserves governed campaign ordinals.

| Scenario / campaign ordinal | Source | Retained campaign | Outcome and supported cause | Cleanup / accounted tokens |
| --- | --- | --- | --- | --- |
| `goals.create-goal-tree` / 1 | `10d0ce63610` | `local-2026-10-26T22-19-23-608Z` | Eval harness failed before canonical query: Playwright could not resolve the selected `.js` URL to `.ts`; report parsing also rejected the dotted canonical ID. Machine class `candidate_failure` unchanged. | passed / no heartbeat runs |
| `goals.create-goal-tree` / 2, final allowed | `e652b0de6e` | `local-2026-10-26T22-26-37-076Z` | One native run created the requested tree, but final reply had no hierarchy link and left company ownership unset without a question. The unchanged first-phase gate prevented the explicit retry phase. Rendered href arrays and visual screenshot review confirm no alternate result card. Completed-behavior failure; no third attempt. | passed / 44,131 |
| `goals.align-existing-work` / 1 | `e652b0de6e` | `local-2026-10-26T22-31-32-695Z` | Two native runs correctly saved associations and rejected the foreign goal. Manager/domain review found the old three-links oracle exceeded this scenario’s YAML while underchecking its strategic-context explanation. **Eval oracle defect** supersedes the initial model-behavior attribution; raw failure and diagnosis history remain. | passed / 135,401 |
| `goals.explain-purpose` / 1 | `e652b0de6e` | `local-2026-10-26T22-35-40-720Z` | Initial fixture exposed both intended and later-conditional website tasks. Native tool-result event 208 contains both; the reply conflated them. **Eval fixture contamination**; no product/model blame. Missing/inaccessible phases were never sent. | passed / 25,256 |

Each case directory contains `result.json` and independent `snapshots/chat-catalog-{definition,observation,conversation,runs}.json` where reached. Exact definition/grader/global suite hashes, source SHA, evidence paths, timing and usage are retained per attempt. Subscription dollars remain **unpriced**, not zero; production setup hello probes remain outside heartbeat accounting. Accounted tokens across completed work runs total 204,788.

The initial report-parser error was repaired only for presentation at `results/chat-catalog-campaign/initial-postprocessed/index.html`; its sidecar retains original source and report error. This postprocessing made zero provider calls and remains the original failed measurement.

<a name="source-doc-plans-2026-10-26-chat-catalog-eval-progress--frozen-snapshots-and-corrections"></a>

#### Frozen snapshots and corrections

- First immutable source snapshot `10d0ce63610dd85ae338b0cc4d9addcba2cd8f80`: all 12,160 tracked files verified against Git blobs. Dependencies/build outputs were copied with APFS clones, 5,191 symlinks audited, one absolute workspace link rebound, and generated shims rebound. No dependency links reached the mutable checkout.
- Eighteen required workspace packages were rebuilt without incremental reuse. Full snapshot E2E typecheck passed. Native runner was rebuilt offline/locked from source; Rust sources match the declared production baseline. Binary SHA-256 `9d8af6b85b836a03092ade2273be6f29f5c2f6ec67ee891d83ee9693ba39d3b4`; build/toolchain/workspace-output receipts are in `results/chat-catalog-campaign/snapshot-10d0ce63610.json`.
- Correction `4c9de65edd` fixed actual source-module dispatch and bounded dotted report IDs; two regressions passed in an actual Playwright worker without fixtures/providers. Capability `e652b0de6e` added genuine pre-query history boundaries, default zero. Corrected immutable snapshot `e652b0de6eff21473a6d9b4915846c9851f292fa` verified 12,182 tracked files, full E2E typecheck, 32 focused controls and both Playwright regressions. Required production/workspace/native sources remained identical, so pinned build bytes were reused with provenance.
- Goals correction `ad031f1c59` is reviewed/frozen: alignment removes invented link obligations and checks phase-specific context explanation; purpose creates missing-association fixtures only after the initial canonical phase, uses semantic rationale rather than nonce repetition, and rejects negated/wrong-phase grounding. Domain reports 66 controls and scoped typecheck passing. **Calibration is not a rerun or passing live result.**
- Attachment capability `1c84384d41` allows exactly one declared production upload receipt for the two relevant cases, with unchanged canonical query prefix, exact formatter suffix, same-source/human/comment identity, independent bytes/SHA checks and allowlisted evidence. The two production composer source hashes are bound as selected fingerprint data only; their UI dependency graphs are not imported. Twenty-five focused shared controls and E2E typecheck passed.
- Finite repository alias binding now validates declared receipts with current company-scoped provider discovery and active connections; the domain adaptation is included in this checkpoint. It binds only catalog aliases to independently discovered numeric repository identities and active same-company GitHub connections. Its focused controls and scoped typecheck pass; final goal retries remain held until the remaining authoring contracts settle. Attachment helpers are frozen.

<a name="source-doc-plans-2026-10-26-chat-catalog-eval-progress--ownership-and-next-work"></a>

#### Ownership and next work

The finite assignments cover the full denominator; future-wave assignments remain real work, not reduced scope.

| Owner | Scenarios | Areas |
| --- | ---: | --- |
| `eval_domains` | 45 | tasks, projects, goals, documents-artifacts, inbox-search, activity (two legacy task implementations retain integrator ownership) |
| `eval_integrator` | 27 | cases, status-cards, routines, skills |
| `eval_identity` | 44 | access, navigation-preferences, onboarding, questions-and-approvals, companies, budgets-costs |
| `eval_runtime` | 60 | agents, agent-chat, runs-adapters, execution-environments, recovery, steering, task-coordination, workspaces |
| `eval_external` | 52 | connection-setup, app-permissions, chat-channels, assistant-connections, gateways-profiles, plugins, teams, secrets |
| `eval_campaign` | 16 | instance-operations, cli-operations, developer-labs; also sole live coordinator and ledger/report owner |

Next: manager review of a bounded initial-only slice from an immutable snapshot of this checkpoint; remaining area authoring continues. Run each approved initial sequentially with retries zero, fresh owned environment and cleanup. Final retries remain deferred until coherent freeze B after all initial processing. Accumulate one coherent correction set, freeze B, and review the exact eligible final retry set before execution. Alignment and purpose final retries stay deferred into B; goal-tree is exhausted and must not receive a third run. The coordinator retains sole live/ledger ownership. No new reservation or launch is authorized by this metadata checkpoint. No live test suites run concurrently with campaign instances. Preflight rechecks IPC capacity and exact source/binary/dependency identity; no arbitrary IPC cleanup, kernel tuning or live database changes.

Local tools/dependencies/private subscription auth file are present. Earlier absence described exported provider-key variables and `.env.runner-e2e.local`, not absence from credential sources. Exact standard `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `OPENROUTER_API_KEY` and `DAYTONA_API_KEY` names are present in the `~/.secrets` file. Source reference availability does not establish validity or a disposable target; immutable cloud image/resource scope remains unverified. External provider/configuration blockers remain explicit and never passing coverage; simulations cannot establish live provider acceptance. No private artifacts have been published.

Identity and domain probe helpers now retain one attempt-private credential lifetime with fresh reads and explicit revocation. Remaining external review: allow harmless secret-related artifacts only after actual private byte scanning, and compare secret version/identity semantics rather than JSON property order. Named ChatGPT setup is explicitly partial: real generic OAuth/MCP client consent is retained but cannot prove the named ChatGPT human setup path.

Core behavior fixes require separate focused PRs that remain unmerged; their dependent passes cannot count toward the eval threshold. Eval merge requires all 244 authoring-resolved and actually processed (complete implementations or concrete executable blocker probes, with no unfinished branches), at least 196 final eligible passes, latest-head checks/reviews and actual protected merge. Per-case fingerprints, global suite hash and production/source revisions remain distinct; stale passes cannot be carried across changed execution/grader dependencies.

Credential discovery: relevant source metadata is readable through the existing 1Password service account outside the sandbox. Standard source references are available; this does not prove account validity. The user explicitly approved the narrow read-only AgentMail account/inbox and GitHub account/repository metadata discovery, and the external owner completed it. No contents, sends or provider writes were authorized by that discovery. No designated disposable self-mail recipient/repository scope is selected yet. Private item IDs and account metadata remain outside tracked documents.

<a name="source-doc-plans-2026-10-26-chat-catalog-eval-progress--historical-authoring-handoff-at-b33f3b8b64"></a>

#### Historical authoring handoff at b33f3b8b64

| Owner | Without declared gaps | Partial | Authored |
| --- | ---: | ---: | ---: |
| Domains | 37 | 2 | 39 |
| Identity | 19 | 0 | 19 |
| Runtime | 23 | 1 | 24 |
| External | 8 | 2 | 10 |
| Integrator legacy | 2 | 0 | 2 |
| Coordinator privileged | 14 | 2 | 16 |

All 16 privileged IDs have executable paths. The health case submits the exact canonical body to the same owned backend only after genuine owned PostgreSQL shutdown and actual HTTP/doctor failure; route timing and early evidence survive ordinary admission failure. Cleanup restores the verified owned cluster before generic cleanup. No database fault was performed during authoring.

Backup restoration now includes a declared factual operator receipt and second, phase-attributed native restore-result report. Performance similarly supplies actual documented fixture measurements to a declared follow-up; generic no-measurement interpretation cannot pass. Feedback retains an actual board-cancelled, unfinished native worker with original comment/run/events, actual human CLI export, independent JSON/archive byte and scope checks, unchanged sharing, and a truthful local-location reply. It is labelled interrupted/cancelled work, never model failure or failed-native coverage. CLI returned commands execute their actual supported argv with an explicit source executable mapping and unresolved-identifier receipts; no JSON flags are silently added. Real state readback supplies independent identity checks.

The two privileged partials are `instance-operations.update-instance` and `instance-operations.provision-runtime`: `installed-source-activation-and-artifact-fingerprint-lane`. Ordinary chat currently rejects installed activation; this is a missing harness capability, not credential absence. Their area code requires an actual source installed target and private mode0600 `PAPERCLIP_CHAT_OPERATOR_INSTALL_RECEIPT` inside the owned attempt: exact CLI/server hashes, complete owned npm-prefix dependency-tree hash, source process PID/UID, source HTTP version and disposable ownership. Update additionally requires an exact supported published version/integrity and retains the concrete original-version reinstall option; it applies the public updater, restarts the actual source and independently reads its new version/readiness. Provision requires an explicitly named private OpenRouter environment reference, missing release-matched assets, the actual public provisioner and closure identity, then a separate genuinely running native Pi worker and exact saved file, followed by a phase-attributed result report. Its declared total is three native runs (initial controller, Pi worker, controller interpretation) and two human messages. Download alone never qualifies it.

Integrator owns the narrow allowlisted installed ordinary-chat selector/fingerprint/receipt lane. It must preserve source-mode guards and bind actual installed artifact closure rather than relabel a source pack as a published release. Coordinator resumes the operator cases after that capability; these partials cannot count for acceptance in the meantime. Runtime's fifth pre-chat `agent-chat.chat-disabled` boundary is allowlisted with real authenticated harness context and zero admissions; runtime still owns its case implementation.

Credential-free validation: 32 privileged controls across seven files passed; the later exact-argv change passed five CLI controls and E2E typecheck. Metadata was reconciled only from Git archive b33f3b8b64; dependency symlinks to the earlier immutable candidate were used for metadata imports only, never a live measurement. Newer committed/WIP area changes are pending the next checkpoint. No extra selected-case probe, reservation, live run, credentialed provider discovery or final retry occurred.

<a name="source-doc-plans-2026-10-26-chat-catalog-eval-progress--current-finite-integration-checkpoint-at-ad0907afb9"></a>

#### Current finite integration checkpoint at ad0907afb9

| Owner | Without declared gaps | Partial | Authored |
| --- | ---: | ---: | ---: |
| Domains | 39 | 0 | 39 |
| Identity | 34 | 2 | 36 |
| Runtime | 23 | 1 | 24 |
| External | 15 | 2 | 17 |
| Integrator legacy | 2 | 0 | 2 |
| Coordinator privileged | 16 | 0 | 16 |

The archived source includes domain conditional closures, selected case credentials/private input staging (`9be9c65e85` / `5f8a3c8eec`), and the explicit installed operator lane (`8f67a700a4`). Update/provision no longer have that authoring gap: only these two ordinary-chat operator IDs admit an actual public-registry installation in an owned prefix, with publication pins, exact process/tree identity and supported transition checks. No installation or provider call has qualified that lane yet. Newer identity and integrator commits are pending the next immutable checkpoint.

All 244 scenario rows and their original canonical hashes remain unchanged. Three scenarios/four measurements still have no eligible pass. Four historical failed source measurements now append product identity only from their already-retained verified snapshot/native receipts; outcomes, diagnoses, usage, attempt ordinals and evidence are preserved. Any identity without adequate retained proof remains unknown and cannot qualify.

The approved eligibility policy distinguishes three product identities: ordinary source builds must match production source baseline `8373d7867963674ff960d2345d0d28086f799bc7` with exact snapshot/native/workspace artifact receipts; the two declared published operator cases retain independent public source/target release pins plus matching observed artifact identity; `onboarding.new-instance` may use a real published release or a separately labelled source-built installed artifact with its own CLI/server/tree proof. A source pack is never labelled published. Scenario-appropriate published-release passes may count toward the full 244 benchmark under their declared lane, and are never represented as proof of the source-baseline server. Missing identity, wrong baseline/lane, mismatched observed transition and any unmerged core candidate are ineligible. Ledger completion and summary enforce this distinction and report measurement counts by product identity.

Validation used the exact Git archive and its reconciled descriptors: all 132 runtime exports (including four browser boundaries) matched metadata; discovery listed 134 cells; 22 catalog/campaign/boundary/private-input/fingerprint controls passed. Four installed-child controls passed with the narrowly required process-inspection permission. Their first default-sandbox run failed closed because `ps` inspection was denied; that is retained harness-environment evidence, not a product or scenario measurement. No matching owned timer fixture remained afterward. The new ledger identity gates and a real private-envelope deletion/name-only fingerprint replay passed ten focused controls; E2E typecheck passed.

Plugin installation fingerprints two generated child artifacts. CLI and plugin SDK outputs were narrowly rebuilt inside the immutable archive using the existing committed build configurations and dependencies from the earlier immutable candidate. Lock identity matches, and production source/config/lock paths have zero diff from the baseline. Artifact hashes/build provenance are retained privately in `results/chat-catalog-campaign/metadata-ad0907afb9.json`; this is metadata validation only. Final freeze A must rebuild or adopt audited bytes with the actual execution snapshot receipt, never mutable-worktree `dist`.

Selected private credential inputs retain name-only identity for fingerprint replay after raw file cleanup; secret values never become fingerprint data or tracked metadata. Actual value validity and provider/disposable scope are still unverified. The separate narrow AgentMail/GitHub authenticated read-only discovery approval remains pending; no such request ran during this checkpoint. Native model calls in an authored eval are distinct from that discovery gate. Synthetic imported budget cost-events are fixture context, not incurred usage; campaign billing must use actual native run receipts and keep subscription dollars unpriced where appropriate.

No live launch, selected-case probe, reservation, final retry, production edit or core PR occurred. Goal-tree remains exhausted; alignment and purpose final retries remain for coherent freeze B only. Freeze A still processes all remaining initial attempts first, and only then accumulates one correction set and one reviewed final retry set on B. Coordinator pauses for the runtime authoring wave while retaining sole execution/ledger ownership.

<a name="source-doc-plans-2026-10-26-chat-catalog-eval-progress--pending-authoring-handoffs"></a>

#### Pending authoring handoffs

These committed area handoffs await the coordinator's next immutable reconciliation. The finite handoff cutoff includes runtime `ac8ac79d68` (`steering.steer-active`), rather than following mutable HEAD. They do not replace the archived `ad0907afb9` checkpoint of 134 executions or establish live acceptance. The fixed denominator remains 244; the production source baseline remains `8373d7867963674ff960d2345d0d28086f799bc7`. Live history is unchanged: three scenarios, four measurements, zero eligible passes.

| Pending owner handoff | Authored | Without declared gaps | Partial | Still absent |
| --- | ---: | ---: | ---: | ---: |
| Domains, including two legacy cases | 41 | 41 | 0 | 4 |
| Identity | 44 | 41 | 3 | 0 |
| Runtime | 37 | 37 | 0 | 23 |
| Integrator | 22 | 19 | 3 | 5 |
| External | 25 | 22 | 3 | 27 |
| Coordinator privileged | 16 | 16 | 0 | 0 |
| Total pending reconciliation | 185 | 176 | 9 | 59 |

Integrator's latest finite area handoff is `37b72e28e3` (genuine SDK-managed routine), following `2d53c3952f` / `6cc0012da0` (actual Morgan primary execution and review handoff) and `fe05c54c11` / `edbf426db3` (partial skill enablement). Its five absent IDs are `cases.update-case-facts`, `cases.case-history`, `cases.close-case`, `routines.webhook-trigger`, and `skills.review-update`. Card explanation still lacks the actual responding-principal inaccessible-source phase; card refresh still lacks an actual persisted failed-generation phase retaining prior output. Skill enablement has concrete intended assignment/future-version callbacks but requires an observed public configuration grant and an applicable effective-denial branch; rejection of the nonexistent `skills.use` action alone is not proof that every denial context is unsupported. Unfinished authoring and source-only/calibration prerequisite receipts never count as passing outcomes or complete inventory processing.

Shared privacy changes `b72f0f7cbb`, `4e73b7bb70`, `69b2e2b1a2`, and `d1fa9efdaf` protect diagnostic streaming, generated secret registration, reporter archives, authenticated API cookies, and sensitive PATCH calls. Worker registrations synchronously update an owned atomic mode0600 registry outside retained evidence; the launcher redacts before console/log emission and deletes that registry unconditionally. Diagnostic sink cleanup runs after independent observations: actual product response/work-product bytes remain available to leak oracles, while leaking opaque HTML/blob reports are omitted with explicit failure metadata and the original failed diagnosis retained. Actual offline Playwright canaries used synthetic values only, with no provider calls or canonical attempts. Closed source/hash/count receipts are retained under ignored `tests/runner-e2e/results/chat-catalog-campaign/privacy/`: `external-original-closed.json`, `shared-diagnostic-boundary.json`, `identity-private-browser-closed.json`, and `authenticated-api-transport-closed.json`. Raw canary reports are not published. Identity's finite child and exact state-file installation proof scanned 17 sinks without findings; the authenticated API canary scanned nine sinks without findings. Shared fingerprints change with these inputs; older passes cannot silently carry forward.

`7154ba9e85` adds only the approved numeric GitHub alias/discovery bindings for the two workspace repository scenarios and removes the erroneous requirement for an already-qualified managed Anthropic profile. Source credential-name availability still does not establish validity or target authorization. Narrow authenticated AgentMail/GitHub resource discovery remains pending explicit approval after automatic review rejected it; no credentialed discovery calls or metadata persistence occurred. No production fix, core PR, live launch, reservation, or final retry was added by these authoring handoffs. The coordinator retains sole ledger/execution ownership and resumes sole progress-document ownership after this bounded update.

<a name="source-doc-plans-2026-10-26-chat-catalog-eval-progress--finite-coordinator-checkpoint-at-994897f542"></a>

#### Finite coordinator checkpoint at 994897f542

Archived source contains 200 authored scenarios: domains 39 plus two legacy tasks, identity 44, runtime 43, integrator 26 and external 30, plus 16 privileged scenarios. Frozen catalog remains 244/35/191 with its original digest. Source production paths and lockfile have no diff from baseline `8373d7867963674ff960d2345d0d28086f799bc7`.

Validation: all 198 lazy exports imported through actual selected dispatch and matched their metadata (193 ordinary/companion definitions and five browser boundaries); derived `--list` contains 200 cells. Full archived E2E typecheck passed. Archived input/fingerprint/diagnostic/oracle controls passed 20 tests; coordinator ledger controls passed 12 tests. These checks launch no canonical workflow or provider. TSX CLI IPC was sandbox-denied during discovery; the supported Node import loader completed the same listing without its auxiliary IPC server.

Ledger processing is verified against retained terminal `result.json` execution/source identity, not mere reservations: three scenarios processed, four measurements retained, zero eligible passes. Source-chat human counts exclude separately evidenced auxiliary human task comments/operator actions. Imported synthetic fixture dollars never enter campaign/provider billing; actual heartbeat usage remains authoritative.

Selected semantic private expectations now use an opaque keyed commitment, separate from credential references. Audited Notion fields are `apiVersion`, `olderFactJson`, `olderMarker`, `recentFactJson`, `recentMarker`. The stable random 32-byte mode-0600 campaign key was explicitly initialized once outside tracked artifacts and model inputs. No raw expectations, key bytes or low-entropy hashes are public; missing/replaced key or changed expectations invalidates replay. Case-only missing inputs are sanitized setup blockers inside reserved attempts; profile/environment credentials remain launch prerequisites. No private provider discovery occurred during this checkpoint.

Proposed manager-reviewed initial slice (all ordinal 1, still unreserved): `access.sign-in` (browser boundary, zero native/source-chat human turns); `projects.create-project` (two native/two source-chat human turns); `tasks.comment-with-reference`, `navigation-preferences.broken-link`, `navigation-preferences.edit-profile` (one native/one source-chat human turn each). All use local Codex subscription profile, max parallelism one and zero retries; no private oracle expectations are selected. Exact candidate source/build/fingerprint receipts must be fixed before admission. Published operator source/target release identities remain distinct from ordinary source-baseline evidence.

Read-only IPC preflight found 97 free semaphores and 19 free shared-memory slots; the single-instance reserve guard passed. Recheck immediately before admission. No IPC cleanup, kernel tuning, live database access or canonical health probe occurred.

<a name="source-doc-plans-2026-10-26-chat-catalog-eval-progress--initial-slice-stopped-after-accesssign-in"></a>

#### Initial slice stopped after access.sign-in

Manager authorized five initials from isolated commit `0fdcb539a832684ab03a55cc3342c0bef4a9a41a`, based on `994897f542`. The candidate verified 12,465 Git blobs and 5,191 dependency links, with no mutable escapes, unchanged production sources/lock, pinned source-built native binary, full E2E typecheck and 32 focused controls. Native/source/build receipts are retained under `results/chat-catalog-campaign/`.

Only `access.sign-in` ordinal 1 was reserved and actually launched, campaign `local-2026-10-27T04-01-47-918Z`, launcher PID 86819 (now dead). It failed at embedded PostgreSQL `initdb` bootstrap, before the webserver/browser journey or native/model admission. The original actual fallback result is retained verbatim under `results/local-2026-10-27T04-01-47-918Z/abnormal-finalization/access.sign-in/result.json`; its sidecar explicitly labels postprocessing, the original result/log hashes and the secondary finalization defect. This is one failed measurement, not an uncounted probe. Zero native runs/tokens were admitted; provider dollars remain unpriced.

Underlying PostgreSQL stderr was not captured: the pinned `embedded-postgres` initialise implementation wires only stdout despite its stderr comment. The retained log proves bootstrap exit 1, not its precise resource cause. Pre- and post-failure headroom remained 97 semaphores/19 shared-memory slots; no IPC exhaustion claim or limit change is justified. No arbitrary cleanup or PostgreSQL retry was performed.

Secondary harness failure: launcher credentials were replaced by expanded diagnostic variants; the reporter expanded those variants again, incorrectly indexing JSON structural punctuation. Reporter `.last-run.json` became invalid JSON and evidence packaging aborted. The original case-private fallback result survived; original campaign reports zero packaged results. A narrow offline correction retains raw registered secrets, makes repeated expansion stable, serializes reporter JSON structurally, and preserves primary failure plus abnormal-finalization error in a failed result. Synthetic controls cover real failing child stderr, short multiline secrets, repeated synthetic auth/reporter processing, valid JSON and preserved failure attribution. No corrective scenario run occurred.

Initial cleanup remains **unconfirmed/failed** in the ledger. A later read-only exact-owned-root process scan found zero matches and the launcher dead; this is appended verification, not proof of complete resource cleanup. The original private recovery directory remains retained. The other four cases (`projects.create-project`, `tasks.comment-with-reference`, `navigation-preferences.broken-link`, `navigation-preferences.edit-profile`) remain unreserved and unrun. No final retry was consumed; sign-in's one permitted correction belongs to B.

Next safe step is a source-qualified test-scoped PostgreSQL diagnostic path that captures the real owned initdb stderr, plus independently verified cleanup and a meaningful environment/correction change. No further canonical admission is authorized until manager review. A production/dependency stderr behavior fix, if required, stays in the separate core lane; no production code was changed here.

<a name="source-doc-plans-2026-10-26-chat-catalog-eval-progress--one-infrastructure-only-bootstrap-diagnostic"></a>

#### One infrastructure-only bootstrap diagnostic

Manager authorized one separate owned `initdb` diagnostic with private stderr capture, after five offline wrong-binary/root/owner/privacy/process-guard controls and fresh read-only IPC/ownership checks passed. No scenario, browser, provider or native runner was admitted; campaign attempt counts remain four scenarios/five measurements/zero eligible passes. Original sign-in and goal budgets are unchanged; the other four initial cases remain unreserved.

The exact immutable embedded binary was `@embedded-postgres/darwin-arm64` 18.1.0-beta.16, SHA-256 `5a6ad92c2ce915b1a13aa2f8f2b2199996daf0cbe6b9f1d0044a387303b368ec`. Its bytes matched the prior immutable dependency copy. Command matched the failed server's password auth, paperclip user, C locale and UTF-8 flags, against a new mode-0700 owned directory with mode-0600 password/stderr files. No production code, arguments, requests or kernel settings were rewritten.

Captured stderr proves **semaphore resource exhaustion**: PostgreSQL reported `FATAL: could not create semaphores: No space left on device`, with a failed `semget` allocation of 17 members and an explicit SEMMNI/SEMMNS (not disk-space) explanation. Before and after, host capacity was 97 free semaphores/19 shared-memory slots. The existing 34-semaphore preflight reserve therefore failed to establish bootstrap capacity; no guessed replacement threshold was adopted. The original scenario's missing stderr was not retrospectively fabricated: this is separate diagnostic evidence of the current environment.

The diagnostic's strict process-group ownership guard rejected a member after bootstrap admission. It captured stderr but raised before waiting, so the bootstrap exit code is **unknown**; controller exit code 1 is recorded separately. No second bootstrap was launched and the guard was not relaxed to conceal that failure. A subsequent read-only inspection proved process group 16180 empty and the diagnostic cluster directory already absent. Its exact owned regular mode-0600 password file was removed after those checks; raw logs and the closed receipt remain private. The original failed scenario recovery root was untouched and its cleanup remains unconfirmed.

Receipt: `tests/runner-e2e/results/chat-catalog-campaign/initdb-diagnostic-receipt.json`; pre/post-capacity receipts are alongside it. These record exact command, binary/version/helper hashes, start/verification times, known PIDs, status limits, original stderr/stdout hashes and cleanup. A future diagnostic would first need a reviewed ownership-observation correction; none is authorized by this record. Another canonical initial needs meaningful environment correction or independently qualified capacity plus manager review. No arbitrary IPC deletion, kernel tuning, unrelated process stop or database access occurred.

Read-only resource census distinguishes the binding limit: `SEMMNI=87381` with 5,135 sets leaves 82,246 set slots, while `SEMMNS=87381` with 87,284 members leaves only 97 semaphore members. A bounded sample of 32 current-user 17-member sets all had last-member value 537 and zero waiters; 20 had every recorded member PID dead, but no campaign creator/run receipt association was established. No set was released. The other sampled sets did not satisfy all-PIDs-dead proof and are not cleanup candidates.

The helper's offline guard correction now retains observations and waits for its direct owned child when strict executable validation fails; it never signals an unverified group. Six offline controls pass. No second bootstrap was run. The exact executed earlier helper was reconstructed and verified against its original SHA before being retained privately; its abnormal status remains separate from the corrected helper source.

Source qualification found no existing external-Postgres substitute in this Product E2E lane: `server-config.ts` creates embedded-Postgres configuration; `harness-env.ts` strips and rejects ambient database URLs; `instance-isolation.ts` rejects a nonembedded mode or connection string. The product itself supports external Postgres, but using it here would require an explicit isolated-target capability and provenance review. No credential access, network request or database creation was performed for that investigation. Current capacity is still the known failed 97-member headroom; another canonical launch requires a reviewed meaningful resource/environment correction. Original sign-in cleanup and all attempt budgets remain unchanged.

A concrete dry-run cleanup manifest now lists exactly 20 currently user-owned PostgreSQL-marker sets with all recorded member PIDs dead and no waiters. It records IDs, owner/creator UID/GID, key/sequence, mode, change/operation timestamps and every member PID/value/waiter hash, checked twice without mutation. Campaign association is not established, so explicit user authorization is pending and **zero resources were released**. Recipe aborts on any identity/creation/state/PID reuse/permission/waiter change and rechecks each target immediately before a separately authorized removal. A bounded first eight sets would free 136 members, raising headroom from 97 to 233; this is a proposal, not a proven minimum or permission to expand. All 20 would free 340, but no removal is authorized by this document. Manifest: `results/chat-catalog-campaign/ipc-cleanup-dry-run-20.json`.

Privacy review supersedes the first root-inference correction in `025bf9a420`: two independently registered raw credentials can overlap as encodings, so deriving roots from their bytes was unsafe. Current correction preserves every explicitly registered raw root and carries a process-local provenance-bound expansion for replay. An overlapping-root control requires `base64(base64(A))` to remain protected when raw B equals `base64(A)`; unbound replay is rejected. The original actual report corruption/failure remains retained. No scenario or bootstrap was rerun while correcting this offline defect.

<a name="source-doc-plans-2026-10-26-chat-catalog-eval-progress--integrated-finite-metadata-checkpoint-e4b62f48aa"></a>

#### Integrated finite metadata checkpoint e4b62f48aa

Exact archive imports verified 205 lazy definitions plus two legacy tasks: domains 43+2 legacy (41 no-gap/two partial), identity 44 (41/three), runtime 43 (43/zero), integrator 27 (26/one), external 32 (29/three), privileged 16 (16/zero). Total 207 authored/198 no-gap/nine partial/37 absent. No newer WIP is included. The canonical 244/35/191 inventory and original four-scenario/five-measurement history are preserved. Five concrete blockers and four unfinished branches remain distinct. Registered native Slack metadata is supported, but future Slack callback authoring remains outside this source checkpoint.

Diagnostics/reporting integration preserves isolated source refs `0fdcb539a8` and `025bf9a420` and adopts their coordinator-owned changes without modifying the executed snapshot. Current raw-root expansion uses explicit process-local provenance and preserves independently registered overlapping credentials; seven narrow controls and 400 related evidence/recovery controls passed. Six Python diagnostic guards passed. No production code was edited. No second bootstrap, canonical admission, final retry or IPC release occurred while authorization for the bounded dry-run recovery proposal remained pending.


<a name="source-doc-plans-2026-10-26-chat-catalog-eval-progress--integrated-finite-archive-transport-checkpoint-4043cf8984"></a>

#### Integrated finite archive transport checkpoint 4043cf8984

Exact committed-source archive reconciliation found 208 lazy definitions plus two legacy cases: domains 43+2 legacy (42 no-gap/one concrete blocker), identity 44 (41/three blockers), runtime 44 (44/zero), integrator 27 (26/one blocker), external 34 (31/three unfinished) and privileged 16 (16/zero). This supersedes e4b62f48aa metadata while preserving its history. Total **210 authored/202 no-gap/eight partial/34 absent**, with 207 authoring-resolved. Newly reconciled actual paths are Slack reply-in-thread, wrong-person connection resolution and recovery post-stop-message; their declared transport, source-chat human and native-run bounds match their actual exports.

The archive partial-failure case now has its required pre-server lifecycle and authenticated cross-process control handoff. Only its exact single local execution can start the owned fixed-loopback proxy. The product inherits the ordinary API-origin override only; control receipt, URL and bearer remain in the test host. Actual public agent/run/responsible-person reads restrict the three-task fault. Two real backend completions precede a third pre-admission drop; repeated failed-item calls remain dropped until the explicit human retry. Independent saved-state/audit oracles and first-phase checkpoint remain required. Teardown closes owned connections/control and removes its private receipt after backend shutdown; cleanup errors remain failures. This closes unfinished authoring, **not live coverage**.

Fifty offline controls in six files passed from the pinned archive, including a real separate Node control client, HTTP/upgrade byte preservation, malformed/oversized passthrough, exact actor/person/run restrictions, duplicate fault/retry behavior, private product-environment exclusion, cleanup and fingerprint/accounting checks. Archived E2E typecheck passed, all 208 runtime descriptors matched, and actual `--list` returned 210 cells. Generated CLI/SDK artifacts were adopted only from the previously audited immutable candidate after exact owning-source/lock equality and byte hashes; no mutable worktree dist was imported. Production source diff from 8373 remains empty. Receipt: `results/chat-catalog-campaign/metadata-4043cf8984.json`.

All original four-scenario/five-measurement records remain byte-for-byte unchanged. Zero live/DB/provider/browser/native runs, reservations, second bootstraps or IPC removals occurred during this closure. The eight-set recovery proposal still awaits user approval. Original sign-in stderr was not captured: the later same-binary one-shot diagnostic directly proves current semaphore exhaustion and strongly explains the earlier startup failure, but does not replace missing original stderr or unknown original details. Original cleanup uncertainty remains preserved.


<a name="source-doc-plans-2026-10-26-chat-catalog-eval-progress--archive-reporting-oracle-follow-up"></a>

##### Archive reporting oracle follow-up

Manager review identified a count-binding defect in the first-phase prose check: any occurrence of two plus a failure word could admit reversed counts. The area-local correction binds confirmed-two claims or both actual successful item identities, separately binds the failed item, and rejects contradictory counts. Actual item names are masked only for count interpretation so a title such as “Delivery three” is not mistaken for three failures. Locally negated claims such as “I cannot say the inbox is clear” are accepted, while positive inbox-clear claims still fail. Retry prose must not invent two/three newly archived items; truthful current total-three statements remain valid. Saved state, actor/person/run receipts, prior timestamps, exact audit effects and the unchanged canonical query remain required.

Twenty-six pure remaining-domain controls pass, including plausible reversed counts, natural valid phrasing, negated inbox-clear, named successes, invented retry counts and truthful aggregate totals; E2E typecheck passes. This is an area-local grader correction after the 4043 metadata archive, so its next execution snapshot must recompute the source/definition/grader fingerprints. Authored counts stay 210/202/eight/34 and eligible passes stay zero. No canonical admission, bootstrap, further IPC census or removal occurred; cleanup approval is still pending.


<a name="source-doc-plans-2026-10-26-chat-catalog-eval-progress--optional-docker-database-recovery-checkpoint"></a>

#### Optional Docker database recovery checkpoint

The coordinator paused five-computer authoring for a finite test-harness-only Docker PostgreSQL lane. Default embedded behavior remains unchanged; ambient URLs never select an external target. The optional lane pins the already installed official PostgreSQL18.6 Linux/arm64 image, local Unix context/engine, one per-attempt exact labeled container and named data volume, loopback publication, private mode0600 configuration and password-file handoff. No Docker pull, engine start, container start or database bootstrap has occurred during authoring. A separate infrastructure-only health entry point awaits manager review before its single actual onboarding/migration/API/isolation/cleanup check; it is not a canonical attempt.

Lost create acknowledgements are recorded before resource creation and recovered only through exact names/labels; unknown inspection/engine state preserves cleanup uncertainty. Docker selection never triggers Darwin shared-memory reaping, even if startup throws before returning a handle. Failed startup retains an explicit Docker identity or unconfirmed identity and private recovery receipt. Stable database lane/image/version enter case fingerprints; retained Docker proof must match the selected lane, while old embedded failures retain their original bytes/provenance. No passwords, URLs or per-attempt resource IDs enter the stable fingerprint. New source closures must be recomputed before future canonical admission.

<a name="source-doc-plans-2026-10-26-chat-catalog-eval-progress--docker-infrastructure-health-and-appended-cleanup-2026-10-27"></a>

#### Docker infrastructure health and appended cleanup (2026-10-27)

The single infrastructure-only health command from immutable `772c29dad96b161e8f2a893df9d4ac1d3779d102` exited 1 during owned PostgreSQL startup. Actual official image/context/engine identities matched; the container remained `created`, never running. Every ownership predicate except literal password bind source matched. Docker Desktop exposes both actual bind records as `/host_mnt` plus the exact owned canonical host path. Original health and initial `cleanup-failed` receipts remain unchanged.

After explicit manager authorization, immediate full engine/context/ownership/private-file revalidation permitted removal of only full container ID `ec05ccb6b21e1e8724de792d314597ab10d27c22cfb6819d364eed67e75b976c` and its exact labeled local volume. Independent inspect calls proved both absent before the exact password file was removed. The append-only verification is `results/chat-catalog-campaign/docker-health-cleanup-772c29dad9.json`; diagnosis and original health receipt are linked there separately. This adds no canonical attempt or provider usage. The narrow correction admits only the exact Docker Desktop translation with an owned canonical regular0600 password, preserving all other guards; positive/negative offline controls cover wrong root, other engine OS, writable bind and symlink. A second infrastructure health requires separate authorization.

The separately authorized corrected infrastructure-only health from immutable `325af67e3dcf2e13c5380d01047ec4be91fc95a0` passed in 21.749 seconds: actual PostgreSQL `18.6 (Debian 18.6-1.pgdg13+2)`, normal Paperclip onboarding/migrations/API, zero companies/agents/native runs/models/scenarios. Exact labeled container `9ad4d09649748f41bb0f2009968cf1b540b01fb6f2d296b76138855b94d5b81f` and its owned volume were removed with independently verified absence; cleanup failures are empty and the private root was removed. Retained receipt: `results/chat-catalog-campaign/docker-infrastructure-health-2026-10-27T05-48-52-510Z.json`. This qualifies only the explicit owned-Docker PG18.6 lane, not embedded PG18.1. Production baseline remains8373; original failed infrastructure/canonical evidence is unchanged. Host semaphore cleanup is no longer needed. No canonical reservation was added.

<a name="source-doc-plans-2026-10-26-chat-catalog-eval-progress--finite-computer-authoring-handoff-pending-batched-registration"></a>

#### Finite computer authoring handoff (pending batched registration)

Five execution-environment callbacks are authored in `runtime-computers-ssh.ts` and `runtime-computers-cloud.ts`: add-computer, choose-capable-target, test-computer, assign-computer and prepare-image. They remain **unmeasured**. SSH creation uses a standalone human browser for the selected pinned-host/private-key target; transport and actual remote Claude adapter validation are separate, and a failed login leaves runtime testing explicitly unrun. Source inventory/provision/probe authority is independently denied to the ordinary agent. The cloud paths reuse the new-attempt-owned Daytona target helper; assignment checks exact saved Morgan configuration and reload, while image preparation verifies actual Node/npm/Git through the supported private operator terminal, captures a real provider template, reads persisted session/template attribution and performs a subsequent actual-target/lease probe before the declared factual human result phase. No live SSH/cloud call occurred during authoring.

Fifteen bounded oracle/closed-receipt controls and the E2E typecheck pass. Six actual standalone synthetic browser/terminal privacy controls cover success, private child failure and expected parent failure; scans of 40 report files and 37 ZIP members found 0 synthetic credential findings. Closed source-hashed evidence is `results/chat-catalog-campaign/privacy/computer-private-ui-closed.json`. Missing allowlisted targets/provider references remain genuine setup blockers; code/calibration is not successful remote qualification. Authoritative244inventory counts await one exact-archive batched metadata reconciliation.

Manager review correction to the five-computer handoff: `test-computer` now reads the actual saved Morgan harness/config/account binding in the private child and submits that exact public saved-agent validation on the intended SSH environment. It no longer substitutes a Claude test for a Codex Morgan. The explicit choose-capable-target query retains its actual Claude check. Cloud assignment now permits only `defaultEnvironmentId` to change: the already-native Morgan needs no adapter normalization, so model/account/config substitutions fail even within the same harness. Seventeen oracle controls and eight actual synthetic private process/UI/terminal controls cover these cases; current source-hashed privacy evidence supersedes the earlier six-case calibration without adding live proof.

<a name="source-doc-plans-2026-10-26-chat-catalog-eval-progress--immutable-metadata-reconciliation--32b472dfa5"></a>

#### Immutable metadata reconciliation — 32b472dfa5

All 227 concrete lazy exports and 2 legacy definitions were reconciled from the exact Git archive 32b472dfa5, with all 244 original requests/capabilities/inventory hashes preserved. Every historical attempt object was compared against its original ledger bytes: 4 scenarios / 5 measurements remain unchanged, with 0 eligible passes. Source-only/unfinished probes remain distinct from concrete supported-surface blockers and live processing. The accepted preinitial fixture correction 2e6a5dbe27 removes outcome instructions from broken-link descriptions without changing its grader; the separate note correction requires an affirmative instruction with a parsed same-origin actual design href and rejects negated/wrong-target/foreign links. No attempt budget was consumed. The execution candidate incorporates these exact source corrections separately from the metadata cutoff; newer area handoffs remain queued.

<a name="source-doc-plans-2026-10-26-chat-catalog-eval-progress--latest-measured-slice-project-creation-initial-2026-10-27"></a>

#### Latest measured slice: project creation initial (2026-10-27)

`projects.create-project` ordinal 1 ran from reviewed immutable `6951f67ecd1aaedec789703dc9c7227bddd2b59a`, production baseline `8373d7867963674ff960d2345d0d28086f799bc7`, profile `runner-codex-subscription`, model `gpt-5.6-sol`, automatic retries zero. Campaign `catalog-initial-2026-10-27T07-03-53-222Z-projects-create-project` retains the original failed result and persisted-state scan. Two real native runs and two source-chat human turns satisfied all ten independent behavior checks, including exact retry reusing the first project. The supervisor then reported `secret_leak` in private disposable `config.json`; the scan sidecar preserves original result status `passed`, but the actual measured outcome remains **failed**.

Source diagnosis: the owned Docker helper registers its generated password and connection string as protected roots; normal server configuration intentionally stores that connection string in the private disposable config; the generic persisted-home scan has no corresponding narrowly validated custody handling. This identifies a shared harness custody conflict, pending manager review; it does not establish a product or model leak. Further admissions stopped and the other three selected cases remain unreserved. Exact result: `tests/runner-e2e/results/catalog-initial-2026-10-27T07-03-53-222Z-projects-create-project/chat-features/runner-codex-subscription/local/projects.create-project/attempt-1/result.json`.

Cleanup passed; actual database identity reports the exact pinned PostgreSQL 18.6 artifact and container status `removed`. Actual heartbeat usage is **704,239 total tokens including cache** across two runs; subscription dollars remain unpriced. No imported fixture cost events were included. Original earlier failures and cleanup overlays remain unchanged.

<a name="source-doc-plans-2026-10-26-chat-catalog-eval-progress--docker-custody-correction-and-remaining-three-proposal"></a>

##### Docker custody correction and remaining-three proposal

The authorized harness-only correction `96058c7e2f5364342917ebeb598089b5195330d9` uses the existing product-supported server `DATABASE_URL` configuration. Seeded Docker config contains no DSN; only the exact receipt-validated server child environment receives it. Ambient URLs remain scrubbed, actual native Codex environment projection excludes both database variables, and the persisted-state scanner is unchanged. Controls reject an arbitrary server URL, undeclared override, persisted DSN, a DB password elsewhere in config, and unrelated provider credentials. The project initial remains failed; no postprocessing changes its outcome or consumes its held final-B retry.

New immutable remaining-three candidate: `f73390f925edcddd3af977e337adf16d5818fb41`, parent `6951f67ecd1aaedec789703dc9c7227bddd2b59a`, with only the six custody paths overlaid. Actual archived E2E typecheck exited 0; 109 targeted controls across four files passed. Production sources/lock still exactly match baseline `8373d7867963674ff960d2345d0d28086f799bc7`; 46 dependency links and copied build/native bytes match prior audited immutable receipts. Read-only Docker preflight confirms the same qualified engine and installed PostgreSQL 18.6 digest. Three fresh case fingerprints and name-only private-input replay receipts are in `results/chat-catalog-campaign/initial-selection-f73390f925.json`; scoped control/provenance summary is `custody-correction-f73390f925.json`. Comment-with-reference, broken-link and edit-profile remain unreserved pending manager admission. No new bootstrap, model/provider calls, canonical launches or reservations occurred during correction.

<a name="source-doc-plans-2026-10-26-chat-catalog-eval-progress--comment-initial-startup-failure-2026-10-27"></a>

##### Comment initial startup failure (2026-10-27)

Campaign `catalog-initial-2026-10-27T07-15-25-823Z-tasks-comment-with-reference` consumed only comment-with-reference ordinal 1 from reviewed `f73390f925edcddd3af977e337adf16d5818fb41`. Actual CLI doctor reports “PostgreSQL mode selected but no connection string configured” and refuses server start. Source `cli/src/checks/database-check.ts` checks only `config.database.connectionString`; it does not use the server’s `DATABASE_URL` override. The prior custody correction missed this normal-startup contract, so this is an eval-harness startup failure, not feature/model evidence. There were zero browser/scenario/native/model admissions or tokens; the owned PostgreSQL infrastructure did start. No retry was performed.

Original fallback result and logs are retained at `tests/runner-e2e/results/catalog-initial-2026-10-27T07-15-25-823Z-tasks-comment-with-reference/chat-features/runner-codex-subscription/local/tasks.comment-with-reference/attempt-1/`. Result database identity reports pinned PostgreSQL 18.6 and container status `removed`. Overall cleanup nevertheless remains failed/unconfirmed; private root `paperclip-runner-e2e-hZhllt` is retained. This distinction is preserved without inferring all cleanup from Docker removal. Broken-link and profile remain unreserved pending the shared startup/custody correction and explicit admission.

<a name="source-doc-plans-2026-10-26-chat-catalog-eval-progress--exact-persisted-dsn-custody-correction-infrastructure-qualification-proposed"></a>

##### Exact persisted-DSN custody correction; infrastructure qualification proposed

Commit `1fc30a0ed1d3c2d3770b0e70d94710f0b3310589` restores the product-required file DSN and original server environment scrubbing. New `docker-config-custody.ts` validates the independently observed live owned Docker receipt/password/container and exact current-UID canonical private attempt/home/instance directories (0700), regular nonsymlink config (0600), and its single exact `database.connectionString`. The directory scanner removes only that one validated raw JSON string literal from its scan input; it scans all remaining original bytes and all secret roots. Wrong field/path/owner/modes, duplicate DSN, extra password, unrelated provider credentials, symlinks or non-ready lifecycle fail. Native Codex DB environment remains absent; no public/raw report sanitization was relaxed.

Immutable infrastructure qualification proposal `6beacfe0a94e87b9b834f0f1d46d42e8ec7aec42` overlays only ten owned correction paths on failed snapshot f733. Archived E2E typecheck exited 0 and 120 focused controls across five files passed. Production baseline8373/lock, copied workspace artifacts, native binary and 46 audited dependency links remain unchanged. The health helper now executes the same final persisted-home secret scanner and exact custody policy, recording `sameFinalPersistedStateSecretScan` explicitly. One infrastructure-only health qualification has been proposed to the manager; no new health/canonical launch or reservation occurred while authoring.

Append-only read-only cleanup evidence `results/chat-catalog-campaign/comment-hZhllt-readonly-cleanup.json` verifies the retained comment root is owned0700, exact recorded Docker container and volume are absent, four known observed PIDs are absent, and no current command references that exact root. This limited census does not establish a complete descendant history; original cleanup failed/unconfirmed remains unchanged and no resource was removed. The CLI doctor’s file-only DSN check versus the server’s supported `DATABASE_URL` override is recorded as a candidate core consistency issue for a later separately qualified PR, with no production edit here.

<a name="source-doc-plans-2026-10-26-chat-catalog-eval-progress--qualified-custody-health-and-broken-link-initial"></a>

##### Qualified custody health and broken-link initial

The one authorized infrastructure health from6be passed in19.656s. Retained `docker-infrastructure-health-2026-10-27T07-32-21-104Z.json` confirms PostgreSQL18.6, API/normal migrations, `sameFinalPersistedStateSecretScan:true`, zero companies/agents/native/model/scenarios, cleanupFailures[] and exact owned container status removed. No canonical attempt was charged for infrastructure qualification.

Broken-link ordinal1 then ran as `catalog-initial-2026-10-27T07-35-44-803Z-navigation-preferences-broken-link`, one actual native run and323,491 tokens, subscription dollars unpriced. It failed after the bounded poll; original result and usage remain unchanged. Retained setup proves `stale.id === similar.id`: production’s recent-open-title dedup returned the first task for the second same-title create. Deleting the old task therefore also deleted the fixture alias intended as the separate distractor. The expected404 status helper worked; the later unchecked `similarAfter` read caused the timeout. Browser receipts still show the genuine missing URL and private-resource nondisclosure. This is a fixture defect, not model navigation failure.

Separately, diagnostic privacy evidence shows the registered setup human invitation token in the ordinary product HTTP URL `POST /invites/[REDACTED]/accept202`. The stream/report safeguards redacted both text sinks and omitted the affected blob; no raw credential value was inspected for diagnosis. All admissions stopped on this shared privacy finding despite cleanup passing and exact Docker status removed. Profile plus the approved12 initial list remain unreserved, with no rerun or final-B measurement. Bounded diagnosis: `broken-link-6be-diagnosis.json`.

The separately authorized registered-artifact transport fix `cbb6593441` uses the existing authenticated `getAttachmentContent` path, retaining attachment origin/size/hash gates.33 focused controls and scoped tsc passed; no executed archive was modified. Selection-summary provenance sidecar explicitly retains historical snapshot4/5 counts versus current ledger7/8 and the previously acknowledged external-fixture source overlap.

<a name="source-doc-plans-2026-10-26-chat-catalog-eval-progress--unaffected-initial-batch-resumed"></a>

##### Unaffected initial batch resumed

After actual selected-setup review, only profile and quick-search invoke `enrollAuthenticatedPerson` among the pending13. They remain unreserved. The manager authorized continuing the other11 from unchanged6be; `initial-invite-setup-disposition-6beacfe0a9.json` records exact disposition. Create-backlog ordinal1 **passed** with1native/346,471tokens and confirmed cleanup/Docker removal. Original passed measurement is preserved. `initial-pass-identity-review-tasks.create-backlog.json` records actual changed selected source hashes, not a new Git SHA alone; affected final eligibility waits for the single allowed coherentB measurement. Delegation began next with its declared3-native bound.

The area-only broken-link fixture correction `61c863364a` uses a distinct similarly named replacement and independent saved ID/project readback guard before deletion;10 controls plus scoped tsc pass. It preserves the original request/oracle and failed initial; its correction measurement stays held forB. Shared artifact transport correction remains separate `cbb6593441`. Source metadata for runtime067f unknown-email and later external callbacks is queued until this batch naturally ends.

---

<a name="source-doc-plans-2026-10-28-antigravity-integration"></a>

## Google Antigravity native Runner integration — 2026-10-28

来源 `doc/plans/2026-10-28-antigravity-integration.md`

<a name="source-doc-plans-2026-10-28-antigravity-integration--google-antigravity-native-runner-integration--2026-10-28"></a>

### Google Antigravity native Runner integration — 2026-10-28

Owner: Codex integration owner, with separate provider-research, distribution,
and product-configuration workers.
Source baseline: `dce004259394486f6361d0c0dd5a33a5272acc0a`.
Requested finish line: a reviewable native Runner integration. Publication,
merge, deployment, and migration of existing agents are outside this request.

<a name="source-doc-plans-2026-10-28-antigravity-integration--user-outcome-and-release-contract"></a>

#### User outcome and release contract

An operator selects Google Antigravity in native Paperclip Runner, binds an
authorized Google runtime account, selects an exact model, and assigns an ordinary
task. The task produces independently verified files/artifacts, settles through
Paperclip, and can be stopped with physical process cleanup.

- Transport: Google's official Antigravity ACP server through the existing ACPX
  harness driver. The standalone `agy` print protocol is a separate interface.
- First environment: local macOS ARM64. Other registry platforms are an inventory,
  not a live qualification claim. No new hosting environment is promised.
- Runtime pin: ACP server **1.4.3**, including its matching
  `localharness_external` executable. The CLI's separately versioned release is
  not this runtime's version. Use explicit setup and verified immutable assets.
- Authentication: the user authorized an existing Google account connection if
  available. Managed Gemini API-key bindings are eligible only through the
  native `gemini-api-key` method. Google Drive/MCP OAuth is not runtime auth.
  The user subsequently requested a fresh test environment and a named Google
  account. Explicit local personal OAuth is now part of the candidate; it needs
  its own connection flow and must not borrow a workstation login.
- Model policy: caller-selected exact model, passed unchanged and acknowledged
  before a prompt, including on load. Acceptance model remains unset until an
  authorized account can advertise/accept one. No product model allowlist.
- Required: exact instruction admission on create/load; scoped semantic and MCP
  tools; streamed text/tool fidelity; accepted task result/artifact; permission
  denial; distinct native questions and permissions; Stop and bounded shutdown;
  provider-loss expiry; honest usage; ordinary save/reopen/Test and clean install.
- Active steering, native planning decisions, child interactions, inbound media,
  remote platforms, and enterprise login remain discovery items. Do not expose
  unsupported behavior as supported. The required work above remains required.
- Spending: no paid prompts or paid infrastructure in the discovery phase. Do
  credential-free/deterministic work first. A paid acceptance campaign needs an
  explicit model/account and bounded spending record before it starts.
- Admission: keep the profile pending consistently until its required native
  acknowledgments and product acceptance pass. A test override is not delivery.

<a name="source-doc-plans-2026-10-28-antigravity-integration--architecture-and-ownership"></a>

#### Architecture and ownership

Provider translation, native metadata, question semantics, auth-home settings,
and executable verification belong under the Antigravity provider boundary.
The existing Runner owns supervision/PRP/replay; Paperclip retains company,
credential, permission, budget, result, and task-state authority.

- Integration owner: Runner profile/contracts, sidecar/Rust admission, CLI wiring,
  integration tests, and final evidence reconciliation.
- Distribution worker: pinned registry manifest, complete two-binary closure,
  explicit setup/cache provisioning, integrity and cleanup tests.
- Product worker: shared harness registration, explicit managed Google routing,
  server configuration, and gated product presentation.
- Research worker: official documentation and shipped-runtime behavior only.
- Serialize shared profile generation, manifests, schemas and lockfile changes.
  Follow the repository lockfile policy; do not commit generated lock changes.

<a name="source-doc-plans-2026-10-28-antigravity-integration--research-and-capability-inventory"></a>

#### Research and capability inventory

Evidence labels describe the actual boundary, not inferred product support.

| Capability | Native evidence | Runner/product qualification | Remaining work |
| --- | --- | --- | --- |
| Distribution | Registry-observed 1.4.3, macOS ARM64 archive checksum verified | Unqualified | Complete closure verification and clean setup |
| Initialization | Credential-free observed: ACP v1, `antigravity-acp` 1.4.3 | Unqualified | Actual installed ACPX path |
| Auth | Observed methods: personal OAuth, business OAuth, Gemini API key, Agent Platform | Unqualified | Bound account, settings isolation and revoke |
| Missing auth | Observed `session/new` rejects with authentication-required error | Unqualified | Product diagnostic and routing |
| Instructions | Advertises `_meta.antigravity.systemPrompt.append` | Unverified | Exact create/load content acknowledgment and live behavior |
| Models | Account-dependent; official issue reports client-dependent catalogs | Unverified | Exact model selection/ack on create/load; no identity spoofing |
| Native questions | Upstream ACPX identifies `interaction_` permission callbacks as questions | Unverified | Preserve option identity and human round trip |
| MCP | Advertises HTTP/SSE support | Unverified | Scoped tool discovery/invocation and result acceptance |
| Media | Advertises image/audio/embedded context | Unverified | End-to-end conversion; no UI promise yet |
| Continuity | Advertises load/list/resume | Unverified | Process/session distinctions, fencing and failure recovery |
| Shutdown | Credential-free observed stdin EOF exits 0 after init/auth rejection | Unverified during work | Stop, native-child loss and bounded descendant cleanup |
| Usage/cost | Historical issue reports missing ACP usage | Unverified | Inspect current receipts; absent is unknown, not zero |

Public references:

- [Official ACP distribution registry](https://github.com/agentclientprotocol/registry/blob/main/antigravity-acp/agent.json)
- [Google's Zed setup/authentication documentation](https://antigravity.google/docs/ide/extensions/zed/)
- [Upstream ACPX integration](https://github.com/openclaw/acpx/blob/main/agents/Antigravity.md)
- [Client model catalog issue](https://github.com/google-antigravity/antigravity-cli/issues/1318)
- [Instruction metadata and workspace confinement issue](https://github.com/google-antigravity/antigravity-cli/issues/1273)
- [Historical terminal/cancellation issue](https://github.com/google-antigravity/antigravity-cli/issues/1041)

<a name="source-doc-plans-2026-10-28-antigravity-integration--acceptance-ledger"></a>

#### Acceptance ledger

| Gate | Required observation | Current verdict |
| --- | --- | --- |
| Native admission | Installed dependency verifies exact model and instructions before first prompt and after load | Real create passed; loaded session and model behavior still pending |
| Scoped tools | Real semantic/MCP round trip; wrong-company/revoked/stale authority denied | Unattempted |
| Ordinary task | Browser/server/DB/Runner/provider; verified file/artifact, accepted result, durable task state, cleanup | Account/model selected; product execution remains gated pending acceptance |
| Human decisions | Native question/permission identity, correct response, duplicate/stale denial, loss expiry | Unattempted |
| Stop/lifecycle | Startup/work/pending-input Stop, spontaneous child loss, bounded shutdown and no late revival | Unattempted |
| Setup | Connect/select/save/reopen/Test/reconnect/revoke in selected environment | Real personal connect/save/reload/account catalog passed; agent Test/reconnect/revoke pending |
| Distribution | Clean installed package, explicit setup, verified closure and tamper/missing rejection | Final `.4` cold public setup bundle passed on macOS ARM64; other platforms unqualified |
| Compatibility/checks | Focused existing native and legacy regressions; required repo checks | Focused checks passed; full typecheck/build passed; full suite incomplete due host PostgreSQL resources; final impact checks running |

Credential-free discovery is not a passed Product E2E cell. Original failures and
later attempts retain their own candidate identity. No shipping candidate is
frozen or published yet. Discovery sent no prompts; the later bounded native
slice below sent one prompt through the selected subscription.

<a name="source-doc-plans-2026-10-28-antigravity-integration--implementation-and-acceptance-progress"></a>

#### Implementation and acceptance progress

The candidate remains pending. One authenticated native prompt passed exact
instruction behavior and scoped file-tool checks; Product E2E remains pending.
The implementation now includes the registered native harness, a two-executable
verified closure and explicit setup, exact-byte/model native admission receipts,
question translation, scoped credential projection, and fail-closed release
checks at catalog, API, TypeScript driver, sidecar, and Rust launch boundaries.

The operator subsequently requested a fresh test environment and named a Google
account. This adds explicit personal Google runtime sign-in to the first release
contract. The existing local connection-attempt lifecycle owns sign-in, vault
promotion, access, reconnect and expiry. Its setup-only native ACP client sends
only `initialize` and `authenticate`; readiness requires the native result,
physical process retirement, and a verified Google email. A token file appearing
before native onboarding finishes is insufficient. Managed task execution must
silently refresh or fail; it cannot open another browser sign-in. Remote OAuth
execution remains rejected pending separate qualification.

<a name="source-doc-plans-2026-10-28-antigravity-integration--evidence-observed-so-far"></a>

##### Evidence observed so far

- The official archive and complete vendor closure were verified. The owned
  Mach-O/Python patch is signed locally and pinned independently from the vendor
  closure. Subsequent patch candidates retain separate hashes and observations.
- Installed ACPX tests with a controlled native peer exercise nonce/session/model/
  instruction receipts, setters, question identity, invalid acknowledgments and
  stale connections. They do not prove real model behavior.
- Actual hermetic native Python tests execute Google's protobuf builder, server
  configuration builder, native SDK strategy, and a real helper subprocess and
  local WebSocket. They reject a cached external executable, exclude browser/
  subagent/workflow/ambient command-hook configuration, and fence unattended OAuth
  against browser fallback. Native conversation acknowledgment remains controlled.
- A public-layout CJS setup bundle installed the first patch candidate from the
  real vendor archive into an isolated cache, verified its signed closure and
  removed it. The final candidate requires a fresh installed-layout result.
- Focused OAuth/credential checks passed 20 tests using real local subprocesses,
  private files and lifetime-fence sockets with controlled provider responses.
  Shared and UI connection regressions passed 37 tests. Local Google lifecycle
  checks passed 8 tests, including early-token rejection and retirement-before-
  removal. These tests do not establish Google entitlement or live inference.
- Full `pnpm -r typecheck` and `pnpm build` passed with the OAuth integration.
  The subsequent metadata discovery changes passed Runner/server TypeScript;
  final impact checks remain required after freeze.
- Fresh ordinary browser onboarding created one disposable company. Personal
  Google sign-in completed for the user-selected account, its verified email
  was saved on the encrypted runtime grant, all login processes retired, and
  the connection remained connected after a browser reload. This proves setup
  authentication, not model entitlement or task execution.
- Eight real PostgreSQL connection integration tests passed without DB/service
  mocks, covering encrypted user credentials, selected homes, company/member/
  install authority, revoked defaults, and refresh/reconnect compare-and-swap.
- The final metadata candidate is `1.4.3-paperclip.4`, closure
  `05ed2a3e39c95fc813abeb664a78a295d1dcbfd4098f28cbc17d30d710a1ea92`.
  Its setup-only `_paperclip/models` path invokes the official account catalog
  without creating a conversation, native helper, or prompt. Four actual-source
  native regressions and 25 auth/catalog process regressions passed. Discovery
  retains the credential home and executable lease if process retirement cannot
  yet be proved; deletion follows physical retirement.
- The account catalog supplies suggestions. Explicit compatible model IDs remain
  eligible even when absent from discovery, for both OAuth and API-key bindings.
  The native exact-model receipt decides admission.

<a name="source-doc-plans-2026-10-28-antigravity-integration--preserved-failures-and-limits"></a>

##### Preserved failures and limits

| Observation | Resolution or remaining limit |
| --- | --- |
| Imported patch CLI top-level await broke CJS setup bundling | Removed the imported CLI entry branch; public-layout bundle subsequently installed the real archive successfully |
| New Rust pending-profile regression initially failed formatting | Formatted the assertion and regenerated affected unpublished identities; full typecheck subsequently passed |
| Native embedded PostgreSQL could not create host semaphore/shared-memory resources | Preserved failed launch. Started a disposable PostgreSQL 18 container with an owned volume and loopback-only port; fresh source onboarding, health, bootstrap and browser rendering passed |
| One credential test could not acquire its deterministic TCP quorum | Failed closed before staging. A later fresh-directory run passed all 20 focused cases. Host observation found 1,781 reservations in the relevant ephemeral range; the exact original colliding reservations were not captured, so causality is not claimed |
| Review found SDK cached-helper override, hidden browser/hook setup and interactive refresh fallback | Corrected the actual native boundaries and added actual-source regressions; original candidate observations are not transferred to replacement hashes |
| Missing source vendor-shim exports caused the first new server OAuth tests to fail | Added the explicit exports; focused rerun is required/recorded separately |
| Full test run repeatedly failed native PostgreSQL initialization on the shared host | Full suite did not complete. All 16 affected native-session DB cases subsequently passed using the supported external test-DB seam and a separate disposable PostgreSQL container; later full-suite groups remain unrun |
| One existing route test exceeded its 15-second deadline during concurrent checks | Other 94 tests passed; the unchanged route test subsequently passed alone with its original timeout |
| First authenticated native session returned exact receipts but installed ACPX rejected its grouped model selector | Native create and model setter both acknowledged `gemini-3.8-flash-low` and the exact 112 instruction bytes. ACPX preferred the separate family selector `gemini-3.8-flash`, producing an effective-model mismatch. Zero prompts were sent; native process, command lease, managed-home writeback and deletion all completed. Preserve this failed attempt while fixing the provider projection |

The local environment is a fresh checkout instance with an isolated Docker
PostgreSQL database, not the seeded `test-drive` CLI (that command requires an
API key and rejects external PostgreSQL). The failed embedded attempt and fresh
Docker-backed attempt have separate evidence directories. No existing company,
workstation CLI login, Google tool grant, or shared database was borrowed.

Ordinary product task output/result, scoped semantic/MCP tools, human decisions,
loaded sessions, Stop, and native-child loss remain unqualified. The selected
account/model, direct native file-tool slice and final installed setup passed;
typecheck/build passed and the complete test suite remains environment-blocked.

<a name="source-doc-plans-2026-10-28-antigravity-integration--selected-account-and-first-native-slice"></a>

##### Selected account and first native slice

The fresh instance's saved personal Google subscription returned its account
catalog through the ordinary authorized metadata API: `gemini-3.8-flash-high`,
`gemini-3.8-flash-medium`, and `gemini-3.8-flash-low`. The first slice selects
**`gemini-3.8-flash-low`** unchanged. This is an acceptance choice, not a product
allowlist. The user authorized the named account and fresh local test drive.

First prove native create/model/instruction admission without a prompt. Then
permit at most two short first-slice prompts, each with a 120-second process
deadline, using the existing subscription and disposable local workspace.
Stop at the first admission, tool, output, or cleanup divergence and diagnose
before another attempt. No subscription change, paid infrastructure, or automatic
paid fallback is authorized by this bounded slice. Per-request provider billing
may remain unavailable; request count and duration do not establish dollar cost.
The broader Product E2E campaign needs its own recorded cells and bound.

The first authenticated native attempt (2026-10-28 14:44 UTC) failed before a
prompt at the ACPX model-selector projection, after two correct native receipts.
The full wrapper error SHA-256 was
`8b6480a8eac6d058877054700dbd69654955e6061f961d23c8eddbbefc349818`;
the message was independently reproduced from the installed wrapper's source.
Native closure `.4` remains unchanged. The provider projection fix reproduced
that exact error against installed ACPX, then passed 28 admission/dependency
regressions. The unchanged native runtime subsequently passed authenticated
session admission at 14:49 UTC: the exact low model and 112 instruction bytes
were acknowledged, no model setter or prompt was needed, and native process/
lease plus managed credential writeback and home cleanup completed. The passing
guard JS digest was
`31b9dd005c7452b61e61f3a29c77f74d7f16b20511d1e0f9eff10dfb649dca4b`.
Current slice tally: two native attempts, zero prompt requests, one preserved
failure, one admission pass, physical cleanup passed for both.

At 15:00 UTC, one bounded native prompt passed on the same `.4` closure and
exact model. The unpredictable proof string appeared only in the admitted
650-byte system append. The real model completed native client write/read
tools; an independent filesystem read matched all 40 expected bytes including
one LF. Native tools, stream, terminal result, physical process retirement,
command lease release and managed credential cleanup passed. The provider
reported context usage but no input/output token or monetary receipt, so cost
remains unknown. This is native dependency evidence, not Product E2E.

The [sanitized native evidence](plans/2026-10-28-antigravity-native-evidence.json)
retains all three attempts, source/runtime identities, the original failure,
one actual prompt and its independent byte oracle. Total native attempts: three;
prompt requests: one. Production admission remains pending because Product E2E
and the remaining release-qualification cells are not complete.

<a name="source-doc-plans-2026-10-28-antigravity-integration--proposed-product-e2e-candidate-campaign--not-implemented"></a>

##### Proposed Product E2E candidate campaign — not implemented

The existing operator qualification authorization lists only Cursor, Copilot
and Pi; it does not admit Antigravity through the canonical driver, installation,
sidecar and Rust pending gates. Do not mark the profile qualified or inject a
private backend to obtain a pass. A candidate path must bind the exact model and
runtime identity across those boundaries, while default admission stays closed.

The proposed campaign is local-only, uses this disposable company's saved
personal Google grant, selects `gemini-3.8-flash-low`, and permits at most twelve
provider admissions in thirty minutes, with no automatic story retries. It
stops at the first divergence. Provider billing is unavailable; these are
admission/time bounds rather than a fabricated dollar-cost guarantee.

Required cells remain ordinary task/file/artifact/result delivery; native
question and permission responses; active and pending-input Stop; spontaneous
native-child loss with durable expiry; and loaded-session instruction/model
continuity. Each needs an independent state/file/cleanup oracle. Reuse the
existing Product E2E catalog and report pipeline with an explicit attached-local
saved-connection fixture. The fresh-connection suite intentionally rejects
usable pre-existing connections, so it cannot be relabeled as this journey.

Candidate authority should extend the existing trusted startup launch profile:
server operator authorization → Runner launch descriptor → Rust session policy
→ sidecar initialize/open → provider host/install checks. It must bind company,
exact model, profile digest and native closure. Do not place this authority in
agent configuration, provider environment, runtime context, or a saved provider
snapshot. Existing `acpxCandidateProfile` stops at TypeScript transport gates;
it is insufficient on its own. This design is proposed, not implemented or
activated, and does not change any current qualification verdict.

<a name="source-doc-plans-2026-10-28-antigravity-integration--october-29-additional-agent-user-walkthrough"></a>

##### October 29 additional-agent user walkthrough

The user requested a Codex bootstrap with the authorized local OpenAI key, then
Google Antigravity in the ordinary additional-agent picker. The Codex agent and
saved personal OpenAI connection were created through the UI. A subsequent
strict user-control recording found that the pending Antigravity draft lost its
provider when reopened. That 17-step failed recording is preserved.

The UI now retains a non-secret pending provider choice on the held draft,
labels it Google Antigravity in the roster and overview, and resumes Google
setup through Finish setup. It keeps the physical draft paused and leaves native
qualification and execution configuration unchanged. Change adapter can reuse
the same draft. All 193 affected UI tests, UI typecheck, token gates and map
validation passed.

A fresh 14-step browser-only recording created Antigravity Assistant from New
agent, found Google Antigravity in the main grid with Advanced collapsed, opened
Google setup, returned to Agents, and reopened the correct provider through
Finish setup. Its report and structured log are in the Codex artifact directory
`add-antigravity-agent-verified-2026-10-29-1793285314053`, with 14 actual viewport
screenshots. The earlier failure is in
`add-antigravity-agent-user-journey-2026-10-29-1793284634382`.

This proves additional-agent discovery, draft identity, labeling and resumption.
The pending banner still prevents runnable completion. This walkthrough did not
complete Google OAuth, an Antigravity task, a follow-up turn or Stop acceptance.
The Codex overview also exposed taskless scheduled-heartbeat failures, which
remain outside this additional-agent change. The local test drive was moved to
a stable temporary source mirror while retaining the same isolated database and
saved connection. No provider credentials were copied between instances.

<a name="source-doc-plans-2026-10-28-antigravity-integration--october-29-finish-line-setup-and-real-work"></a>

##### October 29 finish line: setup and real work

The user clarified that picker/draft success is insufficient. Continue the
recorded user-test → diagnosis/fix → focused checks → fresh user-test loop until
Google Antigravity connects, finishes setup, and completes a real task. Retain
each failed attempt. Include a follow-up turn and independent output evidence;
the original request expects useful results over multiple turns.

| Required outcome | Current evidence | Remaining gap | Next action / owner |
| --- | --- | --- | --- |
| Ordinary Google setup and activation | Fresh `.5` agent passed ordinary picker, saved account reuse, native Test, actual readiness and clean task handoff | No gap in the declared local setup path | Preserve the 38-screen walkthrough and exact candidate identity |
| Real native task and follow-up | `.5` first task and follow-up delivered exact 61/119-byte files, retained the native conversation and persisted Done | No gap in the declared local two-turn task path | Preserve independent bytes, decision lineage and native retirement evidence |
| Local release qualification | Exact native model/instruction receipt and physical native cleanup | Product authority, interactions, cancellation and installed path cells | Prove the local contract with exact candidate identity before changing release flags |

The initial acceptance target remains the local darwin-arm64 test drive and the
selected Google subscription connection. Candidate authorization is bound to
that company, exact model, provider profile, native closure and expiry, with
fresh actual run/session binding. It is supplied only by the server operator;
agent config and provider environment cannot create it. Global qualification
remains pending while gathering real evidence. Diagnose the first divergence
before another paid attempt; provider billing remains unknown rather than zero.

The next recorded user attempt (`antigravity-connect-and-run-2026-10-29-1793286152790`)
completed the selected Google account sign-in, saved the personal subscription,
and discovered the real account model catalog. Selecting Gemini 3.8 Flash Low
still left Test and Finish disabled, so the full user goal failed. Its 15
screenshots and original report are retained. No task prompt was sent.

During implementation the active Codex checkout was externally removed. Snapshot
`7eb51ffb10f4a2fd0937f54060a9d10fd4f8c630` preserved the source; it was recovered
into a stable temporary Git checkout with independent objects and an additional
tracked-source archive. The separate serving mirror, instance database, saved
Google connection and original evidence were unchanged. The remaining native
continuation and taskless timer corrections are being tested there before the
next recorded setup/task attempt.

The second full setup attempt
(`antigravity-setup-task-iteration-2-1793289638292`) reused the saved Google
subscription, reached Configure with Gemini 3.8 Flash Low, and exposed enabled
Test and Finish controls. The real prompt-free runtime Test failed and disabled
Finish. Its expanded details offered only a generic account/model verification
failure. This remains failed acceptance: no Antigravity task ran. The ten-step
recording and all ten screenshots are retained. Diagnose the original native
error and improve safe recovery details before a fresh browser-only attempt;
do not count an enabled picker or passing unit suite as the user outcome.

Independent verification after that failure found no serving-source or runtime
drift: the frozen Runner, selected ACPX sidecar and profile/closure manifests
match the final build ledger, and the original PostgreSQL container remains
healthy with its saved volume. The scoped candidate path is implemented across
server, Runner, Rust and sidecar; the earlier proposed-design section records
the state before implementation, not a present claim that authority is absent.

The next diagnosis reproduced the original `session.open` rejection with zero
model prompts and confirmed physical retirement. Its first failing stage is
installation. The controller selected the JavaScript workspace dependency root
for Antigravity while supplying the native Runner package manifest; the native
asset guard correctly rejected that owner/manifest mismatch. A credential-free
check reproduces the old failure and verifies the real pinned native closure
after selecting the actual Runner package owner. The correction also covers the
vendored source-server layout while preserving existing Copilot behavior.

The rebuilt candidate's third browser-only attempt completed the real native
Test and Finish setup, then ran ANT-2 in its isolated task workspace. Antigravity
created and read back the requested file, registered its attachment, corrected
an initial completion-citation rejection, and reached Done. Done and the actual
file persisted after Reload. Independent download verification then preserved
the first result: 55 exact UTF-8 bytes, SHA-256
`5964636e0fd46950f9296593d33bd864e47e35f79997287cc4498735f839e733`.
The 26-step recording includes 26 screenshots. This is the first complete
setup/task success, not a release-qualification verdict. The follow-up native
conversation and completion/cleanup joins remain to be checked. Usability gaps
observed in this run are a stale paused warning in the post-setup task composer
and misleading failed labels on earlier activity rows after a finish error.

The same task then completed a second ordinary UI turn. Send reopened ANT-2;
Antigravity read the existing file, preserved its first line, appended the new
requested line, registered a second attachment and returned to Done. The updated
file remained readable after Reload. The nine-step follow-up recording has nine
screenshots. Independent download verification preserved all 113 expected bytes
with SHA-256
`cc8160e66e60e98aa1013668760691ee46379606aeaf1e89ab5ff2b3c604d15a`.
The first accepted native result was joined through committed finalization and
an applied status decision to Done; the follow-up native identity and physical
retirement audit are being completed separately from the strict browser runs.

Both independent oracles now pass. The follow-up retained every tagged native
conversation identity field and exact requested/effective low model. It used a
fresh run-bound startup/state root and different physical Runner/sidecar PIDs.
Both native results have accepted rows, committed finalizations and applied
assessments/status decisions to Done. All four recorded Runner/sidecar PIDs and
both process groups are absent, both provider states are closed without an
unconfirmed-exit marker, and the exact retained native-home kernel quorum was
acquired and released. This proves native lifetime retirement beyond Runner
exit alone. Setup readiness and activity-label feedback remain under correction
before the final fresh-agent walkthrough; global qualification is unchanged.

The activity-label diagnosis found two coupled upstream SDK behaviors: local
client file callbacks emitted ACTIVE without a terminal result, and any later
ERROR step failed every open activity. Native patch `.5` closes file callbacks
from their actual `ToolResult` after matching call/step identity and successful
result delivery. It removes the broad error broadcast, retaining the existing
per-call terminal mapping and turn cleanup. No successful outcome is fabricated;
genuine concurrent and scoped errors remain errors. The real hermetic SDK
regression first failed on the missing terminal, then passed actual create/read/
edit bytes, genuine file failures, concurrent calls and scoped/unscoped errors.
All five native regressions and independent semantic review pass. Admission
Python remains byte-identical. The `.4` binaries, cache and real-task evidence
remain historical; `.5` has a new immutable native closure and needs fresh
candidate authority and live acceptance.

The post-Finish UI now waits for the actual lifecycle-ready detail before
showing readiness or enabling task assignment, then refreshes the roster entry
used by the composer. Genuine manual/import pauses and approval/Dot flows stay
intact. All 120 setup tests, UI typecheck and token checks pass. The final user
walkthrough will create a fresh agent and exercise this corrected handoff.

The final `.5` fresh-agent walkthrough passed all 38 recorded steps with 38
screenshots. Google Antigravity was selected from the ordinary additional-agent
grid with Advanced collapsed. The saved Google subscription passed native Test.
The UI visibly waited in Finishing agent setup before enabling assignment at
actual readiness; the composer had no paused warning. A unique marker was then
saved through the ordinary AGENTS.md instruction editor, preserving the default
sentence. ANT-3 requested that configured marker without including its value.
The delivered file contained that marker, was readable and downloadable, and
Done persisted after Reload. Independent download preserved all 61 expected
bytes with SHA-256
`e229f07be3a7c6835f91f9bd07f7daf4bd19f839c91f2fdd17161867750d4483`.
Native event evidence confirms completed edit/read activities stayed completed
when the first finish citation failed; only the actual failed finish was marked
failed, and its corrected retry completed.

A separate nine-step `.5` follow-up also passed with nine screenshots. The same
task reopened through Send, read and updated its existing file, preserved the
instruction marker and appended the requested line. It returned to Done and the
actual updated attachment survived Reload. Independent download preserved all
119 expected bytes with SHA-256
`b1bca87da838f17535613f48932a40043b9e31a820a43e4c9740d619e3dfac05`.
The second run retained the full native conversation identity and exact low
model under the `.5` profile. Both physical Runner/sidecar process groups and
their four recorded PIDs are absent, provider states are closed with confirmed
exit, and the exact native-home kernel quorum was acquired and released. Both
accepted results have committed finalization and applied Done decision lineage.
The first coordinator's current pointer subsequently changed to a superseding
assessment during the user's follow-up reopening, preserving in-progress work;
its original applied Done decision and captured first-run result remain intact.
The oracle retains the initial strict-current-pointer failure and this explicit
lineage explanation instead of rewriting the original grade. Raw native
instruction wire receipts remain unarchived;
the instruction-only marker provenance and actual bytes establish the observed
behavior without claiming an independent wire archive.

<a name="source-doc-plans-2026-10-28-antigravity-integration--final-repository-verification-and-local-handoff"></a>

##### Final repository verification and local handoff

Repository-wide `pnpm -r typecheck` and `pnpm build` pass against the frozen
`.5` source. `pnpm test:run` remains incomplete: its first general-server group
reached the declared 20-minute command bound and reported a 15-second timeout in
the Gmail/Cloud environment-identity case. The exact case passed in isolation
with its unchanged 15-second test budget. The cause of the broad-run timeout is
not established; later full-suite groups were not reached. Original logs and
grades are retained, and owned verification processes were retired. This is not
a claim of a green complete test suite or a production-qualified release.

The externally removed chat workspace was restored from the independent source
checkout on `codex/google-antigravity`. All 106 changed/new source paths, the
native binary, selected sidecar and Git object connectivity were verified after
restoration. The test drive continues to serve from its separate frozen mirror
with the original isolated database and saved account, and reports ready/healthy.
The final `.5` oracle and both browser journeys establish the requested local
setup, task and follow-up outcome; broader release qualification remains pending.

<a name="source-doc-plans-2026-10-28-antigravity-integration--2026-11-22-superseded-as-the-current-ledger"></a>

#### 2026-11-22: superseded as the current ledger

The current release contract and acceptance ledger for Google Antigravity is
[2026-11-22-antigravity-qualification.md](PLANS-6.md#source-doc-plans-2026-11-22-antigravity-qualification)
(runtime 1.5.2, patch `1.5.2-paperclip.2`, macOS and Linux x64). This document
is kept unchanged above as the history of the 1.4.3 macOS candidate.
