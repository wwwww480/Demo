# Plans cited by the research snapshot · 6

[第 1 部分](PLANS.md) · [第 2 部分](PLANS-2.md) · [第 3 部分](PLANS-3.md) · [第 4 部分](PLANS-4.md) · [第 5 部分](PLANS-5.md) · **第 6 部分**

本页保留上游快照的资料。Demo 当前只提供 Claude 与 Codex 的独立代理入口。

- [Ownership inventory: durable in-progress records (Phase 0)](#source-doc-plans-2026-11-07-ownership-inventory)
- [Phase 2 reconciler data: harsh local chaos waves](#source-doc-plans-2026-11-07-phase2-reconciler-data)
- [TTFT, boot and restart-recovery baseline (Phase 0)](#source-doc-plans-2026-11-07-ttft-baseline)
- [Turn-scoped ACPX MCP authority (design, not implemented)](#source-doc-plans-2026-11-07-turn-scoped-acpx-mcp-authority)
- [Warm follow-up turns: TTFT before and after (Phase 1)](#source-doc-plans-2026-11-07-warm-follow-up-ttft)
- [Restart chaos: config and aged-state faults (CF1–CF4)](#source-doc-plans-2026-11-09-chaos-config-and-aged-state-faults)
- [Staging failures vs chaos-harness coverage (2026-11-09 00:00Z to 2026-11-11 00:05Z)](#source-doc-plans-2026-11-11-staging-failures-vs-chaos-coverage)
- [Google Antigravity: from pending candidate to qualified harness — 2026-11-22](#source-doc-plans-2026-11-22-antigravity-qualification)

<a name="source-doc-plans-2026-11-07-ownership-inventory"></a>

## Ownership inventory: durable in-progress records (Phase 0)

来源 `doc/plans/2026-11-07-ownership-inventory.md`

<a name="source-doc-plans-2026-11-07-ownership-inventory--ownership-inventory-durable-in-progress-records-phase-0"></a>

### Ownership inventory: durable in-progress records (Phase 0)

Status: Phase 0 deliverable A, 2026-11-07. Needs one review from Dotta and from the owner of the zero-downtime upgrade work before Phase 1.
Plan: [`2026-11-07-durable-ownership-and-reconciliation.md`](PLANS-5.md#source-doc-plans-2026-11-07-durable-ownership-and-reconciliation) (#19831). Companion: [`2026-11-07-ttft-baseline.md`](#source-doc-plans-2026-11-07-ttft-baseline).
Source revision: `origin/master` at `f2d8a51027`. Every row cites file:line at that revision. A row marked "unverified" means that the reader could not confirm the line.

<a name="source-doc-plans-2026-11-07-ownership-inventory--summary"></a>

#### Summary

The control plane has **83 distinct durable in-progress record kinds**, in 94 inventory rows. 11 rows describe storage that another subsystem already owns. They are merged below and kept in the appendix as cross-references.

| Obligation | Kinds |
|---|---|
| Ownership (includes work-intent delivery and attempt budgets) | 44 |
| Workspace preservation | 23 |
| Accounting | 13 |
| Accepted result | 3 |

Every kind has a row in the index below. The full columns (writer, in-progress states, owner, release rule, proof) are in the appendix tables. The lists under "Cross-subsystem overlaps" name the kinds whose release today depends on age, or that nothing releases at all.

The five findings that matter most for Phase 1:

1. **"Owner gone" is decided by at least 31 separate signal-0 sites and 3 boot ids, and the proofs disagree.** One process mints three boot UUIDs (`controller-process-identity.ts:13`, `native-restart-recovery.ts:284`, `legacy-controller-lease.ts:8`). The rules contradict each other:
   - On EPERM: `heartbeat/recovery.ts:308` treats the pid as alive; `local-service-supervisor.ts:245` treats it as dead.
   - On pid reuse: `native-failed-run-owner-release.ts:97,113` and `native-session-executor.ts:592` count any 1 ms start-time difference as a reused pid. `ps lstart` has 1 s precision, so on macOS they can release a live owner. `native-restart-recovery.ts:348-358` and `controller-process-identity.ts:90` need a gap of at least 1 s.

   Section A must pick one stamp and one prover.
2. **Three proofs accept "the pid is dead here" as proof that an owner on another host is gone.** This breaks the plan's rule that a different host is never proof:
   - `evaluateNativeControllerTakeover` (`native-restart-recovery.ts:360-437`); `native_run_finalizations` has no host column;
   - the runtime-control sweep (`workspace-operations.ts:126-135`);
   - the orphan reaper `terminalizeOrphanedRunningRun` (`recovery/service.ts:6096`).

   Three of the ten proofs check the host:
   - `controllerProcessExited` (`controller-process-identity.ts:83-91`) compares a host, boot and pid-namespace hash. On another host it returns "not exited", and the record waits out a TTL (15 or 30 min).
   - `proveLocalWorkspaceOwnerStopped` (`native-workspace-owner-stop-proof.ts:62-106`) returns `unsupported` / `foreign_host`. That is the closest existing equivalent of `unprovable`.
   - `recordedLocalExecutionStopped` (`native-local-process-stop.ts:27-40`) requires the recorded hostname.

   No shared prover returns `unprovable`, and only `controllerProcessExited` also checks the boot id and the pid namespace.
3. **Company-wide admission still waits on cleanup and accounting through five gates** (invariant 3, section D):
   - `waitingRunCount` (`budget-exposure.ts:201-202`);
   - `recoveringRunCount` (`budgets.ts:858`);
   - the scope budget hold (`budgets.ts:860`);
   - the 15 s `budget_evaluation_work` gate (`budgets.ts:863-872`);
   - the per-issue `hasPendingRunCleanup` successor block (`heartbeat/queue.ts:1129`, `execution-blocker.ts:70-102`), which fails closed when the run row is missing.

   A run with `accountingCaptureFailed=true` is skipped by accounting (`run-cost-accounting.ts:250,389`). It is not "recovering" either (`budget-exposure.ts:140-146`), so it holds `waitingRunCount` until the UTC month rolls over.
4. **Several records have no automatic release, so a crash leaves a permanent hold with no next action** (invariants 2 and 7):
   - `remote_workspace_provision` rows left `running`/`uncertain` (`remote-workspaces.ts:973-990`). They block every later reservation of that workspace.
   - The runtime skill-cache lock (`runtime-skill-cache.ts:134-140`). It is on the turn path: the next run waits 60 s, then fails.
   - Unpriced service-invocation reservations (`decision-models.ts:217`, `prompt-injection-prevention.ts:178`, `fast-responses.ts:691`).
   - Create intents on providers other than Daytona: only Daytona declares `creationOperationVersion: 1` (`daytona/src/manifest.ts:42`), so a crashed create elsewhere ends in operator reconciliation.
   - The same-boot legacy settlement receipt (`legacy-process-settlement.ts:68,98`). Without it, instance sleep stays blocked (`idle-retry-schedule.ts:100-132`).
5. **Restarts still spend the work budget, and the per-restart guard is dead code** (invariant 5, section F):
   - `processLossRetryCount` has no writer and is read only at `heartbeat/recovery.ts:2675`, so its guard always passes.
   - Interrupted preparation, where no provider work started, charges the same `failureRetries` counter as real failures (`execution-recovery-attempt.ts:61-67`).
   - "Provider work started" has five independent proofs (four in accounting, plus the Runner's `startup_attempt.before_spawn`). Section F should collapse them onto the B outcome records.

<a name="source-doc-plans-2026-11-07-ownership-inventory--definitions-used-by-every-row"></a>

#### Definitions used by every row

- **In-progress state:** a non-terminal value that a live process is expected to move forward.
- **Owner recorded:** the identity stored on the record that may move it, such as a boot id, pid, lease token, run id or fence token. "none" means the record stores no owner.
- **Proof:** the code that decides that the owner is gone or that the record is safe to release. Age-based proofs are marked TTL/age.
- **Obligation:** exactly one of ownership, accepted result, workspace preservation, or accounting (plan, "Relationship to the zero-downtime upgrade work", item 3). Readers labelled work-intent delivery as ownership (it moves to E), and the attempt budget as ownership (it moves to F).

<a name="source-doc-plans-2026-11-07-ownership-inventory--merge-decisions"></a>

#### Merge decisions

The 11 rows that describe the same storage as another row are merged as follows. Where two readers named different obligations for one record, the owner picked one, and the reason is given.

| Storage | Rows merged | Obligation chosen |
|---|---|---|
| `heartbeat_runs.runner_profile_json.nativeWorkspaceFinalizationOwner` | native "Workspace finalization owner receipt"; workspaces "Native copyback owner receipt" | **Ownership.** The receipt decides who may run copyback. Copyback itself is preservation. |
| `runner_profile_json.nativeWorkspaceSync` | native "Pending workspace export"; workspaces "Native workspace sync reference" | Workspace preservation |
| `runner_profile_json.nativeHarnessFilesystemIndependence` | native "Filesystem-independence (WEB) receipt"; workspaces "WEB evidence receipt" | Workspace preservation. It is a receipt, not an in-progress record. Its only consumer is the backup-migration gate (`native-harness-backup-migration.ts:30`), and it grants no resume authority. |
| `environment_leases.metadata.pendingCleanup*` | environments "Teardown claim"; workspaces "Recovery cleanup in-flight claim"; wake queue "Pending-cleanup environment lease claim" | **Ownership.** The claim fences who may destroy the sandbox. Retaining files is a separate obligation, held by `sandboxStopAndRetain` / `nativeWorkspaceExportResume`. |
| `environment_leases.metadata.nativeWorkspaceExportResume` | environments "Native export resume"; workspaces "Native terminal-export retention" | Workspace preservation |
| `environment_leases.status='active'` | environments "Run lease (active)"; wake queue "Orphaned active environment lease" | Ownership |
| `heartbeat_runs.controller_boot_id` / `controller_lease_expires_at` | native "Legacy controller lease"; wake queue "Legacy controller lease (running run)" | Ownership |
| `native_run_finalizations.lease_owner` (executor) | native "Executor execution claim"; wake queue "Native run controller lease (read here)"; accounting "Native finalization lease used as a recovery-owner proof"; wake queue "Run-log writer authority" (a read-only gate) | Ownership |

<a name="source-doc-plans-2026-11-07-ownership-inventory--cross-subsystem-overlaps"></a>

#### Cross-subsystem overlaps

<a name="source-doc-plans-2026-11-07-ownership-inventory--one-fact-many-proofs"></a>

##### One fact, many proofs

| Fact | Separate proofs (file:line) | Disagreement |
|---|---|---|
| The recorded controller process is gone | `controllerProcessExited` controller-process-identity.ts:83-91 · `evaluateNativeControllerTakeover` native-restart-recovery.ts:360-437 · `recordedProcessMayBeLive`/`runProcessMayBeLive`/`controllerMayBeLive` native-failed-run-owner-release.ts:93-127 · `verifiedRecoveryProcessIsAlive` native-session-executor.ts:581-598 · `proveLocalWorkspaceOwnerStopped` native-workspace-owner-stop-proof.ts:62-106 · `recordedLocalExecutionStopped` native-local-process-stop.ts:27-40 · `isProcessAlive` heartbeat/recovery.ts:308 · `isPidAlive` local-service-supervisor.ts:245 · `ownerProcessIsAlive` workspace-operations.ts:126-135 · Rust `local_process_definitely_gone` provider_backend.rs:447-458 | They differ on the host check (3 of 10 check it: `controllerProcessExited`, `proveLocalWorkspaceOwnerStopped`, `recordedLocalExecutionStopped`), EPERM handling, and the start-time tolerance (1 ms or 1 s). |
| The controller of this process | 3 boot UUIDs: controller-process-identity.ts:13 → `sandbox_creation_operations`, teardown claims · native-restart-recovery.ts:284 → `native_run_finalizations.controller_boot_id` · legacy-controller-lease.ts:8 → `heartbeat_runs.controller_boot_id` | Different values for the same process. Section A must migrate the stored columns. |
| Provider work never started | `resultJson.executionRecovery.providerWorkStarted` · `usageJson.accountingProviderWorkStarted` (run-cost-accounting.ts:41-42) · `nativeProviderWorkNeverStarted` (empty fence map + seq 0 + no journal row, run-cost-accounting.ts:108-120) · `noProviderWork` (service invocations) · Runner `startup_attempt.before_spawn` (provider_backend.rs:2190-2210) | The fence-map test reads a recorder rebind with sequence 0 as "work began" (usage-receipts.ts:582, native-usage-delivery.ts:35). |
| The native coordinator is settled | `settledNativeCoordinator` run-cost-accounting.ts:85-88 · "recovering" budget-exposure.ts:142-146 · inline re-checks run-cost-accounting.ts:205-206, 258-261, 392-394 | Three encodings |
| The block is a hard stop, not temporary | `evaluateAdmissionInTransaction` budgets.ts:852 · `isBoardOwnedBudgetBlock` budget-block-ownership.ts:9-19 | Different snapshots of spend |
| The remote writer is gone | `readRemoteWorkspaceWriterHold` remote-workspace-writer-hold.ts:25-79 · 60 min `lastActivityAt` cutoff heartbeat/workspace-preparation.ts:1050 and workspace-busy-wait.ts:71 | Reservation and waiter disagree for up to 60 min |
| A provider allocation is absent | Host creation-absence TTL sandbox-creation-operations.ts:49-52 · Daytona `destroyFailedCreation` daytona/src/plugin.ts:1209-1234 | Daytona inspect returns `unknown` on NotFound (:3246), so the host falls back to age |

<a name="source-doc-plans-2026-11-07-ownership-inventory--one-record-many-release-paths"></a>

##### One record, many release paths

- **`native_run_finalizations.lease_owner`: 8 or more release paths.** Executor settlement (native-session-executor.ts:11378, 11521), `releaseUnstartedNativeExecutionClaim` (native-execution-lease.ts:58), `settleFailedRunOwner` (native-failed-run-owner-release.ts:170), `releaseDeadControllerResultLeases` (native-dead-controller-result-lease.ts:82), the restart takeover (native-restart-recovery.ts:1514), the resume claim (native-finalization-reconciler.ts:299), checkpoint-failure expiry (native-runner-checkpoint.ts:165), and the finalizer (native-run-finalizer.ts:240, 451). Restart recovery and the periodic loop also both call `reconcileNativeFinalizations` (heartbeat/recovery.ts:956, 2836).
- **An `active` environment lease: 4 release paths.** `releaseRunLeases` (environment-run-orchestrator.ts:326, 796), native settlement (native-environment-settlement-work.ts:50-75), the reaper orphan flip (heartbeat/recovery.ts:2894), and live-recovery `orphanLease` (heartbeat/recovery.ts:2960).
- **A `pending_cleanup` teardown: 3 claimers, 2 renewal loops.** The stop-only claim (environment-runtime.ts:3951) does not renew its 15 min fence.
- **A `running` run with a dead process: 2 reapers with different outcomes.** `recoverActiveExecutions` (heartbeat/recovery.ts:2374) sets `failed/process_lost` and can retry. `terminalizeOrphanedRunningRun` (recovery/service.ts:6096) sets `interrupted` and never retries. Whichever runs first decides whether a retry happens.
- **A `workspace_finalize` operation: 3 release paths.** #19807 supersession (native-workspace-finalization-supersession.ts:21-91), offline reconciliation (offline-workspace-operation-reconciliation.ts:30-118), and `reconcileOnlineWorkspaceOperations` (:152), which has no production caller.
- **The issue execution lock: about 10 clear sites.** These are the wake-queue release (wake-queue postgres.ts:1255), about 8 inline clears in heartbeat/queue.ts, `sweepStaleIssueLocks`, and the checkout release. Each one decides on its own terms that the run is terminal.
- **Deferred-wake promotion: 2 loops.** The release drain (use-cases.ts:135) and deferred-receipt work (deferred-receipt-work.ts:16, every 30 s). Only a CAS (postgres.ts:497) reconciles them.
- **The legacy shutdown fence.** Both the owner and the sweep release it. After a boot-id mismatch, the sweep still waits for the deadline.

<a name="source-doc-plans-2026-11-07-ownership-inventory--released-only-by-ttlage-invariant-2-targets"></a>

##### Released only by TTL/age (invariant 2 targets)

- Finalizer lease: 5 min (native-run-finalizer.ts:243).
- Cleanup lease: 60 s (native-session-executor.ts:3887).
- Legacy controller lease: 60 s (legacy-controller-lease.ts:133).
- Dispatched legacy runs with no pid: 5 min `updatedAt` (heartbeat/recovery.ts:2378, 2580; RC-27).
- Orphaned active environment lease: the run is terminal plus 5 min.
- Teardown claim from another host: 15 min. Create intent from another host: 30 min, then operator action.
- Claimed native-status wake: 60 s. Deferred receipt recheck: 30 s.
- Remote writer lane: 60 min.
- Agent-scoped runtime lease: 30 min (workspace-runtime-leases.ts:116-118).
- Accounting closure: 10 min (run-cost-accounting.ts:135).
- Service invocations: 120 s, or `expiresAt` plus 30 s.
- Pending harness backups and runner checkpoints: retention window.
- `waitingRunCount` debt: the UTC month rollover.

<a name="source-doc-plans-2026-11-07-ownership-inventory--write-ahead-coverage-section-b"></a>

##### Write-ahead coverage (section B)

| Effect | Intent before the effect? |
|---|---|
| Sandbox create | Yes: `sandbox_creation_operations` (sandbox-creation-operations.ts:98-125) |
| Stop and retain | Yes: `sandboxStopAndRetain` (sandbox-stop-and-retain.ts:148-169) |
| Claimed destroy | Yes: `pending_cleanup` and the controller (environment-runtime.ts:3704-3733) |
| Runner process spawn | Yes: `startup_attempt` with `before_spawn` (provider_backend.rs:2190-2210) |
| `turn.start` | Yes: Runner command journal `pending` → `completed`/`indeterminate` (runner/DURABLE_TRANSPORT.md:70-75) |
| Local process start | Yes: `native.process_start_requested` (native-session-executor.ts:10843-10855) |
| Workspace finalize / copyback | Yes: `workspace_operations` (#19807) |
| Ordinary lease release / stop | **No**: `driver.releaseRunLease` (environment-runtime.ts:2243-2294) |
| Reusable sandbox destroy | **No**: `destroyReusableSandboxLease` (environment-runtime.ts:3052-3127), also inline before `turn.start` |
| Remote provision command | Partly: the row is written, but only success settles it (remote-workspaces.ts:973-990) |
| Reservation hold / release | No owner stamp: `budget_reservations` stores only `run_id` |
| Orphan cleanup spool | The spool has no production `append` caller. Orphans live only in memory (environment-runtime.ts:1302, 1322-1335). |

<a name="source-doc-plans-2026-11-07-ownership-inventory--local-disk-records-that-conflict-with-an-ephemeral-filesystem"></a>

##### Local-disk records that conflict with an ephemeral filesystem

These records live on a local disk. A replacement host loses them, and neither `ephemeral-server-contract.ts` nor `heartbeat/upgrade-readiness.ts` lists them:
- the usage-receipt spool (`idle-local-work.ts:18`);
- the sandbox orphan-cleanup spool (`idle-local-work.ts:19-20`);
- the runtime skill-cache lock (`runtime-skill-cache.ts:116-140`).

Also, `upgrade-readiness.ts:53-61` reads only `active` runner-task leases. It ignores in-flight `pending_cleanup` claims and `pending` create intents, so a replacement server inherits them on the 15 and 30 min TTLs.

<a name="source-doc-plans-2026-11-07-ownership-inventory--record-kinds-from-the-zero-downtime-upgrade-work"></a>

#### Record kinds from the zero-downtime upgrade work

The plan says to include these record kinds and to keep the four obligations separate. Their owner should review this section.

| Kind | Obligation | Release today | Plan |
|---|---|---|---|
| Executor or restart claim on a remote runner with a durable checkpoint (`remoteLeaseFenced`, native-restart-recovery.ts:379-383) | Ownership | Fenced handoff by lease and generation. TTL by design. | A: stays a fence-token handoff and never uses `proveOwnerGone`. |
| Runner controller checkpoint (`native_runner_checkpoints`, native-runner-checkpoint.ts:119-152) | Ownership | Fence compare on NRF boot, generation and lease owner. Retirement marker. | A, G |
| Source-recovery consumer (`environment_leases.metadata.runnerTaskSourceConsumer`, native-source-recovery-ownership.ts:14-49) | Ownership | Lease expiry plus a boot and generation compare | A, G |
| WEB filesystem-independence receipt (native-harness-filesystem-independence.ts:735, 791) | Workspace preservation | A receipt for terminal runs only. It gates ephemeral readiness (ephemeral-server-contract.ts:72-74). | B. It must never settle accepted-result or resume authority. Today it does not. |
| Upgrade readiness (`heartbeat/upgrade-readiness.ts:21-94`) | (read-only gate) | Observes NRF `controller_boot_id = current` | C: add the teardown claims and create intents it misses. |
| Ephemeral server contract (`ephemeral-server-contract.ts:42-83`) | (startup gate over derived obligations) | — | C: list the local-disk spools above. |

The two obligations cross in two places. Section C should model these as explicit dependencies, not as shared settle paths:
- `settleStoppedObservedWorkspace` writes `native_run_finalizations.phase='terminal_failure'` in the same transaction as the preservation fence (native-observed-workspace-preservation.ts:208-217). Here preservation settles an ownership record.
- Releasing the export-retention hold requires a committed accepted result (native-workspace-export-resume.ts:79-82). This dependency is intended.

<a name="source-doc-plans-2026-11-07-ownership-inventory--mapping-to-plan-sections-ag"></a>

#### Mapping to plan sections A–G

A kind can move to more than one section. Phase 2 moves kinds over one PR per kind or small group. Section C is the default home of any kind whose release is age-only today.

- **A. One ownership primitive** (32): Executor execution claim (fresh run); Restart-recovery claim; Accepted-result executor lease; Finalizer lease; Cleanup lease; Ownership-unverified hold; Local process start journal; Workspace finalization owner receipt; Remote preparation failure preservation; Runner controller checkpoint; Source-recovery consumer; Legacy controller lease; Runtime skill cache publication lock; Sandbox creation intent; Run lease (active); Teardown claim (in-flight cleanup); Retained / reusable hold; Reusable-lease handoff receipt; Runner task dispatch flags; Login/probe lease; Managed runtime-control operation (start/stop/restart/repair/run); Execution workspace runtime lease; Workspace runtime service (local process); Remote workspace writer lane; Legacy graceful-shutdown workspace settlement fence; Copyback-owner hold (RC-50); Observed-run workspace preservation fence; Legacy run process identity; Detached-process marker; Hot-restart adoption marker; Legacy process settlement receipt; Case-handoff source release marker
- **B. Write-ahead intents** (33): Session-resume claim; Native startup context; Provider-pack admission state; Local process start journal; Workspace finalization owner receipt; Pending workspace export (sync reference); Runner provider startup fence; Runner command journal (`turn.start`); Native harness backup publication; Provider artifact upload; Filesystem-independence (WEB) receipt; Sandbox creation intent; Teardown claim (in-flight cleanup); Pending-cleanup obligation (not in flight); Stop-and-retain intent; Native export resume (stop-only); Orphan cleanup buffer/spool; Remote-workspace destroy receipt; Native workspace finalize attempt (copyback export); Remote provision command intent; Remote snapshot save (initial/checkpoint/final); Remote workspace migration op; Git cache expiration intent; Legacy restore-recovery preservation hold; Run budget reservation; Receipt-closure wait marker; Receipt-source fence map; Usage-receipt journal row; Usage-receipt spool file (durable file); Service-invocation reservation (decision / prompt-injection / fast-response); Browser-use budget hold; Legacy process settlement receipt; Case-handoff source release marker
- **C. One reconciler** (45): Executor execution claim (fresh run); Restart-recovery claim; "Awaiting evidence" wait; Accepted-result executor lease; Finalizer lease; Cleanup lease; Ownership-unverified hold; Native startup context; Pending workspace export (sync reference); Runtime skill cache publication lock; Native harness backup publication; Provider artifact upload; Sandbox creation intent; Run lease (active); Teardown claim (in-flight cleanup); Pending-cleanup obligation (not in flight); Stop-and-retain intent; Native export resume (stop-only); Retained / reusable hold; Orphan cleanup buffer/spool; Login/probe lease; Managed runtime-control operation (start/stop/restart/repair/run); Native workspace finalize attempt (copyback export); Remote provision command intent; Remote snapshot save (initial/checkpoint/final); Remote workspace migration op; Execution workspace runtime lease; Workspace runtime service (local process); Remote workspace unsaved-files flag; Remote snapshot ledger; Git restore point; Git cache expiration intent; Legacy graceful-shutdown workspace settlement fence; Legacy restore-recovery preservation hold; System recovery attempt for retained work; Copyback-owner hold (RC-50); Observed-run workspace preservation fence; Run accounting debt; Usage-receipt spool file (durable file); Wake request (claimed); Detached-process marker; Hot-restart adoption marker; Issue execution lock; Issue checkout lock; Execution reconciliation hold
- **D. Admission vs accounting** (14): Manual-admission hold; Run budget reservation; Run accounting debt; Receipt-closure wait marker; Usage-capture failure; Late-receipt debt; Budget-evaluation input; Scope budget hold; Service-invocation reservation (decision / prompt-injection / fast-response); Browser-use budget hold; Wake request (deferred behind issue lock); Queued run; Issue execution lock; Execution reconciliation hold
- **E. Work-intent outbox** (10): Retry schedule / system-recovery policy; Manual-admission hold; Remote workspace writer lane; Workspace recovery request; Budget-evaluation input; Wake request (queued); Wake request (deferred behind issue lock); Wake request (claimed); Queued run; Scheduled retry run
- **F. Work-based attempt budgets** (7): Session-resume claim; Retry schedule / system-recovery policy; Provider-attempt budget; Runner provider startup fence; System recovery attempt for retained work; Scheduled retry run; Retry/attempt budget counters
- **G. Generation stamping** (8): Restart-recovery claim; Runner controller checkpoint; Source-recovery consumer; Runner command journal (`turn.start`); Reusable-lease handoff receipt; Runner task dispatch flags; Observed-run workspace preservation fence; Receipt-source fence map

<a name="source-doc-plans-2026-11-07-ownership-inventory--kind-index"></a>

#### Kind index

There is one row per distinct kind (83). A row notes the other subsystems that also read the same storage. The full columns are in the appendix.

| # | Kind | Subsystem | Obligation | Release proof | Invariants | Plan sections |
|---|---|---|---|---|---|---|
| 1 | Executor execution claim (fresh run) <br>(also read by Accounting / budgets; Wake queue / recovery) | Native runtime / Runner | ownership | identity | 1, 2, 6 | A,C |
| 2 | Restart-recovery claim | Native runtime / Runner | ownership | identity | 1, 2, 6 | A,C,G |
| 3 | "Awaiting evidence" wait | Native runtime / Runner | ownership | identity | 2, 7 | C |
| 4 | Session-resume claim | Native runtime / Runner | ownership | age, operator or none | 1, 2, 5 | B,F |
| 5 | Accepted-result executor lease | Native runtime / Runner | accepted-result | identity | 2 | A,C |
| 6 | Finalizer lease | Native runtime / Runner | accepted-result | age, operator or none | 1, 2 | A,C |
| 7 | Cleanup lease | Native runtime / Runner | workspace-preservation | age, operator or none | 1, 2 | A,C |
| 8 | Retry schedule / system-recovery policy | Native runtime / Runner | ownership | age, operator or none | 3, 4, 7 | E,F |
| 9 | Provider-attempt budget | Native runtime / Runner | ownership | age, operator or none | 5 | F |
| 10 | Manual-admission hold | Native runtime / Runner | ownership | age, operator or none | 3, 7 | D,E |
| 11 | Ownership-unverified hold | Native runtime / Runner | ownership | age, operator or none | 2, 7 | A,C |
| 12 | Native startup context | Native runtime / Runner | ownership | age, operator or none | 1, 2 | B,C |
| 13 | Provider-pack admission state | Native runtime / Runner | ownership | age, operator or none | 1 | B |
| 14 | Local process start journal | Native runtime / Runner | ownership | identity | 1, 2 | A,B |
| 15 | Workspace finalization owner receipt <br>(also read by Workspaces) | Native runtime / Runner | ownership | identity | 1, 2, 7 | A,B |
| 16 | Pending workspace export (sync reference) <br>(also read by Workspaces) | Native runtime / Runner | workspace-preservation | age, operator or none | 2, 7 | B,C |
| 17 | Remote preparation failure preservation | Native runtime / Runner | workspace-preservation | age, operator or none | 2 | A |
| 18 | Runner controller checkpoint | Native runtime / Runner | ownership | identity | 1, 6 | A,G |
| 19 | Source-recovery consumer | Native runtime / Runner | ownership | identity | 1, 6 | A,G |
| 20 | Legacy controller lease <br>(also read by Wake queue / recovery) | Native runtime / Runner | ownership | age, operator or none | 1, 2 | A |
| 21 | Runner provider startup fence | Native runtime / Runner | ownership | identity | 1, 2, 5 | B,F |
| 22 | Runner command journal (`turn.start`) | Native runtime / Runner | accepted-result | age, operator or none | 4, 6 | B,G |
| 23 | Runtime skill cache publication lock | Native runtime / Runner | ownership | identity | 2, 7, 8 | A,C |
| 24 | Native harness backup publication | Native runtime / Runner | workspace-preservation | age, operator or none | 1, 2 | B,C |
| 25 | Provider artifact upload | Native runtime / Runner | workspace-preservation | identity | 1, 2 | B,C |
| 26 | Filesystem-independence (WEB) receipt <br>(also read by Workspaces) | Native runtime / Runner | workspace-preservation | age, operator or none | — | B |
| 27 | Sandbox creation intent | Environments / sandboxes | ownership | identity | 1,2,3,7 | A,B,C |
| 28 | Run lease (active) <br>(also read by Wake queue / recovery) | Environments / sandboxes | ownership | age, operator or none | 1,2 | A,C |
| 29 | Teardown claim (in-flight cleanup) <br>(also read by Wake queue / recovery; Workspaces) | Environments / sandboxes | ownership | identity | 1,2 | A,B,C |
| 30 | Pending-cleanup obligation (not in flight) | Environments / sandboxes | ownership | age, operator or none | 2,7 | B,C |
| 31 | Stop-and-retain intent | Environments / sandboxes | workspace-preservation | age, operator or none | 1,2 | B,C |
| 32 | Native export resume (stop-only) <br>(also read by Workspaces) | Environments / sandboxes | workspace-preservation | age, operator or none | 1,2 | B,C |
| 33 | Retained / reusable hold | Environments / sandboxes | workspace-preservation | age, operator or none | 1,7 | A,C |
| 34 | Reusable-lease handoff receipt | Environments / sandboxes | ownership | age, operator or none | 1,6 | A,G |
| 35 | Orphan cleanup buffer/spool | Environments / sandboxes | ownership | age, operator or none | 1,2 | B,C |
| 36 | Remote-workspace destroy receipt | Environments / sandboxes | workspace-preservation | age, operator or none | 2 | B |
| 37 | Runner task dispatch flags | Environments / sandboxes | ownership | age, operator or none | 1,6 | A,G |
| 38 | Login/probe lease | Environments / sandboxes | ownership | age, operator or none | 1,2 | A,C |
| 39 | Managed runtime-control operation (start/stop/restart/repair/run) | Workspaces | ownership | identity | 1 (no host/boot), 2 | A,C |
| 40 | Native workspace finalize attempt (copyback export) | Workspaces | workspace-preservation | age, operator or none | 1, 2 | B,C |
| 41 | Remote provision command intent | Workspaces | workspace-preservation | age, operator or none | 1, 2, 3, 7 | B,C |
| 42 | Remote snapshot save (initial/checkpoint/final) | Workspaces | workspace-preservation | age, operator or none | 1, 2 | B,C |
| 43 | Remote workspace migration op | Workspaces | workspace-preservation | age, operator or none | 1, 2 | B,C |
| 44 | Execution workspace runtime lease | Workspaces | ownership | age, operator or none | 1, 2 | A,C |
| 45 | Workspace runtime service (local process) | Workspaces | ownership | identity | 1, 2 | A,C |
| 46 | Remote workspace writer lane | Workspaces | ownership | age, operator or none | 1, 2, 3, 7 | A,E |
| 47 | Remote workspace unsaved-files flag | Workspaces | workspace-preservation | age, operator or none | 1, 2 | C |
| 48 | Remote snapshot ledger | Workspaces | workspace-preservation | age, operator or none | 2 | C |
| 49 | Git restore point | Workspaces | workspace-preservation | age, operator or none | 1, 2 | C |
| 50 | Git cache expiration intent | Workspaces | workspace-preservation | identity | 1 | B,C |
| 51 | Legacy graceful-shutdown workspace settlement fence | Workspaces | workspace-preservation | identity | 2 | A,C |
| 52 | Legacy restore-recovery preservation hold | Workspaces | workspace-preservation | age, operator or none | 2, 7 | B,C |
| 53 | System recovery attempt for retained work | Workspaces | workspace-preservation | age, operator or none | 2, 4, 5 | C,F |
| 54 | Workspace recovery request | Workspaces | workspace-preservation | age, operator or none | 4, 7 | E |
| 55 | Copyback-owner hold (RC-50) | Workspaces | ownership | identity | 2, 7 | A,C |
| 56 | Observed-run workspace preservation fence | Workspaces | workspace-preservation | identity | 1, 2, 6 | A,C,G |
| 57 | Run budget reservation | Accounting / budgets | accounting | age, operator or none | 1, 2, 3, 5 | B,D |
| 58 | Run accounting debt | Accounting / budgets | accounting | identity | 1, 2, 3 | D,C |
| 59 | Receipt-closure wait marker | Accounting / budgets | accounting | age, operator or none | 2, 3 | B,D |
| 60 | Usage-capture failure | Accounting / budgets | accounting | age, operator or none | 2, 3, 7 | D |
| 61 | Late-receipt debt | Accounting / budgets | accounting | age, operator or none | 2, 4 | D |
| 62 | Receipt-source fence map | Accounting / budgets | accounting | age, operator or none | 1, 6 | B,G |
| 63 | Usage-receipt journal row | Accounting / budgets | accounting | age, operator or none | 4 | B |
| 64 | Usage-receipt spool file (durable file) | Accounting / budgets | accounting | identity | 2, 4 | B,C |
| 65 | Recorder durability probe file | Accounting / budgets | accounting | age, operator or none | 8 | — |
| 66 | Budget-evaluation input | Accounting / budgets | accounting | age, operator or none | 3 | D,E |
| 67 | Scope budget hold | Accounting / budgets | accounting | age, operator or none | 3 | D |
| 68 | Service-invocation reservation (decision / prompt-injection / fast-response) | Accounting / budgets | accounting | age, operator or none | 2, 3 | B,D |
| 69 | Browser-use budget hold | Accounting / budgets | accounting | age, operator or none | 1, 2, 3 | B,D |
| 70 | Wake request (queued) | Wake queue / recovery | ownership | age, operator or none | 4, 7 | E |
| 71 | Wake request (deferred behind issue lock) | Wake queue / recovery | ownership | age, operator or none | 3, 4, 7 | E,D |
| 72 | Wake request (claimed) | Wake queue / recovery | ownership | age, operator or none | 2, 4 | E,C |
| 73 | Queued run | Wake queue / recovery | ownership | age, operator or none | 3, 4, 8 | D,E |
| 74 | Legacy run process identity | Wake queue / recovery | ownership | identity | 1, 2 | A |
| 75 | Detached-process marker | Wake queue / recovery | ownership | identity | 2, 7 | A,C |
| 76 | Hot-restart adoption marker | Wake queue / recovery | ownership | identity | 2 | A,C |
| 77 | Issue execution lock | Wake queue / recovery | ownership | age, operator or none | 2, 3, 7 | C,D |
| 78 | Issue checkout lock | Wake queue / recovery | ownership | age, operator or none | 2, 7 | C |
| 79 | Scheduled retry run | Wake queue / recovery | ownership | identity | 5, 7 | F,E |
| 80 | Retry/attempt budget counters | Wake queue / recovery | ownership | age, operator or none | 5 | F |
| 81 | Execution reconciliation hold | Wake queue / recovery | ownership | age, operator or none | 3, 7 | C,D |
| 82 | Legacy process settlement receipt | Wake queue / recovery | ownership | identity | 2 | A,B |
| 83 | Case-handoff source release marker | Wake queue / recovery | ownership | identity | 2, 3 | A,B |

<a name="source-doc-plans-2026-11-07-ownership-inventory--appendix-subsystem-tables"></a>

#### Appendix: subsystem tables

The subsystem readers wrote these tables, and the owner merged them unchanged. Paths are relative to `server/src/services/` unless a prefix is given.

<a name="source-doc-plans-2026-11-07-ownership-inventory--native-runtime-and-runner"></a>

##### Native runtime and Runner

Scope read: `server/src/services/native-runtime/*` (files named in the brief), `controller-process-identity.ts`, `legacy-controller-lease.ts`, `cancelled-native-startup.ts`, `heartbeat/upgrade-readiness.ts`, `ephemeral-server-contract.ts`, `packages/paperclip-runner` (Rust `runner-core/src/provider_backend.rs`, `runner/DURABLE_TRANSPORT.md`, `drivers/acpx/command-lease-owner.ts`, `runtime-skill-lease.ts`), schema `native_run_finalizations.ts`, `native_runner_checkpoints.ts`, `native_harness_backups.ts`, `native_provider_artifacts.ts`, `heartbeat_runs.ts`. Paths below are relative to `server/src/services/` unless prefixed. NRF = `native_run_finalizations`; HR = `heartbeat_runs`; RPJ = `heartbeat_runs.runner_profile_json`.

Note on the coordinator row: NRF is one row per run whose `lease_owner` is reused by four different owner kinds (executor, resume claim, finalizer, cleanup). They are listed as separate kinds because each has a different writer, TTL and proof.

| Kind | Table.column (state col) | Writer (file:line) | In-progress states | Owner recorded | Current release rule (+ file:line) | Liveness/ownership proof (file:line) | Obligation | Invariants (1–8) | Plan sections (A–G) |
|---|---|---|---|---|---|---|---|---|---|
| Executor execution claim (fresh run) | NRF.lease_owner / lease_expires_at, `phase` | native-runtime/native-session-executor.ts:9813-9845 (claim tx; TTL 20 min local, 60 s remote: :9639) | phase `observed`, result_id null, lease live | lease_owner token `${runnerInstanceId}:${uuid}` + controller_boot_id, controller_pid, controller_process_started_at, controller_generation, attempt. **No host.** | Renewal every 5 min / 20 s (native-execution-lease.ts:206) else expiry; `releaseUnstartedNativeExecutionClaim` (native-execution-lease.ts:55-66); checkpoint failure forces expiry (native-runner-checkpoint.ts:165); `settleFailedRunOwner` → terminal_failure (native-failed-run-owner-release.ts:170-193); restart takeover (native-restart-recovery.ts:1514-1540) | `evaluateNativeControllerTakeover` pid + start-time (native-restart-recovery.ts:360-437); remote with checkpoint = TTL/age only (`remoteLeaseFenced`, :379-383); failed-run path `controllerMayBeLive` (native-failed-run-owner-release.ts:122-127) gated on TTL/age first (:149) | ownership | 1, 2, 6 | A, C |
| Restart-recovery claim | NRF.lease_owner + `recovery_state` + `recovery_history` | native-runtime/native-restart-recovery.ts:1488 (owner `${bootId}:${gen}:${uuid}`), :1516-1540 | recovery_state `awaiting_runner_reattach` / `resuming_session` / `bootstrap_incomplete` | lease_owner + boot/pid/start + generation | Executor adopts; `nativeRecoveryClaimRelinquished` (native-execution-lease.ts:33-48); lease TTL (20 min or 60 s, :1523) | Takeover proof (native-restart-recovery.ts:1093-1099); provider processes `evaluateNativeProviderProcesses` (:444-491, used :1214) | ownership | 1, 2, 6 | A, C, G |
| "Awaiting evidence" wait | NRF.recovery_state=`awaiting_evidence` / history disposition | native-runtime/native-restart-recovery.ts:1100-1122 | awaiting_evidence (prior controller "still alive") | none new; reads prior controller pid | Re-evaluated on next recovery pass only | Same takeover proof; `coordinated_controller_still_alive` (:420-431) | ownership | 2, 7 | C |
| Session-resume claim | NRF.lease_owner `${runnerInstanceId}:resume:${uuid}`, phase | native-runtime/native-finalization-reconciler.ts:140, :297-313 (TTL 20 min at :297) | phase `retryable_failure`→`observed`, result_id null | lease_owner token + attempt (no controller identity written here) | Executor re-claims; `settleUnstartedNativeSessionResume` (native-failed-run-owner-release.ts:217-225); `releaseAbandonedNativeOwners` after TTL (:240-271) | Attempt unchanged = no provider turn (doc :210-216); `runProcessMayBeLive` (:104-119) | ownership | 1, 2, 5 | B, F |
| Accepted-result executor lease | NRF.lease_owner with result_id set | executor claim (above); result attach — exact line unverified | phase ∉ {committed, terminal_failure}, result_id not null | executor token + boot/pid/start | Graceful drain expires it; hard kill → `releaseDeadControllerResultLeases` sets expiry=now (native-dead-controller-result-lease.ts:82-91), called first in restart recovery (heartbeat/recovery.ts:945); else TTL (up to 20 min) | `evaluateNativeControllerTakeover(requireStoppedController)` (native-dead-controller-result-lease.ts:68-73); remote workspaces excluded (:60-61) | accepted-result | 2 | A, C |
| Finalizer lease | NRF.lease_owner `native-finalizer:*` | native-runtime/native-run-finalizer.ts:196, :240-260 (5 min TTL :243) | phase `workspace_finalizing` / `arbitrating` / pending commit | token only; **does not restamp controller identity** (comment native-dead-controller-result-lease.ts:49-55) | Cleared on commit (native-run-finalizer.ts:451); otherwise TTL/age | TTL/age: reconciler candidate filter (native-finalization-reconciler.ts:517-521), claim busy check (native-run-finalizer.ts:228-234) | accepted-result | 1, 2 | A, C |
| Cleanup lease | NRF.lease_owner `native-cleanup:*` | native-runtime/native-session-executor.ts:3407, :3883-3890 (60 s TTL) | retained-session cleanup staging | token only | TTL/age; deferral `waitFor: "lease_expiry"` (native-session-executor.ts:3541-3542) | TTL/age only | workspace-preservation | 1, 2 | A, C |
| Retry schedule / system-recovery policy | NRF.phase=`retryable_failure`, `next_attempt_at`, `failure_detail.systemRecovery` | native-runtime/native-restart-recovery.ts:1006-1022 (`deferRemoteRetry`) | retryable_failure with next_attempt_at, failure_code `NATIVE_RETAINED_OWNER_WAIT` | none (lease null); policy.sourceRunId | Resume dispatch `claimNativeSessionResumptions` (native-finalization-reconciler.ts:95-130); exhausted → terminal_failure (:230-233); timers re-armed at boot (heartbeat/recovery.ts:973-1003) | TTL/age (`next_attempt_at`) | ownership | 3, 4, 7 | E, F |
| Provider-attempt budget | NRF.attempt (+ `recoveryHistory[].progressWatermarkSeq`) | native-runtime/native-session-executor.ts:9791-9796, native-restart-recovery.ts:1482-1484, :1510 | attempt < `NATIVE_PROVIDER_RECOVERY_ATTEMPT_LIMIT`=3 (:63) | n/a | `native_session_retry_exhausted` (executor :9796); clean-drain/progress credits (native-restart-recovery.ts:149-176, :246, credit limit 12 at :177) | Watermark heuristic over run events (`restartResumeKeepsAttempt` :246) | ownership | 5 | F |
| Manual-admission hold | NRF.phase=`terminal_failure`, failure_code ∈ {native_restart_recovery_blocked, native_retry_cancelled}, systemRecovery.state=`exhausted` | writers in native-restart-recovery.ts (blocked paths ~:1388-1397); exact exhausted writer unverified | held (blocks execution) | none | Board Retry, or `remoteExecutionHasStopped` (native-runner-ownership.ts:24-36) | Remote stop receipt (native-runner-ownership.ts:35) | ownership | 3, 7 | D, E |
| Ownership-unverified hold | HR.status=`running` + error_code `native_execution_ownership_unverified` (with native_phase terminal_failure) or `native_adopted_runner_authentication_timeout` | native-runtime/native-session-executor.ts:11321, :11744 | running (held) | none | unverified (not found in scope); SQL guard `nativeRunnerOwnershipNotHeldCondition` (native-runner-ownership.ts:71-81) blocks claims | none — explicitly "not evidence that execution stopped" (native-runner-ownership.ts:43) | ownership | 2, 7 | A, C |
| Native startup context | RPJ.nativeStartupContext {contextId, deadlineAtMs, leaseOwner, generation, attempt} | native-runtime/native-session-executor.ts:9851-9861 | deadline not passed / cleanup pending | leaseOwner + generation | `requestNativeStartupCleanup` once deadline and lease expired (native-restart-recovery.ts:1078-1085; impl native-startup-cleanup.ts:84) | TTL/age (deadlineAtMs + lease expiry) | ownership | 1, 2 | B, C |
| Provider-pack admission state | RPJ.nativeProviderPackAdmissionState (pending epoch) | native-runtime/native-session-executor.ts:9854 | pending | epoch uuid | unverified | unverified | ownership | 1 | B |
| Local process start journal | HR events `native.process_start_requested` → `native.process_identity_recorded`; HR.process_pid/process_group_id/process_started_at | native-runtime/native-session-executor.ts:10843-10855 (event payload {hostname}); identity writer native-local-process-stop.ts (unverified line) | start requested / identity recorded, process may be live | hostname + pid + pgid + start time | `recordedLocalExecutionStopped` (native-local-process-stop.ts:27-40) | Host match + `absent(pid)` + `absent(-pgid)` (native-local-process-stop.ts:17-24, :36-40) | ownership | 1, 2 | A, B |
| Workspace finalization owner receipt | RPJ.nativeWorkspaceFinalizationOwner {token, bootId, hostname, pid, processStartedAt, processGroupId, worker} + advisory xact lock | native-runtime/native-workspace-finalization-ownership.ts:107-111, :258-263 | receipt present | full stamp incl. host + pgid | Removed in finally (:336-346); stale prior → takeover CAS (:260-262) | same-boot token (:208-212); platform worker proof (:213-217); `evaluateNativeControllerTakeover` (:224-228) + completed-copyback barrier (:232-238) + `proveLocalWorkspaceOwnerStopped` (:243; native-workspace-owner-stop-proof.ts:62-106); else board action (:195-203) | workspace-preservation | 1, 2, 7 | A, B |
| Pending workspace export (sync reference) | RPJ.nativeWorkspaceSync.state=`prepared`; NRF.phase=`workspace_finalizing`; workspace_operations(phase=`workspace_finalize`).status | writer unverified (native-workspace-sync.ts); readers native-workspace-finalization-state.ts:70-91, :123-141 | prepared / workspace_finalizing / op not succeeded | via owner receipt above | Reconciler `resumeNativeWorkspaceFinalization` (native-finalization-reconciler.ts:610-640) | owner receipt proof | workspace-preservation | 2, 7 | B, C |
| Remote preparation failure preservation | legacy HR.controller_boot_id/lease + environment lease | native-runtime/native-workspace-finalization-state.ts:11-44 | prepared remote workspace, run legacy | legacy boot id + lease | `recordRequiredWorkspaceRestoreFailure` (:41) | TTL/age (controller_lease_expires_at, :26-28, :38-39) | workspace-preservation | 2 | A |
| Runner controller checkpoint | native_runner_checkpoints (part `header` + parts) | native-runtime/native-runner-checkpoint.ts:119-152 (writer), :25-39 (migration) | live checkpoint for an active run | fenced by NRF.controller_boot_id + controller_generation + lease_owner (:56-66, :83-112) | Retirement marker in header (native-runner-checkpoint-retirement.ts:12, :46); rows deleted by harness-backup expiration (native-harness-backup-expiration.ts:445) | Fence compare; inactive owner allowed only with result + successor check (native-runner-checkpoint.ts:89-111) — TTL/age for lease part | ownership | 1, 6 | A, G |
| Source-recovery consumer | environment_leases.metadata.runnerTaskSourceConsumer / runnerTaskSourceRecovery | writer unverified (environment code); checks native-source-recovery-ownership.ts:14-49 | consumer bound, source not retired | consumer lease id + controllerBootId + controllerGeneration + identity | Retirement header (native-source-recovery-ownership.ts:15-18) | Lease status/expiry (TTL/age, :41-42) + boot/generation compare (:46) | ownership | 1, 6 | A, G |
| Legacy controller lease | HR.controller_boot_id / controller_lease_expires_at / execution_stage | legacy-controller-lease.ts:30-37 (claim), :46-54 (renew every 10 s, TTL 60 s) | execution_stage `preparing`/`dispatching`, lease live | legacy boot uuid (no pid, no host) | `revokeExpiredLegacyControllerWithState` (legacy-controller-lease.ts:116-141), called heartbeat/recovery.ts:2649 | TTL/age only (:133) | ownership | 1, 2 | A |
| Runner provider startup fence | Runner state file `codex-provider-state.json` `.startup_attempt` (provider_backend.rs:40) | packages/paperclip-runner/runner/crates/runner-core/src/provider_backend.rs:2190-2210 (intent, `before_spawn: true`), :2232-2237 (spawned) | phase `intent` / `spawned` / `initialization_failed` | launch_id + attempted_process_generation + pid + pgid | `commit_startup_admission` clears (:2313-2323); `retire_orphaned_startup_attempt` (:2380-2420) | `before_spawn` flag; `local_process_definitely_gone` pid + group via signal 0 (:447-458) | ownership | 1, 2, 5 | B, F |
| Runner command journal (`turn.start`) | Runner durable journal (runner state; exact file unverified), exposed as `snapshot.control.commands[]` | Runner (DURABLE_TRANSPORT.md:70-75); consumed native-runtime/native-session-executor.ts:2700-2706, :3322-3325 | command `pending` → `completed` / `indeterminate` | controller sequence + runId | Result persisted after effect; indeterminate refuses re-execution (DURABLE_TRANSPORT.md:72-75); adoption of accepted turn (:77-83) | Authenticated command result `providerTurnId` match | accepted-result | 4, 6 | B, G |
| Runtime skill cache publication lock | file `<cache>/<fingerprint>.lock` (hard link to `{pid, host}`) | runtime-skill-cache.ts:116-140 | lock file present | pid + hostname | unlink in finally (:139); **crashed owner → error "remove its stale publication lock"; no automatic release** (:134-138) | same-host `process.kill(pid,0)` (:135) used only to word the error | ownership | 2, 7, 8 | A, C |
| Native harness backup publication | native_harness_backups.status | native-runtime/native-harness-backup-storage.ts:238 (insert `pending`) | `pending` | run_id (fenced via `fence()` :237, :248) | → `current`/`superseded` (:264-271); abandoned `pending` retired by retention (native-harness-backup-retention.ts:12-23) | TTL/age (`updatedAt < closedBefore`, retention.ts:12) | workspace-preservation | 1, 2 | B, C |
| Provider artifact upload | native_provider_artifacts.status + upload_token | native-runtime/native-provider-artifacts.ts:203 (insert pending), :281 | `pending` (upload token), `retiring` | upload_token (no process identity) | `ready` (:344-358) or delete (:395); `retiring`→delete (:736, :794); abandoned pending via `releaseExpiredNativeProviderArtifactRun` (:800, rule unverified) | token compare; expiry rule unverified | workspace-preservation | 1, 2 | B, C |
| Filesystem-independence (WEB) receipt | RPJ.nativeHarnessFilesystemIndependence | native-runtime/native-harness-filesystem-independence.ts:735, :791 | n/a — written only for terminal runs (:103-106); gates ephemeral readiness (ephemeral-server-contract.ts:72-74) | none | n/a (receipt, not in-progress) | Settled-owner checks (:103-106) | workspace-preservation | — | B |

Not record kinds (checked): `heartbeat/upgrade-readiness.ts:21-94` is read-only (`accessMode: "read only"`, :64) and only *observes* NRF ownership by `controller_boot_id = current` (:43); `ephemeral-server-contract.ts` is a startup gate over derived obligations (:42-83); `native-warm-ingress-ownership.ts:41-99` is a proof over NRF + environment_leases, no own row; `native-cleanup-release-wake.ts:11-17` is an in-memory hint; `cancelled-native-startup.ts` is admission proofs (see overlaps); Runner `command-lease-owner.ts` and `runtime-skill-lease.ts` are in-memory/tmpdir per launch (crash leaks a tmpdir, no durable obligation).

<a name="source-doc-plans-2026-11-07-ownership-inventory--environments-and-sandboxes"></a>

##### Environments and sandboxes

Scope read: `server/src/services/{environment-runtime,sandbox-creation-operations,environment-lease-handoff,environment-lease-release-state,environment-cleanup-state,environment-cleanup-work,sandbox-stop-and-retain,remote-workspace-lifecycle,controller-process-identity,adapter-login-lease,sandbox-orphan-cleanup-spool,environments}.ts`, the environment-lease parts of `heartbeat/recovery.ts`, `packages/db/src/schema/{environment_leases,sandbox_creation_operations}.ts`, Daytona `plugin.ts` / `lease-tracing.ts`, Kubernetes `lease-lifecycle.ts`. Paths below are relative to `server/src/services/` unless prefixed.

`controller-process-identity.ts` (#19696) is used in two places in this subsystem:
- the create intent (`sandbox-creation-operations.ts:4,32,37-38,97`);
- the teardown claim. It is written at `environment-runtime.ts:3704,3954` (#19749) and `heartbeat/recovery.ts:1512-1520`, and proved at `heartbeat/recovery.ts:1442-1490`.

No other environment record carries a process owner.

**Write-ahead coverage:**
- **Create** has a full intent. The `sandbox_creation_operations` row is inserted before the provider call (`sandbox-creation-operations.ts:98-125`).
- **Stop-and-retain** has an intent. `sandboxStopAndRetain` is written before dispatch (`sandbox-stop-and-retain.ts:148-169`).
- **Destroy through `destroyClaimedSandboxLease`** has a claim intent. It writes `pending_cleanup` and the controller before the provider call (`environment-runtime.ts:3704-3733`).
- **No intent** covers:
  - ordinary release or stop through `driver.releaseRunLease` (`environment-runtime.ts:2243-2294`): the lease stays `active` during the provider call;
  - `destroyReusableSandboxLease` (`environment-runtime.ts:3052-3127`): the lease stays `released`/`retained`/`active` during the provider delete;
  - the plugin-backed release path.

| Kind | Table.column (state col) | Writer (file:line) | In-progress states | Owner recorded | Current release rule (+ file:line) | Liveness/ownership proof (file:line) | Obligation | Invariants (1–8) | Plan sections (A–G) |
|---|---|---|---|---|---|---|---|---|---|
| Sandbox creation intent | `sandbox_creation_operations.state` | `sandbox-creation-operations.ts:98-108` (inside `createOwnedSandbox` :78) | `pending`; `needs_reconciliation` (recoverable only for runner-task variant, `environment-cleanup-state.ts:7-17`) → terminal `attached` / `cleanup_pending` (hands off to a lease row) / `resolved` | `metadata.creationController` {bootId,pid,hostHash,processStartedAt} + unique (company, originalEnvironmentId, runId, requestKey) (`packages/db/src/schema/sandbox_creation_operations.ts:26`) | success: `attachSandboxCreation` → `attached` (`environments.ts:60-83`); recovery → `cleanup_pending`/`needs_reconciliation` (`sandbox-creation-operations.ts:195-278`); lease cleanup success → `resolved` (`environments.ts:1776-1779`) | Promotion: `promoteAbandonedSandboxCreations` (:22-47) using `controllerProcessExited` (`controller-process-identity.ts:83-91`). But absence stays inconclusive until `creationSettleAt = max(30 min, timeout+60 s)` (:16, :49-52, :96, :236-238) **TTL/age**. Provider proof: Daytona label/name lookup `paperclip-create-<id>` (`packages/plugins/sandbox-providers/daytona/src/plugin.ts:3222-3245`); NotFound → `unknown` | ownership | 1,2,3,7 | A,B,C |
| Run lease (active) | `environment_leases.status='active'` | `environments.ts:1508` (`acquireLease`), insert :1704-1713; reacquire :1657-1700 | `active` | `heartbeat_run_id` only (no process/boot stamp on the lease) | normal: `releaseRunLeases` (`environment-runtime.ts:3896`) from `environment-run-orchestrator.ts:326,796`; native settlement (`native-runtime/native-environment-settlement-work.ts:50-75`); orphan flip → `pending_cleanup` (`heartbeat/recovery.ts:1625-1720`) | Run status terminal or run id null, **plus** `updatedAt` older than the backoff (`heartbeat/recovery.ts:1641-1650`). The backoff is `staleThresholdMs` (default 5 min, :2378), applied at :2894 and as a literal 5 min at :2960. **TTL/age** + run-status | ownership | 1,2 | A,C |
| Teardown claim (in-flight cleanup) | `environment_leases.status='pending_cleanup'` + `metadata.pendingCleanupInFlight/AttemptId/LeaseExpiresAtMs/Controller` | `environment-runtime.ts:3704-3733` (destroy), :3951-3970 (stop-only), `heartbeat/recovery.ts:1505-1530` (sweep retry) | `pendingCleanupInFlight=true` | `pendingCleanupController` {bootId,pid,hostHash,processStartedAt,attemptId,countedAttempt?} | finally clears in-flight (`environment-runtime.ts:3770-3777`); `releaseLease(..., expectedPendingCleanupAttemptId)` (`environments.ts:1720-1800`); `settleStopOnlyCleanup` (`sandbox-stop-and-retain.ts:171-198`) | `releaseLostPendingCleanupClaims` (`heartbeat/recovery.ts:1442-1490`) with `controllerProcessExited`; otherwise a 15-min fence (`pendingCleanupDeadlineSql`, `environment-cleanup-state.ts:19-29`) **TTL/age**. Renewal every 30 s at `environment-runtime.ts:3739-3752` and `heartbeat/recovery.ts:1869-1872` | ownership | 1,2 | A,B,C |
| Pending-cleanup obligation (not in flight) | `environment_leases.status='pending_cleanup'`, `cleanup_status='failed'`, `metadata.pendingCleanupRetryAttempts/RetryAfterMs/CapWarned` | `environments.ts:1827-1870` (`insertPendingCleanupLease`); `heartbeat/recovery.ts:1704-1716` (orphan flip); `environment-runtime.ts:3115-3127` (failed reusable destroy); `sandbox-creation-operations.ts:179,255` | `pending_cleanup` | none (an owner exists only while claimed, row above) | `sweepPendingCleanupLeases` (`heartbeat/recovery.ts:1730+`) → `releaseLease(expired)` (:1903) or back to `pending_cleanup` (:1928). Scheduled by `environment-cleanup-work.ts:47-50` (30 s spacing, 5 min retry `ENVIRONMENT_CLEANUP_RETRY_MS`, `environment-cleanup-state.ts:5`); attempt cap 5 escalates, never abandons (`heartbeat/recovery.ts:198`) | Provider termination receipt (`remoteExecutionTermination`). Daytona: missing sandbox ⇒ `destroyed` (`daytona/src/plugin.ts:3155,3291`); delete confirmed (:3302-3303) | ownership | 2,7 | B,C |
| Stop-and-retain intent | `environment_leases.metadata.sandboxStopAndRetain` (lease `pending_cleanup`, `failure_reason='sandbox_stop_pending'`) | `sandbox-stop-and-retain.ts:148-169`, called from `environment-runtime.ts:3946` | `pending_cleanup` with intent present | `requestId` (= `pendingCleanupAttemptId`) + run/lease/provider binding. Controller only once claimed (`environment-runtime.ts:3954`) | `settleStopOnlyCleanup` → `released` + `sandboxStopAndRetainReceipt` (`sandbox-stop-and-retain.ts:171-198`); `restoreSandboxStopAfterFailedRestart` (:113-133) | Provider stop receipt, validated by `hasConfirmedSandboxStopAndRetain` (:17-46) | workspace-preservation | 1,2 | B,C |
| Native export resume (stop-only) | `environment_leases.metadata.nativeWorkspaceExportResume` | `native-runtime/native-workspace-export-resume.ts:45` (cross-ref: native inventory) | `pending_cleanup` with key present | run/result binding (unverified detail) | `settleNativeWorkspaceExportResume` (`native-runtime/native-workspace-export-resume.ts:103`) via `settleStopOnlyCleanup` (`sandbox-stop-and-retain.ts:172`) | stop receipt (as above) | workspace-preservation | 1,2 | B,C |
| Retained / reusable hold | `environment_leases.status IN ('retained','released')`, `lease_policy` reuse/retain_on_failure | `environments.ts:1784` (`retained` keeps `releasedAt=null`); keep_running path `environment-runtime.ts:~3995-4010`; `retain_on_failure` :2288-2290 | `retained` (hold, not strictly in-progress) | none (issue/agent/env/provider binding only) | next acquire reuses it (`environments.ts:1657-1700`) or destroys it on fingerprint mismatch (`environment-runtime.ts:1545-1559`, inline on acquire); environment delete retry | Provider-side autoStop/autoArchive/autoDelete (`daytona/src/plugin.ts:398-400,448-450`) **TTL/age**. Lease `expiresAt` (`environment-runtime.ts:2244-2249`) **TTL/age** | workspace-preservation | 1,7 | A,C |
| Reusable-lease handoff receipt | `environment_leases.metadata.reusableLeasePredecessor/Successor` | `environments.ts:1645` (`createReusableLeaseHandoff`, `environment-lease-handoff.ts:36-38`) | n/a (receipt on retire→successor) | previous/successor run ids + `handoffId` | consumed by `retiredReusableLeasePredecessors` (`environment-lease-handoff.ts:40-74`) in `workspace-recovery-source.ts:182`, `remote-execution-termination.ts:71`, `native-runtime/native-retired-backup-source.ts:49` | exact binding compare (same provider lease, `releasedAt == successor.acquiredAt`) :51-68 | ownership | 1,6 | A,G |
| Orphan cleanup buffer/spool | in-process array + local files `<instance>/data/sandbox-orphan-cleanup/*.json` (`idle-local-work.ts:19-20`) | buffer `environment-runtime.ts:1302,1322-1335`; spool `append` `sandbox-orphan-cleanup-spool.ts:172` (no non-test caller found by grep) | record present | none | `flushDeferredOrphanCleanupsOnce` inserts a `pending_cleanup` row, then removes the file (`environment-runtime.ts:1338-1390`); runs at the start of each sweep (`heartbeat/recovery.ts:1752-1770`) | none (record carries provider id) | ownership | 1,2 | B,C |
| Remote-workspace destroy receipt | `environment_leases.metadata.remoteExecutionTermination.state='destroyed'` | `environments.ts:1732-1734` (written by `releaseLease`) | — (receipt) | lease id + provider lease id | `cleanupRemoteWorkspaceAllocation` requires it (`remote-workspace-lifecycle.ts:79-98`) via `destroyRemoteWorkspaceLease` (`environment-runtime.ts:3785-3800`) | `hasRemoteTerminationReceipt` (`remote-workspace-lifecycle.ts:92-94`) | workspace-preservation | 2 | B |
| Runner task dispatch flags | `environment_leases.metadata.runnerTaskDispatched/Retiring/ExecutionStopped` | `environment-task-runtime.ts:242,275,430` (cross-ref: runner inventory) | `active` and dispatched and not stopped | run id + `runnerTaskCreationContextId` | retire/stop writes (:275,:430); upgrade gate reads it (`heartbeat/upgrade-readiness.ts:53-61`) | lease `expires_at` **TTL/age** (:102) + run status | ownership | 1,6 | A,G |
| Login/probe lease | `environment_leases.status='active'`, `heartbeat_run_id IS NULL` | `adapter-login-lease.ts:53-64` → `acquireRunLease`; `copilot-connection-probe.ts:42` (`requestedExpiresAt` +90 s) | `active` | none (no run) | `device-login-service.ts:1706,1720`; `device-login-reaper.ts:289` on session expiry | session expiry **TTL/age**; crash fallback is the orphan flip on `heartbeatRunId IS NULL` + age (`heartbeat/recovery.ts:1641-1650`) | ownership | 1,2 | A,C |

<a name="source-doc-plans-2026-11-07-ownership-inventory--workspaces"></a>

##### Workspaces

Scope: workspace operations (#19807 intents), runtime leases, runtime services, remote workspace authority/snapshots/restore points, git expiration, legacy shutdown settlement, workspace recovery (system recovery / preservation holds / export receipts), observed-workspace preservation, workspace-owner recovery (record release only), WEB evidence receipts. Paths are relative to `server/src/services/` unless prefixed. Native finalization ownership internals (advisory lock, `native_run_finalizations` coordinator) are the native reader's; they appear here only where workspace records depend on them.

| Kind | Table.column (state col) | Writer (file:line) | In-progress states | Owner recorded | Current release rule (+ file:line) | Liveness/ownership proof (file:line) | Obligation | Invariants (1–8) | Plan sections (A–G) |
|---|---|---|---|---|---|---|---|---|---|
| Managed runtime-control operation (start/stop/restart/repair/run) | `workspace_operations.status` (+ `metadata.runtimeControlOwner`) | workspace-operations.ts:559-578 (stamp :539-550, 10 s heartbeat :586-612) | `running` | `{ownerId: random UUID per process, pid, heartbeatAt}`. No host, boot id, or process start time (:25-29, :69-74) | Owner settle :671-690, owner failure :701-728, own deadline 30 min / 4 h (:46, :53, :656-668). Sweep `sweepRuntimeControlOperations` :297-415, run at startup (index.ts:1087) and before each control (:448-454, routes/execution-workspaces.ts:484, :570) | Same ownerId and not in the in-process set → abandoned (:334-335). Otherwise `process.kill(pid,0)` (:126-135) or **TTL/age**: 60 s without a heartbeat (:38, :346). CAS on `updated_at` (:142-147, :379-383) | ownership | 1 (no host/boot), 2 | A, C |
| Native workspace finalize attempt (copyback export) | `workspace_operations.status`, phase `workspace_finalize`, `metadata.owningService='native_workspace_finalizer'` | native-runtime/native-workspace-finalizer.ts:170 → workspace-operations.ts:559 | `running` (`pending` is also read as unresolved) | none on the row. Run id only. Physical owner is the `nativeWorkspaceFinalizationOwner` receipt (row below) | (a) Normal settle workspace-operations.ts:671-728. (b) #19807 supersession native-workspace-finalization-supersession.ts:21-91, called from native-workspace-finalizer.ts:94. (c) Offline maintenance offline-workspace-operation-reconciliation.ts:30-118, called from maintenance/ephemeral-migration-data.ts:52. (d) Online variant :152-157 (**no production caller**) | (b) Caller holds finalization ownership, plus the in-process registry `isNativeWorkspaceFinalizationOperationActive` (workspace-operations.ts:114-119) and a later terminal attempt. (c) Advisory lock :41, committed coordinator with no lease :52-57, finalized sync hash :58-60, accepted result :65-70, later succeeded receipt :83-92. Never age | workspace-preservation | 1, 2 | B, C |
| Remote provision command intent | `workspace_operations.status` + `metadata.uncertain`, phase `remote_workspace_provision` | remote-workspaces.ts:973-975 (`running`, `uncertain:true`) | `running` / `uncertain=true` | `heartbeatRunId` + `metadata.epoch` (fenced by authority epoch/writerRunId :964) | Success only: remote-workspaces.ts:989-990. On a non-zero exit, a timeout (:980-982), or a crash, **no write settles the row** (grep finds no other writer) | none. Reservation for any other run is refused with `remote_workspace_provision_unverified` (:220-225). Offline migration counts it as a blocker (remote-workspace-migration-tree.ts:160, remote-workspace-migration.ts:237) | workspace-preservation | 1, 2, 3, 7 | B, C |
| Remote snapshot save (initial/checkpoint/final) | `workspace_operations.status`, phase `remote_workspace_snapshot` | remote-workspaces.ts:729 | `running`, `pending` | `heartbeatRunId` + `metadata.epoch`. Fenced by `assertOwned` and the authority writerRunId/epoch (:776-779) | Owner settle in `saveRemoteWorkspace`. Earlier saves are retired only after a final save commits: `retireQuiescedSaves` :592-630 | Save-work quiescence (`readSaveWork` activeIds/quiescedAt :616-618) plus a committed final snapshot (:597-608). Each save invocation records its controller process in `saveWork.owners`. The ownership reconciler (`settleAbandonedRemoteSnapshotSave`) settles a save `failed` when its active invocations' process is proven gone, or when it is quiesced (or saved before owner stamps) and its run is terminal | workspace-preservation | 1, 2 | B, C |
| Remote workspace migration op | `workspace_operations.status`, phase `remote_workspace_migration` | remote-workspace-migration.ts:375 | `running` | none (workspace id) | Explicit publication or repair by migration (unverified line). The runtime-control sweep skips it on purpose (workspace-operations.ts:319-323) | none | workspace-preservation | 1, 2 | B, C |
| Execution workspace runtime lease | `execution_workspace_runtime_leases` (row existence) | workspace-runtime-leases.ts:194-209 (create), :235-247 (renew), :255-273 (reclaim). Called only from routes/execution-workspaces.ts:567 | row present | `owner_key` `issue:`/`run:`/`agent:` (+ FK columns). No process identity | `release` :291-313. In production it is called only with `force` on archive (routes/execution-workspaces.ts:1270). Otherwise the lease is reclaimed lazily at the next claim (:250-283) | `evaluateStaleOwner` :85-119: issue hidden or terminal, run terminal, or **TTL/age** 30 min (:39, :90). An agent-scoped owner has TTL only (:116-118) | ownership | 1, 2 | A, C |
| Workspace runtime service (local process) | `workspace_runtime_services.status` | workspace-runtime.ts (insert line unverified) | `provisioning`, `starting`, `running` | `startedByRunId`, `ownerAgentId`. The pid lives in a local service registry file, not on the row | Startup `reconcilePersistedRuntimeServicesOnStartup` workspace-runtime.ts:8636, which adopts or stops each service (index.ts:1101, not awaited) | Registry record match (workspace-runtime.ts:8781-8797) plus `isPidAlive` local-service-supervisor.ts:218, :245-250. Same host only | ownership | 1, 2 | A, C |
| Remote workspace writer lane | `execution_workspaces.metadata.remoteWorkspace.writerRunId` (+ `epoch`) | remote-workspaces.ts:230 (epoch+1), :243 (new) | non-null writerRunId | writer run id + epoch | Final save sets it to null: remote-workspaces.ts:780-781. Migration: remote-workspace-migration.ts:516 | `readRemoteWorkspaceWriterHold` remote-workspace-writer-hold.ts:25-79: run status (:42), lease termination/stop receipts (:53-56), recovery-save progress (:63-76). The waiter gives up after **TTL/age** 60 min of writer inactivity (heartbeat/workspace-preparation.ts:1050-1051, run-dispatch/domain/wake-context.ts:36) | ownership | 1, 2, 3, 7 | A, E |
| Remote workspace unsaved-files flag | `execution_workspaces.metadata.remoteWorkspace.dirty` | remote-workspaces.ts:780-781 (`dirty: boundary !== "final"`) | `dirty=true` | writerRunId (same object) | Final save :781. Failed-run recovery native-runtime/native-failed-workspace-recovery.ts:52-60 (pins/saves). A writer that died during preparation (terminal, no resolved runtime, no native finalization, no save in flight) is ended at the last committed save by the ownership reconciler (`settlePreparationOnlyRemoteWorkspaceEpoch`) | Writer-hold rule (above). Lease termination receipt | workspace-preservation | 1, 2 | C |
| Remote snapshot ledger | `execution_workspace_snapshots.status` | remote-workspace-snapshot-storage.ts:73-83 (`pending`, deleteAfter = now + 7 d) | `pending`, `uploaded` | `source_operation_id`, `source_run_id` | Commit remote-workspaces.ts:782-784. Orphans become `delete_requested` by **TTL/age** 7 d from createdAt (remote-workspace-snapshot-retention.ts:9, :113-122), deferred while ops are running (:36) | none (age) | workspace-preservation | 2 | C |
| Git restore point | `execution_workspace_restore_points.status` | git-restore-point-storage.ts:146-155 | `pending` (and `expiring`) | none (workspace + generation) | → `active` :187-188. → `superseded` :141-145, :182-185, :208-216 | none found | workspace-preservation | 1, 2 | C |
| Git cache expiration intent | `execution_workspaces.metadata.gitCacheExpiration.completed` | git-workspace-expiration.ts:384-390, :401-406 | `completed=false` | `lockToken` (random, :384, :405). File locks git-workspace-expiration-locks.ts:72-76 | Deleting the key on completion git-workspace-expiration.ts:454. Restore/rehome deletes it (execution-workspaces.ts:4516, isolated-repository-rehome.ts:485) | Transaction advisory lock `execution_workspace_lifecycle:` (:302-303). Resumable by any worker using the same token (recover: git-workspace-expiration-locks.ts:57-63) | workspace-preservation | 1 | B, C |
| Legacy graceful-shutdown workspace settlement fence | `environment_leases.metadata.legacyShutdownWorkspaceSettlement.state` | legacy-shutdown-workspace-settlement.ts:90-99, called at heartbeat/recovery.ts:1275 (deadline now+30 s, :1183) | `pending` | `controllerBootId` (legacyControllerBootId) + runId | Owner `settled` :103-114 (recovery.ts:1323). Expiry `expired` :190-194 via sweep :78-87 (recovery.ts:2893, :2961) | Boot id compare plus in-process control (:144-146) **and** deadline **TTL/age** 30 s, renewed every 10 s (:12-13, :32-46, :147-148). A boot-id mismatch alone does not release | workspace-preservation | 2 | A, C |
| Legacy restore-recovery preservation hold | `environment_leases.lease_policy='retain_on_failure'` + `metadata.workspaceRestoreRecovery` | legacy-shutdown-workspace-settlement.ts:178-182. legacy-execution-recovery.ts:506 (`recordRequiredWorkspaceRestoreFailure`) | hold present | runId in the marker | `scheduleRecoveredWorkspaceCleanup` workspace-recovery.ts:488-508, only with `hasVerifiedWorkspaceRepair` (workspace-recovery-receipt.ts:90-166) | Saved-file receipt (succeeded `workspace_recovery` op plus `workspaceRecovery.status=recovered`) | workspace-preservation | 2, 7 | B, C |
| Native terminal-export retention | `environment_leases.metadata.nativeWorkspaceExportResume` (+ status `pending_cleanup`) | native-runtime/native-workspace-export-resume.ts:45-69 | marker present | `requestId` (UUID) + runId/resultId | `releaseCompletedNativeWorkspaceExportRetention` :74-100 (needs a **committed** coordinator plus a finalized sync hash plus destroy disposition). `settleNativeWorkspaceExportResume` :103-125 on a stopped receipt. sandbox-stop-and-retain.ts:212 | Provider stop receipt, or the finalized host sha | workspace-preservation | 2 | B, C |
| Recovery cleanup in-flight claim | `environment_leases.metadata.pendingCleanupInFlight` / `pendingCleanupAttemptId` / `pendingCleanupLeaseExpiresAtMs` | workspace-recovery.ts:252-253, :283 (keepalive :288-291) | `pendingCleanupInFlight=true` | attempt id = finalization ownership token | Cleared at workspace-recovery.ts:508. Other paths belong to the environment reader | **TTL/age** 15 min (`expiresAt > now`, legacy-shutdown-workspace-settlement.ts:165-169) | workspace-preservation | 1, 2 | A, C |
| System recovery attempt for retained work | `issue_recovery_actions.evidence.systemRecovery.state` | workspace-recovery.ts:184-191 (`reserveSystemRecoveryAttempt` system-recovery-state.ts:91-101, CAS `updateSystemRecovery` system-recovery.ts:65) | `scheduled`, `running`, `awaiting_evidence` | `attemptId` (UUID) + `generationId`. The attempt runs inside `withNativeWorkspaceFinalizationOwnership` (workspace-recovery.ts:443-444) | `complete` workspace-recovery.ts:392. `exhausted` by **TTL/age** window 30 min (system-recovery-state.ts:8, :97, :110; workspace-recovery.ts:187-189). Liveness stamp `systemRecoveryActiveAt` every 15 s (:199-208) | Finalization ownership lock or receipt (native reader). A `running` attempt is re-entered without any liveness check (system-recovery-state.ts:96) | workspace-preservation | 2, 4, 5 | C, F |
| Workspace recovery request | `issue_recovery_actions.evidence.workspaceRecovery.status` | workspace-recovery.ts:119-153 (`queued`, stage `verifying_stop`) | `queued`, `recovering` | runId + requestIds | → `recovered` / `blocked` (workspace-recovery-receipt.ts:9-22). Completed condition :28-50 | Same as system recovery | workspace-preservation | 4, 7 | E |
| Copyback-owner hold (RC-50) | `issue_recovery_actions.evidence.workspaceOwnerRecovery.state` | native-runtime/native-workspace-finalization-ownership.ts:184, :200. workspace-recovery.ts:466-480 | `operator_required` | recorded `owner` receipt (token, hostname, pid, processStartedAt, controllerBootId) | Board confirmation native-runtime/native-workspace-owner-recovery.ts:45-105, :114-164 (→ `resuming` :153-157). Ownership path ownership.ts:308 | Same host: `evaluateNativeControllerTakeover` (owner-recovery.ts:33-39). Other host: board-attested `stopEvidence` only | ownership | 2, 7 | A, C |
| Native copyback owner receipt | `heartbeat_runs.runner_profile_json.nativeWorkspaceFinalizationOwner` | native-runtime/native-workspace-finalization-ownership.ts:108, :259 | present | token, hostname, pid, controllerBootId, processStartedAt | Owner removes it at ownership.ts:344. Board removes it at owner-recovery.ts:86-89, :148-152 | Native reader (advisory lock ownership.ts:31-32, :121; boot/pid :208-220; platform proof) | ownership | 1, 2 | A |
| Native workspace sync reference (sync-out / copyback) | `heartbeat_runs.runner_profile_json.nativeWorkspaceSync.state` (+ lease stamp `environment_leases.metadata.nativeWorkspaceSync`) | native-runtime/native-workspace-sync.ts:1112 (`prepared`, via `persistRunReference` :612-637). Lease stamp :640-663 | `prepared` | none (run id; binding includes leaseId/providerLeaseId) | → `finalized` by `finalizePreparedRuntime` :848-886 (under finalization ownership). Local files removed by `cleanupNativeWorkspaceSync` :1254 | Relies on finalization ownership (native reader) | workspace-preservation | 1, 2 | B, G |
| Observed-run workspace preservation fence | `issue_recovery_actions.evidence.observedWorkspacePreservation.state` | native-runtime/native-observed-workspace-preservation.ts:182-187 (called from native-failed-workspace-recovery.ts:195) | `stop_pending` | coordinator `leaseOwner`, `controllerGeneration`, `providerAttempt`, source/coordinator sha256 | → `stopped` :218, called from native-environment-settlement-work.ts:105. **The same transaction sets `native_run_finalizations.phase='terminal_failure'` (:208-214)** | Fence compare (:144-157), remote termination receipt plus confirmed stop-and-retain (:205). The expired coordinator lease (:86) is **TTL/age**, gated by a 1 s lock_timeout (:32) | workspace-preservation | 1, 2, 6 | A, C, G |
| WEB evidence receipt | `heartbeat_runs.runner_profile_json.nativeHarnessFilesystemIndependence` (schema `paperclip.native-harness-web-evidence.v1`) | native-runtime/native-harness-filesystem-independence.ts:703-743 (write :735) | terminal receipt (no in-progress state) | `lastRunId`, `sourceRunId`, `scopeDigest`, factsDigest | Never released. Revalidated by `hasValidNativeHarnessFilesystemIndependence` :203-218 | Digest/fact compare (:191-201). Consumed only by the backup-migration gate (native-harness-backup-migration.ts:20-30) | workspace-preservation | — | B |

Non-durable, excluded: transaction advisory locks (execution-workspace-lifecycle-lock.ts:15, :63; workspace-source-lock.ts:50-51) end with the connection. The in-memory maps `activeRuntimeControls` (workspace-operations.ts:170-198), `liveRuntimeControlOperationIds` (:102) and `liveNativeFinalizationOperations` (:112) are also excluded. `notify*Work` calls (e.g. terminal-workspace-work.ts:6) are in-process hints, not outbox rows. `isRuntimeOwnedGitBranch` (execution-workspace-branch-ownership.ts:10-14) is a static cleanup-authority flag (`metadata.createdByRuntime` + version) with no in-progress state.

<a name="source-doc-plans-2026-11-07-ownership-inventory--accounting-and-budgets"></a>

##### Accounting and budgets

Scope: `server/src/services/{budgets,budget-exposure,run-cost-accounting,budget-reservations,budget-block-ownership,budget-evaluation-work,usage-receipts,accounting-transaction}.ts`, `native-runtime/native-usage-delivery.ts`, schema `packages/db/src/schema/{accounting,budget_evaluation_work,heartbeat_runs}.ts`. Paths below are relative to `server/src/services/` unless prefixed. Line numbers are from origin/master at f2d8a51027.

| Kind | Table.column (state col) | Writer (file:line) | In-progress states | Owner recorded | Current release rule (+ file:line) | Liveness/ownership proof (file:line) | Obligation | Invariants (1–8) | Plan sections (A–G) |
|---|---|---|---|---|---|---|---|---|---|
| Run budget reservation | `budget_reservations.state` (run_id set; schema `packages/db/src/schema/accounting.ts:52-75`) | `budget-reservations.ts:138` (`reserveRunBudget`, called from `heartbeat.ts:2938`) | `held` | none on the row. Uses `run_id` only. Recovery reuse is gated by `native_run_finalizations.lease_owner` plus `lease_expires_at > clock_timestamp()` (`budget-reservations.ts:99-103`) | → `settled`/`released` only inside `accountRunCost` (`run-cost-accounting.ts:278`). Undispatched release: the `heartbeat.ts:2953-2961` finally block sets `accountingProviderWorkStarted:false`, then calls `accountRunCost` | The reservation has no proof of its own. It settles when run accounting settles (see row 2). The recovery-owner check is a **TTL lease** (`budget-reservations.ts:22`, `:52`, `:103`) | accounting | 1, 2, 3, 5 | B, D |
| Run accounting debt | `heartbeat_runs.cost_accounting_pending` (+ `cost_accounted_at`) | `budget-reservations.ts:140`; `heartbeat/run-completion.ts:665`; `heartbeat/runtime-execution.ts:968`; `heartbeat.ts:2955`; `native-runtime/native-session-executor.ts:11729`; `usage-receipts.ts:162,187,214,624` | `true` while the run is terminal | none. The run id is the identity, and the receipt source is `usageJson.accountingReceiptSourceId` | → `false` at `run-cost-accounting.ts:277` (settle), `:235` (already accounted) and `:355` (stays `true` when late debt exists). Driven by `reconcileRunCosts` (`:435`) over `actionableRunAccounting` (`:382-399`) | Closure proofs (`run-cost-accounting.ts`): `closedNativeReceiptSource` `:90-99` (local: pid/pgid null **and** last process event = `native.local_process_stopped`; remote: termination receipt on every lease `:57-70`); `nativeProviderWorkNeverStarted` `:108-120`; `preProviderFailure` flags `:41-42`, `:253-254`; **TTL/age**: `closureEvidenceTimedOut` `:138-144` (`ACCOUNTING_CLOSURE_TIMEOUT_MS` = 7 min + 3 min = 10 min, `:135`) | accounting | 1, 2, 3 | D, C |
| Receipt-closure wait marker | `heartbeat_runs.usage_json->>'accountingReceiptReady'` (`false`) | `budget-reservations.ts:141`; `native-runtime/native-usage-delivery.ts:37`; `usage-receipts.ts:584`, `:188`, `:624` | `false` | the source id (`accountingReceiptSourceId`), a recorder uuid (`usage-receipts.ts:553`) or `uuid(runId:runnerInstanceId)` (`native-usage-delivery.ts:26`) | Cleared when a complete receipt is persisted (`usage-receipts.ts` ~`:214-223`, unverified exact line). Otherwise settled as unpriced or a lower bound by `accountRunCost` once closure is proven or the closure timeout passes (`run-cost-accounting.ts:268-271`) | Same closure proofs as row 2, plus the 10-min **TTL/age** fallback | accounting | 2, 3 | B, D |
| Usage-capture failure | `usage_json->>'accountingCaptureFailed'` (`true`) | `usage-receipts.ts:624` (`persistFailure`); `:188` (receipt after source handoff) | `true` | source id (guarded at `usage-receipts.ts:618`, `:627`) | **No automatic release.** `accountRunCost` returns false (`run-cost-accounting.ts:250`), and `actionableRunAccounting` excludes the run (`:389`). The run stays `cost_accounting_pending=true` until an operator correction (path unverified) | none | accounting | 2, 3, 7 | D |
| Late-receipt debt | `usage_json->>'accountingLateReceiptPending'` + `accountingLateReceiptDebts` | `usage-receipts.ts:162-165` | `true` | none (debt map keyed by receipt id) | `reconcileLateRunUsageReceiptInTransaction` (`usage-receipts.ts:295`, update `:342`), called from `run-cost-accounting.ts:231` | the receipt id compare `accountingLateReceiptId` vs `AttemptedId` (`run-cost-accounting.ts:387`) | accounting | 2, 4 | D |
| Receipt-source fence map | `usage_json->'accountingReceiptSourceFences'` (map sourceId→last sequence) | `usage-receipts.ts:581-584` (`createRunUsageRecorder`: **always writes the key, `{}` on first bind**); `native-runtime/native-usage-delivery.ts:32-35` (adds an entry only when a prior source exists) | n/a. This is a fence, not a state. Read as "provider work began / restart-derived" when non-empty | prior source ids | never released; it is history | Read as evidence at `run-cost-accounting.ts:112` (empty ⇒ provider never started) and `budget-exposure.ts:168` (non-empty ⇒ restart-derived ⇒ exempt from the unpriced block). Fencing of late producer receipts happens at `usage-receipts.ts:118-119`, `:175-187` | accounting | 1, 6 | B, G |
| Usage-receipt journal row | `run_usage_receipts` (`complete` bool) (`schema/accounting.ts:23-38`) | `usage-receipts.ts:110-113` | `complete=false` (partial checkpoint) | `source_id` + `sequence` (unique `:35`) | immutable. Its existence is read as "provider started" (`run-cost-accounting.ts:113-114`) | none (append-only) | accounting | 4 | B |
| Usage-receipt spool file (durable file) | `<instanceRoot>/accounting-receipts/<id>.json` (`idle-local-work.ts:18`), with `retry-*.json` on failure | `usage-receipts.ts:63-75` (`spoolUsageReceipt`) | file present | none (the envelope carries company/run/source) | `replayUsageReceipts` deletes the file after the DB persist (`usage-receipts.ts:454-475`). Recorder bind imports and removes it (`:567-586`). `accountRunCost` removes it after commit (`run-cost-accounting.ts:375-378`) | none. A local file on an ephemeral filesystem is lost on host replacement (unverified against `ephemeral-server-contract.ts`) | accounting | 2, 4 | B, C |
| Recorder durability probe file | `<spool>/<sourceId>.probe` | `usage-receipts.ts:557-558` | transient | none | removed in a `finally` at `:558`. Leaks on SIGKILL | none | accounting | 8 | — |
| Budget-evaluation input | `budget_evaluation_work` row (`schema/budget_evaluation_work.ts:5`) | `budget-evaluation-work.ts:10` (called on every reservation, settlement and receipt) | row exists | none | consumed by `flushBudgetEvaluationWorkPage` (`budgets.ts:1283-`), from the budgetEnforcement worker (`budget-enforcement-worker.ts:48`; retry 1 s, coalesce 1 s `:35-36`) | none. Admission blocks when the oldest row is **> 15 s old** (TTL/age, `budgets.ts:866-870`, `budget-evaluation-work.ts:23-29`) | accounting | 3 | D, E |
| Scope budget hold | `companies.pause_reason='budget'`, `projects.pause_reason='budget'`, `agents.lifecycle_holds @> ['budget']` (`budgets.ts:126,148,168`) | `budgets.ts:403`, `:427` (`pauseAndCancelScopeForBudget` `:434`) | held | none | `resumeScopeFromBudget` (`budgets.ts:448`), called when no policy reaches a hard stop (`:826-833`, `:752`). Admission refuses while held (`:860-861`) | `hardStopReached` (`budgets.ts:272-275`) | accounting | 3 | D |
| Service-invocation reservation (decision / prompt-injection / fast-response) | `budget_reservations.state` (one of the `*_invocation_id` / `fast_response_request_id` set) | `decision-models.ts:284`; `prompt-injection-prevention.ts:243`; `fast-responses.ts:945` | `held` | none (invocation id) | settle/release on completion only when `costStatus !== 'unpriced'` (`decision-models.ts:217`, `prompt-injection-prevention.ts:178`, `fast-responses.ts:691-693`). **Unpriced ⇒ stays held** until a manual cost correction (`billing-reconciliation.ts:151,159,165`) | **TTL/age**: stale `running` invocations are settled as interrupted after 120 s (`decision-models.ts:302`, `prompt-injection-prevention.ts:269`); fast-responses use `expiresAt` + 30 s (`fast-responses.ts:1120-1126`). Wake deadline 120 s (`run-cost-accounting.ts:406-413`) | accounting | 2, 3 | B, D |
| Browser-use budget hold | `browser_use_runs.result->'paperclipBudgetHold'->>'state'` | `browser-use.ts:586-588`; `dispatchCommittedAt` `:638`; re-held `:1127-1128` | `held` (+ `billingUnknown`) | `invocationId` (checked at `budget-exposure.ts:94`); lease fence `runLeaseFence` (`browser-use.ts:1250`) | `released` (`browser-use.ts:682`, `:1250`), `settled` (`:1147-1150`) | provider run id / `dispatchCommittedAt` (`browser-use.ts:634`, `:1240-1244`) | accounting | 1, 2, 3 | B, D |
| Native finalization lease, used here as a recovery-owner proof | `native_run_finalizations.lease_owner/lease_expires_at` (owned by the native-runtime reader) | not written here | n/a | `lease_owner` | n/a | **TTL lease** read at `budget-reservations.ts:20-23`, `:49-52`, `:101-103`. `resultId`/`phase` read as "recovering" in `budget-exposure.ts:142-146` and as "settled coordinator" in `run-cost-accounting.ts:85-88` | ownership | 1, 2 | A |

<a name="source-doc-plans-2026-11-07-ownership-inventory--wake-queue-and-recovery"></a>

##### Wake queue and recovery

Scope: `server/src/services/heartbeat/queue.ts` (q), `server/src/modules/wake-queue/**` (wq), `server/src/services/recovery/service.ts` (rs), `heartbeat/recovery.ts` (hr), `heartbeat/run-state.ts`, `idle-retry-schedule.ts`, `legacy-process-settlement.ts` (lps), `case-handoff-lifecycle.ts` (chl), `run-log-authority.ts`, `execution-blocker.ts` (eb), `pre-dispatch-*.ts`, `explicit-native-continuation.ts` (enc), `legacy-run-task-ownership.ts`, the claim paths in `heartbeat.ts` (hb), and `legacy-controller-lease.ts` (lcl), the lease these paths use.
All paths are relative to `server/src/services/` unless noted. Native-run finalization leases (`native_run_finalizations`) appear here only where this subsystem reads them. They belong to the native/upgrade inventory.

| Kind | Table.column (state col) | Writer (file:line) | In-progress states | Owner recorded | Current release rule (+ file:line) | Liveness/ownership proof (file:line) | Obligation | Invariants (1–8) | Plan sections (A–G) |
|---|---|---|---|---|---|---|---|---|---|
| Wake request (queued) | agent_wakeup_requests.status (db schema agent_wakeup_requests.ts:29) | q:4322/4331/4421 (enqueue); q:1643 (re-queue after suppression race) | `queued` | none (runId link only, set at run creation) | → `claimed` at run claim q:1412, q:4885; → `coalesced` q:4464/4473, wq/adapters/postgres.ts:1060; → `skipped`/`cancelled` by gates (§1b) | none. It is valid while its run row is queued. | ownership (work-intent delivery) | 4, 7 | E |
| Wake request (deferred behind issue lock) | agent_wakeup_requests.status = `deferred_issue_execution`, payload.executionWait, payload._paperclipWakeContext | q:3384 (deferBlockedExecution); q:4039; deferred-execution-wait.ts:13 (updates condition) | `deferred_issue_execution` (runId null) | none. It implicitly waits on issues.executionRunId. | Release drain wq/application/use-cases.ts:135. Promotion is a CAS in wq/adapters/postgres.ts:497 → new queued run. Terminal endings: `cancelled` (postgres.ts:353), `failed` (postgres.ts:387, when the agent is not invokable). Backstop: deferred-receipt-work.ts:90/111 rechecks updatedAt+30 s. | The issue lock is released: run terminal + `hasPendingRunCleanup` false (eb:70) | ownership (work-intent delivery) | 3, 4, 7 | E, D |
| Wake request (claimed) | agent_wakeup_requests.status = `claimed`, claimedAt, runId | q:1412, q:4887 | `claimed` | runId | Its run settles it: `setWakeupStatus(...,"failed")` hr:2724, q:743 (`skipped`/`failed` on a chat-control stop). Native-status intents: re-dispatch at claimedAt + 60 s (deferred-receipt-work.ts:88/109) | Run status. For native-status intents, **TTL/age 60 s** | ownership | 2, 4 | E, C |
| Queued run | heartbeat_runs.status = `queued` | wq/adapters/postgres.ts (finalizePromotedWake), q enqueue | `queued` | none | claimQueuedRun q:808 → `running`. The claim cancels the run when: agent gone/invalid org chain (q:880-898), budget hard stop (q:917), daily cap (q:933 → q:437), pause hold (q:970-1007), blocked dependencies, stale gate (run-dispatch adapters/postgres.ts:1137). Startup: q:1897 fast path, q:1863 full pass | n/a | ownership | 3, 4, 8 | D, E |
| Legacy controller lease (running run) | heartbeat_runs.controllerBootId, controllerLeaseExpiresAt, executionStage (`preparing`→`dispatching`→`settled`) | lcl:30 `legacyControllerClaim`, committed with the claim UPDATE at q:1321/q:1428/q:1495. Renewed every 10 s: lcl:41/lcl:242 | status `running` + lease not expired | controllerBootId = `legacyControllerBootId` (lcl:8, random UUID per process) | Normal: clear lease at hb:4044-4050. Crash: `recoverActiveExecutions` hr:2374 → `revokeExpiredLegacyControllerWithState` lcl:116 (swaps in a random boot id) → `failed/process_lost` hr:2696 → `releaseIssueExecutionAndPromote` hr:2763 | **TTL/age** lease expiry 60 s (lcl:9, lcl:132). Then **TTL/age** `updatedAt` ≥ 5 min (hr:2378, hr:2580), skipped only when stage=`preparing`, the boot id differs and there is no pid (hr:2572). Boot-id compare lcl:51. Local child pid/group check `isProcessAlive` hr:308 (no host check for legacy) | ownership | 1, 2, 8 | A, C, G |
| Legacy run process identity | heartbeat_runs.processPid, processGroupId, processStartedAt | adapter spawn (via run-state/heartbeat; writer not traced here, **unverified**) | `running` with pid recorded | pid + pgid (no host stamp) | hr:2600-2630: if the pid is alive → mark `process_detached` and recheck every 30 s. rs:6096 `terminalizeOrphanedRunningRun` → `interrupted/orphaned_running_run` | hr:308 `isProcessAlive` (EPERM=alive) vs rs:6186 `isPidAlive` local-service-supervisor.ts:245 (EPERM=dead). Neither checks host/pid namespace for legacy. | ownership | 1, 2 | A |
| Detached-process marker | heartbeat_runs.errorCode=`process_detached` while `running` | hr:2618-2621 | `running` | pid/pgid | Cleared only when the pid dies, then the next sweep reaps the run (hr:843-845 adoption path). Rechecked every 30 s (hr:2636) | pid liveness hr:2598-2605 | ownership | 2, 7 | A, C |
| Hot-restart adoption marker | heartbeat_runs.resultJson.hotRestartAdoption | hr:826 (`mergeHotRestartAdoptionResultJson` hr:351) during `reconcileHotRestartAdoption` hr:639 | `running` | pid/pgid + intent | Run stays running while the pid lives. The reaper skips it and rechecks every 30 s (hr:2607-2610) | `isProcessAlive`/`isProcessGroupAlive` hr:815-816 | ownership | 2 | A, C |
| Native run controller lease (read here) | native_run_finalizations.controllerBootId/controllerPid/controllerProcessStartedAt/leaseExpiresAt/leaseOwner/controllerGeneration | native runtime (out of scope) | phase `observed`, `retryable_failure`, recoveryState `awaiting_*` | boot+pid+start time (+ generation) | hr:941 `recoverNativeRunsAfterRestart`. Unprovable cases are held with `markNativeOwnershipUnverified` hr:2019, called at hr:2542 | Exact identity match hr:2491-2498. Locality `nativeProcessIsLocal` hr:1995 (hostname + process-identity event). **TTL/age** lease expiry hr:2410-2412, hr:2503 | ownership | 1, 2, 6 | A, C, G |
| Issue execution lock | issues.executionRunId, executionAgentNameKey, executionLockedAt | q:1139 `bindClaimedIssueExecution`; q:1569; q:3729; retries.ts:1248 (handed to the scheduled retry); wq/adapters/postgres.ts:563/718/784/1403; run-lifecycle.ts:2553 | non-null | run id | Release: wq use-cases.ts:983 → postgres.ts:1255. Cancellations clear it at q:762/1276/1391/1653/1703/3536/3687/3919. Backstop: `sweepStaleIssueLocks` rs:6351 (clears at rs:6519, but not while the run is live or a `retryable_failure` resume is pending, rs:6462-6536) | The successor claim requires the predecessor run to be terminal, not in `liveRunExecutions` (process-local), and `hasPendingRunCleanup`=false (q:1126-1129, eb:70). `hasPendingRunCleanup` fails closed: `state?.pending !== false` (eb:102) | ownership | 2, 3, 7 | C, D |
| Issue checkout lock | issues.checkoutRunId | issues.ts:7853/7915 (agent checkout), plugin-host-services.ts:2305 | non-null | run id | issues.ts:7976/8054/12823; retries.ts:1249; rs:6519 | Referenced run is terminal (rs:6452 `isCleanable`). No process proof. | ownership | 2, 7 | C |
| Scheduled retry run | heartbeat_runs.status=`scheduled_retry`, scheduledRetryAt/Attempt/Reason | retries.ts:1120 (keeps the issue lock, retries.ts:1248) | `scheduled_retry` | none (time-owned) | Due time → `promoteDueScheduledRetries` retries.ts:1757 → run-dispatch use-cases.ts:32. Cancellation sweep scheduled-retry-cancellation.ts:13 (hr:2804) | Due time (schedule). Idle sleep allowed only with a same-boot settlement receipt (idle-retry-schedule.ts:100/123/132) | ownership | 5, 7 | F, E |
| Retry/attempt budget counters | heartbeat_runs.contextSnapshot.executionRetryAccounting.failureRetries; scheduledRetryAttempt; processLossRetryCount (db heartbeat_runs.ts:107) | retries.ts:535/589/1080/1129 via `accountingForScheduledRetry` execution-recovery-attempt.ts:69 | counter < max (2: retries.ts:135-152) | n/a | Exhaustion → not_scheduled (retries.ts:530-560) | n/a. See §5 | accounting (attempt budget) | 5 | F |
| Execution reconciliation hold | issue_recovery_actions.status ∈ {active, escalated} with cause ∈ EXECUTION_RECONCILIATION_CAUSES (packages/shared execution-projection.ts:59) | rs (stranded recovery, e.g. rs:1958, rs:3110); enc:785 | `active`, `escalated` | ownerType/ownerAgentId/ownerUserId (a person or agent, not a process) | Operator resolution; `reconcileActiveRecoveryActions` rs:3461; enc:627 (resolved on explicit continuation) | Inferred evidence: `executionBlockerPredicate` eb:106, `getExecutionBlocker` eb:224, `noRetainedExecutionPredicate` pre-dispatch-execution-evidence.ts (about 12 absent-column checks) | ownership | 3, 7 | C, D |
| Legacy process settlement receipt | heartbeat_runs.legacyProcessSettlement (json receipt) | lps:66 `recordLegacyProcessSettlement`, lps:96 preparation variant (called at hb:4082/4091) | null while not settled | controllerBootId (must equal **current** boot, lps:68/98) | Written once by the owning boot after cleanup | Exact identity match lps:47. Only the same boot can write it. | ownership | 2 | A, B |
| Case-handoff source release marker | heartbeat_runs.resultJson.caseHandoffExecutionReleased; case_handoffs.state (`awaiting_release`, `pending_dispatch`, `delivered`) | chl:232; cleanup intent event chl:29 (written before provider dispatch, hb:3009/3543) | `awaiting_release` | controllerBootId + host + pid in the intent payload (chl:40-42) | `isCaseHandoffSourceReleased` chl:249. Blocks the successor claim (q:1080-1092) | `localProcessAbsent` chl:23 (ESRCH only), hostname match chl:89, remote stop receipts chl:265 | ownership | 2, 3 | A, B |
| Run-log writer authority (read-only gate) | heartbeat_runs.controllerBootId/leaseExpiresAt; native_run_finalizations.leaseOwner/controllerBootId/leaseExpiresAt | n/a | `running` | boot id | Throws `run_log_writer_authority_lost` (run-log-authority.ts:30-60) | Boot-id compare and **TTL/age** lease expiry (run-log-authority.ts:31-35, 52-58) | ownership | 6 | A, G |
| Pending-cleanup environment lease claim (read here) | environment_leases.metadata.pendingCleanupController/InFlight/LeaseExpiresAtMs | env runtime | `pending_cleanup` + in-flight | `ControllerProcess` (bootId, pid, hostHash) | `releaseLostPendingCleanupClaims` hr:1442 | `controllerProcessExited` controller-process-identity.ts:83 (the shared primitive) | workspace-preservation | 1, 2 | A, C |
| Orphaned active environment lease (read here) | environment_leases.status=`active` for a terminal run | env runtime | `active` | heartbeatRunId | `sweepOrphanedActiveLeases` hr:1625 | **TTL/age**: updatedAt ≤ now − backoff (5 min in live work hr:2960; staleThreshold=0 at startup) hr:1631/1651 | workspace-preservation | 2 | C |

<a name="source-doc-plans-2026-11-07-ownership-inventory--1b-terminal-wake-outcomes-and-temporary-refusals"></a>

###### 1b. Terminal wake outcomes and temporary refusals

"T" means the refusal can be temporary. Each of these writes a terminal row (`skipped`, `cancelled` or `failed`) with no promotion path. A durable caller receipt (`executionWaitRequestId`) is the exception: it is kept as `deferred_issue_execution` (q:2452-2459).

- `heartbeat.scheduling_suppressed` (q:2527). **T**: a DB restore or worktree mode ends. Task drain is exempt (q:2524).
- `company.inactive` (q:2550). **T** if the company is paused. A user request gets a 409 instead.
- `budget.blocked` (q:2732). The skip row is written at admission for any budget block. The claim path treats only a board-owned block as terminal (q:917). Admission does not make that distinction. **T** for accounting-settling holds.
- `agent.not_invokable` (q:2747). **T** for paused or `pending_approval`. Setup is exempt (q:2744).
- `heartbeat.disabled` / `heartbeat.wakeOnDemand.disabled` (q:2761/2765). Configuration.
- `heartbeat.timer.no_actionable_work` (q:2774). Not work.
- `heartbeat.worktree_execution_cutoff` (q:2649, q:3465). Configuration.
- `issue_tree_hold_active` (q:2799). **T**. The tree-resume path only revisits *cancelled runs* (issue-tree-resume.ts:171-199), not skipped admission wakes. Another re-wake path is **unverified**.
- `issue_dependencies_blocked` (q:3817 via execution-wait.ts:14). **T**. Covered by the separate dependency backstop rs:5782, which re-wakes rather than promoting this row.
- `execution_reconciliation_required` (q:3384 else branch, recordExecutionWait). **T**.
- `issue_rewake_throttled` (q:4224). **T**.
- Daily cap (q:4265, q:4674). Claim-time path q:437 → run `cancelled`, wake `skipped`. **T**: resets daily.
- Chat-control recovery `unresolved` (q:3001 admission; q:695-760 dispatch → run `failed` + wake `failed`). **T**: the code is `CHAT_CONTROL_RECOVERY_UNRESOLVED_CODE`, meaning the stop proof is not yet available. At claim it returns null and stays queued (q:695). At admission and dispatch it is terminal.
- Issue missing or state-guard mismatch (q:3149, q:3211), native-status target gone/reassigned (q:4965), worktree needs project code (q:3949). Task changed, so these are legitimately terminal.
- Release drain (wq use-cases.ts):
  - `cancel_pause_hold` → `cancelled` (use-cases.ts:311, policy.ts:192). **T**: a pause hold is temporary.
  - `fail_not_invokable` → `failed` (postgres.ts:387). **T** for `pending_approval` and for manager_missing/reporting_cycle. Only `paused` defers (policy.ts:196, postgres.ts:230).
  - Queued-comment discard, terminal task, or reassignment cancels: legitimate.
- Claim (q:880-898): `invalidOrgChain`/`terminated` cancels queued runs (agent-invokability.ts:162). Org chain is **T**: a manager can be re-added.

---

<a name="source-doc-plans-2026-11-07-phase2-reconciler-data"></a>

## Phase 2 reconciler data: harsh local chaos waves

来源 `doc/plans/2026-11-07-phase2-reconciler-data.md`

<a name="source-doc-plans-2026-11-07-phase2-reconciler-data--phase-2-reconciler-data-harsh-local-chaos-waves"></a>

### Phase 2 reconciler data: harsh local chaos waves

Status: Phase 2, step 1 deliverable, 2026-11-07.
Plan: [`2026-11-07-durable-ownership-and-reconciliation.md`](PLANS-5.md#source-doc-plans-2026-11-07-durable-ownership-and-reconciliation).
Inventory: [`2026-11-07-ownership-inventory.md`](#source-doc-plans-2026-11-07-ownership-inventory). Budgets: `server/src/services/native-runtime/native-speed-budgets.ts` (#19863).

<a name="source-doc-plans-2026-11-07-phase2-reconciler-data--summary"></a>

#### Summary

Phase 1's light waves showed zero invariant violations. Five harsher local waves, all unmasked, change the picture in three ways:

1. **The existing per-subsystem paths settle most run-lifecycle records within 45 s of `ready`, but this is not a bound.** Most owners proven gone were seen while the control plane was down or recovering, and they were settled before the first sampler pass more than 45 s after `ready`. There are three exceptions:
   - one active environment lease of a terminal run settled 119 s after `ready`;
   - in the s9204 storm, six native claims were still proven gone during the load-61 window;
   - the leak in finding 2.

   The 20 s sampling interval limits all of these numbers.
2. **One kind leaks: a claimed wake whose run ended without settling it.** Native restart recovery blocked a run (`native_restart_recovery_blocked`, `execution_recovery_budget_exhausted`) and ended it, but left the run's assignment wake `claimed`. It stayed that way for more than 24 minutes, until the wave ended. Nothing releases it. Rule I2 caught it. This is the first Phase 2 settle target the data found. Its PR is listed under "Step 2" below.
3. **Unowned and unstamped records are the main I1 finding:**
   - `environment_pending_cleanup` (61 records across the valid waves). These are cleanup jobs that are queued but not claimed, so they have no owner by design.
   - `usage_receipt_spool` files (4 records).
   - `run_accounting_debt` rows. They are always `unprovable`, because they carry no owner stamp.

Long holds (K4 up to 579 s, so outages up to 588 s, past the Runner's 7-minute reconnect grace) all recovered: 6 of 6 tasks passed. Crash loops passed too (6 of 6).

TTFT, boot and restart recovery stay within the p50 budgets for cold starts and for recovery. The exceptions are claude cold TTFT, at the budget (16.3–17.5 s against 16.5 s), and warm follow-ups on claude (about 3×) and codex (slightly over). See "Speed".

One Daytona wave ran afterwards. It found the claimed-wake leak again, slower remote settling (76–107 s), and a Retry blocked by the company-wide accounting gate. See "Daytona wave".

<a name="source-doc-plans-2026-11-07-phase2-reconciler-data--waves"></a>

#### Waves

All waves ran local, unmasked, with `--keep`, on Apple M5 Max (18 cores) alongside other sessions. Every fault receipt records the host load (`loadAvg1m`).

| Wave | Base | Shape | Graded | Crossed a fault | Passed | Faults |
|---|---|---|---|---|---|---|
| `w-20261107T221244-s9201` | `ee556a266d` + harness flag | K13 storm 45 min, 5 in flight, triggers `time,result` | 58 | 30 | 51 | 16 (K1 ×2, K2 ×10, K6 ×4), load 3.5–10.2 |
| `w-20261107T221303-s9202` | same | K6 crash loop, 6 tasks, 3 adapters | 6 | 5 | 6 | 5, load 4–10 |
| `w-20261107T221304-s9203` (first run) | same | K4, holds up to 600 s | 6 | 5 | 3 | 5. Invalid: harness defect, see below |
| `w-20261107T225750-s9203` (rerun) | `ee556a266d` + harness fix | K4, holds 294–579 s | 6 | 6 | 6 | 6, outages 306–588 s |
| `w-20261107T231436-s9204` | `94718ce168` + harness | K13 storm 40 min, 6 in flight, K4 holds up to 600 s mixed in | 42 | 31 | 36 | 13 (K1 ×5, K2 ×5, K4 ×2 at 421 and 215 s, K6 ×1) |

Failure classes:

- **Harness (T):** the first K4 run failed 3 tasks on R1. Its outage receipt required `ready` within 420 s of the stop, so every hold over about 405 s failed the fault. #19797 raised the hold cap to 600 s but never made it usable. The fix is in this PR: runner suites keep the 420 s bound, and chaos passes hold + 420 s.
- **Storm shape (not P):** 8 B5 tasks failed R1 across both storms. Each crossed 10–16 faults. A 4-minute `bench.sh` killed every 2–4 minutes cannot finish within its budget, and every one of these issues still ended `done`. This is the long-tool boundary (B6) under a storm, not an ownership record.
- **Agent quality (Q):** 3 T-oracle failures (`brief_contains_followup_marker`). Two crossed no fault.
- **Load (E):** in the s9204 storm, fault f12 fired at load 61 and f13 at load 24. f13's server did not become healthy within 180 s. My own concurrent test run caused the load. The last A1 R1 failure falls in this window, and so do the sampler's I2 hits on six native claims.
- **Product (P), new:** the stuck claimed wake (finding 2).

<a name="source-doc-plans-2026-11-07-phase2-reconciler-data--per-kind-data"></a>

#### Per-kind data

There are two sources:
- the product reconciler's `recovery.invariant_violation` rows in each kept database;
- a read-only sampler that ran the Phase 1 pass (`record: false`) against each wave's database every 20 s.

The sampler counts in the second table skip passes that fall inside a fault window (from fault start to `ready` + 45 s), because nothing can settle while the server is down.

Violations recorded by the reconciler, counted as distinct records:

| Rule | Kind | s9201 | s9202 | s9203 rerun | s9204 | Example | Meaning |
|---|---|---|---|---|---|---|---|
| I1 | `environment_pending_cleanup` | 47 | 4 | 4 | 6 | `00cb373d…` (run `13d667d1…`) | Unclaimed cleanup obligations name no owner by design. A modelling gap, not a leak: every one reached `expired` within about 1 min. |
| I1 | `usage_receipt_spool` | 3 | 0 | 0 | 1 | `2357b5be…` | Spool files carry no owner stamp. |
| I2 | `wake_request_claimed` | 0 | 0 | 1 | 0 | wake `6b3c4cce…`, run `7c45860b…` | Run failed at 23:19:41 (`native_restart_recovery_blocked`). Wake still `claimed` at the end of the wave (23:44+). A real leak. |
| I4 | `wake_request` | 0 | 0 | 1 | 0 | `f7082368…` | False positive. The wake failed "Process lost… retrying once", and retry run `1820a14b…` delivered it and succeeded. The report's refusal regex matches "retry". |

There were no I3 violations: no run held admission past the 10-minute accounting closure in any wave. There were no I7 violations.

Owner verdicts from the sampler outside fault windows (record-passes):

| Kind | Peak in progress | Gone | Alive | Unprovable (reason) |
|---|---|---|---|---|
| `environment_run_lease_active` | 56 | 1 (`owner_run_terminal`, settled 119 s after ready) | 3,636 | 0 |
| `issue_execution_lock` / `issue_checkout_lock` | 8 | 0 | 846 each | 0 |
| `wake_request_claimed` | 8 | 2 (the leak above) | 846 | 0 |
| `native_executor_claim` | 6 | 1 (load window) | 285 | 0 |
| `native_restart_recovery_claim` | 7 | 5 (load window) | 548 | 0 |
| `native_accepted_result_lease` | 1 | 0 | 3 | 0 |
| `run_accounting_debt` | 3 | 0 | 0 | 44 (`no_owner_stamp`) |
| `legacy_controller_lease` | 1 | 0 | 0 | 4 (`missing_identity`) |
| `environment_pending_cleanup` | 29 | 0 | 0 | 78 (`no_owner_stamp`) |

Gone owners seen while the server was down or recovering, in record-passes over all waves:

| Kind | Record-passes |
|---|---|
| `native_restart_recovery_claim` | 72 |
| `native_executor_claim` | 56 |
| `wake_request_claimed` | 61 (K4 rerun) |
| `native_accepted_result_lease` | 3 |

Except for the claimed wake, one environment lease (119 s after `ready`) and the load window above, existing paths settled them before the first pass more than 45 s after `ready`. Pending-cleanup leases were retried and released 46–58 s after their run finished. That is far below the inventory's 5-minute age rule, which never fired.

What this does and does not show:
- These waves reach the run-lifecycle kinds, the issue locks and the wake queue. They do not reach the remote, workspace-operation, sandbox or accounting kinds that hurt the overnight campaign most: teardown claims, create intents, writer lanes and the age-only list in the inventory. Those need Daytona waves or the crash-point suite.
- "Within 45 s" describes most records, with the exceptions above. It is a sampling observation (20 s passes), not a measured latency or a guarantee.

<a name="source-doc-plans-2026-11-07-phase2-reconciler-data--speed-against-the-19863-budgets"></a>

#### Speed against the #19863 budgets

Runs that no fault crossed, merged over both storms (n in brackets), in seconds:

| Adapter | Start | TTFT p50 (budget p50) | TTFT p95 (budget p95) | Boot p50 (budget p50) | Boot p95 (budget p95) |
|---|---|---|---|---|---|
| claude | cold | 16.3–17.5 [18] (16.5) | 23.5–30.8 (30.0) | 4.2 (9.0) | 4.8–6.8 (20.5) |
| claude | warm | 27.6–29.9 [13] (9.5) | 54.4–76.6 (28.5) | 1.8–2.0 (3.5) | 4.2–5.3 (16.5) |
| codex | cold | 4.8–4.9 [20] (6.0) | 6.2–7.6 (17.0) | 1.6–1.8 (2.5) | 3.1–3.6 (7.0) |
| codex | warm | 10.2–11.0 [12] (10.0) | 18.4–72.8 (28.5) | 2.5–2.6 (5.0) | 4.2–4.7 (16.5) |
| opencode | cold | 10.8–11.0 [23] (17.5) | 16.3–22.1 (49.0) | 6.7 (12.0) | 9.2–9.9 (37.0) |
| opencode | warm | 19.3 [2] (26.5) | 94.5 (88.0) | 6.1 (22.0) | 6.4 (65.5) |

Ranges give the two storms' values. The crash-loop and outage waves had only 1–2 uncrossed runs per cell, all inside these ranges.

Restart recovery, from `ready` to the recovered run's next provider event. A sample counts only when that event comes before the next fault starts. Otherwise the run has no next event for this fault, because a later event measures a later fault.

| Adapter | p50 s1 / s2 (budget 15.0 / 6.5 / 25.5) | p95 s1 / s2 (budget 22.5 / 8.0 / 38.5) | Samples |
|---|---|---|---|
| claude | 5.0 / 4.2 | 9.4 / 5.4 | 21 / 17 |
| codex | 4.5 / 4.6 | 9.1 / 9.1 | 36 / 24 |
| opencode | 10.8 / 10.3 | 14.3 / 13.4 | 28 / 18 |

Crash loop (s9202): claude 3.4 / 4.7 s (n 5), opencode 9.5 / 10.4 s (n 6); no codex run crossed a fault.

K4 rerun (s9203, outages 306–588 s): of 10 runs in flight at a fault, only 2 emitted a provider event before the next fault: claude 5.8 s and opencode 10.8 s, both within budget. The other 8 (all 4 codex runs included) had no event before the next fault. After an outage past the reconnect grace, the run continues through a retry or a new run, not by reattaching, so this metric does not measure it. A first version of this table counted events after later faults, which inflated the s9204 p95 to 42–49 s.

Findings:
- **Warm follow-up TTFT is over budget on claude (about 3×) and slightly on codex.** In C1 the follow-up comment is posted while the first turn is still running. TTFT is anchored at message acceptance, so it includes waiting for the live turn to finish. The baseline measured idle follow-ups. This needs a TTFT anchor that separates "queued behind the live turn" from "turn start to first token" before it is called a regression.
- Codex restart-recovery p95 (9.1 s in both storms) is just over its 8.0 s budget, with 4 run-log breaches (max 9.4 s) in the first storm.
- Recovery after an outage past the reconnect grace needs its own metric: from `ready` to the first provider event of the run that continues the task (the retry), not of the interrupted run.
- No change in this phase adds work before `turn.start`. The settle paths run in restart recovery and in the background reconciler.

<a name="source-doc-plans-2026-11-07-phase2-reconciler-data--daytona-wave-2026-11-08"></a>

#### Daytona wave (2026-11-08)

One wave ran on Daytona with the same reconciler and budget instrumentation: `w-20261108T012041-s9301`. Its setup:
- the controller ran at docs head `197e5165a4` (runner content ID `0a65c1e5…`);
- the signed `image_only` runner image `ghcr.io/paperclipai/paperclip-daytona-runner@sha256:35823e49…` was built from master `1de794c` with the same content ID;
- 6 tasks on codex, claude and opencode;
- faults: K2 ×2, K1 ×2, and two long K4 holds (498 s and 399 s, so outages of 575 s and 573 s, past both the 5-minute Daytona auto-stop and the 7-minute reconnect grace);
- load 10.8–15.5, except the last fault at 60, caused by other sessions' processes.

All 6 tasks crossed a fault and 5 passed. R6 (sandbox leaks) was clean.

- **t03 (claude A1 K2) failed R3 `retry_no_new_run` (P, Phase 3).**
  - The previous run failed `process_lost`, and the task offered Retry.
  - The Retry run `7a93bd1e` was cancelled `budget_blocked` by the company-wide accounting gate: "New work must wait while a native run recovers its unfinished accounting."
  - The same gate skipped assignment wake `c0b2a035` terminally, which is a real I4 (the other I4 in this wave was a delivered retry, the known false positive).
  - Spend was far below the 3,000-cent cap.
  - This is the gate that decision 1 removes. The evidence went to the Phase 3 session.
- **Two runs failed `native_restart_recovery_blocked` (`ambiguous_remote_recovery_evidence`) after the long outages.** Both tasks still finished. Each run left its assignment wake `claimed` until the wave ended (37+ minutes). This is the same leak the K4 local rerun found, and #19934 settles it.

Violations recorded by the reconciler (distinct records):

| Rule | Kind | Records | Settled after `ready` |
|---|---|---|---|
| I2 | `wake_request_claimed` | 2 | never (stuck until the end: the #19934 leak) |
| I2 | `environment_run_lease_active` | 2 | 76–107 s |
| I2 | `issue_execution_lock`, `issue_checkout_lock` | 2 each | 76–107 s |
| I2 | `native_pending_workspace_export` | 2 | 98–107 s |
| I2 | `native_awaiting_evidence` | 2 (`pid_dead`) | 26.5 s |
| I1 | `environment_pending_cleanup` | 3 | queue item, no owner by design |
| I1 | `environment_teardown_claim` | 1 | claim written without an owner stamp |
| I1 | `environment_login_probe_lease` | 1 | no owner stamp |
| I4 | `wake_request` | 2 | 1 real (accounting gate), 1 false positive |

Remote recovery settles these kinds more slowly than local recovery: 76–107 s after `ready` against under 45 s locally. Gone owners seen while the server was down or recovering (record-passes): `native_executor_claim` 57, `wake_request_claimed` 56, `sandbox_creation_intent` 29.

Speed: remote environments have no budget yet (#19863). These are the first remote numbers, and they are small samples:

| Measure | Value |
|---|---|
| Uncrossed runs: opencode cold TTFT | 15.2 s, boot 12.5 s |
| Uncrossed runs: codex warm boot | 39.8 s (n 1) |
| Restart recovery from `ready` to the next provider event | claude 37.8 / 42.2 s (n 2), codex 80.3 s (n 1) |
| Runs with no provider event before the next fault | 4 |

A Daytona budget needs a dedicated remote baseline. Restart recovery is 5–10× the local values.

<a name="source-doc-plans-2026-11-07-phase2-reconciler-data--final-daytona-wave-and-daytona-only-crash-points-2026-11-08"></a>

#### Final Daytona wave and Daytona-only crash points (2026-11-08)

**Wave `w-20261108T083036-s9401`.** Setup:
- controller at master `8475826d2d`;
- signed `image_only` image `ghcr.io/paperclipai/paperclip-daytona-runner@sha256:c24059f1…` (content ID `abc82e78…`, revision `838e9bf3d2`);
- 6 tasks;
- faults: K1, K4 (167 s hold, 175 s outage), K2, K1, K1, K4 (280 s hold, 287 s outage).

All 6 tasks crossed a fault and all 6 passed. The sandbox sweep was clean, and no run breached a budget.

The earlier attempt, `w-20261108T082021`, never started. A skopeo blob read timed out during image extraction, and the retry refused the half-written directory. This is a harness problem, fixed in #20021.

**One real violation: I2 `environment_login_probe_lease` (`pid_dead`), 2 records.**
- These are run-less leases. The codex agent's harness verification acquires one before any run is admitted.
- A restart killed the process holding each lease. The lease stayed `active` until the five-minute idle sweep released it.
- That same idle sweep also releases a live login session's sandbox after five idle minutes.
- The fix is in PR fix/login-probe-lease-settle. The kind gets a settle that moves the lease to cleanup only once its stamped holder is proven gone. The idle sweep now covers only legacy rows saved before holders were stamped.

**Speed.**
- Restart recovery from `ready` to the next provider event: claude p50 23.9 s, codex 4.6 s.
- Codex time from comment to first token on runs that crossed no fault was about 450 s, but boot was about 32 s.
- The wait came before any run sandbox existed. The tasks launched at 09:55:46, while the first run sandboxes appeared at 10:02:43 (417 s later).
- In between, the codex agent's harness verification ran in a fresh Daytona sandbox four times (09:55:46, 09:56:27, 09:59:43, 10:02:13). Each fault restarted it, and runs stay queued until verification completes.
- This is lifecycle admission, not run boot. In a fault-free product it costs one verification per newly hired agent: one sandbox boot plus a hello probe (for comparison, the seed environment probe took 68 s).

**Crash points `cp-20261108T104102`** (Daytona, codex A1). The run took 8.7 min; it reused the cached image.

| Point | Outcome |
|---|---|
| `sandbox.create.after_intent_before_provider` | pass, no violations |
| `sandbox.create.after_provider_before_lease` | pass, no violations |
| `environment.lease_release.after_provider_before_lease` | not reached: a plain native Daytona run now releases through teardown (the two teardown points below), not this path |
| `environment.teardown.after_claim_before_destroy` | pass, no violations |
| `environment.teardown.after_destroy_before_lease` | pass, no violations |
| `environment.stop_retain.after_claim_before_stop` | not reached: needs a stop-and-retain intent (a native workspace export resume), which no harness workload produces yet |

The R6 sweep found no orphaned sandboxes and no held leases. The first crash-point attempt, `cp-20261108T101304`, exited 2 before any point ran. Cause: the same skopeo timeout, plus a per-run image cache that downloaded the image again. #20021 fixes both.

<a name="source-doc-plans-2026-11-07-phase2-reconciler-data--step-2-kinds-moved-to-the-shared-path"></a>

#### Step 2: kinds moved to the shared path

Order of the moves, highest risk first:
- **Accepted-result executor lease** (`native_accepted_result_lease`). It is an accepted-result obligation, and the storm saw its owners proven gone. It had its own liveness proof (`native-dead-controller-result-lease.ts`, #19713), which the move deletes. PR: feat/ownership-settle-accepted-result-lease.
- **Claimed wake** (`wake_request_claimed`). This is the leak the data found. Settle copies the finished run's outcome onto the claim once the run, and for native runs its coordinator, is final. PR: feat/ownership-settle-claimed-wake.

Both release only on proof:
- for the lease, `proveOwnerGone` returns gone;
- for the wake, the owner run's terminal row.

An unprovable owner is never released. The lease kind keeps the one-release legacy fallback for rows saved before #19868, and logs each use (#19883). An ephemeral server asks the board to confirm the stop instead.

<a name="source-doc-plans-2026-11-07-phase2-reconciler-data--phase-3-gates-the-data-bears-on"></a>

#### Phase 3 gates the data bears on

Phase 3 is not started. It needs a separate go-ahead.

- **`waitingRunCount` and `recoveringRunCount`** (budget-exposure.ts, budgets.ts). Across 112 graded, unmasked tasks in the valid waves, no run held admission past the accounting closure: there were no I3 violations, and accounting debt peaked at 3 rows and always cleared. Locally the data gives no evidence that these gates prevent anything. Removing them is the planned direction (decision 1), and these waves raise no objection. They do not cover remote accounting or late receipts.
- **Scope budget hold and the 15 s `budget_evaluation_work` gate.** These waves never exercised them; no run hit a hard stop. No evidence either way.
- **`hasPendingRunCleanup` successor block.** It fails closed when the run row is missing. No I7 violations were seen, so it never stranded a task in these waves. No evidence either way.

<a name="source-doc-plans-2026-11-07-phase2-reconciler-data--not-covered"></a>

#### Not covered

- **Daytona** is covered by one wave only (see "Daytona wave"). The first apparent content-ID mismatch was a misreading: CI run 42422571919 built target commit `a37a2e4`, not master. Local content IDs reproduce CI's for the same commit.
- The remote, workspace-operation, sandbox and accounting kinds (see "Per-kind data").
- `environment.stop_retain.after_claim_before_stop` is covered since #20049 (`--daytona-reuse-lease`; passed in `cp-20261108T133351`).
- **Known gap: `environment.lease_release.after_provider_before_lease` is unreached on Daytona.** Native runs release their sandbox through teardown, not this path. Recorded, not pursued.
- **Known gap: orphans confirmed stopped while `canary/v2026.1108.0-canary.6` or `canary.7` ran.** #19964 shipped without #19976 for about three hours, and those orphans kept no durable marker, so they cannot be told apart from an intentional stop-and-retain. The provider's auto-delete bounds them. A stop still pending at upgrade is covered by #20043. Recorded, not pursued.
- A replaced container's stamp (Docker, Kubernetes, Fly, a rebooted host) is now provable through the controller instance lease (see `doc/execution-semantics.md`). Boots from before the lease remain unprovable.
- Crash points that sit between two durable writes. Random waves hit 20 ms–1 s windows only by luck. The crash-point suite (Phase 5) is the tool for those.

<a name="source-doc-plans-2026-11-07-phase2-reconciler-data--reproduce"></a>

#### Reproduce

```sh
node scripts/agent-preflight.mjs
set -a; source ~/.secrets; set +a   # in the harness command's own shell only
node cli/node_modules/tsx/dist/cli.mjs tests/restart-chaos/main.ts --env local --adapters codex,claude,opencode \
  --concurrency 6 --storm-minutes 40 --triggers time,result --k4-hold-max-seconds 600 --seed 9204 --keep
node cli/node_modules/tsx/dist/cli.mjs tests/restart-chaos/main.ts --env local --adapters codex,claude,opencode \
  --faults K4 --k4-hold-max-seconds 600 --tasks 6 --concurrency 3 --seed 9203 --keep
```

To count violations, copy the kept instance's database and query it:

```sql
select details->>'rule', details->>'kind', count(distinct entity_id)
from activity_log where action = 'recovery.invariant_violation' group by 1, 2;
```

---

<a name="source-doc-plans-2026-11-07-ttft-baseline"></a>

## TTFT, boot and restart-recovery baseline (Phase 0)

来源 `doc/plans/2026-11-07-ttft-baseline.md`

<a name="source-doc-plans-2026-11-07-ttft-baseline--ttft-boot-and-restart-recovery-baseline-phase-0"></a>

### TTFT, boot and restart-recovery baseline (Phase 0)

Status: Phase 0 deliverable B, 2026-11-07. Phase 1 sets p50/p95 budgets from these numbers (plan, "Performance constraint", rule 4).
Plan: [`2026-11-07-durable-ownership-and-reconciliation.md`](PLANS-5.md#source-doc-plans-2026-11-07-durable-ownership-and-reconciliation) (#19831). Companion: [`2026-11-07-ownership-inventory.md`](#source-doc-plans-2026-11-07-ownership-inventory).

<a name="source-doc-plans-2026-11-07-ttft-baseline--summary"></a>

#### Summary

- **Runner launch and provider session start dominate TTFT.** Core work before dispatch (queue plus prepare) takes about 0.6 s at p50 and up to 4 s at p95. Starting the runner and the provider session takes 1.6–9.4 s at p50 (cold) and up to 50 s at p95. The cause: `lifecycleMode: per_turn` is the product default (`server/src/services/agent-runner-selection.ts:101`), so every turn, even a follow-up, launches a new runner and then bootstraps or resumes the provider session. The run log has 101 `native.process_start_requested` rows across the 96 runs in the data set: 78 measured turns plus 18 restart runs. Every run launched at least one runner process.
- **A follow-up turn is not faster than a new task.**
  - codex: 8.1 s against 5.0 s (TTFT p50);
  - opencode: 21.8 s against 14.3 s;
  - claude: faster (7.7 s against 13.6 s), but it waits 3.7 s between `turn.submitted` and `turn.started`.

  Session resume (`runner.session.resume`) has the worst p95 of any pre-turn step: 48.7 s. Keeping a live runner and provider session between turns (plan rule 2) is the largest TTFT lever this baseline found.
- **Control-plane restart: 13–30 s to ready, then 5–21 s to the next provider event.** Of the restart, `recovering` → `ready` takes 0.3–1.7 s. Process boot takes the rest (a dev-mode `tsx` server with UI middleware; production boot was not measured). After ready, the recovered run's next provider event arrives in 5–6.5 s for codex, 8–18.5 s for claude and 17.6–32 s for opencode (p50–p95, run 4). The overnight chaos evidence shows longer tails, 40–150 s at p95. On Daytona, `awaiting_evidence` recoveries take 33–43 s, which is consistent with the 60 s remote controller lease that only age releases (inventory: `remoteLeaseFenced`, "Record kinds from the zero-downtime upgrade work").
- **Remote paths were not measured.** Code reading found larger waits before `turn.start` on remote paths:
  - a full workspace capture and upload on a first remote run;
  - a sandbox resume loop of up to 60 s;
  - a remote runner identity poll of up to 20 s.

  They are in the table below and need a Daytona baseline in Phase 1.

<a name="source-doc-plans-2026-11-07-ttft-baseline--method"></a>

#### Method

- **Source of truth:** the run log only. The data is the `run.performance.span`, `run.startup.reuse` and `native.recovery.transition` rows in `heartbeat_run_events`, read through `GET /api/heartbeat-runs/:id/events`. Nothing was read from Telemetry (AGENTS.md §5.7).
- **Driver:** [`tests/restart-chaos/ttft-baseline.ts`](../tests/restart-chaos/ttft-baseline.ts) starts one isolated control plane with the chaos supervisor: a temporary `PAPERCLIP_HOME`, an embedded Postgres owned by the wrapper, and the debug native runner. It seeds the Chaos Lab and then, per adapter:
  - **cold:** a new task (a fresh provider session);
  - **warm:** a follow-up comment on the same finished task (the provider session is reused);
  - **restart:** a task inside a `python3 -c "import time; time.sleep(75)"` shell call when the control plane is killed with `K1` (SIGKILL) or stopped with `K2` (SIGTERM). The fault fires only while each tracked run has that call open, and every run is rechecked just before the fault. A tool that exposes its command (codex, claude) must show `time.sleep(75)`. OpenCode's `bash` tool exposes no command text, so for opencode any open shell call counts, and the sample is logged as `baseline_restart_command_unverified`.

  [`ttft-baseline-stats.ts`](../tests/restart-chaos/ttft-baseline-stats.ts) computes every number below. Its unit tests are in `ttft-baseline-stats.test.ts`. To reproduce:

  ```sh
  set -a; source ~/.secrets; set +a
  node cli/node_modules/tsx/dist/cli.mjs tests/restart-chaos/ttft-baseline.ts --adapters codex,claude,opencode --samples 6 --restarts 3
  node cli/node_modules/tsx/dist/cli.mjs tests/restart-chaos/ttft-baseline.ts --report tests/restart-chaos/results/<wave>/baseline-data.json
  ```
- **Revision:** `origin/master` `f2d8a51027`, plus #19838 (the TTFT anchor, since merged as `e2d490c61b`). Runs 1 and 3 had #19838 applied, so TTFT carries its `anchor` attribute. Run 4 measured restart recovery only.
- **Host:** Apple M5 Max, 18 cores, 128 GB, macOS. The adapters run in parallel, one task per adapter at a time. The host also ran other agent worktrees, so the p95 tails include machine load.
- **Models:** the runner-e2e profiles. These are `runner-codex` (`gpt-6.1-sol`), `runner-acpx-claude` (`claude-sonnet-5`) and `runner-opencode` (`openrouter/deepseek/deepseek-v4-flash-0731`). Every task is a one-line reply, so TTFT is dominated by startup, not by generation.
- **Environment:** local only. Daytona was not measured fresh. The Daytona credential is present, but a Daytona wave needs an immutable runner image whose content matches this controller (`assertControllerMatchesImage` in `tests/restart-chaos/daytona-image.ts`). No such image exists for this revision, and building and qualifying one costs more than Phase 0 allows. The driver also seeds only `--env local` today. Daytona restart recovery comes from the overnight chaos evidence (below), with that evidence's bias.

<a name="source-doc-plans-2026-11-07-ttft-baseline--metric-definitions"></a>

##### Metric definitions

| Metric | Definition (run-log spans) |
|---|---|
| **TTFT** | `task.time_to_first_token`. It runs from the accepted input to the first deliverable text committed by Core. The accepted input is the wake comment, the answered question, or the durable wake request when that is earlier (#19838). Otherwise it is run creation. `anchor` names which one. |
| **First visible activity** | `task.time_to_first_agent_activity`: the same start as TTFT, to the first text delta, tool-call start or reasoning item committed by Core. Added 2026-11-08: the speed budgets judge this metric (from run creation) with the TTFT numbers below, and TTFT is reported without a budget, because tool-first adapters such as Claude call tools before they write text. |
| **Agent boot** | Run claimed (end of `heartbeat.queue`) → provider session accepted `turn.start` (end of `runner.turn.submit`, or of `runner.session.resume` for a resumed session) |
| **Pre-turn steps** | Every span that starts before the turn boundary above, without cumulative wrappers (`task.prepare`, `runner.session.startup`, `environment.startup`) |
| **Restart recovery latency** | Fault `readyAt` (the harness saw `/api/ready` = `ready` and a healthy `/api/liveness`) → the recovered run's next provider event, grouped by `native.recovery.transition.runnerDisposition` |
| **Control-plane restart** | Fault start → `readyAt`, from the supervisor's fault receipt |
| Cold / warm | From `run.startup.reuse` (`layer=provider_session`): `fresh` is cold, `reused` is warm |

<a name="source-doc-plans-2026-11-07-ttft-baseline--time-to-first-token-and-agent-boot-local"></a>

#### Time to first token and agent boot (local)

Two driver runs combined: run 1 (codex and claude) and run 3 (all three adapters).

| Adapter | Env | Start | n | TTFT p50 | TTFT p95 | Boot p50 | Boot p95 | TTFT anchors |
|---|---|---|---|---|---|---|---|---|
| claude | local | cold | 12/12 | 13.61 s | 24.82 s | 7.20 s | 16.98 s | run_created×12 |
| claude | local | warm | 12/12 | 7.67 s | 23.61 s | 2.88 s | 13.58 s | comment×12 |
| codex | local | cold | 12/12 | 4.97 s | 14.13 s | 2.07 s | 5.63 s | run_created×12 |
| codex | local | warm | 12/12 | 8.10 s | 23.69 s | 3.84 s | 13.60 s | comment×12 |
| opencode | local | cold | 6/6 | 14.28 s | 40.45 s | 9.83 s | 30.77 s | run_created×6 |
| opencode | local | warm | 6/6 | 21.79 s | 73.22 s | 18.02 s | 54.33 s | comment×6 |

<a name="source-doc-plans-2026-11-07-ttft-baseline--ttft-by-stage-p50--p95"></a>

##### TTFT by stage (p50 / p95)

Each cell is p50 / p95 in seconds. The stages overlap, so they do not sum to TTFT. TTFT also includes the time from the first provider event to the first deliverable text.

| Adapter | Start | Queue | Core prepare | Runner start + session | Submitted → started | Started → first provider event | TTFT |
|---|---|---|---|---|---|---|---|
| claude | cold | 0.1 / 11.1 | 0.5 / 1.9 | 6.4 / 14.8 | 0.1 / 0.2 | 2.3 / 4.0 | 13.6 / 24.8 |
| claude | warm | 0.1 / 1.3 | 0.5 / 2.9 | 2.4 / 10.5 | 3.7 / 8.0 | 1.0 / 1.7 | 7.7 / 23.6 |
| codex | cold | 0.1 / 8.6 | 0.5 / 2.5 | 1.6 / 3.0 | 1.2 / 5.2 | 1.5 / 2.6 | 5.0 / 14.1 |
| codex | warm | 0.1 / 1.1 | 0.5 / 4.1 | 3.3 / 11.8 | 1.0 / 8.6 | 3.1 / 4.9 | 8.1 / 23.7 |
| opencode | cold | 0.1 / 0.7 | 0.5 / 2.1 | 9.4 / 28.5 | 0.9 / 1.2 | 3.3 / 7.7 | 14.3 / 40.4 |
| opencode | warm | 0.1 / 1.1 | 0.6 / 3.9 | 17.4 / 50.2 | 0.6 / 0.8 | 2.9 / 6.1 | 21.8 / 73.2 |

The column spans are `heartbeat.queue`, `task.prepare`, `runner.session.startup` (bootstrap or resume), `runner.turn.submitted_to_started`, `provider.time_to_first_agent_event` and `task.time_to_first_token`. The cold-queue p95 values for claude (11.1 s) and codex (8.6 s) come from one task each: the first task after the server started, which waited for the startup queued-run dispatch pass.

<a name="source-doc-plans-2026-11-07-ttft-baseline--slowest-steps-before-turnstart"></a>

#### Slowest steps before `turn.start`

<a name="source-doc-plans-2026-11-07-ttft-baseline--measured-ranked-by-p95"></a>

##### Measured, ranked by p95

| Pre-turn step | n | p50 | p95 | Adapters |
|---|---|---|---|---|
| `runner.session.resume` | 30 | 3.35 s | 48.66 s | claude, codex, opencode |
| `runner.session.bootstrap` | 48 | 5.79 s | 15.04 s | claude, codex, opencode |
| `heartbeat.prepare_before_environment` | 78 | 0.20 s | 1.40 s | claude, codex, opencode |
| `heartbeat.queue` | 78 | 0.13 s | 1.23 s | claude, codex, opencode |
| `heartbeat.prepare_after_environment` | 78 | 0.28 s | 0.98 s | claude, codex, opencode |
| `comment.to_run_created` | 30 | 0.08 s | 0.65 s | claude, codex, opencode |
| `runner.transport.connect` | 78 | 0.01 s | 0.13 s | claude, codex, opencode |
| `environment.acquire` | 78 | 0.01 s | 0.12 s | claude, codex, opencode |
| `runner.turn.submit` | 48 | 0.03 s | 0.11 s | claude, codex, opencode |
| `native.coordinator.claim` | 78 | 0.01 s | 0.10 s | claude, codex, opencode |
| `environment.workspace.realize` | 78 | 0.01 s | 0.07 s | claude, codex, opencode |
| `skills.prepare` | 78 | 0.00 s | 0.01 s | claude, codex, opencode |
| `runner.prp.route.register` | 78 | 0.00 s | 0.00 s | claude, codex, opencode |

<a name="source-doc-plans-2026-11-07-ttft-baseline--found-by-code-reading-from-the-inventory"></a>

##### Found by code reading (from the inventory)

The inventory readers found these waits and writes on the path before `turn.start`. They are not all visible as spans yet.

| Step | Where | Fixed wait or cost | Measured above? |
|---|---|---|---|
| Remote first-run workspace capture and upload | `remote-workspaces.ts:570-572` (`saveRemoteWorkspace(boundary:"initial")`) | A full archive upload before the model starts. This breaks rule 2. | No (remote only) |
| Remote provision commands re-run on each new writer epoch | `remote-workspaces.ts:230, 981` | Up to 300 s per command | No (remote only) |
| Sandbox resume retry loop | `environment-runtime.ts:1814-1851` | Up to 60 s (RPC timeout), backoff 250 ms → 5 s; Kubernetes adds 30 s readiness | No (remote only) |
| Plugin worker-ready poll | `environment-runtime.ts:764-765, 1486-1497` | Up to 5 s at 100 ms | No |
| Obsolete reusable sandbox deletes, inline and serial | `environment-runtime.ts:1766-1771 → 3052` | One provider delete per obsolete lease | No |
| Remote runner identity poll | `native-session-executor.ts:13282-13283` | Up to 20 s at 1 s | No (remote only) |
| Stale remote runner stop | `native-session-executor.ts:6228, 6269-6276` | Up to 10 s at 500 ms | No (remote only) |
| Runtime skill-cache lock | `runtime-skill-cache.ts:121, 134-140` | 20 ms poll up to 60 s, then a failure that needs a manual fix | Inside `skills.prepare` |
| Budget admission | `budgets.ts:1415`, `heartbeat.ts:2937`, wake-queue `postgres.ts:1420/1503` | 3 full exposure evaluations and a locking reservation transaction per dispatch | Inside `heartbeat.prepare_*` |
| Usage recorder start (local adapters) | `usage-receipts.ts:556-560` | 2 directory fsyncs and a probe fsync | Inside `heartbeat.prepare_after_environment` |
| Controller identity | `native-restart-recovery.ts:326-335` → `hot-restart.ts:192` | Uncached. Runs `ps -o lstart` on macOS at every claim, preparation check and renewal. | Inside `native.coordinator.claim` / prepare |
| Legacy controller lease renewal | `legacy-controller-lease.ts:68-73` | One DB round trip per preparation step. A slow DB stalls up to 60 s. | Legacy runs only |
| Successor waits for predecessor cleanup | `heartbeat/queue.ts:1129`, `execution-blocker.ts:70-102` | Unbounded: until the previous run's lease cleanup and finalization finish | In `heartbeat.queue` |

<a name="source-doc-plans-2026-11-07-ttft-baseline--restart-recovery-latency"></a>

#### Restart recovery latency

<a name="source-doc-plans-2026-11-07-ttft-baseline--measured-by-the-driver-local"></a>

##### Measured by the driver (local)

Run 4 is the source. In it, the driver injected each fault only while every tracked run was inside an open shell tool call, and it checked that again just before the fault. Run 3 had used `sleep 75`, which Claude Code's Bash tool refuses, so run 3's claude samples did not reliably interrupt a tool call and are not used. Run 3's codex and opencode samples agree with run 4 (codex 3.2–5.1 s, opencode 12.5–16.5 s). A replay of run 4's run log against the stricter command check found all 8 codex and claude samples inside `time.sleep(75)` at the fault. Each of the 4 opencode samples had exactly one open shell call, which exposes no command text.

| Adapter | Fault | Disposition | n | Recovery p50 | Recovery p95 | No provider event |
|---|---|---|---|---|---|---|
| claude | K1 | resume_dead_runner | 2 | 8.30 s | 18.55 s | 0 |
| claude | K2 | awaiting_runner_reattach | 2 | 12.37 s | 14.55 s | 0 |
| codex | K1 | resume_dead_runner | 2 | 5.06 s | 6.49 s | 0 |
| codex | K2 | awaiting_runner_reattach | 2 | 5.23 s | 5.26 s | 0 |
| opencode | K1 | resume_dead_runner | 2 | 17.64 s | 31.95 s | 0 |
| opencode | K2 | awaiting_runner_reattach | 2 | 21.21 s | 22.38 s | 0 |

Fault → ready:
- run 4 (4 faults): 24.3, 27.6, 29.9 and 27.2 s, at a 1-minute load average of 17–30;
- run 3 (6 faults): 13.2–20.0 s, at a load average of 12–22.

In every fault, `recovering` → `ready` took 0.27–1.7 s. The rest is process boot.

<a name="source-doc-plans-2026-11-07-ttft-baseline--from-the-overnight-chaos-campaign-2026-11-0607"></a>

##### From the overnight chaos campaign (2026-11-06/07)

These numbers come from the evidence bundles of failed chaos tasks only: 150 bundles and 577 run × fault pairs, at revisions from the campaign. They are biased toward slow and broken recoveries, so use them for tails, not for budgets. K4 includes a 3–5 minute outage hold, and K6 is a crash loop. Rows without a recovery transition or a later provider event are left out.

| Adapter | Env | Fault | Disposition | n (with next event) | Recovery p50 | Recovery p95 | Fault → ready p50 |
|---|---|---|---|---|---|---|---|
| claude | daytona | K1 | `awaiting_evidence` | 1/1 | 33.1 s | 33.1 s | 11.2 s |
| claude | local | K1 | `resume_dead_runner` | 15/21 | 8.8 s | 40.8 s | 22.6 s |
| claude | local | K2 | `awaiting_runner_reattach` | 12/20 | 5.9 s | 78.0 s | 15.2 s |
| claude | local | K4 | `resume_dead_runner` | 2/2 | 3.6 s | 25.9 s | 257.7 s |
| claude | local | K6 | `resume_dead_runner` | 10/10 | 6.2 s | 87.7 s | 42.6 s |
| codex | daytona | K1 | `awaiting_evidence` | 5/6 | 37.1 s | 49.4 s | 11.2 s |
| codex | daytona | K2 | `awaiting_runner_reattach` | 1/1 | 5.1 s | 5.1 s | 14.5 s |
| codex | local | K1 | `resume_dead_runner` | 24/29 | 4.2 s | 113.2 s | 13.6 s |
| codex | local | K2 | `awaiting_runner_reattach` | 19/25 | 4.3 s | 8.1 s | 12.7 s |
| codex | local | K4 | `resume_dead_runner` | 5/6 | 4.2 s | 150.8 s | 230.3 s |
| codex | local | K6 | `resume_dead_runner` | 8/9 | 3.7 s | 13.1 s | 22.0 s |
| opencode | daytona | K1 | `awaiting_evidence` | 1/1 | 42.7 s | 42.7 s | 6.0 s |
| opencode | daytona | K4 | `reattach_remote_runner` | 1/2 | 3.3 s | 3.3 s | 216.5 s |
| opencode | local | K1 | `resume_dead_runner` | 14/15 | 10.9 s | 25.7 s | 10.0 s |
| opencode | local | K2 | `awaiting_runner_reattach` | 16/20 | 12.1 s | 78.0 s | 11.7 s |
| opencode | local | K4 | `resume_dead_runner` | 4/4 | 11.2 s | 15.8 s | 169.8 s |
| opencode | local | K6 | `resume_dead_runner` | 3/5 | 14.4 s | 19.0 s | 21.6 s |

<a name="source-doc-plans-2026-11-07-ttft-baseline--turn-tail"></a>

#### Turn tail

`task.settle` (provider turn completed → run terminal, including result finalization) takes 0.3–1.8 s at p50 and up to 4.3 s at p95:
- claude: 1.8 s cold, 1.6 s warm (p50);
- codex: 0.7 s cold, 0.9 s warm;
- opencode: 0.5 s cold, 0.3 s warm.

Copyback and sync-out do not appear here, because local runs use the workspace in place.

<a name="source-doc-plans-2026-11-07-ttft-baseline--findings-ranked"></a>

#### Findings, ranked

1. **Every local turn launches a runner and starts or resumes a provider session.** This costs 1.6–17.4 s at p50 and up to 50 s at p95, and it makes follow-up turns slower than new tasks for codex and opencode. Plan rule 2 ("a follow-up turn on a still-valid lease uses what is already there") is not met locally. `lifecycleMode: warm` exists and keeps the runner alive between turns, but it is not the default and this baseline did not measure it. Phase 1 target: measure `warm`, then make the follow-up path reuse a live runner and provider session by default, and add sub-spans for `runner.process.launch`, `runner.runtime.stage` and provider session load, which the local path does not emit today.
2. **Control-plane restart time is almost all process boot.** It takes 13–30 s to ready, with recovery logic at 0.3–1.7 s. A recovered run then waits 5–21 s more for its next provider event (p50, by adapter). Measure production boot, and keep recovery work off the path to `ready`. The inventory found that restart recovery runs a full finalization reconcile before it reattaches runners (`heartbeat/recovery.ts:945-1006`).
3. **Remote recovery waits out a TTL.** On Daytona, `awaiting_evidence` takes 33–43 s, because the remote controller lease (60 s) is released by age, not by a fenced handoff (inventory: section A, `remoteLeaseFenced`).
4. **Claude spends 3.7 s (p50) between `turn.submitted` and `turn.started` on a resumed session**, against 0.1 s on a fresh one. This is provider-side session load, and it is a separate target from runner launch.
5. **Core preparation is not the bottleneck today, but it holds hidden fixed waits.** Queue plus prepare is about 0.6 s at p50. Its p95 tails (1.4 s `heartbeat.prepare_before_environment`, plus 8–11 s for the first task after server start) and the code-reading table show where restart-safety work must not add more:
   - budget admission evaluates exposure 3 times per dispatch;
   - local adapters fsync twice for the usage recorder;
   - an uncached `ps` runs on every claim.

<a name="source-doc-plans-2026-11-07-ttft-baseline--gaps-in-this-baseline"></a>

#### Gaps in this baseline

- **Daytona was not measured fresh.** See "Method". Phase 1 needs a Daytona baseline before it sets remote budgets.
- **The samples are small.** There are 12 cold and 12 warm samples per adapter for codex and claude (two runs), 6 for opencode, and 2 per adapter and fault kind for restart recovery (run 4). The host was shared, with a 1-minute load average of 9–22, so the p95 values carry machine load.
- **The `wake_request` TTFT anchor never fired here.** The driver's wakes were never deferred or coalesced, so every anchor was `run_created` (new task) or `comment` (follow-up). Deferred-wake latency needs a workload that queues behind a busy issue.
- **No sub-spans exist inside local runner startup.** `runner.session.bootstrap` and `runner.session.resume` cover process launch, staging and the provider handshake together. Finding 1 needs them split.
- **The server ran in dev mode** (`tsx`, Vite middleware). This inflates control-plane boot and probably Core preparation.
- **`lifecycleMode: warm` was not measured.** Every sample uses the product default, `per_turn`.
- **Legacy (non-native) adapters have no TTFT span.** This baseline covers the native runner path only.

---

<a name="source-doc-plans-2026-11-07-turn-scoped-acpx-mcp-authority"></a>

## Turn-scoped ACPX MCP authority (design, not implemented)

来源 `doc/plans/2026-11-07-turn-scoped-acpx-mcp-authority.md`

<a name="source-doc-plans-2026-11-07-turn-scoped-acpx-mcp-authority--turn-scoped-acpx-mcp-authority-design-not-implemented"></a>

### Turn-scoped ACPX MCP authority (design, not implemented)

Status: proposal, 2026-11-07. No code until Dotta has reviewed this design and a security review is done.
Context: [`2026-11-07-warm-follow-up-ttft.md`](#source-doc-plans-2026-11-07-warm-follow-up-ttft) (finding 4) and [`2026-11-07-ttft-baseline.md`](#source-doc-plans-2026-11-07-ttft-baseline).

<a name="source-doc-plans-2026-11-07-turn-scoped-acpx-mcp-authority--summary"></a>

#### Summary

- **Every Claude (ACPX) follow-up relaunches the Claude provider process and reloads its session.** That is 3.2–4.2 s of each follow-up's time to first token (TTFT).
- **The relaunch is a safety boundary.** The ACPX MCP endpoint lives as long as the provider process, so it cannot tell which turn sent a tool call. Reaping the process proves that no late call from an earlier turn can execute under a later turn's authority.
- **The relaunch is also a run boundary.** Each follow-up comment is a new heartbeat run. A new run brings a new Paperclip gateway token, new instruction text and new file grants, which today reach the provider only at launch.
- **Removing the relaunch needs two things:**
  - a way to bind every MCP call to the turn and run that issued it, so late calls are rejected by authentication rather than by process death;
  - a way for a live provider to adopt a new run's authority.
- **This document compares three designs.** It recommends prototyping design C: an in-process session reload with per-generation credentials. It is the smallest change that keeps a process-independent proof.
- **Expected gain:** a Claude follow-up drops from about 6.3 s to about 3–4 s TTFT p50 locally, if the in-process reload is as fast as measured below.

<a name="source-doc-plans-2026-11-07-turn-scoped-acpx-mcp-authority--measured-cost-local-current-master"></a>

#### Measured cost (local, current master)

Claude follow-up TTFT p50 is 6.3 s with `per_turn` (the default) and 7.1 s with `warm` (n = 6 each, load average about 9). A new task takes 11.4 s. A per-turn runner retires the old provider generation at the end of the previous run. A warm runner does it inside `run.attach`, on the follow-up's critical path, which is why warm is slower for Claude today.

Breakdown of a warm Claude follow-up, measured with temporary timing in runnerd's ACPX backend (2 samples):

| Step | Time | On the critical path |
|---|---|---|
| `run.attach`: checkpoint and shut down the old provider generation | 1.16–1.18 s | warm only |
| Start the new generation (spawn the sidecar, `session/load` without initialization) | 0.73–0.99 s | yes |
| First prompt: deferred Claude ACP initialization and session load | 2.46–2.54 s | yes (`turn.submitted` → `turn.started`) |

A per-turn follow-up pays the second and third rows. `runner.turn.submitted_to_started` is 3.16 s p50 per-turn and 2.67 s warm. The new-generation start appears as `provider.session.load` (1.2 s p50 per-turn).

<a name="source-doc-plans-2026-11-07-turn-scoped-acpx-mcp-authority--how-the-boundary-works-today"></a>

#### How the boundary works today

- **Tool calls.** The runner's tool bridge (`startRunnerToolBridge`) serves a runner-owned MCP endpoint (`url` + `bearerToken`, where the token is the bridge secret). Paperclip's native MCP gateway is a second runner-owned binding with its own token. Both bindings are passed to the provider in ACP `session/new` or `session/load` (`runtime-host.ts`, `mcpServers`). ACP has no request that changes MCP servers during a session.
- **Turn epochs.** `provider_bridge.rs` keeps a tombstone for every settled call ID, so a replayed call never executes twice. `prepare_turn` keeps the tombstones across turns. `prepare_turn_after_provider_restart` releases them, and it is legal only after the owning process was reaped. Codex continues in one process across turns because its tool calls carry turn and thread identity in the app-server protocol, so it only needs the tombstones (bounded at 65,536 call IDs, then a process-boundary rollover).
- **ACPX turns.** `acpx_provider_session.rs` `start_turn` calls `restart_idle_provider` whenever the session has settled turns. The comment there states the reason: "The MCP endpoint is session-lifetime and cannot authenticate which provider turn originated a late HTTP callback." A new generation starts with no settled turns, so the first turn after a relaunch does not relaunch again.
- **ACPX runs.** `acpx_provider_backend.rs` `attach_run` checkpoints the sidecar and lets the next `session.open` start a new generation. `run_attachment_policy` allows Claude to rotate registered asset paths across runs (`AuthenticatedAssetPaths`); the new text reaches the provider at launch.

<a name="source-doc-plans-2026-11-07-turn-scoped-acpx-mcp-authority--threat-model"></a>

#### Threat model

Assets: the authority of the current turn and run. That covers its tools, its Paperclip gateway grants, its completion contract and its workspace and file grants.

| Threat | What goes wrong | How today's design stops it |
|---|---|---|
| T1. Late call from a settled turn | The provider sends a tool call after its turn ended. Examples: an in-flight HTTP request after an interrupt, a retry, or a background subagent. If it arrives during the next turn, it executes with that turn's authority and results. | The old process is reaped before the next turn, so no such call can exist. |
| T2. Replay of a completed call | A call ID that already executed is sent again. | Call-ID tombstones, kept until the owning process is reaped. |
| T3. Credential replay | A captured bearer token is used by another process or after its owner should have lost authority. | The token is per bridge instance and dies with the process. |
| T4. Cross-turn confusion | A call is attributed to the wrong turn's completion contract or receipts. | One turn per process generation. |
| T5. Cross-run confusion | A call from run N executes under run N+1's Paperclip gateway grants, instructions or file grants. | `run.attach` relaunches the provider; the gateway token is run-scoped. |
| T6. Restart replay | After a controller or runner restart, a recovered generation accepts calls meant for the previous owner. | Generation identity, lifetime fences and the restart-recovery checks. |

Any replacement must stop T1, T2, T4 and T5 without relying on process death, and must not weaken T3 or T6.

<a name="source-doc-plans-2026-11-07-turn-scoped-acpx-mcp-authority--candidate-designs"></a>

#### Candidate designs

<a name="source-doc-plans-2026-11-07-turn-scoped-acpx-mcp-authority--a-turn-scoped-credentials-in-a-live-session"></a>

##### A. Turn-scoped credentials in a live session

Mint a new bearer token per turn and revoke the previous one at the bridge.

- **Safety argument:** a late call from turn N carries turn N's revoked token and is rejected by authentication (T1, T4). Tombstones still stop T2.
- **Blocker:** ACP passes MCP servers only at `session/new` or `session/load`. A provider cannot learn a new token mid-session, so A reduces to design C.

<a name="source-doc-plans-2026-11-07-turn-scoped-acpx-mcp-authority--b-proof-that-no-calls-are-in-flight"></a>

##### B. Proof that no calls are in flight

Keep the process when a turn settles cleanly, and relaunch only when the proof fails.

- **Proof conditions:** the turn ended with ACP `end_turn` (not cancel, interrupt or failure); the bridge has no pending or completed receipts; there are no runtime requests; the goal is dormant. Between turns, the bridge also rejects every call.
- **Safety argument:** stops late calls that arrive between turns. It also relies on a provider guarantee: once Claude ACP reports `end_turn`, the provider issues no further MCP calls for that turn.
- **Gap:** that guarantee is a property of the upstream provider, not something Paperclip can verify. It would have to be qualified per provider release, and every background subagent or hook feature is a regression risk. A call that arrives during the next turn is still indistinguishable (T1, T4).
- **Cross-run:** B does not address T5. Run-scoped authority still needs a relaunch, so B helps only same-run turns, which are rare: each comment is a new run.

<a name="source-doc-plans-2026-11-07-turn-scoped-acpx-mcp-authority--c-in-process-session-reload-with-per-generation-credentials-recommended-prototype"></a>

##### C. In-process session reload with per-generation credentials (recommended prototype)

Keep the Claude ACP process. At each turn or run boundary, revoke the bridge credential and reload the same provider session (`session/load` with the same session ID) in the same process. The reload carries a freshly minted bridge token, the new run's Paperclip gateway token, and the new instruction and grant text.

- **Safety argument:** every MCP binding is authenticated by a token minted for exactly one session generation (turn, plus run where it changed). The bridge revokes the previous token before the reload is acknowledged.
  - T1 and T4: a late call from an earlier generation is rejected by authentication, whatever its call ID or arrival time.
  - T2: call-ID tombstones still apply, and they can be released when the token epoch rotates, because no old-epoch call can authenticate.
  - T3: tokens remain unguessable, per-generation and runner-owned.
  - T5: the run-scoped gateway token rotates with the run.
  - T6: generation identity is persisted with the token epoch, and a recovered runner mints new tokens.
- **Required: bind the epoch at authentication and recheck it before dispatch.** The bridge authenticates the bearer before it reads the request body, and the sidecar binds a call to the active turn only after that. A request that authenticated under epoch N can therefore finish arriving after rotation to N+1. It holds no pending tool receipt while its body is in transit, so the pending-call guard cannot block the next turn. The bridge must record the epoch a request authenticated with, and reject the request if the current epoch differs after the body is read and before dispatch. It must make the same check before it binds the call to a turn. Rotation must not be acknowledged while any request authenticated under the old epoch is still being read.
- **Cost:** removes the process spawn and the old process's checkpoint and shutdown. It keeps one `session/load`. The expected saving is the generation start plus the part of the deferred initialization that is process start-up rather than session load, measured below.
- **Unknowns to settle before code:**
  1. Whether Claude ACP supports a second `session/load` on a live process with different MCP servers and instructions, and tears down the first query's MCP clients, which is required so old-epoch connections cannot persist.
  2. The latency of an in-process reload compared with a relaunch.
  3. Whether the instruction and grant text can change on reload, or only the MCP servers.

<a name="source-doc-plans-2026-11-07-turn-scoped-acpx-mcp-authority--restart-and-chaos-implications"></a>

#### Restart and chaos implications

- A kept-alive Claude process becomes part of warm runner state. It follows the same reattach, fence and reconnect-grace rules as Codex and OpenCode warm runners (#19879).
- Persisted state gains the token epoch and generation ID. Previous-release story (`rules/upgrade-safe-run-state.mdc`): a session saved by the current release has no token epoch. It resumes by relaunching, as today, and the first relaunch establishes epoch 1. No refusal is needed.
- Restart recovery must never reuse a revoked token. A recovered runner rotates tokens before admitting any call.
- Chaos qualification: K1, K2 and K6 waves with Claude on warm, plus a new fault, "interrupt a turn with a tool call in flight, then send a follow-up", which must show the late call rejected with an authentication error. All existing R1–R6 checks must stay green.
- Red/green test for the authentication-to-dispatch gap: start a tool request under epoch N and hold its body; rotate to N+1 and start the next turn; then release the body. The request must be rejected and must never reach a turn.

<a name="source-doc-plans-2026-11-07-turn-scoped-acpx-mcp-authority--expected-ttft-gain"></a>

#### Expected TTFT gain

If an in-process reload costs about one `session/load` (an estimated 1–1.5 s, not yet measured) instead of a relaunch (3.2–4.2 s), a warm Claude follow-up drops from about 6.3 s to about 3–4 s TTFT p50 locally. Claude would then default to warm, like Codex and OpenCode. Design B, even where its proof holds, does not help cross-run follow-ups, which are the common case.

<a name="source-doc-plans-2026-11-07-turn-scoped-acpx-mcp-authority--next-steps"></a>

#### Next steps

1. Dotta reviews this design.
2. Security review of the threat model and of design C.
3. Spike, no product code: measure an in-process `session/load` with rotated MCP servers against Claude ACP, and confirm the first query's MCP clients are torn down.
4. Only then, an implementation plan with red/green tests for T1–T6 and the chaos wave above.

---

<a name="source-doc-plans-2026-11-07-warm-follow-up-ttft"></a>

## Warm follow-up turns: TTFT before and after (Phase 1)

来源 `doc/plans/2026-11-07-warm-follow-up-ttft.md`

<a name="source-doc-plans-2026-11-07-warm-follow-up-ttft--warm-follow-up-turns-ttft-before-and-after-phase-1"></a>

### Warm follow-up turns: TTFT before and after (Phase 1)

Status: measured 2026-11-07. Follows [`2026-11-07-ttft-baseline.md`](#source-doc-plans-2026-11-07-ttft-baseline), finding 1 ("every local turn launches a runner and starts or resumes a provider session") and finding 4 (Claude's resumed `turn.submitted` → `turn.started` gap).

<a name="source-doc-plans-2026-11-07-warm-follow-up-ttft--summary"></a>

#### Summary

- **Warm runners make Codex and OpenCode follow-ups 2.6–5× faster.** Follow-up TTFT p50 drops from 12.0 s to 4.7 s (Codex) and from 21.7 s to 4.2 s (OpenCode). A follow-up is now faster than a new task, which it was not before.
- **Claude does not gain.** Its ACPX runner relaunches the Claude process and reloads the session on every follow-up turn by design, so warm keeps runnerd alive without shortening the follow-up. Claude stays per-turn by default. A quieter re-measurement (below) puts the Claude follow-up at 6.3 s per-turn against 7.1 s warm; the 10.5 s in the main table was host load.
- **Restart recovery is not slower with warm.** K1 and K2 recovery latency is equal or lower, and every interrupted run recovered.
- **The default is now warm for local Codex and OpenCode** agents that never chose a lifecycle, with the 5-minute idle window. Explicit choices and admitted sessions keep their policy.
- **Two defects blocked warm and are fixed:** warm follow-ups kept the first run's completion contract (#19874; every OpenCode warm follow-up looped until timeout), and an idle warm runner whose controller crashed could live up to its 1-hour connection lease (now a 7-minute reconnect grace).

<a name="source-doc-plans-2026-11-07-warm-follow-up-ttft--method"></a>

#### Method

- Driver: [`tests/restart-chaos/ttft-baseline.ts`](../tests/restart-chaos/ttft-baseline.ts) with the new `--lifecycle per_turn|warm` option, which sets `lifecycleMode` on every seeded agent. Same method and metric definitions as the baseline: run log only (`run.performance.span`, `run.startup.reuse`, `native.recovery.transition`), nothing from Telemetry.
- Command (per lifecycle): `node cli/node_modules/tsx/dist/cli.mjs tests/restart-chaos/ttft-baseline.ts --adapters codex,claude,opencode --samples 6 --restarts 3 --lifecycle <per_turn|warm>`.
- Waves:
  - **per_turn** (`m1-per_turn`): revision `bbcda2a10d` (#19852 sub-spans, before its launch-boundary fix).
  - **warm** (`m2-warm`): revision `44baa078d7` = master `4d5265fe7e` + #19874 + the reconnect grace.
  - A first warm wave (`m1-warm`) found the completion-contract defect: 4 of 4 OpenCode follow-ups looped for the 8-minute driver timeout. Its Codex and Claude numbers agree with `m2-warm`.
- Host: Apple M5 Max, 18 cores, 128 GB, macOS, shared with other agent worktrees (1-minute load average 13–27). Dev-mode server. Models are the runner-e2e profiles (`gpt-6.1-sol`, `claude-sonnet-5`, `openrouter/deepseek/deepseek-v4-flash-0731`). Every task is a one-line reply, so TTFT is dominated by startup.
- "Follow-up" is the baseline's `warm` phase: a comment on the same finished task, which reuses the provider session. n = 6 per cell.

<a name="source-doc-plans-2026-11-07-warm-follow-up-ttft--time-to-first-token-local-p50--p95"></a>

#### Time to first token (local, p50 / p95)

| Adapter | Start | per_turn TTFT | warm TTFT | per_turn boot | warm boot |
|---|---|---|---|---|---|
| codex | new task | 7.96 / 9.66 s | 4.98 / 7.09 s | 3.42 / 5.60 s | 2.34 / 3.77 s |
| codex | **follow-up** | **12.03 / 17.06 s** | **4.68 / 5.19 s** | 6.25 / 9.54 s | 1.33 / 1.65 s |
| opencode | new task | 12.73 / 24.95 s | 14.16 / 32.93 s | 9.53 / 18.48 s | 8.48 / 14.26 s |
| opencode | **follow-up** | **21.68 / 40.97 s** | **4.16 / 7.43 s** | 17.25 / 34.22 s | 1.40 / 5.21 s |
| claude | new task | 14.16 / 21.75 s | 11.37 / 14.43 s | 9.07 / 15.28 s | 5.57 / 8.86 s |
| claude | **follow-up** | **10.54 / 28.57 s** | **10.72 / 25.55 s** | 4.67 / 18.18 s | 5.85 / 21.39 s |

A new task is cold in both lifecycles (a new provider session), so its differences are host noise.

<a name="source-doc-plans-2026-11-07-warm-follow-up-ttft--corrected-claude-baseline"></a>

##### Corrected Claude baseline

The Claude rows above ran at a 1-minute load average of 13–27. A Claude-only re-measurement on master `fc6e1b0346` at a load average of about 9 (n = 6 each, `--adapters claude --samples 6 --phases coldwarm`):

| Claude | per_turn | warm |
|---|---|---|
| New task TTFT p50 / p95 | 11.37 / 12.84 s | 9.66 / 12.52 s |
| Follow-up TTFT p50 / p95 | 6.30 / 7.28 s | 7.13 / 7.26 s |
| Follow-up `turn.submitted` → `turn.started` p50 | 3.16 s | 2.67 s |

A Claude follow-up is already faster than a new task with `per_turn`, and `per_turn` stays the default. The earlier 10.5 s follow-up figure was host noise. Warm is slower for Claude because its `run.attach` retires the old provider generation on the critical path (about 1.2 s), which a per-turn runner does at the end of the previous run.

<a name="source-doc-plans-2026-11-07-warm-follow-up-ttft--where-a-per_turn-follow-up-spends-its-time-p50"></a>

##### Where a per_turn follow-up spends its time (p50)

| Adapter | Runner launch + provider restore | `turn.submitted` → `turn.started` |
|---|---|---|
| codex | 4.21 s | 1.52 s |
| opencode | 16.32 s | 0.49 s |
| claude | 3.53 s | 3.83 s |

This wave predates the #19852 boundary fix, so `runner.process.launch` still includes the provider restore inside `run.attach`. The process spawn itself is 0.2–0.4 s on a new task. With warm, the attach on the live runner takes 0.8–1.0 s (Codex, OpenCode) and `turn.submitted` → `turn.started` 0.6–0.7 s.

<a name="source-doc-plans-2026-11-07-warm-follow-up-ttft--restart-recovery-local-fault-ready--next-provider-event"></a>

#### Restart recovery (local, fault ready → next provider event)

| Adapter | Fault | per_turn p50 / p95 | warm p50 / p95 |
|---|---|---|---|
| codex | K1 | 2.70 / 4.11 s | 2.28 / 2.95 s |
| codex | K2 | 3.13 / 4.43 s | 2.19 / 2.27 s |
| opencode | K1 | 9.90 / 13.42 s | 8.72 / 11.75 s |
| opencode | K2 | 10.66 / 12.69 s | 8.20 / 8.54 s |
| claude | K1 | 3.81 / 7.52 s | 3.40 / 5.83 s |
| claude | K2 | 5.29 / 7.05 s | 2.70 / 3.54 s |

n = 3 per cell. Every interrupted run had a recovery transition and a later provider event. The harness's K1 kills the controller's whole process tree, runner included, so these samples resume a dead runner in both lifecycles. The case K1 cannot produce, a controller that dies alone while a warm runner is idle, is covered by the reconnect grace below.

<a name="source-doc-plans-2026-11-07-warm-follow-up-ttft--restart-chaos-r1r6"></a>

#### Restart chaos (R1–R6)

Two waves of the restart chaos harness with the same plan, differing only in the forced lifecycle:

```sh
node cli/node_modules/tsx/dist/cli.mjs tests/restart-chaos/main.ts --env local --adapters codex,opencode \
  --concurrency 4 --tasks 8 --faults K1,K2,K6 --seed 4242 --rc06-masked --lifecycle <warm|per_turn>
```

| Wave | Lifecycle | Tasks | Crossed a fault | R1–R6 + T-oracle | Open signatures |
|---|---|---|---|---|---|
| `w-20261107T181913-s4242` | warm | 8 | 7 | 8/8 PASS | none |
| `w-20261107T183435-s4242` | per_turn | 8 | 8 | 8/8 PASS | none |
| `w-20261107T194407-s4242` | default (no stored lifecycle) | 8 | 7 | 8/8 PASS | none |

All three waves cover Codex and OpenCode in workloads A1, B1 and B5 under K1 (SIGKILL), K2 (SIGTERM) and K6 (crash loop). Warm adds no R1–R6 failure. The `default` wave ran this pull request's own revision with `--lifecycle default`, which creates the agents without a stored lifecycle, so it exercises the real default path rather than a forced warm. Revision: master `4d5265fe7e` + #19874 + the reconnect grace (#19879, before its recovery follow-up), with `--lifecycle` added to the harness here. The runner-e2e catalog pins `per_turn`, so the harness forces the lifecycle explicitly; warm is what the new default resolves to for these local agents.

<a name="source-doc-plans-2026-11-07-warm-follow-up-ttft--end-to-end-default-check"></a>

##### End-to-end default check

`--lifecycle default` on this pull request's revision (`ttft-baseline.ts --adapters codex,opencode --samples 2 --phases coldwarm --lifecycle default`): both agents read back with no stored lifecycle (`agentLifecycles: unset`), and every follow-up reused the runner and provider session (`run.startup.reuse` runner and provider_session `reused`, no `runner.process.launch`). Follow-up TTFT: Codex 4.8 s and 3.6 s, OpenCode 4.1 s and 3.7 s.

This check found that `normalizePaperclipRunnerAdapterConfig`, which runs on every create and update, wrote `lifecycleMode: "per_turn"` into every native config. Without the fix in this pull request, the default never applied and any edit after the migration would have written the old default back.

<a name="source-doc-plans-2026-11-07-warm-follow-up-ttft--safety-model-of-the-warm-default"></a>

#### Safety model of the warm default

- **Scope.** Only local targets, only `codex_app_server` and `opencode_server`, only agents with no stored `lifecycleMode`. Remote sandboxes need a reusable lease for warm and stay per-turn. Managed providers without warm support stay per-turn.
- **Upgrade.** A session keeps the lifecycle policy it was admitted with (`persistedPolicy`), so a session admitted per-turn before this change stays per-turn. Existing agents keep their stored value.
- **Bounded idle.** The controller's idle timer suspends the session after 5 minutes. Then the runner exits and the instance's idle-work probe reports no work, so instance sleep is delayed by at most the idle window.
- **Ownership.** A warm runner follows the same attach, reattach and fence rules as a per-turn runner. A graceful controller shutdown suspends idle warm sessions first. A controller that dies without suspending them leaves the runner disconnected; after 7 minutes (`localRunnerProcessReconnectGraceMs`, the remote grace) runnerd proves no controller re-authenticated, stops its provider, keeps its durable state for a cold resume, and exits. Before this change that bound was the 1-hour connection lease.

<a name="source-doc-plans-2026-11-07-warm-follow-up-ttft--finding-4-claudes-resumed-turnsubmitted--turnstarted-gap"></a>

#### Finding 4: Claude's resumed `turn.submitted` → `turn.started` gap

The cause is ours, not the provider's. The ACPX session reaps the sidecar and Claude process at the start of every turn after the first, then resumes the same persistent session in a fresh process generation (`acpx_provider_session.rs`, `restart_idle_provider`). The documented reason: the MCP endpoint is session-lifetime and cannot tell which provider turn sent a late HTTP callback. On a resumed session the sidecar also defers provider initialization to the first prompt (`acpx-runtime-sidecar.ts`, `await runtimeTurn.promptStarted`). Both land between `turn.submitted` and `turn.started`: 3.8 s p50 per_turn, 2.75 s warm.

A warm runner does not avoid it. Instrumented, a warm follow-up spends 1.2 s in `run.attach` checkpointing and shutting down the old provider generation, 0.7–1.0 s starting the new generation, and 2.5 s in the deferred initialization and session load at the first prompt. Retiring the old generation earlier would only bring warm level with per-turn. Removing the relaunch itself needs MCP authority that is scoped to a turn and run instead of to the provider process; see [`2026-11-07-turn-scoped-acpx-mcp-authority.md`](#source-doc-plans-2026-11-07-turn-scoped-acpx-mcp-authority). Until then Claude stays per-turn by default.

<a name="source-doc-plans-2026-11-07-warm-follow-up-ttft--gaps"></a>

#### Gaps

- Small samples (n = 6 TTFT, n = 3 per fault) on a loaded shared host; p95 values carry machine load.
- Daytona and other remote targets were not measured; the default does not change them.
- The per_turn and warm waves ran at different revisions (sub-span boundary fix in between), so compare the sub-step rows only within a wave.

---

<a name="source-doc-plans-2026-11-09-chaos-config-and-aged-state-faults"></a>

## Restart chaos: config and aged-state faults (CF1–CF4)

来源 `doc/plans/2026-11-09-chaos-config-and-aged-state-faults.md`

<a name="source-doc-plans-2026-11-09-chaos-config-and-aged-state-faults--restart-chaos-config-and-aged-state-faults-cf1cf4"></a>

### Restart chaos: config and aged-state faults (CF1–CF4)

Status: CF1–CF3 are implemented in `tests/restart-chaos/config-faults.ts` and `config-wave.ts`. CF4 is designed here but not built.

<a name="source-doc-plans-2026-11-09-chaos-config-and-aged-state-faults--why"></a>

#### Why

Every chaos wave starts from a new instance that has default, valid settings. On
2026-11-09, production failures came from state that a new instance never has:

- **#20269.** A project's explicit setup command named `scripts/provision-worktree.sh`,
  a script that had been renamed. Workspace preparation failed before the provider ran.
- **#20361.** An OpenRouter binding selected the responsible user's personal account
  default, but that default did not exist. Verification retried forever, and the task
  stayed Queued.

<a name="source-doc-plans-2026-11-09-chaos-config-and-aged-state-faults--oracle-cf1cf4"></a>

#### Oracle (CF1–CF4)

"The task completes" is not the oracle. A task passes when all of these hold:

- **Bounded rest.** Within a bound, the task either completes or rests where the task
  page names the broken setting.
- **No silent waiting.** No run retries unchanged configuration forever. Nothing stays
  Queued without a live owner or a named wait.
- **Restart safety.** The rest survives a K1 or K2 restart.
- **Repair.** After the harness repairs the setting and uses the action the task offers
  (card, Retry, or agent setup Retry), the task completes.

See the README section "Config faults" for the exact checks.

<a name="source-doc-plans-2026-11-09-chaos-config-and-aged-state-faults--cf4-aged-instance-design"></a>

#### CF4: aged instance (design)

**Goal.** Start the wave on an instance that an older release created. That release saves
tasks and settings, including CF1–CF3 breaks and parked tasks. Then switch the same
database and instance directory to the current build. Grade with the CF oracle.

**Reuse.** K14 already has the switching machinery:

- `ChaosSupervisor.create({ upgradeFrom })` starts the server from a prepared older
  checkout.
- `supervisor.fault("K14")` stops that server gracefully and starts the current checkout
  against the same database, port, secrets and instance home.
- The prepared checkout is made with `git worktree add <dir> <commit>` and
  `node scripts/agent-preflight.mjs`, as in the K14 section of the README.

Build CF4 on these. Do not add a second upgrade path.

**Changes to `config-wave.ts`** (about half a day):

1. **New flag.** Add `--upgrade-from <dir>`. Check that the directory is prepared, the
   same way `main.ts preflight` does.
2. **Seed and break on the older build.** The older build runs `seedChaosLab`, creates
   each task's resources, applies the break, and launches the task. Use only routes that
   both builds have. Where a route differs, use the older build's route.
3. **Barrier.** Wait until every task has finished its broken phase, so it has rested or
   reached its bound. The parked state is then saved by the older build.
4. **One switch.** Fire `K14` once for the wave. This replaces each task's own K1/K2.
   Re-check the rest on the current build, using the same check as after a restart.
5. **Repair on the current build.** Run repair and the offered action on the current
   build, then grade.
6. **Record both commits.** Write both commits into the summary. The K14 receipt already
   includes them.

**What it covers that CF1–CF3 do not:**

- Older-release run state is resumed by the current build:
  - setup cards created by the older build
  - lifecycle operations whose old retry policy was "retry every 60 s"
  - interruptions projected by older code
- Settings written by older validators that newer validators would reject. A
  `refused_on_write` setting can still exist in an aged database. CF4 is the only way to
  reach that case without writing directly to the database.

**Commit choice.** Use the commit one or two releases back. Also use the commit just
before a known fix. For example, the merge base of #20361 makes the old build save a
CF2 queued-without-card state, which the fixed build must then recover.

**Cost and limits.**

- A prepared older checkout takes about 3 minutes with the shared preflight cache, plus
  about 2 GB of disk.
- Waves stay at 4 tasks or fewer and a concurrency of 2 or less.
- It runs locally only, as K14 does.

**Not designed here.** Months-old data shapes, such as rows from migrations long since
squashed. A seeded fixture database taken from an older release would cover them.
Capture one only when an upgrade incident shows the need.

---

<a name="source-doc-plans-2026-11-11-staging-failures-vs-chaos-coverage"></a>

## Staging failures vs chaos-harness coverage (2026-11-09 00:00Z to 2026-11-11 00:05Z)

来源 `doc/plans/2026-11-11-staging-failures-vs-chaos-coverage.md`

<a name="source-doc-plans-2026-11-11-staging-failures-vs-chaos-coverage--staging-failures-vs-chaos-harness-coverage-2026-11-09-0000z-to-2026-11-11-0005z"></a>

### Staging failures vs chaos-harness coverage (2026-11-09 00:00Z to 2026-11-11 00:05Z)

Question from Dotta: what failed on `paperclip.staging.paperclip.app` in the last 48 hours, why
did the restart-chaos harness (`tests/restart-chaos/`) not find it first, and what must the harness
add so it would.

<a name="source-doc-plans-2026-11-11-staging-failures-vs-chaos-coverage--answer-first"></a>

#### Answer first

1. **276 runs failed, were cancelled or were interrupted in 48 hours, across 114 tasks.** At census
   time, 63 of those tasks (55%) were still `blocked`.
2. **Staging is a continuous deploy target.** There were 47 server process starts in 48 hours. 45 of
   them were new Railway deployments: about one deploy every 40 minutes in working hours. Each deploy
   replaces the container, so the new server runs in a **different process space** (host, kernel boot
   and PID namespace) with **newer code**. Remote Daytona sandboxes keep the previous runner.
3. **The harness restarts the same build on the same Mac, at once.** A harness restart keeps the
   process space and has no deployment identity. It is back in seconds. A staging deploy has three
   differences:
   - it sends a graceful SIGTERM, often 1–3 s after a native coordinator claim;
   - the server stays down for 4–7 minutes;
   - it has a new deployment identity.

   Native recovery uses the deployment proof (`proveOwnerGone`, `deployment_replaced`), not PID
   proofs. So the process space matters less than first assumed. This was corrected after review.
   The open gap is the long, mid-turn outage, during which the remote Runner is lost (class R
   below). The harness passed D1 8/8 and D5 6/6 on master while staging blocked tasks.
4. **The Daytona matrix does not use the staging workload mix.** Staging runs OpenCode in 66% of
   native runs (1266 of 1917), uses reusable sandboxes (saved epochs up to 5), runs 25 agents and has
   long-lived parent/child task trees. The Daytona matrix runs only `codex,claude` on fresh
   per-run sandboxes, one task tree deep, with waves shorter than one hour.
5. **The harness never builds old saved state.** In the largest class by count, automatic wakes
   failed 99 times in a row on one parent task over 8.5 hours. That needed a workspace shared under a
   policy retired on 2026-11-07, and every wave starts from an empty database. The existing U2 check
   would have failed the task, so grading was not the gap.

<a name="source-doc-plans-2026-11-11-staging-failures-vs-chaos-coverage--method-and-sources-read-only"></a>

#### Method and sources (read-only)

Task labels `T01`–`T60` stand in for staging task identifiers, which are instance-local. The census
owner keeps the mapping outside the repository.

- Staging API, GET only, with the operator's existing CLI token loaded into a child process:
  - `/api/health`;
  - `/api/companies/:id/heartbeat-runs` (company and per agent);
  - `/api/heartbeat-runs/:id`;
  - `/api/heartbeat-runs/:id/events`;
  - `/api/issues/:id`, `/runs`, `/activity` and `/recovery-actions`.

  One company exists. There were 1917 runs in the window.
- Deploy and restart times: every run record carries `controllerProcess`, with `processStartedAt`,
  `bootId` and the Railway `deploymentId`. The timeline below is built from those fields.
  GitHub has no staging deployment records, because staging deploys from Railway.
- `git log origin/master` for fixes that touch each failure code.
- Window: a failure counts when its run finished at or after 2026-11-09T00:00Z.

<a name="source-doc-plans-2026-11-11-staging-failures-vs-chaos-coverage--data-the-census-could-not-read"></a>

##### Data the census could not read

- **Sentry and Honeycomb:** no read credentials for staging were available. The only keys are
  ingest/test-config keys. Sentry triage was not run.
- **a PR-review agent runs:** runs from 2026-11-09 00:00–14:52Z are missing. That agent made more than
  1000 runs in the window, and the run list caps at 1000 with no cursor. Other agents are complete.
- **Commit per deploy:** Railway deployment IDs do not map to git SHAs through the API. Only the
  current SHA (`358977454b`, #20649) is visible. "Fixed on master" therefore means "a merged PR
  changes this path". It does not mean the fix was proven live on staging.
- **Brief staging outage:** staging was in a maintenance window, `tenant_app_unavailable`, at about
  00:11Z on 2026-11-11, during the census. That was another deploy. Data read before the window is
  complete.

<a name="source-doc-plans-2026-11-11-staging-failures-vs-chaos-coverage--class-table"></a>

#### Class table

The share column is the share of the 276 failed runs. The "Blocked now" column counts tasks still
blocked at census time.

| Class | Runs | Share | Tasks | Blocked now | Mechanism (root) | Fixed on master? | Why the harness missed it | Proposed scenario |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| W: wake loop on a held shared workspace | 103 | 37% | 4 | 1 | A parent shares a legacy execution workspace with a child that stranded a writer hold on Nov 5. The new stall-wake feature (#20098) woke the parent every 10 min. Each wake failed setup with no backoff. T01 had 99 runs from 07:27 to 15:53Z. | **Fixed:** #20273, #20295, #20314 | Fresh database every wave, so there was no legacy shared-workspace state. The feature landed between waves. U2 would have caught the loop. | None (fixed). If needed: K14 from a pre-2026-11-07 build with M1. |
| R: remote recovery refuses after a deploy | 34 | 12% | 32 | **24** | Recovery after a deploy refuses to continue. Codes include `runner_remote_process_identity_unavailable` (9), `native_remote_recovery_lease_mismatch …identity_run_id` (8), `prior_owner_terminal_state_indeterminate` (6), `cleanup_quarantined` (4) and `missing_evidence` (3). 27 of 34 failed within 10 min of a process start. | **Mostly fixed:** `identity_run_id` by #20642, `prior_owner…` by #20677, others by #20639, #20631, #20666, #20662 and #20650. **Open:** `runner_remote_process_identity_unavailable`, where the remote Runner is gone after a 4–7 min mid-turn outage. | Harness restarts come back at once, with no long mid-turn outage. There were no OpenCode cells on Daytona (19 of 34 are OpenCode). No Daytona workload keeps a tool running across the fault. | **K15 redeploy** (implemented). A long-hold and mid-tool variant with sandbox-side Runner log capture is the follow-up. |
| F: finalization and workspace save-back | 24 | 9% | 15 | 8 | A saved result cannot be copied back or restored. Causes: sandbox disk full (ENOSPC in 2 runs), unsafe symlink in the archive, `recovery_receipt_invalid` (7), a stuck "Recovering saved work…" phase (8) and an exhausted finalization budget (3). | **Partly fixed:** #20666 (receipt), #20578 (re-finalize). Nothing for disk full or symlinks. | Workloads write small files. They never fill the sandbox disk and never create symlinks. ST faults hit S3, not the sandbox disk. | **F1 symlink** workload (built; passes on master). **DF1 sandbox disk full** (proposed). |
| E: Daytona capacity outage | 18 | 7% | 13 | 4 | Daytona returned HTTP 502 and the worker hit SIGKILL from 16:36 to 17:02Z on Nov 10. Reusable sandbox resume failed, plus a git clone network failure. | **Mostly recovers:** 8 tasks recovered automatically and bounded retry works. 4 tasks still blocked. | The harness has no environment-provider fault. All faults hit the control plane or S3. | **EP1 environment provider 5xx window** (proposed, not built). |
| U: provider usage limit | 17 | 6% | 12 | 8 | `provider_limit_wait` waits as designed. The ACPX "terminal limit failure" (7) fails the run, where it should wait. | **Open:** ACPX limit classification. | Not a restart class. Provider shims have no usage-limit message. | Add a usage-limit message to PV faults (proposed). |
| P: provider session resume after a deploy | 16 | 6% | 16 | **11** | The runner or provider cannot resume its session after the controller moved. Codes: `PRP provider resume state is unavailable` (5), `runner_harness_state_mismatch` (8) with sub-codes `provider_identity_incomplete`, `resumed_unavailable` and `backup_without_reusable_lease`, plus `ingress_auth_failed` and `run.attach provider_side_effect_pending`. 8 of the 16 are ACPX and 5 are OpenCode. | **Partly fixed:** #20627 (warm backup). `resume state unavailable` is open. | Same as R: same process space, no OpenCode, no reusable warm sandboxes across deploys. | K15 with `--daytona-warm` and `--adapters claude,opencode`. |
| O: other or unclassified native failures | 13 | 5% | 13 | 5 | `native_run_failed` with no classified error (3), ACPX `session.open` rejected (2), `local_runtime_api_listener_unavailable` (2), `tool.resolve provider_tool_call_retired`, a DB query error, and `Object not found`. | **Open:** classification. | Not deploy-correlated (0 of 13 within 10 min). | None. These are product triage items. |
| B: authorization or binding readiness | 13 | 5% | 9 | 3 | `reviewed_chat_execution_binding_not_authorized` (7) and `not_ready` (2), a credential not shared with the responsible user (2), and a skill package still uploading (2). | **Open** | The harness uses one operator. There are no chat bindings, no shared credentials and no skill uploads. | Out of scope for restart chaos. Route to product. |
| L: legacy runtime lost across a deploy | 12 | 4% | 12 | 5 | Legacy (non-native) runs: `process_lost` (5), `Legacy controller lease lost` (4), graceful SIGTERM (1) and `lease_released_before_terminal` (2). | **Recovers in most cases:** 7 of 12 tasks recovered. | The matrix runs native adapters only. | K15 with a legacy adapter cell (proposed). |
| X: expected cancellations | 11 | 4% | 9 | 2 | Reassignment, ownership changes, dependency blocks and operator interrupts. | No fix needed | n/a | none |
| A: runner or provider-pack artifact incompatible after an upgrade | 8 | 3% | 8 | 4 | New code meets a sandbox prepared by older code. Codes: `OpenCode executable is missing from the provider pack`, `ACPX launch profile omitted its provider-pack authority`, `native_provider_artifacts_admission_unverified` (3), `runner_remote_artifact_platform_mismatch` and `runner_revision_mismatch`. | **Open** | Daytona waves require the runner content to match the image and refuse mismatches. That is exactly the mixed-version state staging lives in. K14 is local only. | **K15 with `--upgrade-from` on Daytona** (allows mixed runner/image versions; proposed follow-up). |
| V: runner event commit stall | 7 | 3% | 5 | 2 | `native_event_replay_conflict: runner_event_commit_stalled`, Codex and ACPX, 20:49–23:55Z on Nov 9. No deploy correlation. | **Likely fixed:** #20385 (usage receipt stalls). No occurrence after 23:55Z on Nov 9. | Database contention (L1) used one-row pressure, not the receipt-update pattern. | none (fixed) |

Totals: 276 runs and 114 tasks. Classes R, P, A and L together are the deploy-crossing failures:
70 runs (25%) and **44 currently blocked tasks**, which is most of the user-visible harm. Class W is
the largest by count but is fixed.

<a name="source-doc-plans-2026-11-11-staging-failures-vs-chaos-coverage--deploy-timeline-railway-from-run-records"></a>

#### Deploy timeline (Railway, from run records)

47 process starts between 2026-11-08T22:03Z and 2026-11-10T23:23Z. All but one are new
`deploymentId`s. The exception is a same-deployment restart at 2026-11-09T14:28Z. The median gap in
working hours is about 40 minutes. Every native run longer than about 40 minutes crosses a deploy.

67 of 276 failures (24%) finished within 10 minutes after a process start. In classes R and P, 30 of
50 did. In classes E, O and V, almost none did.

<a name="source-doc-plans-2026-11-11-staging-failures-vs-chaos-coverage--per-class-detail"></a>

#### Per-class detail

<a name="source-doc-plans-2026-11-11-staging-failures-vs-chaos-coverage--w-wake-loop-on-a-held-shared-workspace-103-runs-fixed"></a>

##### W: wake loop on a held shared workspace (103 runs, fixed)

- Examples: T01 (99 runs), T02, T03 and T04.
- Timeline:
  1. On Nov 5, child T05 failed setup (`workspace_busy`, then `setup_failed`). Its parent
     T01 shared the workspace, a pre-2026-11-07 policy.
  2. On Nov 9, #20098 ("wake the parent once when a child stalls") reached staging. At 07:27Z the
     parent began to be woken about every 10 min by `issue.blocker_stalled_wake`.
  3. Every wake failed with `The workspace still has an unfinished writer or save operation.`
  4. At 15:53Z the parent became `blocked`.
- Fixed by:
  - #20273, which stops stall wakes from failing setup on a held workspace;
  - #20295, which re-proves an exhausted save's agent stop;
  - #20314, which moves stranded legacy subtasks off a parent's held workspace.
- Why the harness missed it:
  - **Old saved state:** every wave starts from an empty database, so a parent/child pair sharing a
    workspace (the legacy policy) never exists.
  - **Missing feature in the tested build:** #20098 landed at 00:26Z on Nov 9, after the last wave
    that had a stalled child.
  - **Timing window:** the loop starts only after a child stalls for longer than the stall threshold.
  - **Grading is not the gap.** The enforced U2 check already fails a task after more than three
    failures with the same code and no status change. The parent would have failed U2 on its fourth
    wake, if a wave had created the legacy state.
- Scenario: none is built in this pass, because the class is fixed and the shared-workspace policy
  is retired for new subtasks. A K14 wave from a pre-2026-11-07 build with M1 would recreate the
  legacy state, if the fix needs regression cover.

<a name="source-doc-plans-2026-11-11-staging-failures-vs-chaos-coverage--r-remote-native-recovery-refuses-after-a-deploy-34-runs-24-tasks-blocked"></a>

##### R: remote native recovery refuses after a deploy (34 runs, 24 tasks blocked)

- Examples:
  - T06, T07, T08 and T09 (`lease_mismatch identity_run_id`);
  - T10, T11, T12 and T13 (`identity_unavailable`);
  - T14, T15, T16 and T17 (`prior_owner_terminal_state_indeterminate`, with
    `retirement_refused=journal_commands_unsettled(run.attach.pending | semantic_tool.result.pending)`);
  - T18 and T19 (`cleanup_quarantined`).
- Mechanism, per sub-code. This was corrected after review by the class R fix owner.
  - Native recovery does **not** depend on PID proofs. It uses `proveOwnerGone`, which accepts a
    replaced Railway deployment on an exclusive volume (`deployment_replaced`) or a stopped or fenced
    boot row. The only PID-only caller left is the runtime skill cache lock (#20688).
  - `native_remote_recovery_lease_mismatch … identity_run_id`: the leases were ephemeral and the
    sandboxes fresh, so a reused sandbox was not the cause. This is the shape that #20642 fixed. The
    last staging occurrence was 14:43Z on Nov 10.
  - `prior_owner_terminal_state_indeterminate` with unsettled `run.attach` or `semantic_tool.result`:
    fixed by #20677. Retirement is no longer held when the prior ephemeral sandbox is provably
    destroyed.
  - `runner_remote_process_identity_unavailable` is **still open**:
    1. The controller dies mid-turn while tools run.
    2. Recovery starts 4–7 minutes later.
    3. By then the remote Runner process is gone, or its `session.snapshot` times out.

    Why the Runner exits despite its 60-minute connection lease is not yet known.
- Last occurrences: `identity_unavailable` 2026-11-10T08:10Z, `lease_mismatch` 14:43Z, `prior_owner…`
  18:56Z and `cleanup_quarantined` 17:48Z.
- Code pointers:
  - `server/src/services/native-runtime/native-session-executor.ts:14247` (identity wait);
  - `server/src/services/native-runtime/remote-recovery-lease-mismatch.ts`;
  - `server/src/services/heartbeat/restart-interrupted-turn.ts`.
- Why the harness missed it:
  1. **Deploy timing:** a staging deploy sends a graceful SIGTERM, often 1–3 s after
     `native.coordinator.claim`, and the server stays down for 4–7 minutes. K2 restarts at once,
     and K4's long hold uses SIGKILL.
  2. **Missing adapter:** OpenCode (19 of 34) never ran in a Daytona cell.
  3. **Mid-turn Runner loss:** no Daytona workload keeps a tool running across the fault. The
     `tool` trigger covers only the local B5 shell bench, so the remote Runner is never under a
     running tool when the controller goes away.
  4. **Missing environment shape:** `--daytona-reuse-lease` and `--daytona-warm` are not in the
     matrix.
- Scenario: **K15 redeploy** (implemented). The fault does a graceful SIGTERM like K2. The
  replacement then starts in a new emulated process space (a new hostname through a preload, so
  `processSpaceHash` changes) and with a new Railway-shaped deployment identity on the same volume.
  Selected with `--faults K15`. RED wave: see "Harness expansion" below.

<a name="source-doc-plans-2026-11-11-staging-failures-vs-chaos-coverage--f-finalization-and-workspace-save-back-24-runs-8-tasks-blocked"></a>

##### F: finalization and workspace save-back (24 runs, 8 tasks blocked)

- Examples:
  - T20 (`sync_out_retry_exhausted` from disk full, then the finalization budget, three times);
  - T21 (`remote_workspace_archive_unsafe_symlink`);
  - T22, T23 and T24 (`remote_workspace_recovery_receipt_invalid`);
  - T25 and T10 ("Recovering saved work…" phase cancelled with
    `execution_reconciliation_required`);
  - T26, T27 and T28 (07:26Z on Nov 9, right after a deploy).
- Fixed: #20666 (skip unverifiable recovery sources) covers `receipt_invalid`, which last occurred
  at 22:35Z, before that fix was deployed. Disk-full and symlink save-back have no fix and no
  scenario.
- Why the harness missed it: **missing workload.** The workloads write a few KB, never fill the
  sandbox disk and never create symlinks. ST faults break S3, not the sandbox file system.
- Built: the **F1** workload (`--workloads F1`). The agent keeps an absolute symlink to `/etc/hosts`
  in its repository workspace. Wave `w-20261111T012523-s9304` (Daytona, `--storage s3`, K2, Codex
  and OpenCode) passed 2 of 2 on master. The save-back did not block the task. The harness keeps no
  evidence for passing tasks, so it is not verified that the link existed at save-back time.
- Proposed (not built): `DF1`, which fills the sandbox disk to ENOSPC before result copy-back.
- Built (2026-11-11): `DF1` (`--faults DF1`, `--env daytona`). A test-only server hook makes the
  task's final saves report a full sandbox disk until the harness clears it, instead of filling a
  real disk. See "Sandbox disk full (DF1)" in `tests/restart-chaos/README.md`. First wave
  `w-20261111T131941-s9412` (Daytona, R1, Codex): the task rested with `sandbox_disk_full` and the
  API offered Retry, but the board showed "Recover saved files" and no Retry button.

<a name="source-doc-plans-2026-11-11-staging-failures-vs-chaos-coverage--e-daytona-capacity-outage-18-runs-mostly-self-healing"></a>

##### E: Daytona capacity outage (18 runs, mostly self-healing)

- 2026-11-10 16:36–17:02Z:
  - `Daytona sandbox creation failed (HTTP 502)` (10);
  - `Worker process exited (code=null, signal=SIGKILL)` (3);
  - `Reusable sandbox lease … could not be resumed (cause=provider_error | transport_timeout)` (3).
- Plus one `git=network` clone failure and one Daytona rate-limit failure.
- Bounded retry recovered 8 of 13 tasks. 4 remain blocked (T29, T30, T31 and
  T32 are examples).
- Fix #20626 (retry and replace a reusable sandbox that will not resume) shipped before the outage.
  Its effect at this scale is not verified.
- Why the harness missed it: **missing fault type.** There is no environment-provider fault. All
  harness faults hit the control plane, S3 or the provider message stream.
- Proposed: `EP1`, a proxy in front of the Daytona API that returns 502 or times out for a window.

<a name="source-doc-plans-2026-11-11-staging-failures-vs-chaos-coverage--u-provider-usage-limit-17-runs"></a>

##### U: provider usage limit (17 runs)

- `provider_limit_wait` (10) is the designed wait.
- The ACPX "terminal limit failure" (7, an error-triage agent) fails the run. It should wait. This is a product
  classification gap in the ACPX limit mapping.

<a name="source-doc-plans-2026-11-11-staging-failures-vs-chaos-coverage--p-provider-session-resume-after-a-deploy-16-runs-11-tasks-blocked"></a>

##### P: provider session resume after a deploy (16 runs, 11 tasks blocked)

- Examples:
  - T33, T34, T35 and T25 (`PRP provider resume state is unavailable`);
  - T36, T37, T38 and T39 (`runner_harness_state_mismatch …`);
  - T40 (`run.attach provider_side_effect_pending`).
- Last occurrence: 2026-11-10T21:06Z.
- #20627 (restore a warm backup when its source sandbox is idle) covers `backup_without_reusable_lease`
  and `resumed_unavailable`. `resume state is unavailable` and `provider_identity_incomplete` have no
  fix.
- Why the harness missed it: the same reasons as R, plus ACPX (8) and OpenCode (5) on warm reusable
  sandboxes, which the matrix does not run.

<a name="source-doc-plans-2026-11-11-staging-failures-vs-chaos-coverage--o-other-13-runs"></a>

##### O: other (13 runs)

- Not deploy-correlated.
- `native_run_failed` without a classified provider error appeared on T41, T42 and
  T43. Those runs reached `run.result.accepted` after two `turn.failed` events.
- ACPX `session.open` was rejected on T44 and T45.
- These are product triage items, not chaos gaps.

<a name="source-doc-plans-2026-11-11-staging-failures-vs-chaos-coverage--b-authorization-or-binding-readiness-13-runs"></a>

##### B: authorization or binding readiness (13 runs)

- `reviewed_chat_execution_binding_not_authorized`: 7 runs on a PR-review agent (T30 and T46).
- A credential not shared with the responsible user.
- Skill package uploads still in flight (T47).
- These are product authorization and readiness checks. They are outside the restart-chaos domain.

<a name="source-doc-plans-2026-11-11-staging-failures-vs-chaos-coverage--l-legacy-runtime-lost-across-a-deploy-12-runs"></a>

##### L: legacy runtime lost across a deploy (12 runs)

- Examples:
  - `process_lost` on T26, T27 and T48 (07:11Z on Nov 9, three minutes after a
    deploy);
  - `Legacy controller lease lost` on T49, T50, T51 and T52 (08:14–08:19Z on
    Nov 10, 20 minutes after a deploy).
- 7 of 12 tasks recovered.
- The matrix has no legacy adapter cell. K15 could run one, but this was not done in this pass.

<a name="source-doc-plans-2026-11-11-staging-failures-vs-chaos-coverage--a-artifact-incompatible-after-an-upgrade-8-runs"></a>

##### A: artifact incompatible after an upgrade (8 runs)

- Examples: T53 and T54 (`OpenCode executable is missing from the provider pack`), T55
  (`ACPX launch profile omitted …`), T56, T57 and T58
  (`native_provider_artifacts_admission_unverified`), and T59 (`runner_revision_mismatch`).
- Mechanism: a sandbox prepared and admitted by older code is resumed by newer code that expects
  new launch-profile fields or provider-pack contents.
- Why the harness missed it: Daytona waves refuse to run unless the runner content ID equals the
  image (`daytona-image.ts`). This is deliberate, and it excludes exactly this mixed-version state.
- Follow-up: K15 with `--upgrade-from` on Daytona, with the image of the older checkout.

<a name="source-doc-plans-2026-11-11-staging-failures-vs-chaos-coverage--v-runner-event-commit-stall-7-runs-likely-fixed"></a>

##### V: runner event commit stall (7 runs, likely fixed)

- Examples: T60 and T22 (Nov 9, 20:49–23:55Z).
- #20385 (usage receipt stalls during streamed run updates) merged at 23:35Z, and the class has not
  occurred since.

<a name="source-doc-plans-2026-11-11-staging-failures-vs-chaos-coverage--harness-expansion-this-pass"></a>

#### Harness expansion (this pass)

| Scenario | Classes | Selector | Status |
| --- | --- | --- | --- |
| K15 redeploy into a new process space and deployment identity | R, P, L (and A with `--upgrade-from`) | `--faults K15` | Implemented, unit-tested. Five Daytona waves are recorded below. |
| EP1 environment-provider 5xx window | E | — | Proposed |
| F1 absolute symlink kept in the repository workspace | F (unsafe-symlink save-back) | `--workloads F1` | Implemented, unit-tested. Daytona wave: 2 of 2 pass on master. |
| DF1 sandbox disk full | F (ENOSPC save-back) | — | Built (test-only save hook) |

<a name="source-doc-plans-2026-11-11-staging-failures-vs-chaos-coverage--waves-on-master-8f6ca25976"></a>

##### Waves on master 8f6ca25976

All waves ran on Daytona image `ghcr.io/paperclipai/paperclip-daytona-runner@sha256:bc7ca92d…`
(runner content `d7e4d82a…`).

| Wave | Args | Result |
| --- | --- | --- |
| `w-20261111T002313-s9301` | `--faults K15 --adapters opencode,claude --workloads A1,C1 --daytona-reuse-lease --concurrency 3 --tasks 6` | 5 of 6 pass. t05 (OpenCode, C1) failed R5 `silent_dead_run`: its run stayed `running` with no event, activity or start evidence for 183 s after the redeploy, then succeeded. No Retry was needed. |
| `w-20261111T004241-s9301` (control) | the same seed and cells with `--faults K2` | 6 of 6 pass |
| `w-20261111T005008-s9302` | `--faults K15 --triggers time,comment --adapters opencode,claude --workloads C1 --daytona-warm --concurrency 4 --tasks 4` | 4 of 4 pass |
| `w-20261111T010000-s9303` | `--faults K15 --adapters opencode --workloads A1,C1 --daytona-reuse-lease --concurrency 4 --tasks 8` | 8 of 8 pass |
| `w-20261111T011044-s9303` (control) | the same seed and cells with `--faults K2` | 8 of 8 pass |

What this shows:

- Under K15, 17 of 18 tasks passed. Under K2 with the same seeds, 14 of 14 passed. The one failure,
  a 183 s silent OpenCode run after a redeploy, occurred only under K15. One failure in 18 is not a
  stable reproduction.
- The staging refusal codes of classes R and P did **not** reproduce on current master with K15
  alone. Examples are `identity_run_id` lease mismatch, `runner_remote_process_identity_unavailable`
  and `prior_owner_terminal_state_indeterminate`. Two explanations remain open:
  - The fixes merged during the window (#20625, #20631, #20639, #20650, #20662, #20666) cover them.
    Staging ran older revisions for most of the window.
  - They need conditions that K15 does not emulate yet:
    - a code change at the deploy, where new server code meets saved state and a sandbox runner from
      the older build (class A);
    - one sandbox reused across different tasks of one agent;
    - many agents and concurrent tasks under load.
- The next scenario to build is **K15 with `--upgrade-from` on Daytona**: start with the older
  checkout and its image, redeploy to the current checkout, and keep the older runner in the
  retained sandboxes. Today the Daytona image check refuses that mixed state on purpose.

<a name="source-doc-plans-2026-11-11-staging-failures-vs-chaos-coverage--follow-up-long-mid-tool-outages-and-server-stalls-pr-20711"></a>

##### Follow-up: long mid-tool outages and server stalls (PR #20711)

Built after review by the class R and class L fix owners:

- `--k15-hold-seconds` holds a K15 outage, because staging deploys were down 4–7 minutes.
- The T1 workload keeps a shell tool running across the fault, and `fault_crossed_tool` proves it.
- Sandbox-side Runner evidence is captured in `results/<wave>/daytona-runner/`.
- TM1 stalls now run on Daytona, with `--tm1-hold-seconds`.

Class L turned out not to be a deploy. The server process stalled for about 100 s at 08:19Z on Nov 10.

| Wave | Revision | Scenario | Result |
| --- | --- | --- | --- |
| `w-20261111T015441-s9310` | 8f6ca25976 | K15 hold 267–408 s, T1, OpenCode | 4 of 4 pass. The Runner was alive through every outage. |
| `w-20261111T022637-s9311` | 8f6ca25976 | K15 hold 300 s, T1, OpenCode and Claude | 4 of 4 pass. The stop captures show the T1 loop running. |
| `w-20261111T025307-s9320` | a1ec05a1a4 | K15 hold 460–482 s, past the Runner's 420 s reconnect grace | 4 of 4 pass. The same `runnerd` PID was alive 491–549 s after the stop, every sandbox was `started`, and there was no `transport_reconnect_grace_exceeded`. |
| `w-20261111T034105-s9330` | a1ec05a1a4 | TM1 70–120 s at `--fault-after-seconds 10`, A1, all three adapters | **RED, 1 of 3 fail.** An OpenCode run was stalled at `native.process_start_requested`. Afterwards it waited forever on `native.recovery.transition` with `reason: controller_still_alive` and `restartKind: hard`. The controller it waited for was its own live, unrestarted process. No Retry was offered. |
| `w-20261111T040439-s9331` | a1ec05a1a4 | TM1 70–120 s mid-tool, T1, all three adapters | **RED, 3 of 3 fail.** After the stall, `native.session.execute` ended, but the run never got another event: no terminal and no recovery. It stayed `running` for more than 20 minutes with no Retry. Each task crossed three back-to-back stalls. |
| `w-20261111T043759-s9340` | a1ec05a1a4 | One TM1 stall of 90 s mid-tool, T1, Codex | 1 of 1 pass. `fault_crossed_tool` confirms the stall landed in the loop. The mid-tool wedge needs repeated stalls; one did not cause it. |

Conclusions:

- Class R's Runner loss (`runner_remote_process_identity_unavailable`) does **not** reproduce on current
  master with the e2e image, even past the reconnect grace.
- Staging differs from these waves in four ways:
  - its sandboxes come from the managed fleet snapshot (`fleet-sbx-…`, last updated Nov 5), not the e2e image;
  - it ran older runner builds;
  - Railway drains the server before it stops;
  - the cloud manages the sandbox lifecycle.
- The next step needs staging-side `runnerd.stderr.log` from a retained sandbox of a failed run.
- A control-plane stall **without** a restart is a new open product class. A native run whose lease
  lapses while its own server is frozen is never taken back by that same server:
  - **stall during preparation:** the run waits forever on `controller_still_alive`;
  - **stall mid-turn:** the run is orphaned while still `running`. This took three back-to-back stalls of about 90 s; a single 90 s stall recovered.
- #20694 fixed the legacy `preparing` case only.
- Code pointer: `server/src/services/native-runtime/native-restart-recovery.ts` (the same-boot owner is not
  recognized as the server itself).

---

<a name="source-doc-plans-2026-11-22-antigravity-qualification"></a>

## Google Antigravity: from pending candidate to qualified harness — 2026-11-22

来源 `doc/plans/2026-11-22-antigravity-qualification.md`

<a name="source-doc-plans-2026-11-22-antigravity-qualification--google-antigravity-from-pending-candidate-to-qualified-harness--2026-11-22"></a>

### Google Antigravity: from pending candidate to qualified harness — 2026-11-22

Continues [the October integration plan](PLANS-4.md#source-doc-plans-2026-10-28-antigravity-integration).
That document remains the historical ledger for the macOS candidate. This one
is the historical qualification contract and acceptance ledger. For current operator setup, auth, model catalogs, and troubleshooting, see [`docs/adapters/antigravity.md`](PROVIDER-REFERENCE.md#source-docs-adapters-antigravity).

<a name="source-doc-plans-2026-11-22-antigravity-qualification--release-contract"></a>

#### Release contract

| Decision | Answer |
| --- | --- |
| User outcome | An operator picks Google Antigravity, binds a Google credential, picks a model (including Gemini 4 Neon at any offered thinking level) and assigns ordinary work, locally or in a cloud sandbox. |
| Native route | Google's official Antigravity ACP server through the existing ACPX driver. |
| Runtime pin | ACP server **1.5.2** (registry commit `e29b5bf3bf`, 2026-11-21), two-executable closure, owned admission patch re-ported. |
| Platforms | Target: linux-x64 (Daytona) and darwin-arm64 (local), both verified and started natively, neither yet live-qualified (see ledger). linux-arm64: static verification only, never started. darwin-x64: inventory-only (no native host). |
| Authentication | `gemini-api-key` (local and remote) and personal Google sign-in (local). Agent Platform (Vertex/ADC) and remote OAuth: see open decisions. |
| Models | Caller-selected, read from the account or server catalog. No product allowlist. Thinking level is part of the model ID (`<family>-<level>`, levels `minimal/low/medium/high/extra_high`). |
| Release target | One reviewable PR with green checks; merge and production flip are separate decisions. |
| Deployment policy | Unchanged: `PAPERCLIP_AVAILABLE_HARNESSES` stays the deployment's choice. |

<a name="source-doc-plans-2026-11-22-antigravity-qualification--verified-upstream-facts-2026-11-22"></a>

#### Verified upstream facts (2026-11-22)

- Registry is at 1.5.2; all four archive checksums match the registry.
- Linux `.par` is an ELF launcher with a Python 3.14 zip appended. macOS `.par`
  is a signed Mach-O. The helper `localharness_external` is unchanged in role.
- In 1.5.2 a bare `GEMINI_API_KEY` no longer selects an auth method; `auth.type`
  in settings or an `authenticate` call is required.
- **All four `gemini-4-*` families are marked `agent_platform_only` in the
  server's built-in catalog.** In `gemini-api-key` mode the server lists only
  the Flash families and 3.1 Pro. Google's "Neon with API keys" note (Nov 20) is
  for the Antigravity App, not this ACP release.
- The Gemini Developer API lists `gemini-4-neon` for our test key, but the key is
  free tier with a Neon quota of 0.
- Patch `1.5.2-paperclip.2` adds exact-model admission, so a requested API-key
  model ID (Gemini 4 and Neon included) is admitted with an exact receipt despite
  the built-in `agent_platform_only` marking. Inference is a separate question.
- The ACP layer exposes no Orchestrator mode.

<a name="source-doc-plans-2026-11-22-antigravity-qualification--swarm-swarm-and-orchestrator-2026-11-23"></a>

#### Swarm (`/swarm`) and Orchestrator (2026-11-23)

These are two different features. The pinned 1.5.2 ACP server offers neither.

- **Orchestrator** is a model choice ("Orchestrator (Neon)": Neon plans,
  Hydrogen implements). The 1.5.2 server lists no Orchestrator entry in its
  model picker.
- **`/swarm`** is a slash command. It turns the conversation into a
  coordinator that adds named workers and a verifier. The members talk on a
  shared message board. Workers share the workspace or get their own working
  copy. Google's docs list it for the Antigravity App and the Antigravity CLI
  only, on all plans. It does not need Neon: workers use the conversation's
  model. Sources: [Swarm](https://antigravity.google/docs/swarm),
  [Slash commands](https://antigravity.google/docs/slash-commands), App
  changelog 2.31.0 (2026-11-09).
- The 1.5.2 server (registry entry `antigravity-acp`, the IDE-extension
  server) does not offer `/swarm`:
  - Live `available_commands_update` after `session/new` lists only `plan`,
    `logout` and `usage`. Session modes are `default`, `auto_edit` and
    `yolo`. Config options are `model`, `thinking_level` and `mode`.
  - The bundled SDK knows one built-in slash command (`plan`). Its built-in
    tool list has no swarm or board tools. The server sends `/swarm` text to
    the model as ordinary prompt text.
  - The helper `localharness_external` contains swarm code behind
    `enable-native-swarm` flags, but the 1.5.2 server does not enable it.
- Google now documents `agy acp` (part of the Antigravity CLI) as the ACP
  route, and says CLI slash commands appear in the client's command menu.
  Paperclip does not use `agy acp`. Whether `agy acp` offers `/swarm` is not
  verified.
- Paperclip side: the task prompt is one JSON line, so `/swarm` in a task
  never starts a prompt line and the slash-command guard does not fire. In a
  local run on Gemini 3.8 Flash (Google sign-in), the agent read `/swarm` as a
  plain request. It hired three new agents and made three subtasks with
  Paperclip's own tools. No native swarm started. The parent task finished
  after five successful runs across four agents (about 270k input tokens);
  one verifier run failed with a provider error and its retry passed.

<a name="source-doc-plans-2026-11-22-antigravity-qualification--antigravity-cli-route-distribution-only-experimental-2026-11-23"></a>

##### Antigravity CLI route: distribution only (experimental, 2026-11-23)

A second distribution, Google's Antigravity CLI (`agy`) 1.5.15, build
`1.5.15-5514532022517760`, is pinned for darwin-arm64, linux-x64 and
linux-arm64 in `packages/paperclip-runner/antigravity-cli-distributions.json`.
It is the route for native `/swarm` (experimental, off by default; see
"/swarm on the Antigravity CLI" below).

- **Experimental.** It is not part of the registry-server profile above and
  changes none of its pins, its admission patch or its qualification state.
- **Fetched at setup time.** Setup downloads the archive from Google's
  versioned URL and checks it against the pinned size, SHA-512 and SHA-256. It
  then checks the extracted executable's SHA-256 and SHA-512. It installs into
  `~/.paperclip/runtimes/antigravity-cli/`, beside the registry-server runtime.
  Any mismatch installs nothing. The provider pack and Docker images do not
  carry the binary. The reasons are that Google publishes no redistribution
  licence for the CLI and that the bucket's object immutability cannot be
  checked anonymously.
- **Integrity without a patch.** The CLI is one signed Go binary with no patch
  point, so the owned admission patch cannot apply. Integrity is the pinned
  archive plus the pinned executable. Each launch runs the sealed-store copy
  and re-hashes the executable it spawns. Self-update is off through the pinned
  environment `AGY_CLI_DISABLE_AUTO_UPDATE=1`. The endpoint, `--gemini-dir`,
  modes and other flags are driver policy and are not pinned here.

<a name="source-doc-plans-2026-11-22-antigravity-qualification--swarm-channel-2026-11-24"></a>

#### Swarm channel (2026-11-24)

The swarm route runs Google's Antigravity CLI (`agy acp`). On one paid sign-in,
the CLI's default channel (`daily-cloudcode-pa`, the one Google's app and CLI
use) offered 27 models, including Gemini 4 Neon at four levels, and answered a
Neon prompt. Google's stable endpoint (`cloudcode-pa`) offered 13 models and
no Neon, and its CLI quota pool (project `default-cli-project`, consumer
sign-in) was exhausted while the same account's ordinary route answered.

- The deployment chooses the channel with the server environment variable
  `PAPERCLIP_ANTIGRAVITY_SWARM_CHANNEL`: `provider_default` (default; no
  endpoint override, so the pinned CLI uses Google's default channel, which is
  not Google's stable channel and can change with less notice) or `stable`.
- The swarm's start step names the channel, and the run's diagnostics record
  it and whether the CLI's own sign-in is the agent's Google connection
  (`matches`, `does_not_match` or `unknown`). The CLI shows its account only in
  its own log; the Runner compares digests and never records the account.
- A usage limit on the swarm route holds only further swarms (quota scope
  `antigravity_cli`); ordinary work on the same account continues.

<a name="source-doc-plans-2026-11-22-antigravity-qualification--routes-to-neon"></a>

#### Routes to Neon

State as of the end of 2026-11-22. "Admitted" means the patched server returned
an exact-model receipt for the requested ID without sending a prompt; it is not
evidence that Google serves inference for that model on that credential.

| Route | State | Needs |
| --- | --- | --- |
| API key (exact-model admission in patch `1.5.2-paperclip.2`) | All four Neon levels admitted prompt-free with exact receipts on macOS and Linux x64; no `AGY_ACP_DEFAULT_MODEL` needed. No Neon prompt has completed: the only key is free tier (Neon quota 0) | A paid Gemini key, then one accepted prompt per level |
| Personal Google sign-in (subscription catalog) | Local macOS sign-in journey proven on 1.4.3 (October). On 2026-11-25 (local darwin-arm64, subscription sign-in): ordinary tasks completed on Gemini 4 Neon at all four levels and a `/swarm` completed on Neon (Low), each with requested = effective model (see the acceptance ledger). Never offered in a cloud sandbox | The same in a cloud sandbox |
| Agent Platform (Vertex/ADC) | Advertised by the server, never exercised here | A Google Cloud project and service credentials |

<a name="source-doc-plans-2026-11-22-antigravity-qualification--workstreams"></a>

#### Workstreams

1. **Runtime 1.5.2 and cross-platform closure.** Bump the pin; port the patch to
   1.5.2 on Mach-O and ELF; per-platform helper identity; four-platform
   distribution declaration; version checks; regenerate profiles; widen the
   platform gates in the runner, Rust and the sidecar schema. Proof: clean
   provisioning plus native initialize, API-key authenticate and one Flash prompt
   on darwin-arm64 and linux-x64.
2. **Test catalog and CI.** Antigravity API-key profile, a qualification suite on
   the Kimi pattern (local and Daytona), stop/lifecycle/provider-death cases, CI
   matrix wiring for `GEMINI_API_KEY`, unit coverage of the catalog.
3. **API-key connection and models.** Model discovery for API-key connections,
   Neon and thinking-level projection, model audit, Neon route chosen above.
4. **Remote execution.** Provider pack and Daytona image carry the Linux
   closure; lift the executor's remote/warm gates for the API-key route; remote
   credential home.
5. **Lifecycle gates.** Loaded-session admission, Stop, questions and
   permissions, durable recovery (today it throws), provider-death expiry.
6. **Qualification flip and review.** Flip the four pending declarations on the
   Kimi template, update UI/CLI/docs/maps, run the acceptance matrix and the
   existing evals under the native Runner, record results here.

Order: 1 and 2 in parallel; then 3, 4 and 5; then 6.

<a name="source-doc-plans-2026-11-22-antigravity-qualification--acceptance-ledger"></a>

#### Acceptance ledger

Profile state: **qualified** (profile revision `2`, flipped on 2026-11-25).

**Owner waiver (2026-11-25):** The owner waived the `runner-e2e-paid` live
paid-key qualification gate as a blocker for flipping the profile from
`pending` to `qualified` so Antigravity can ship to `paperclip.staging` and be
tested there. All paid-key / Daytona / unattended rows below remain honestly
marked **NOT RUN** (deferred to staging and post-waiver paid verification; no
evidence is fabricated). `ACPX_CAPABILITY_PROFILES.antigravity.recovery`
remains `"unverified"` because no live `session/load` call has been observed.
Profile revision `2` refuses candidate-era v1 saved state permanently as
`provider_state_incompatible`.

**First prompts completed on 1.5.2 on 2026-11-23, local darwin-arm64 only,
Google sign-in route, model `gemini-3.8-flash-low`** (see "First live tasks"
below). The API-key route has still not completed a prompt: the only Gemini
key available is free tier, and Google answered every attempt with 503
(overloaded) or 429 (`RESOURCE_EXHAUSTED`). Rows that need another model, the
API-key route or Daytona remain NOT RUN, not failed and not passed.

| Gate | Required observation | Verdict (2026-11-22) |
| --- | --- | --- |
| Runtime pin | ACP server 1.5.2 with owned patch `1.5.2-paperclip.2`, closures re-pinned | Done |
| Distribution | Clean setup verifies vendor and patched closures on each claimed platform; tamper rejected | darwin-arm64: verified and started natively. linux-x64: provisioned and started natively in Daytona. linux-arm64: static verification only, never started. darwin-x64: not supported |
| Remote provider pack | Pack carries the Linux closure; server's remote path verifies it | Passed for linux-x64 through the server's remote path in Daytona. Re-verification on a reused sandbox lease 4.3 s → ~0.25 s |
| API-key auth | Native `gemini-api-key` session reaches an exact-model receipt | Passed live on macOS and Linux x64 (receipt only; no prompt) |
| Model admission | Every model ID admitted by exact-model admission, prompt-free | Passed: all 28 IDs (14 Gemini 3, 14 Gemini 4 including Neon at four levels) get exact receipts under an API key on both platforms, without `AGY_ACP_DEFAULT_MODEL` |
| Kill and resume | Native process killed between turns; a new process resumes the session | Passed prompt-free on macOS and Linux x64 with exact receipts. With completed prompts (2026-11-23, local, sign-in): native process kill recovered and the task finished. No live `session/load` call was observed in the logs |
| Launch cost | Run start to native initialize | Sealed verified store: 1.46 s (macOS) / 1.74 s (Linux x64), from 3.45 / 3.65 s. Measured before the launcher regained its streamed executable hash (below); that hash measured ~60 ms for the 179 MB macOS server and is not yet re-measured for the ~722 MB Linux launcher |
| Model lineup inference | Per model/level: one accepted prompt | Partial: `gemini-3.8-flash-low` (2026-11-23) and Gemini 4 Neon at four levels (2026-11-25, below) accepted prompts over Google sign-in (local). The rest of the lineup and the lineup suites are NOT RUN; the free API key still completes no prompt |
| Neon inference | Real task on `gemini-4-neon-*`, each level acknowledged | Passed locally (darwin-arm64, Google subscription sign-in, commit 438ae60922, 2026-11-25): one ordinary task per level, each Done in one run with requested = effective model and no usage limit. Low 65.9 s; medium 50.7 s (30,978 in / 4,406 out tokens); high 53.8 s (31,176 / 4,711); xhigh 68.9 s (46,152 / 5,499). API-key route and cloud sandbox NOT RUN |
| Ordinary task | File bytes, artifact, accepted result, Done after reload, local and Daytona | Local darwin-arm64 passed on 1.5.2 (sign-in, 2026-11-23), including a follow-up on the same task. Daytona NOT RUN |
| Scoped tools | Semantic and MCP round trip; wrong-company and stale authority denied | NOT RUN |
| Questions and permissions | Native identity, one continuation, denial holds | Question passed locally (asked, answered, task finished). Permissions NOT RUN |
| Stop and lifecycle | Stop during a tool call, pending-input Stop, provider death mid-turn, no late revival | Partial: Stop of a running task passed locally (run cancelled, task kept its status, as for every native harness). Pending-input Stop and provider death mid-turn NOT RUN |
| Continuity and recovery | Loaded session keeps model and instructions; interrupted run resumes or Retry works | Partial: prompt-free resume only (see Kill and resume) |
| Qualification suite | All 24 `antigravity-qualification` cells, local and Daytona | NOT RUN |
| Evals under the native Runner | Applicable Product E2E and chat cases run with Antigravity; numbers recorded | NOT RUN |
| Image pull and startup time | Daytona image with the Linux closure, measured cold | NOT RUN |
| Swarm (`/swarm`) | Native swarm starts from a task | Passed locally on the Antigravity CLI route behind the off-by-default flag (darwin-arm64, 2026-11-25): Gemini 3.8 Flash (Low) and Gemini 4 Neon (Low). See "/swarm live proof" below for what is and is not proven. Linux and cloud sandbox NOT RUN. The registry server 1.5.2 still has no swarm |

<a name="source-doc-plans-2026-11-22-antigravity-qualification--first-live-tasks-2026-11-23-local-google-sign-in"></a>

##### First live tasks (2026-11-23, local, Google sign-in)

Setup: ACP server 1.5.2 (`1.5.2-paperclip.2`), darwin-arm64, a local source
checkout of Paperclip, Google sign-in connection, model
`gemini-3.8-flash-low`. A source checkout needed the dev-only "Run tasks in
this worktree" setting before tasks would start; installed builds do not.

| Case | Result |
| --- | --- |
| Ordinary task (create a file, reply with its content, mark Done) | Passed |
| Follow-up on the same task (recall the earlier file, append a line) | Passed |
| Question (agent asks, user answers, agent finishes) | Passed |
| Stop of a running task | Passed: run cancelled, task keeps its status |
| Native process killed during a task | Passed: recovered automatically and finished |

Provider capacity: 10 of 17 runs were refused by Google with 503
`No capacity available for model ...`; every task still finished through
automatic retries, with no user action. This exposed three product issues:

- Two refusals arrived after the agent's finish had already been accepted;
  the run was counted as failed and retried, so one task got the same reply
  three times. Fixed: an accepted done report followed only by a transient
  provider refusal (capacity or rate limit) is now the run's outcome, for
  every native harness.
- A refusal before any accepted result takes the saved-work replacement
  path (about 30 s, task shown as blocked meanwhile), while one after an
  accepted result takes the bounded capacity retry. Both carry the same typed
  `overloaded`/`transient` failure; the split is by path, not by classifier.
  Open decision below.
- Antigravity 1.5.2 streams the provider's error text as agent text before it
  ends the turn, so the live transcript shows it like a reply. Open below.

No live `session/load` call was observed in the logs, so the profile still
must not claim `recovery: "session-load"`.

<a name="source-doc-plans-2026-11-22-antigravity-qualification--deferred-live-verification-waived-as-flip-blocker-on-2026-11-25"></a>

##### Deferred live verification (waived as flip blocker on 2026-11-25)

These items were waived by the owner on 2026-11-25 as blockers for the
`pending` -> `qualified` flip so Antigravity can be tested on
`paperclip.staging`, and remain NOT RUN until observed live:

1. All 24 `antigravity-qualification` cells, local (darwin-arm64) and Daytona
   (linux-x64).
2. The 14-cell API-key lineup, each with an accepted prompt.
3. The Gemini 4 lineup, including Neon at every level, on a paid key.
4. A live `session/load` observed before the profile claims
   `recovery: "session-load"` (profile keeps `recovery: "unverified"`).
5. The attended Google sign-in journey on 1.5.2 (local only).
6. Daytona image pull and startup time, measured.

<a name="source-doc-plans-2026-11-22-antigravity-qualification--excluded-or-unsupported-for-this-release"></a>

##### Excluded or unsupported for this release

- Orchestrator model: excluded. 1.5.2 does not list it over ACP.
- `/swarm`: not available. The live 1.5.2 `available_commands_update` lists
  only `plan`, `logout` and `usage`, and the agent gets no swarm tools.
- Google sign-in in a cloud sandbox: refused at save and Test.
- Warm (session-reusing) runs: per-turn only.
- darwin-x64: no native host; inventory only.
- linux-arm64: verified statically; not started, so not claimed.

<a name="source-doc-plans-2026-11-22-antigravity-qualification--operator-recipe-local-api-key"></a>

##### Operator recipe (local, API key)

1. Install the runtime: `paperclipai runtime setup antigravity`. It downloads
   the pinned 1.5.2 archive, checks it against the registry checksum and
   installs the patched closure for this host (darwin-arm64 or linux-x64).
2. In Paperclip, add an AI connection for Google Antigravity and choose the
   Google API key method, paste a Gemini API key and use Test.
3. On the agent, pick Google Antigravity and choose a model family and thinking
   level. A free-tier key can be admitted but may be refused at prompt time;
   Neon needs a paid key.
4. Not supported: Google sign-in in a cloud sandbox, warm sessions,
   the Orchestrator model, `/swarm`, darwin-x64.

After the 2026-11-25 qualification flip (profile revision `2`), no operator
candidate grant is needed: ordinary runs and Core's `linux-x64` remote provider
pack admit Antigravity directly under `providers.antigravity`, and candidate
grants are rejected. A plugin Runner-task environment (the warm Agent Computer
in Paperclip Cloud) still requires the Cloud rollout items (SDK credential,
plugin/Launcher harness wiring, and ROM pin).

<a name="source-doc-plans-2026-11-22-antigravity-qualification--launch-integrity-follow-up-2026-11-22"></a>

##### Launch integrity follow-up (2026-11-22)

The sealed verified store removed the per-launch closure copy, but its first
version trusted the store's recorded kernel identity for the executable. A
process running as the runner's user can rewrite both a stored file and that
record, so the launcher would have spawned a replaced executable. The launcher
again hashes the exact executable descriptor it spawns against the pinned digest
(streamed in 4 MiB chunks, so memory stays bounded), and the module guard still
hashes every Node module at load. The store also now holds the closure's module
guard beside its entrypoints, which Pi's pinned `pi-entry.cjs` hands to its
child; without it Pi launches from the store failed. The Kimi, Pi and Copilot
provider-death fixtures now target the store and per-launch directory layout.

<a name="source-doc-plans-2026-11-22-antigravity-qualification--integration-round-2026-11-22-no-live-cells-yet"></a>

##### Integration round (2026-11-22, no live cells yet)

- Typed turn failures reach the user: a refused model is named with its fix
  (`antigravityModelRefusalMessage`), a 503 overload takes the bounded capacity
  retry, rate limits and quotas take the provider-limit wait, a rejected key is
  shown as the provider's plain message.
- Save and Test refuse Google sign-in in a cloud environment (route test).
- A refused saved-conversation reload is `provider_state_incompatible` on every
  reopen path; Antigravity never takes the Claude-only turn-end restart.
- Superseded sealed closure stores are retired once no live runner holds them.
- A verified provider pack is re-checked by kernel identity on the same sandbox
  (958 MB / 18,002 files: 4.3 s full re-hash, ~0.25 s on a reused lease in
  Daytona).
- CI builds the Daytona image and controller pack with the selected pending
  candidates; the qualification suite gained `permission-deny-stop` (24 cells).
- Live: the Gemini key still returns 429 `RESOURCE_EXHAUSTED` for
  `gemini-3.8-flash`, so no live cell ran.

<a name="source-doc-plans-2026-11-22-antigravity-qualification--open-decisions"></a>

#### Open decisions

- Capacity refusals before an accepted result: route them to the bounded
  capacity retry (one-, then two-minute waits, then blocked) instead of the
  saved-work replacement, and keep the task out of "blocked" while that retry
  is pending. The replacement path proves the previous session stopped and
  reconciles unconfirmed actions before a fresh session; the capacity retry
  does not, so moving these failures changes a recovery safeguard.
- Hide provider error text that Antigravity streams as agent text when the
  turn then ends with a typed provider failure (runner driver change).

- A paid Gemini key for the prompt-dependent gates (the API-key route to Neon
  is admitted; inference is unproven).
- Orchestrator model: excluded for this release (not listed over ACP in 1.5.2).
- `/swarm`. Options:
  1. Keep it excluded (current state). A `/swarm` task runs as a plain
     request, and the agent may hire agents and make subtasks.
  2. Evaluate `agy acp` as the runtime. If it offers `/swarm`, swarm workers
     are sub-conversations inside one native process. Decide how their tool
     calls, approvals, usage and Stop map to one Paperclip run with one
     assignee and one budget.
  3. Map `/swarm` to Paperclip delegation: subtasks for existing agents, each
     with its own workspace, budget and approvals. Hiring needs a decision.
  Recommendation: option 1 now. Then evaluate option 2 with a paid key, and
  keep option 3 as the cross-agent pattern.
- Merge and production flip after the PR is green.
- Disposition of community PR #21121 (separate legacy-style adapter).
- Plugin Runner-task environments. Paperclip Cloud's warm Agent Computer runs
  agents only as plugin Runner tasks, and that path has no Antigravity launch:
  the plugin task credential contract has no Gemini API key type, the plugin
  prepares the provider launch without a candidate grant (so a pending profile
  is refused by the sidecar), the Cloud plugin's harness table lists only Codex,
  Claude and OpenCode, and Test refuses the path. Kimi, Copilot and Pi do not
  run there either. Closing it needs a plugin SDK contract change plus a Cloud
  plugin and image change.

<a name="source-doc-plans-2026-11-22-antigravity-qualification--swarm-on-the-antigravity-cli-2026-11-24"></a>

#### /swarm on the Antigravity CLI (2026-11-24)

What exists:

- **Trusted start.** The task composer reads a leading `/swarm` with the shared
  `parseLeadingUserCommand` rule and sends a structured `nativeCommand: "swarm"`
  with the request text. The server accepts it only from a signed-in user,
  records `issue.antigravity_swarm_requested` in the activity log and marks the
  assignee's wake. Pasted, quoted, agent or API text stays text and is still
  neutralised for the registry server.
- **Flag.** `instance.experimental.enableAntigravitySwarm` (Settings,
  Experimental, "Google Antigravity swarm"). Off by default. No Cloud policy in Core.
- **Refusals, in plain language, before anything runs:** flag off, not an
  Antigravity assignee, a chat, Plan mode, a remote or cloud environment, a
  Gemini API key (no auto mode), an unpinned platform, extra tool servers.
- **Driver.** `antigravity-swarm-*.ts` in the Runner. In place of the registry
  patch receipt it verifies identity and version, the instruction channel, the
  task folder as `cwd`, Paperclip's bridge as the only MCP server, `auto` mode
  and the exact model by read-back, and fails closed on any later change. One
  fresh session per run; at most one swarm per run; Paperclip delegation tools
  are removed from the bridge for the swarm turn.
- **Governance.** Helpers act in Antigravity's `auto` mode. The driver stops
  the swarm on any visible change outside the task folder (file tools and shell
  write targets, with `..`, `~`, `$HOME` and symlinks resolved), refuses every
  permission prompt except Paperclip's own tools, and shows what changed in the
  task folder. It does not settle on the first `end_turn` while helpers may run.
- **Not confined by Paperclip.** Helper tool calls never reach the client, and
  Paperclip's local process sandbox (`adapter-utils/local-process-sandbox.ts`,
  used only by the classic Claude and Codex local adapters) does not wrap Runner
  harnesses on macOS or Linux. Helper shell commands can therefore write outside
  the task folder wherever the CLI's own sandbox allows (workspace plus temp
  directories). The outside-path check is a detector for the coordinator's
  visible calls, not a boundary. The feature stays off by default.
- **Agent instructions (owner decision, 2026-11-25).** A swarm turn carries
  the agent's own instructions, composed exactly as for an ordinary
  Antigravity turn (the hand-in values follow the instruction entry, so the
  prompt stays retargetable), then Paperclip's swarm rules. The rules state
  that they take precedence, that the agent's instructions cannot widen the
  Paperclip tools offered or Paperclip's permission decisions, and that helpers
  must keep their work inside the task folder. #22733 had left the instructions out;
  the owner reviewed that risk and chose to carry them. Enforced in code
  whatever the prompt says: only Paperclip's own tools are approved and every
  other permission request is refused, delegation tools are removed from the
  bridge, no other tool server is accepted, a helper given its own copy of the
  folder or a visible outside change stops the swarm, and a changed model,
  thinking level or mode fails the run. Not enforced by Paperclip: helper
  shell commands (see "Not confined by Paperclip" below). Prompt-only: the
  precedence statement itself, keeping helper work inside the task folder, handing in once, naming files by task-folder
  path, and not mentioning the rules. Residual
  risk: an agent that can edit its own instructions can influence what its
  swarm helpers do inside the task folder.
- **Credentials.** On macOS the CLI uses its own Google sign-in from the login
  keychain (the real HOME), not Paperclip's stored Google connection. CLI state
  lives in a private `--gemini-dir`. Terms: a legal read of the consumer terms'
  third-party-tool clause is pending.
- **Usage.** One total from the coordinator, labelled as including the helpers.

<a id="source-doc-plans-2026-11-22-antigravity-qualification--swarm-live-proof"></a>
<a name="source-doc-plans-2026-11-22-antigravity-qualification--swarm-live-proof-local-attended"></a>

##### /swarm live proof (local, attended)

Setup: a local instance from the swarm branch, a Google sign-in connection, an
Antigravity agent on `gemini-3.8-flash-low`, `paperclipai runtime setup
antigravity-cli` run as the Paperclip user, the Antigravity CLI signed in on
this computer, and the experimental flag on. Then, on a task for that agent:

1. `/swarm two helpers: one writes a.txt containing A, one writes b.txt
   containing B; a verifier checks both`: native swarm, both files in the task
   folder, task Done, activity log names the swarm.
2. The same, then Stop mid-swarm: run cancelled, no `agy` process left.
3. The same, then kill the `agy` process mid-swarm: Paperclip recovers on its
   own with a fresh swarm in the same folder (at most three attempts per
   request); nothing posted twice. Retry starts one when recovery has stopped.
4. An ordinary follow-up comment after a swarm: runs normally (fresh session).
5. Flag off, `/swarm ...`: the composer shows "Swarm is not turned on ..." and
   nothing is posted or run.

| Gate | Result |
| --- | --- |
| Unit and fake-CLI tests (driver, guard, paths, route, server, composer) | Passed |
| 1. Swarm, Gemini 3.8 Flash (Low), Antigravity CLI 1.5.15, Google's default channel | Passed: a real swarm (two helpers and a verifier) Done in 49.5 s, files correct, nothing posted twice |
| 1. Swarm, Gemini 4 Neon (Low) | Passed: Done in 115 s (92,378 in / 6,733 out tokens), requested = effective model |
| 2. Stop with 7 helpers active (Flash) | Passed: every CLI and helper process gone in 0.7 s, no re-run. Gap: the stopped run recorded no usage (fixed in this pull request) |
| 3. Kill the CLI process mid-swarm (Flash) | Passed: recovered automatically with a fresh swarm, Done. Gaps: no usage recorded for the killed run, and the failure text asked for Retry while recovery continued on its own (both fixed in this pull request) |
| 4. Ordinary follow-up after a swarm | Passed: 41 s (Flash), 105 s (Neon). A completed swarm was not run again (checked 10 minutes later) |
| Refusals with the flag on | Passed: an empty request, Plan mode and Ask mode answer 422 in plain words and post nothing; a quoted `/swarm` runs as ordinary text |
| Thread text | Gaps found and fixed in this pull request: the CLI's terminal hint ("Run /swarm board …") and a stray "." reached the thread; replies linked task-folder files by absolute local `file://` path (also on ordinary Antigravity runs); the coordinator named Paperclip's swarm rules. The settings receipt now reaches the run record as a provider notice |
| 5. Flag off | NOT RUN live (unit tests only) |

Not proven live: Stop or kill on a Neon swarm; pressing Retry on a swarm
(recovery never needed it); typing `/swarm` in the browser composer (the live
runs used the comments API with the composer's structured request); the Linux
and cloud sandbox routes; the paid qualification cells and lineup suites.
(The owner waived `runner-e2e-paid` on 2026-11-25 to flip the profile to
**qualified** for staging testing; these paid cells remain NOT RUN.)

Facts above: local darwin-arm64 instance at commit 438ae60922, 2026-11-25,
Google subscription sign-in.

<a name="source-doc-plans-2026-11-22-antigravity-qualification--re-check-of-the-swarm-fixes-local-2026-11-25-commit-cd8bcfba16"></a>

##### Re-check of the swarm fixes (local, 2026-11-25, commit cd8bcfba16)

| Gate | Result |
| --- | --- |
| Usage on Stop (Flash) | Passed live: the stopped run recorded 36,910 in / 869 out tokens |
| Usage on a killed CLI | Still 0 live: CLI 1.5.15 streams no token counts during a swarm prompt and reports them only when the turn ends, so a killed run has nothing to keep. Documented; not estimated |
| Kill text and automatic recovery | Passed live: the failure says the CLI exited and files stay in the task folder, with no Retry; Paperclip recovered with a fresh swarm and the task finished |
| Settings receipt in the run record | Passed live: one provider notice with requested and confirmed model, thinking level, mode, channel, CLI version and account match |
| Thread text | Passed live: no terminal hint, no stray ".", no local paths or `file://` links, no mention of the swarm rules |
| Helper processes after a killed CLI | Gap found live: helper shell commands lead their own process groups, outlived the killed CLI by about 14 s, one wrote a file 14 s after the kill, and the failure was recorded only when they exited (they held the CLI's output pipe). Fixed in a later pull request: the swarm records every process the CLI starts and stops them all before a failed or stopped turn is reported and on shutdown, and a lost CLI is detected on exit. Proven with the fake CLI (kill, Stop, shutdown; an unrelated process survives); live proof pending |
