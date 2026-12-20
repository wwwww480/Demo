# Agents and execution · 2

[第 1 部分](AGENTS-AND-RUNS.md) · **第 2 部分**

- [Native workspace finalization ownership and recovery](#source-doc-native-workspace-finalization-recovery)
- [Check existing recovery files before web-server replacement](#source-doc-recovery-file-cutover)
- [Run log and provider trace object storage](#source-doc-run-evidence-storage)
- [Run identity reads](#source-doc-run-identity-reads)
- [Runner API escape hatch](#source-doc-runner-api-tools)
- [Skills created by the Runner](#source-doc-runner-created-skills)
- [Native Runner integration working templates](#source-doc-runner-integration-templates)
- [Runner launch preparation](#source-doc-runner-launch-preparation)
- [Codex shell certificate trust](#source-doc-sandbox-shell-environment)
- [Sleep configuration qualification](#source-doc-sleep-qualification)
- [Automatic task recovery](#source-doc-task-recovery)
- [Workspace activity query performance](#source-doc-workspace-activity-query-performance)
- [Workspace repositories and checkouts](#source-doc-workspace-repositories)
- [Workspace restore locks](#source-doc-workspace-restore-locks)

<a name="source-doc-native-workspace-finalization-recovery"></a>

## Native workspace finalization ownership and recovery

来源 `doc/native-workspace-finalization-recovery.md`

<a name="source-doc-native-workspace-finalization-recovery--native-workspace-finalization-ownership-and-recovery"></a>

### Native workspace finalization ownership and recovery

Online legacy workspace import may preserve an unresolved terminal source while
unrelated object-backed work continues. This is a file-authority handoff. It
does not finish the old result, clear its recovery action, stop a provider, or
start another turn. Keep every descriptor, retained allocation, and finalization
checkpoint for the recovery owner.

The migration owner must hold the existing per-run physical finalizer advisory
locks across capture and publication. It must reject a non-null coordinator
owner, a durable physical copyback owner, a live controller lease, or an active
adapter control. An expired owner is still an owner. Historical agent PID fields
remain unchanged; they do not certify that the provider stopped. Recheck the
exact source proof under publication row locks. A changed source or checkpoint
keeps local authority. Provider stop verification and any later file export
remain the recovery owner's separate obligations.

The same local file handoff can preserve a blocked prepared source after a
native session is interrupted with ambiguous state, or after its file export
recovery is exhausted. The interruption may precede a provider session. Its
recorded session flag must be a boolean; it does not prove remote recovery.
The interrupted source must retain its exact task failure block and declared
recovery allocations. The exhausted source must retain its accepted
result, bound original allocation, exhausted system recovery and blocked file
recovery. An empty list of additional recovery allocations does not remove the
original prepared allocation binding. The migration checks these records again
under the same physical and task locks before publication. It keeps the failed
run, accepted result, recovery action and remote file obligation unchanged.

Periodic heartbeat recovery runs one pass at a time in each server process.
A tick that arrives during a slow pass reports its age and starts no duplicate.
A later tick can start a fresh pass after the current work settles. Shutdown
and idle sleep still track the actual recovery promise through cleanup. Direct
run operations and scheduled work delivery keep their existing paths. A pass
that remains active for three scheduler intervals produces an error log with its
age. A waiting timeout does not admit another pass: the actual work must settle
before ownership is released. A stuck operation requires investigation and
recovery at the operation or provider boundary.

A native provider can fail before it submits a result while its workspace still
contains unpublished edits. A prepared workspace reference is not an export
receipt. Terminal provider failure pins the exact bound sandbox and records a
file-recovery obligation in the same transaction as the failed run. Both setup
failure handlers record that obligation before their terminal writer and provider
cleanup run. This includes descriptor reads that fail inside runtime selection. Only its exact live recovery claim can settle an owned
preparation failure; another owner or a stale claim prevents cleanup. Settling
that claim and recording file retention share a transaction.

Modern `remoteWorkspace` preparation references use the same failure-retention
producer as workspace-sync descriptors. A failed native run can also retain an
expired `awaiting_runner_reattach` coordinator after its task execution lock was
released. The orphan-lease owner may record a file-only preservation obligation
for that historical state only when the exact allocation remains active,
unreleased and ephemeral. It rechecks the task, run, coordinator generation,
prepared workspace writer, complete allocation history, current controller and
cleanup state under short row locks. A reusable allocation, accepted result,
competing writer, manual recovery state or ambiguous cleanup stays held. The
presence of a Stop-only marker remains a hold even when its value is invalid.

The transaction pins the existing StopAndRetain intent before provider I/O. The
ordinary cleanup owner stops only the recorded allocation and rechecks all its
current owners before dispatch. Normal checkpoint restart must first publish its
task and coordinator claim; that claim prevents preservation intake. After a pin,
the released task execution lock prevents an observed run from resuming itself.
No row lock spans provider or archive I/O. Conflicting native or cleanup owners
produce a nonblocking busy result after transaction rollback.

Only matching source and generation fingerprints plus the exact stopped-and-retained
receipt let the native environment settlement owner retire that stale coordinator
into manual terminal reconciliation. The existing workspace worker then verifies
and saves the original files. The interrupted provider checkpoint and its unknown
effects remain unknown; this path admits no provider turn, accepts no result and
changes no task status. A changed or malformed modern workspace claim remains a
cleanup hold even when it is ineligible for automatic preservation. It cannot fall
through to destructive orphan cleanup. Invalid workspace authority is refused
without throwing or stopping preservation of the next source in the batch.
Already released or mismatched historical
sources require their owning reconciliation and are not rearmed by this path.

The reconciliation candidate scan selects the complete workspace-sync record and
the native status wake identifier from each saved run. It keeps their JSON types
and reads full evidence later where finalization or recovery needs it. Saved
execution input, runner profiles, and logs stay in the stored run.

Wake-queue release reads keep complete context and result receipts. Native runs
omit runner profiles and log excerpts from this read; cleanup and execution
read their own current evidence. Legacy runs retain the full release row so
workspace-restore and pre-dispatch proofs keep their existing inputs. The
selection is one scoped database query for either runtime.

The recovery card names the original run and requires evidence that its exact
allocation stopped and its files were recovered. Recording that evidence does
not retry the old turn, certify unknown external actions, change the current task
owner or status, or require an accepted native result. Accepted-result export
recovery and same-run provider recovery keep their existing paths. An export
that has already finalized does not create this file obligation.

Native workspace export and merge acquire a PostgreSQL advisory lock scoped to
company and run before the first physical copyback. The live heartbeat and the
reconciler share that lock. Recovery skips a busy owner without recording another
workspace operation or spending a retry. Recovery also rechecks the coordinator's terminal state and retry time under ownership: an earlier sweep snapshot cannot
start another export after live finalization publishes a permanent repair or delay.
A completed workspace barrier is reread
under ownership before export, and a committed coordinator cannot be overwritten
by a late failure receipt.

An unverified workspace owner keeps one board recovery action for its exact run
and owner fingerprint. Repeated recovery checks do not consume attempts or
rewrite that action. Task completion or cancellation does not prove the old
physical writer stopped, so reads and recovery sweeps retain this action while
the matching run still carries that owner receipt. After the receipt is cleared
or replaced, ordinary stale-action cleanup applies. Cleanup is attributed to
the system; historical cleanup from page reads does not add tasks to a person's
inbox or refresh issue activity timestamps.

The lock transaction holds no row locks. Ordinary progress and finalization
receipts remain visible through the normal database pool. A dedicated connection outside the application pool is
reserved for the duration of copyback and closed when it settles; even a one-connection application pool remains available for progress writes. Its run profile carries
`nativeWorkspaceFinalizationOwner`, an exact token, host, PID, and process-start
receipt. Losing the lock connection does not prove physical copyback stopped:
a contender still refuses a receipt whose controller is alive. The original
callback joins before its token is released, and publication checks the lock
connection and token. Graceful completion clears the receipt. If that cleanup write fails after the
callback joins, only the same exact controller boot retains positive in-process
join evidence and may resume after reconnecting; an unknown token or a new boot
does not inherit that authority. A controller that
has exited on the same host can be recovered automatically only when a durable
successful workspace barrier proves its copyback finished. A dead parent can
leave tar/Git children alive, so incomplete copyback requires operator stop
verification even on the same host. PID reuse is checked against its recorded
start time rather than trusted by PID alone.

When PostgreSQL configures an idle-transaction timeout, the owner probes its
dedicated lock transaction at one third of that interval, capped at
30 seconds. The probe stops and joins before the transaction is released. This
keeps a live copyback from losing its lock only because filesystem work has no
database statements. It does not disable the database timeout or reconnect a
failed lock session. Publication still requires the physical connection and
the exact durable owner token. A disabled timeout adds no periodic probe.

<a name="source-doc-native-workspace-finalization-recovery--remote-startup-cancellation-and-retained-uncertainty"></a>

#### Remote startup cancellation and retained uncertainty

Remote artifact staging can outlast the transport's shutdown preparation wait.
The remote launcher keeps cancellation until staging settles and checks it
before launch dispatch. A cancelled, undispatched launch starts no process. A
stop during an in-flight launch waits for the exact process identity before the
existing guarded signal path can run. An accepted signal request does not prove
that the process stopped.

Read-only health retries are bounded by three attempts and 30 seconds. An
unavailable health RPC, missing identity, or changed process generation retains
the allocation and its files. A healthy listener alone is not identity or stop
proof. Confirmed predecessor exit can permit bounded transport recovery, but an
unrelated listener must remain untouched. A close timeout does not certify
cleanup settlement, file restoration, or provider continuation admission.

A runner receipt that its reconnect grace expired ends that incident. The
transport recognizes both the coded error and the runner's plain-text message.
It must not open another recovery window after that receipt.

Verify file restoration independently of runner connection and provider activity.
A file hash receipt proves the restored bytes only. The normal continuation gates
must still check current ownership, pause, approval and budget state. Retained
unknown effects remain unknown; successful file recovery does not authorize
replay of a historical turn.

<a name="source-doc-native-workspace-finalization-recovery--automatic-cloud-recovery"></a>

#### Automatic cloud recovery

New Railway copyback receipts record the exact project, environment, service and
deployment ID. On takeover, the existing finalization reconciler asks the cloud
harness to inspect that deployment. The harness resolves the stack's owned
resources independently and issues a short-lived Ed25519 receipt only when the
exact deployment is `REMOVED` with `deploymentStopped: true`. This covers all
processes in the deployment, including orphaned copyback children. Missing,
truncated, live or unavailable provider evidence leaves the physical fence intact.

The tenant verifies the configured harness key, disjoint receipt audience, stack,
run, owner token, deployment identity and expiry. It records proof and an activity
entry when replacing only the exact owner under the existing advisory lock. The
normal reconciler resumes the accepted result; it does not create a provider turn
or change approval/monitor waits. A changed owner during verification fails closed.

Stop proof alone does not authorize old work to overwrite a current task. After
the provider read, automatic recovery uses the operator path's shared binding
checks under short coordinator, issue and run row locks, atomically with the
owner claim. The task must still be open, assigned to the run or its authoritative
review participant, and bound to that running native execution and accepted
result. A different checkout, newer execution or queued/running legacy execution
prevents takeover. A later wake for the same assignee that has never started,
such as the answer to the run's question, does not. Its claim waits for this
run's execution lock, so it waits for this copyback. Counting it would block both
runs. Another agent's run and a recovery-action wake still prevent takeover.
Publication checks repeat this validation, so a wake that starts during copyback
stops publication. Row locks are never held across physical copyback I/O.

**Replaced deployment on a volume-backed service (automatic, no harness call).**
Railway mounts a service volume into one deployment at a time: it stops the
previous deployment before the new one starts, and a service with a volume has
no replicas. When this server runs on a Railway service with an attached volume
(`RAILWAY_VOLUME_ID` and `RAILWAY_VOLUME_MOUNT_PATH`), and the receipt names the
same project, environment and service with a different deployment ID, the
shared owner-liveness primitive (`proveOwnerGone`) returns `gone` with reason
`deployment_replaced`. That deployment's controller and every copyback child
in it have exited, on whichever host they ran. The finalizer then claims the
exact receipt as it does for a harness receipt, logs
`issue.workspace_owner_stop_verified` with `deploymentProof`, marks the
recovery `resuming`, and resumes the save with no provider turn. The same
deployment ID, another service or environment, or a server without a volume
gives no proof; the harness request below still applies. New receipts also
record the mounted volume ID, and the proof then requires this server to mount
that same volume. Receipts saved by earlier releases already record the
deployment, so they take this path after an upgrade. The finalizer reaches this
check only after it holds the run's copyback advisory lock, so the previous
owner's lock session has also ended. A wait that this rule and the harness
cannot settle names the Resume saved result action; its text never asks a
person to inspect a server.

The harness endpoint is `POST /v1/tenant/workspace-worker-stop`. The fleet-wide
server token authorizes a read request, never stop evidence: responses must be
signed by the harness. This endpoint requires the companion cloud harness change.
Deploying only the application keeps unknown owners fenced. No cloud provider
credentials are delivered to tenant applications.

The task view shows only “Restoring saved work…” after the server confirms recovery
or an operator queues it,
then removes the notice when commitment resolves recovery. It exposes no process
identifiers, shutdown form or manual resume control. Legacy receipts without
platform identity and unsupported platforms say operator assistance is needed;
operators use the documented exact-owner API below after independent stop proof.
The three diagnosed historical receipts do not gain a deployment identity merely
by upgrading. Never infer one from elapsed time or a hostname.

<a name="source-doc-native-workspace-finalization-recovery--unverified-copyback-after-controller-replacement"></a>

#### Unverified copyback after controller replacement

Generic orphan recovery does not turn a missing provider PID into `process_lost`
while the native coordinator is `workspace_finalizing` with an accepted result
bound to the same company, issue, and run. The finalizer owns that unfinished
suffix, including the interval before it acquires its physical owner receipt.
The heartbeat's phase or profile alone does not establish this authority.
The conditional orphan write rechecks the durable result and the heartbeat's
PostgreSQL tuple version, so a result published while the write waits on its row
lock cannot be overwritten using an older statement snapshot. Result publishers
lock and update that heartbeat in the same transaction as acceptance.

The running run keeps its source lease while the existing finalizer either
completes, records its bounded failure policy, or requires operator stop
verification. A new queued run or a healthy child task cannot clear an
unverified copyback hold. Verified finalization clears the matching run's hold
after commitment. Existing terminal-task dispositions and explicit cancellation
remain unchanged; this does not recover a source already destroyed by an older
controller or claim that an unfinished export succeeded.

The controller cannot verify a process on a foreign or unknown host, or orphaned
copyback children after an abrupt parent death before the success barrier. It surfaces
`native_workspace_finalization_owner_unverified` as board-owned recovery, with no
automatic provider wake. This is an intentional limit: elapsed time or a missing
database connection never proves the old copyback process stopped.

**Same-host restart (automatic).** A control-plane restart that kills the
controller mid-copyback leaves a receipt whose owner can never confirm its own
stop. Each receipt records the controller's process group (`processGroupId`).
Copyback children (tar and Git) are spawned without `detached`, so they keep that
group after their parent dies. A successor on the same host releases the
receipt itself only when all of these hold: the receipt names another
controller boot, the recorded PID is dead or recycled (process start time), and
the recorded process group is empty, or its only remaining members predate the
old controller or belong to the successor's own process tree. It logs
`issue.workspace_owner_stop_verified` with that local proof, marks the recovery
`resuming`, and the ordinary finalizer resumes copyback from the accepted
result with no provider turn. A still-live group member keeps the fence and is
rechecked automatically (`local_stop_pending`). A receipt without a process
group, from another host, or on a platform without `ps` still needs the board
confirmation below. The copyback advisory lock and the coordinator lease are
unchanged.

An instance operator must first verify through the deployment platform that the
exact prior controller **and its copyback subprocesses** have stopped. Retain the
sandbox, accepted native result, and workspace descriptor. Do not run a new
provider turn, delete workspace contents, or relax archive confinement.

For legacy receipts, an authorized company owner, company administrator or
instance administrator records independently verified platform evidence through
the operator API. The task shows this as its one action: its interruption is
`waiting_for_user` with `userAction: "confirm_owner_stop"`, and the chat offers
**Confirm the previous server stopped**, which asks for the stop evidence and
calls the same API. The control is shown only to roles that hold
`runtime:confirm_owner_stop`. The API is
`POST /api/issues/:id/recovery-actions/resume-workspace-finalization` with:

```json
{
  "actionId": "<recovery-action-id>",
  "runId": "<run-id>",
  "ownerToken": "<owner-token-from-recovery-evidence>",
  "controllerAndCopybackStopped": true,
  "stopEvidence": "<deployment-platform evidence for this controller and its children>"
}
```

This is an operator attestation, not an automatic deployment-platform probe.
The separate `runtime:confirm_owner_stop` authorization action limits this
attestation to active company owners or administrators, the trusted local board,
or an instance administrator. Ordinary runtime managers and agents cannot release
the physical owner receipt. Missing role data keeps the client notice read-only.
A
missing advisory connection alone is insufficient. Admission rejects an active
copyback lock, an observably live local controller, a changed owner, a newer run,
or an unbound result. It records the exact owner and operator evidence atomically
with releasing the receipt. The accepted result, workspace descriptor, source
lease, task status, monitors, and approval waits are unchanged. The ordinary
reconciler performs copyback and applies the saved result through the status
arbiter. No provider wake is enqueued. The recovery action remains visible until
finalization commits. Admission supports saved-result copyback from `result_accepted`,
`workspace_finalizing`, and `retryable_failure`; an abandoned retry does not need
a replacement run. The existing retry schedule remains unchanged.
Repeating the same confirmation before reconciliation is
idempotent; it cannot release a newer owner. Generic recovery resolution, including
false-positive dispositions, cannot dismiss this hold or bypass saved-result
finalization.

Repeated sweeps preserve these copyback-specific instructions, including for
older actions whose recovery budget was already exhausted. They must never
recommend starting a replacement provider run for this hold.

For older servers without this action, the maintenance fallback follows.

After that platform verification, use a database maintenance transaction to
release only the exact receipt shown by the recovery action. Replace the four
placeholders with the action's company, run, token, and source issue. The advisory
lock prevents concurrent acquisition during this change; the token comparison
prevents clearing a newer owner. A zero-row update means ownership changed and
requires fresh inspection. This maintenance operation is for a full-control
instance operator, not an agent tool.

```sql
BEGIN;
SELECT pg_advisory_xact_lock(hashtextextended(
  'native-workspace-finalization:<company-id>:<run-id>', 0));
UPDATE heartbeat_runs
SET runner_profile_json = runner_profile_json - 'nativeWorkspaceFinalizationOwner'
WHERE company_id = '<company-id>'::uuid
  AND id = '<run-id>'::uuid
  AND native_issue_id = '<issue-id>'::uuid
  AND runtime_mode = 'native'
  AND runner_profile_json->'nativeWorkspaceFinalizationOwner'->>'token' = '<owner-token>'
RETURNING id;
COMMIT;
```

Resolve the existing board recovery action with a note containing the platform
stop evidence. The ordinary reconciliation sweep then resumes workspace
finalization from the accepted result. Confirm the run's native phase and
`resultJson.finalizationPhase` are `committed`, there is no `nextAttemptAt`, and
no workspace operation is still running. The accepted provider result is reused.

<a name="source-doc-native-workspace-finalization-recovery--symlinks-in-remote-workspace-saves"></a>

#### Symlinks in remote workspace saves

The remote workspace save (`remote-workspace-snapshot-archive.ts`) records
symlinks and never follows them. A link whose target resolves inside the
workspace, such as `node_modules/.bin/tool -> ../tool/cli.js`, is saved as a
link and restored as the same link. A link that is absolute or leaves the
workspace through `..`, such as a headless Chromium profile's
`SingletonSocket -> /tmp/...` or a link into a sandbox-only cache, has no
portable meaning: the save records its path in the archive manifest's
`excluded` list, omits it, and continues. Such a link no longer fails the save
with `remote_workspace_archive_unsafe_symlink`. Restore materializes only the
manifest entries, so an omitted link is absent after restore, and restore still
refuses any archive whose manifest names an absolute or escaping link. Omitting
a tracked link shows as a deletion in `git status` after restore.

Saves that recovery exhausted before this policy (capture policy version 1) are
retried once automatically.

<a name="source-doc-native-workspace-finalization-recovery--automatic-unsafe-archive-recovery"></a>

#### Automatic unsafe archive recovery

An unsafe link in a native workspace must not fail a completed task or require
an operator to repair a sandbox. The accepted agent result remains authoritative.

Daytona validates every exported archive before extraction. If validation rejects
an archive, export once more using files, directories, and relative symlinks
whose resolved targets stay inside the workspace. The fallback does not follow
or delete symlinks. It omits unsafe or unresolvable links, stores hard-linked
files as ordinary bytes, and preserves directory exclusions and empty directories. The second archive passes the same confinement checks.
A fixed informational message records the fallback in the provider log.

If native copyback still rejects the archive or its source confinement check,
Paperclip discards that export, records `workspace_export_omitted` at info level
in the local run log, and completes finalization using the original accepted
result. It does not create a task warning, recovery card, repair request, or new
provider turn. The normal completion policy still enforces ownership and explicit
workflow constraints. Lost remote files are an accepted tradeoff.

The live path and restart finalizer use the same policy under workspace
finalization ownership. Ownership loss, transport failures, missing sandboxes,
and other unrelated errors retain their existing handling. No unsafe archive is
extracted. No host path or link target is copied into the informational run event.


<a name="source-doc-native-workspace-finalization-recovery--repairing-a-failed-workspace-export-without-rerunning-the-agent"></a>

#### Repairing a failed workspace export without rerunning the agent

The background workspace worker runs up to four copy-backs at once, one per
task, so a slow sandbox export does not hold every other task's retry. Due work
runs oldest first. Work without a saved retry time, such as a copy-back that a
restart interrupted, is ordered by when it became pending; it does not go ahead
of older retries that are already due.

Transient export failures retry three times, then produce
`native_workspace_sync_out_retry_exhausted`. The accepted result stays saved,
and the exact sandbox is stopped and retained for export-only recovery. The
reason identifies a transport/copyback failure, not an inferred disk-space cause.
New unsafe archives use the automatic policy above and do not create this hold.
Historical unsafe-archive holds recover automatically as described below; they do not use this operator flow.

A board member with runtime management access can complete the saved result:

1. Read the recovery action, run, and environment lease. Verify the company, run,
   provider sandbox ID, and stopped-provider receipt. Preserve that exact sandbox;
   do not acquire a replacement or seed the host workspace over it.
2. Through the provider console or official SDK, resume that sandbox and inspect
   the export failure while preserving all user files. Restore transport access
   or other provider prerequisites before retrying. Extending the sandbox
   retention window can be necessary during this repair.
3. Use the operator API to record the repair and request export-only retry. The
   task shows operator assistance is needed, without an infrastructure form. The board API is
   `POST /api/issues/:id/recovery-actions/retry-workspace-export` with
   `{ "actionId": "<recovery-action-id>", "runId": "<run-id>", "repairNote": "<repair and preservation evidence>" }`.
4. Confirm the same run commits, the saved result determines the task outcome,
   and the recovery action resolves. No new provider turn or wake is created.
   A reusable repair sandbox is stopped and retained again. An ephemeral sandbox follows its original destroy-after-turn policy only after the exact result commits and the workspace reference contains a finalized host-copy receipt.

Admission requires the same accepted result, task owner, descriptor, and lease;
confirmed prior provider stop; an available repaired sandbox; and no newer task
execution or competing current lease. It shares finalization ownership and
resumes only the recorded provider lease through its verified lifecycle method.
That method drains old activity and verifies the saved workspace identity before
reopening the provider's controller admission gate; an external console restart
alone does not reopen that gate. Admission rejects a missing or replacement
sandbox and revalidates after probing the exact workspace. A changed binding or unavailable sandbox
returns `409` without reopening work. A duplicate queued request is idempotent.
Unsafe archives use automatic salvage or omission during retry. Generic
ordinary recovery resolution cannot retry, mark done, or send the task for review
in place of export-only retry. Explicit board false-positive/cancellation
dispositions remain deliberate overrides; they do not claim successful copyback.

Before publishing terminal export failure, the finalizer atomically records a stop-only intent with the failed run. This includes ephemeral allocations: ordinary release policy cannot delete their unexported files. A crash before cleanup leaves enough exact lease, result, and plugin authority for restart recovery. The same intent remains while export-only retry is active.

Before resuming the retained sandbox, the controller durably records a stop-only
cleanup intent on that exact lease and removes the old stopped receipt. If the
resume reply is lost, probing fails, or admission changes, it stops and retains
the sandbox. A failed stop remains `pending_cleanup`; a restarted controller's
bounded cleanup sweep retries the verified stop without destroying saved files.
An in-flight request holds a 15-minute cleanup claim, so a controller crash may
delay that sweep until the claim expires. Neither an unconfirmed stop nor a
stale receipt grants admission, and a changed lease or competing sandbox owner
prevents cleanup from taking ownership. Retry export after the lease has a new
confirmed stopped receipt. No provider turn is created by this recovery.
Once recovery has saved the files and queued destruction of the stopped sandbox,
the cleanup worker admits its first attempt without the five-minute retry delay.
The shared worker spacing and any in-flight claim deadline still apply. A failed
first attempt keeps the existing retry delay, attempt limit and ownership checks.
Cleanup and its readiness probe use the plugin ID recorded on that lease. Another
plugin with the same provider name cannot take over; an unavailable original
plugin defers cleanup without consuming an attempt. Stop-only cleanup requires the exact plugin worker to advertise `environmentStopLease`. Older plugins without that hook receive neither release nor destroy; resume admission also defers until safe compensation is available.
New intents use schema v2 with an explicit plugin pin. A v1 intent created before
that field existed remains recoverable using only the plugin ID already recorded
on its exact lease; an explicit mismatched pin is still rejected.

The opt-in `native-workspace-export-resume.live.test.ts` is a provider-boundary
fault integration, separate from the browser Product E2E. After building the
Daytona plugin, run that exact Vitest file with `PAPERCLIP_LIVE_EXPORT_RESUME=1`,
`DAYTONA_API_KEY`, and `PAPERCLIP_LIVE_EXPORT_RESUME_IMAGE` set to an immutable
image digest. It creates one disposable ephemeral sandbox and database, injects probe and stop transport failures, and verifies a fresh runtime can stop the sandbox while preserving exact nonce bytes. It also injects three transient failures at the production finalizer boundary and verifies retained work plus export-only retry admission. This boundary test does not claim physical copyback or result commitment; historical browser Product E2E supplied that proof before automatic unsafe-export recovery. It deletes only that owned fixture after proof.

<a name="source-doc-native-workspace-finalization-recovery--historical-unsafe-exports"></a>

##### Historical unsafe exports

The reconciliation sweep automatically recovers accepted results that an older
controller terminalized with `native_workspace_sync_out_unsafe_archive`. It
omits the already-rejected export without accessing the old provider, so a
stopped, unavailable, or deleted sandbox cannot require user repair. The
omission barrier and result re-admission are atomic under finalization ownership.
The normal status arbiter still enforces current ownership, contracts, and gates.

This works with active, incorrectly resolved, or missing old repair actions. It
clears the matching stale unsafe notices instead of restoring them. Newer runs,
changed task ownership or contracts, another active recovery action, and explicit
operator dispositions prevent replay of old results. No provider turn is created.
Diagnostics appear only in the local run log; no unsafe-export activity notice,
repair card, or recovery chip is created. Existing stop-only allocation intents
retain their exact ownership and cleanup protections.

Daytona stop-only preservation disables provider auto-delete and refreshes the provider record to confirm the disabled policy before stopping. An unavailable or unconfirmed policy leaves cleanup pending; it never falls back to stop or delete. The original ephemeral destroy policy applies only after exact accepted-result copyback and commitment.

New ephemeral native allocations receive an acquisition-time workspace sentinel bound to their run and provider allocation. Export-only resume requires that proof and the unchanged durable intent. A legacy ephemeral allocation without this proof remains blocked; recovery never creates a sentinel or accepts a replacement during resume. The reusable workspace identity hash is unchanged.

Disabling auto-delete retains provider storage while repair waits. No automatic lease-age sweep deletes these released, confirmed-stopped allocations. Storage costs can continue until committed copyback applies the original cleanup policy or an operator explicitly deletes the allocation.

<a name="source-doc-native-workspace-finalization-recovery--generic-stop-only-cleanup"></a>

##### Generic stop-only cleanup

An explicit sandbox `stop_and_retain` also requires the dedicated provider hook
when no export repair is involved, including successful per-turn reusable runs
and startup cancellation. Before dispatch, the controller stores a separate
`sandboxStopAndRetain` intent bound to the company, run, lease, provider allocation,
and original plugin. The initial cleanup and restart sweep both require that
plugin to advertise `environmentStopLease`. Missing capability or failed stop
leaves pending cleanup; ordinary release and destroy are never fallback methods.
A typed terminal stop failure (`PluginEnvironmentStopError` with reason
`resource_unrecoverable` or `recovery_failed`) escalates the lease for operator
attention on its first attempt and uses the long retry interval. The lease stays
in pending cleanup.

A matching stopped receipt clears the pending intent, leaves the lease released
and resumable, and saves `sandboxStopAndRetainReceipt`. Its request identity,
original plugin and `method: "environmentStopLease"` attest this dispatch route.
The accepted-result export intent and its commitment requirements are unchanged.

The built-in fake provider uses its explicit `stopLease` operation rather than a
plugin RPC. Its intent pins the registered built-in provider and its receipt says
`builtin.stopLease`. This provider owns no real process or filesystem; the receipt
models its lifecycle. Missing built-in stop support or an unconfirmed receipt
also remains pending through restart, without calling release or destroy.

<a name="source-doc-native-workspace-finalization-recovery--legacy-copy-back-after-a-confirmed-stop"></a>

##### Legacy copy-back after a confirmed stop

A legacy adapter can report failed workspace copy-back after cancellation has
already stopped and released its sandbox lease. The host records the exact lease
snapshot from before adapter dispatch. For an originally ephemeral source, the
recorder can preserve the released allocation for repair only while the current
lease is still ephemeral and its company, run, issue, workspace, provider,
allocation, acquisition time, plugin, and realized root still match. It requires
both the dedicated stop-and-retain receipt and the matching stopped-execution
receipt. A competing owner or changed source fails closed. The recorder leaves
release status and receipts intact, excludes the allocation from reuse, and
creates the existing board-owned file-repair obligation without replaying work
or changing a newer run or the task's status.

This late-recording path does not admit reusable leases. Provider resume can
precede the database handoff, so an old stop receipt and a database row lock
cannot prove that reuse has not started. Existing active-source and previously
recorded recovery paths retain their behavior. A missing or rejected original
snapshot does not authorize adopting another released lease.

A retained source receipt records control-plane evidence; it does not prove the
provider still holds the original bytes or that copy-back succeeded. Operators
must verify and recover the exact source separately. Later successful runs and
completed tasks do not certify recovery of earlier workspace files.

<a name="source-doc-native-workspace-finalization-recovery--quiet-task-recovery-and-provider-verification"></a>

##### Quiet task recovery and provider verification

The task conversation does not ask its user to certify recovered infrastructure
files. A source-bound recovery with a live native run or an eligible future
bounded retry uses the normal working presentation. A missed retry, exhausted
budget, unknown action outcome, or unresolved file hold remains visible. The
notice gives a brief explanation and a run-inspection link; stored diagnostics
and operator guidance remain under Recovery details. Source-only repair remains
available through the board-authorized recovery resolution API and its original
stop-receipt and evidence checks.

After a remote provider pack passes full integrity verification and the session
passes authenticated admission, the controller saves its manifest and runner
binary identity in `provider-pack-authority.json`. The receipt binds the company,
agent, workspace, session, runner instance, environment lease, remote working
directory, and provider descriptor. It stays in private controller state, outside
guest workspace and harness backup directories. Projectless runs use their
original environment lease as the workspace identity because each run otherwise
has a new workspace placeholder. Real workspace identities still require an exact
match. A receipt write failure warns and returns the admitted session to its
normal owner; it does not discard the live session handle. Future recovery still
fails closed without matching authority.

Exact process reattachment uses that saved release authority. It still verifies
the full remote pack, runner protocol and capabilities, exact process identity,
and authenticated PRP handshake. A new controller release alone does not require
a live provider to change its executable files. Fresh launches and explicit
session replacement select current release artifacts. Invalid or mismatched
receipts fail closed. Older sessions without a receipt retain the strict current
release gate; a sandbox's own manifest cannot supply missing launch authority.

Remote provider-pack verification retries an interrupted read at most once.
The retry waits one second so a fast gateway failure has time to recover.
Each command retains its 30-second transport timeout. A timeout, signal, absent
exit status, or transport exception does not prove artifact incompatibility.
Two inconclusive attempts on a fresh launch prove that no provider session
started, so the same run retries its startup with backoff within its provider
attempt budget. On any other attempt, two inconclusive attempts hold the
original run with `runner_remote_provider_verification_unavailable`.
Reattachment does not spend a new provider attempt, so it cannot renew this
exhausted read budget. A
completed nonzero verification, digest mismatch, or
wrong OpenCode version remains incompatible and cannot authorize a new provider
turn. Recovery retains the exact source workspace and existing ownership gates;
these read-only retries do not replay tools or alter a retained pack. Verification
errors include bounded, redacted output from both transport streams, including
providers that combine stderr into stdout.

<a name="source-doc-native-workspace-finalization-recovery--continue-after-confirmed-source-destruction"></a>

##### Continue after confirmed source destruction

When an old export failed and its exact sandbox has a confirmed destruction
receipt, the task can continue from surviving attachments. This is reconstruction,
not recovery of the missing edits. The task's recovery notice exposes **Continue
from saved sources** to board operators with `runtime:manage`. Select the surviving
attachments, describe the missing work, and record the observed external action
outcomes. A retained or unverified sandbox must use the existing export or file
recovery path instead.
The source task may still display `in_progress` after an older controller's
run-only Stop. Reconstruction accepts that inactive state only with no execution
or checkout owner and the same source, recovery and status-version checks; an
operator does not need to manufacture a separate blocker merely to record recovery.

`POST /api/issues/{id}/recovery-actions/reconstruct-workspace` records this choice.
It validates the source run, accepted result, prepared descriptor, exact destroyed
lease, current task owner and status version. It rejects active copyback owners,
competing recovery, unreconciled newer executions, and attachments from another task or company.
The transaction records attachment hashes and a durable fresh-session delivery
intent. The old run, result, descriptor and failed finalization remain intact.
Repeated submissions adopt the original intent. Normal admission rechecks source
identity, attachments, authority, budgets, holds and task eligibility. It preserves
the retry count and does not grant a new work window or replay completed actions.
The agent must verify the selected attachments before rebuilding files.
Queued successors recheck their exact reconstruction receipt, sources and current
execution gates when claimed and immediately before provider handoff. A later
human block cannot be overwritten by automatic checkout.
Bounded retries keep the same reconstruction authority. Dispatch verifies the
system wake and predecessor chain back to the approved first run. It rechecks
the saved sources, remaining retry limits and current recovery obligations.
Unrelated executions and uncertain predecessor outcomes still stop dispatch.

A later native run-only cancellation may coexist with the older loss decision
only after its exact Stop acknowledgement, stopped lease receipts, and board
file-only repair have been recorded. Its external-action outcome must be
`not_performed`; an unknown or performed action stays held. Reconstruction saves
the identities and hashes of those repair decisions. Queue claim and dispatch
recheck the same evidence, so a changed receipt or another later run requires a
fresh decision. The cancelled run stays cancelled and is never replayed.

Stop also preserves a native workspace prepared before `paperclip_finish`.
The executor pins its files before releasing the environment. Startup and periodic
recovery process a bounded batch of historical acknowledged cancellations that
missed this step. The existing stop-only cleanup worker retains their exact
sandboxes and records provider receipts; this does not reopen a task or start
another turn. The normal file-only repair control remains required before an
older lost-work reconstruction can proceed.
If file retention loses the task lock, teardown keeps the source active for a
later pass. Historical sources already stopping or stopped remain eligible under
the existing exact-source checks. A stopped source requires the independent
stop-and-retain receipts and must not have a competing allocation owner.
Active warm allocations keep the same retention retry path. Only historical
stopping or stopped sources require the ephemeral policy, because a reusable
released allocation may already have a new owner.
Daytona stop-only cleanup also accepts a freshly verified archived allocation.
It first confirms that provider auto-delete is disabled. It leaves the archive
cold, with its files preserved, and records the process as stopped.
For a cancelled native run, the file-recovery form also offers an optional
confirmation that no external actions were performed. Leave it unchecked unless
the run history verifies that fact. The default records files without certifying
action outcomes. Changing the selected source clears the evidence and confirmations.

Committed chat response authorization reads current run identity, completion
binding, and chat source fields under the existing nonblocking share lock.
It excludes saved execution input, runner profiles, and log excerpts. Actual
retry admission still reads the complete run and its recovery evidence. These
reads preserve stored run data, source revocation checks, and JSON value types.
External review-wait discovery selects only chat authorization context fields.
It keeps the current endpoint, membership, resource, and question-receipt checks;
saved prompts remain stored and do not cross this discovery query.

Legacy continuation recovery rejects native runs before it loads their saved
execution input. The persisted disposition check reads only the task binding
for a native run. It keeps the same task-binding and native-finalization skip
reasons, including the original nonblank binding values. Native input and history
stay stored. Real legacy recovery still reads
its complete context, profile, excerpts, and required failure evidence.

The native Stop continuation recheck reads current run identity, the full Stop
acknowledgement receipt, and process identity. It does not load saved execution
input, runner profiles, excerpts, or unrelated result fields. Lease cleanup,
remote termination receipts, local process checks, task ownership, and admission
checks keep their existing behavior. Stored runs retain all of their data.

One periodic stranded-message pass coalesces successful native release checks
for the same company, task, source run, and current source row version. The release
path already drains that
task's queue through current admission checks. Each saved request still advances
its recovery cursor. Rejected attempts, changed source runs, and updated source evidence remain eligible,
and the next pass checks current state again. Legacy per-request handling stays
unchanged. Pending work is awaited before a source is marked checked.

Retained saved-work recovery for a finished run uses the same owner receipt.
When the receipt names a controller that a restart killed and no automatic proof
can release it, the recovery worker does not spend an attempt on each recheck.
It records the exact receipt on the retained recovery action as
`workspaceOwnerRecovery.state = "operator_required"` and keeps rechecking within
the bounded recovery window. A task Retry waiting on that saved result reports
`workspace_owner_stop_required` and does not offer another Retry, because another
click cannot release the receipt. The board confirms the stop through the same
`resume-workspace-finalization` route. The task chat shows the same single
**Confirm the previous server stopped** control in place of the retained file
recovery controls while this hold is active, with the recorded receipt token, to
roles that hold `runtime:confirm_owner_stop`. The confirmation must name the receipt that
is still on the run. It clears only that receipt and returns the existing recovery
to the worker (a spent budget gets one new generation). It accepts no result and
starts no agent turn. The waiting Retry then continues through its normal path.
If the recovery window ends first, the board handoff names the same confirmation
instead of advising another Retry.

---

<a name="source-doc-recovery-file-cutover"></a>

## Check existing recovery files before web-server replacement

来源 `doc/recovery-file-cutover.md`

<a name="source-doc-recovery-file-cutover--check-existing-recovery-files-before-web-server-replacement"></a>

### Check existing recovery files before web-server replacement

This check covers only observed legacy files on one explicitly selected instance.
There is no verified production backlog. An empty installation needs no migration.
This check does not inspect Postgres obligations, Runner delivery, other volumes,
other instances, or the rest of web-server replacement readiness.

Use the retained volume and the instance root from the old server configuration.
The instance root is the directory that contains `accounting-receipts/` and
`quota-credential-recovery/`. It is not the parent directory of all instances.
Use canonical absolute paths. The check rejects symlink components, including
system aliases such as `/var` on macOS; use the actual `/private/var` path there.
The chosen instance directory must exist. Missing recovery directories are normal.

Run this command from a checkout that includes the check. Node is the only runtime
dependency. It needs no database connection, master key, or package installation.

```sh
node scripts/recovery-cutover.mjs --instance-root /absolute/retained/instance
```

The default command reports JSON and exits successfully even when work remains.
For an automation gate, add `--check`:

```sh
node scripts/recovery-cutover.mjs --instance-root /absolute/retained/instance --check
```

| Exit code | Meaning |
| --- | --- |
| `0` | Report produced; with `--check`, all three scans are clear |
| `1` | With `--check`, unresolved files or an unknown/incomplete scan block cutover |
| `2` | Invalid arguments or the inventory could not run |

The sandbox directory defaults to `data/sandbox-orphan-cleanup/` below the chosen
instance. If the old server uses `SANDBOX_ORPHAN_CLEANUP_SPOOL_DIR`, supply that same
environment value when running the check. An explicit `--orphan-directory` takes
precedence. A relative or empty override is rejected; supply its canonical absolute
path for this check. An override is an additional explicitly selected root and can
be outside the instance directory. The check does not search for other overrides.

```sh
node scripts/recovery-cutover.mjs --instance-root /absolute/retained/instance \
  --orphan-directory /absolute/retained/orphans --check
```

The report gives one summary for each of the three recovery kinds. It never
prints filenames, input paths, file contents, identifiers, token values, decrypted
material, or raw filesystem errors. `unverifiedFiles` includes every regular file,
including JSON, temporary, probe, truncated, corrupt, and unreadable files. The
check does not read file bytes and cannot claim that a file is valid or settled.
That decision belongs to the existing recovery owner and its format definitions.

Only the credential directory's immediate UUID company directories are traversed;
empty company directories are normal after recovery. Accounting and orphan files
use flat directories. Unexpected directories, deeper nesting, symlinks, and
special entries count as `unknownEntries` and block. The check does not follow
symlinks or inspect unexpected subtrees. Directory/stat/close failures increment
`readFailures` or leave the scan incomplete. An invalid or missing instance root
also blocks; it is not an empty installation.

The default shared budget is 10,000 observed entries across all three scans,
including company directories. `--max-entries` accepts 1 through 100,000. At the
limit the scanner reads at most one extra entry per open directory to detect
truncation. An unfinished scan reports `complete: false` and status `unknown`.
Counts are observed lower bounds, not total records or total pending operations.
A complete scan with any files reports `blocked`; any uncertainty reports
`unknown`. Only a complete empty scan reports `clear`.

For the final cutover gate, stop the old producers first and retain the old volume.
Run the check after the relevant recovery owners finish their work and producers
are stopped again. A live scan is a point-in-time inventory, not an atomic drain
certificate. Concurrent renames or writes invalidate the snapshot; the tool does
not lock writers or protect against a hostile process that changes paths during
inspection. Do not use it to certify a live writable or untrusted volume.

If files exist, keep the old volume and let the existing owners settle actual
entries with their existing permissions and database checks:

- Accounting: `run-cost-accounting.ts` uses the `usage-receipts.ts` replay and
  per-run recovery paths. The receipt owner validates the accounting envelope and
  handles database conflicts and settlement.
- Credentials: `ai-connections.ts` and `ai-connection-runtime.ts` use
  `quota-credential-recovery.ts` during account credential access and refresh.
  The owner validates encrypted material with the original instance master key
  and preserves grant, company and credential version fences.
- Orphan cleanup: `environment-runtime.ts` exposes `flushDeferredOrphanCleanups`
  to the existing cleanup lifecycle. `sandbox-orphan-cleanup-spool.ts` owns the
  record format and removes a file only after the recovery path saves ownership.

These are service entry points, not standalone operator commands. This change
adds no import, deletion, replay, decryption, or bulk migration command. Do not
trigger new paid runs or token exchanges merely to empty the report. If an owner
cannot settle a record, preserve it and record an explicit reconciliation outcome
through the existing incident/operations process. Corrupt files need owner review;
they do not disappear from the gate because a recovery reader skipped them.
Never delete unresolved files to obtain a clear result. An approved exception
requires separate evidence; this tool continues to block while the files remain.
Retain the volume and required secrets through rollback compatibility review.

Verify the check without any real instance data:

```sh
node --test scripts/recovery-cutover.test.mjs
```

The tests use disposable synthetic directories and spawn the actual CLI. They
cover pending legacy layouts, malformed bytes, temporary files, empty directories,
symlinks, overrides, scan limits, safe diagnostics, failure injection, exit codes,
and preservation of source bytes. They establish file inventory behavior only.
They do not establish that any production volume is clear or that domain recovery
has completed.

---

<a name="source-doc-run-evidence-storage"></a>

## Run log and provider trace object storage

来源 `doc/run-evidence-storage.md`

<a name="source-doc-run-evidence-storage--run-log-and-provider-trace-object-storage"></a>

### Run log and provider trace object storage

Instances configured for S3-compatible file storage automatically use the
`s3_segments` backend for new run logs and opted-in provider traces. Postgres
retains the existing run/trace references and lifecycle rows.
It adds no payload table, per-record SQL, or database-to-object compactor.
Structured `heartbeat_run_events` retain their existing database path. Native
events already committed there before a Runner ACK also provide the recovery
source for an interrupted canonical native log export. No additional event copy
or payload write is introduced.
When native object logging uses runtime observability credentials, their log
redaction values are registered once in the existing encrypted run-secret
registry. This is bounded redaction metadata, not a transcript copy or a
per-event write. Agent identity private material stays in its existing key store.

<a name="source-doc-run-evidence-storage--configuration"></a>

#### Configuration

No additional storage configuration is required. The existing instance
`storage.provider` setting, or `PAPERCLIP_STORAGE_PROVIDER`, selects storage.
The same config-file S3 fields and `PAPERCLIP_STORAGE_S3_*` overrides select the
bucket, endpoint, region, prefix, and path style used by product files. Credentials
use the same AWS SDK chain. Local-disk instances keep `local_file` logs and traces.

The instance's existing S3 prefix is preserved. The folders underneath it are:

```text
<existing-prefix>/run-logs/segments-v1/<company>/<agent>/<run>/
<existing-prefix>/provider-traces/segments-v1/<company>/<run>/<trace>/<channel>/
<existing-prefix>/<company>/...    existing product files
```

Cloud's existing provisioning supplies a separate bucket and bucket-scoped
credentials for each stack, plus the stack's encryption key. The app reuses that
boundary rather than selecting a global customer bucket. Within a stack, journal
keys remain company/run scoped. Cleanup lists only the resource's own prefix;
it cannot sweep other companies, other stacks' prefixes, or product files.
Folders are organization, not a substitute for bucket permissions or API access
checks. Shared-bucket self-hosted deployments must retain their existing distinct
instance prefixes and appropriate storage credentials.

Legacy run rows retain their recorded backend until verified migration. Their
pre-existing `RUN_LOG_S3_*` mirror settings and key paths remain supported for
legacy reads and writes. They do not override instance storage for new journals.
Use stable bucket/prefix settings across replacements and releases.
As with existing product files, changing the instance bucket or prefix is a
separate storage move and requires copying the complete namespace and preserving
its keys before changing configuration. Switching to local storage does not move
existing S3 evidence. Readers reject an unavailable external store; they never
substitute an empty local log. Restore the original stack's storage profile to
read its history. This upgrade migrates legacy local evidence into the existing
stack store; it does not introduce bucket relocation or reverse migration.

Raw capture still requires its existing explicit capture request. Its encryption
uses the existing vault key, from `PAPERCLIP_SECRETS_MASTER_KEY` or the existing
configured key file. Cloud already supplies the environment key. No separate
trace key is introduced, and a missing vault key fails rather than creating a
replacement. Disposable deployments must preserve the existing vault key along
with their other secrets.
Raw payload and index objects
use AES-GCM with a key derived for the particular company/run/trace/channel.
The bounded head holds only ownership, range, digest, and publication metadata.
Existing capture opt-in, redaction, instance-admin access, task/company access,
reveal/download auditing, and the 24-hour capture expiry remain in effect.

The provider must enforce `If-None-Match: *` and ETag `If-Match`, return ETags,
and support prefix-scoped paginated listing. Claiming the first journal performs
a conditional-write capability probe. A backend which ignores preconditions is
rejected. Before deploying this release to an S3-configured production instance,
qualify the provider's conditional writes, range/read consistency, encryption,
object versions, and cleanup. AWS API compatibility alone is insufficient evidence.

<a name="source-doc-run-evidence-storage--publication-and-operating-limits"></a>

#### Publication and operating limits

Each batch uploads immutable payload segments and merges equal-height index
roots into immutable binary nodes, then conditionally publishes one head object.
The head carries at most 53 ordered roots. Every normally published payload and
index node remains reachable; appends do not leave superseded index copies.
Interrupted or fenced uploads can leave unpublished objects, which remain inside
the resource prefix for scoped deletion. The head is the commit
boundary. A stale writer can upload an orphan but cannot replace the current
owner's published history. An uncertain response is reconciled against the exact
head before returning a durability receipt. Committed reads use immutable roots,
so publication cannot change the bytes behind an already selected snapshot.

An individual store `append` resolves only after publication. Heartbeat's
`onLog` diagnostic callback waits for bounded admission without serially
waiting for each network batch. At capacity it waits for space; admission beyond
the bounded waiting allowance is rejected without poisoning accepted batches.
Transient network, 409, 429 and server errors receive bounded retries. A 412
or a changed head fences the stale writer; a 409 alone does not prove ownership
loss or conditional-write support. A claim can lose the head race to the writer
it supersedes, for example a server that flushes and closes its log while it
shuts down. That head keeps its generation and owner, so the claim claims again
from it and keeps its bytes, within the same 60-second claim deadline. A head
from another claim, or a deletion, still fails the claim. Live log messages and
progress are published after storage confirmation. Finalization rejects new
enqueue calls and drains already-started bounded admissions, including calls
waiting for capacity, before closing and hashing the stream. Logging failure
reports incomplete persistence and leaves the final size/digest unknown rather
than claiming a complete snapshot. The original progress projection remains
coarsely throttled; concurrent batch completions share a single progress write.

Defaults and fixed safeguards:

| Limit | Value |
| --- | --- |
| Dirty batch deadline | 1 second, configurable from 1 ms to 30 seconds |
| Segment target | 1 MiB |
| Pending bytes per writer | 8 MiB |
| Pending run-log bytes per process | 64 MiB |
| Additional waiting admission | 8 MiB / 32 calls per process |
| Concurrent run-log flushes | 4 |
| Concurrent journal object operations | 8, with 32 queued operations |
| Object operation/batch cancellation deadline | 15 seconds |
| Current index fanout / maximum roots | 2 children / 53 roots |
| Journal head read bound | 64 KiB |
| Trace encoded payload bound per sidecar | 192 MiB, in addition to the existing raw capture limit |

A configured but empty log store sends no periodic request. Dirty buffers,
capture file-change events, and actual retention/retry obligations drive work.
Use request/transfer counts, byte volume, steady versus bursty producers,
concurrent runs, and control/API latency to size a deployment. The local S3
qualification is a synthetic workload, not a production cost forecast.

Finalization streams the committed bytes once to compute the existing complete
file SHA-256. It does not re-upload the entire log. Range indexes avoid loading
all segment descriptors to read a tail. Historical consumers, UTF-8/NDJSON record
alignment, issue previews, feedback, and customer-success inspection dispatch
through the persisted backend. Logical reads retain the existing authorization.
On-demand native repair closes its verified committed range with an exact byte
count and leaves an unavailable full-file SHA-256 null. It does not make a log
page request re-download the entire archive to compute that optional digest.

<a name="source-doc-run-evidence-storage--durability-boundary"></a>

#### Durability boundary

Committed log receipts and captured object prefixes survive web disk loss.
Output still buffered only by the current web process has no durable receipt.
The live log path waits for publication before showing that output. Raw sidecar
capture remains optional; a crash can leave an incomplete uncommitted tail, and
only durably closed channels plus valid terminal markers qualify as complete.

Native PRP events have a surviving source: the control port already commits
validated, redacted events before acknowledging them. The S3 head checkpoints
the highest exported database event cursor with the batch's bytes. A replacement
replays later native source rows in bounded 16-row pages, checks their identity
and canonical hash, and exports the same `paperclip.prp.event` representation
through normal log redaction/compaction. Late callbacks and duplicate delivery
cannot append the same source record again. This is a canonical native export;
generic stdout, stderr, and raw provider traces are not reconstructed from event
rows. The control ACK and sparse checkpoint formats remain unchanged.

Recovery runs before native execution reconnects. If the run settled before its
archive finished, the normal log API, issue preview, or feedback reader can repair
it after the native controller lease expires. Concurrent requests share recovery;
final metadata is saved only when no later native source remains. Read-only
customer-success inspection reads the currently published prefix. A failed
repair leaves final size/digest unknown and preserves the existing source.
Retained native events are not deleted by Runner cleanup. Recovery adds bounded
reads and one final metadata update, with no new per-record SQL on the normal
contiguous output path. Raw optional capture can still be incomplete after a crash.
Credential-update, retained-cleanup, and trace-reprojection records have separate
source namespaces and do not enter this log export. Corrupt canonical records
fail integrity validation. Shared on-demand repair has a 30-second lifetime;
cancellation removes a waiting reader and aborts storage work when no readers
remain. It preserves already published cursors so a later request can resume.
Live export and recovery both redact the existing agent identity and known run
secrets before publication. Recovery reads existing identity material without
provisioning a key. If best-effort repair loses ownership or fails, ordinary log
reads serve the published prefix and leave completion metadata unknown; request
cancellation still propagates.

The [remote continuity](OPERATIONS.md#source-doc-testing-native-remote-continuity) protocol and the
parent deployment's other filesystem and HTTP handoff requirements still apply.

<a name="source-doc-run-evidence-storage--trace-deletion-expiry-and-sleep"></a>

#### Trace deletion, expiry, and sleep

Deletion/expiry denies reads through a database tombstone before payload cleanup.
Object journal tombstones prevent further publication. If an active writer may
have an in-flight upload, cleanup waits at least 30 seconds and remains a durable
retry obligation. A successful manual DELETE requires payload cleanup; an
unsettled cleanup returns a retryable failure, and the shared retention worker
retries it. Tombstones remain after object removal. Historical backups and
object-version retention need a separate operator policy; an ordinary DELETE
must not be mistaken for erasure of historical versions.

The shared coordinator restores expiry/cleanup work on startup and registers
actual deadlines for local and external captures. New local inserts also wake it;
expired backlogs drain in bounded pages. No completed-history polling is added. Trace expiry
is not yet part of Cloud's durable wake contract, so outstanding trace deadlines
conservatively block instance sleep. Removing that blocker requires qualification
of the corresponding external wake, not a longer polling interval.

Trace expiry and failed-deletion recovery remain registered when
`HEARTBEAT_SCHEDULER_ENABLED=false`. Disabling agent scheduling does not disable
retained-data cleanup. The worker still respects warm standby, admission drain,
actual deadlines, and shutdown.

<a name="source-doc-run-evidence-storage--history-migration-and-rollback"></a>

#### History migration and rollback

S3-configured servers automatically migrate retained local history in the background.
No command or extra configuration is required. The existing delivery coordinator
starts the upgrade outside request handling, independently of the heartbeat
scheduler toggle. Each batch processes at most one log and one trace, then yields
for one second. Existing references are the durable work inventory. Restarting
reconstructs unfinished work from those references; already migrated rows are
excluded. No new payload or job table is added.

The bounded online durable-data preparation pass also drives log and trace
pages before its final eligibility check. It shares the background worker's page
owner and settled-native archive rules. A busy owner is deferred rather than
starting a competing transfer. Page cursors survive a spent preparation budget.
The pass reports its current migration results, not a previous background sweep.
Active writers and unproven sources remain blockers. An aborted transfer keeps
its ownership and tracked work until the transfer actually settles.

Active writers, missing files, corrupt data, and storage failures leave history
unresolved. Other pages continue. The server logs each blocked resource and a
pass summary. Unresolved passes retry after five minutes, with backoff up to
30 minutes. Transport failures retry through the shared coordinator. After all
retained history is migrated, the worker stops querying and contacting storage.
Trace source hashing and remote verification stream bounded chunks instead of
loading a complete capture into server memory. The worker cancellation signal
reaches file reads, trace opening, conditional probing, uploads and verification.
Local-disk instances do not register this worker. Outstanding migration conservatively
blocks instance sleep, and shutdown aborts the batch and waits for owned work.

Deploy compatible readers and stop old binaries from starting new local runs.
The upgrade waits for existing writers to settle and their leases to expire.
Keep the source volume attached until migration completes and clean-filesystem
reads pass. Automatic copying cannot recover a file after its only copy is lost.

`server/scripts/migrate-run-evidence.ts` remains an optional diagnostic and repair
tool. Its default is a read-only inventory; `--apply` runs the same verified
importer used by the automatic worker. `--company`, `--after-run`, `--after-trace`
and `--limit` allow scoped investigation against an explicitly selected
`DATABASE_URL`. Normal upgrades do not require this tool. It does not stop agents,
select a production target, delete source files, or certify volume removal.

For logs, migration verifies exact local bytes or a mirror with proven length
and digest, compares any previously uploaded prefix, verifies remote SHA-256,
then conditionally changes the run's backend/reference. Unknown-completeness
mirrors, missing/corrupt payloads, and active writers block publication. Existing
trace bytes, download ordering, integrity state and original expiry are retained.
Neither path fabricates missing historical data or extends trace retention.
For finalized native logs, matching the recorded size and SHA-256 proves the
complete legacy file, including display chunks truncated by the existing 64 KiB
formatter. Migration preserves those exact bytes and records the settled source
cursor. If either completeness field is absent, a bounded NDJSON scan must prove
ordered coverage of the existing canonical source records. Missing ranges or
chunks whose identities cannot be verified block publication as
`native_log_source_coverage_unproven`. A database's latest event cursor alone
does not establish completeness. Publication checks that the original reference,
completeness metadata, and source cursor have not changed. Keep the original
volume and resolve blocked inventory before cutover.

The offline ephemeral-enrollment process can also preserve unfinalized native
local files as read-only `s3_archive` logs. This path requires
`PAPERCLIP_EPHEMERAL_MIGRATION=true`, all old deployments stopped, no queued or
running execution anywhere in the instance, and expired writer/finalizer leases.
The global execution check runs at page boundaries; per-run ownership and
metadata checks still fence every publication. New execution fails the page and
enrollment, while verified copies remain available for a safe retry.
It copies exact surviving bytes to a separate `<run>.archive` journal, checks
that the local source did not change, and verifies the remote SHA-256 before
switching the run's reference. It supports terminal `interrupted` runs as well.
It does not treat an unproven mirror as an original file or ignore a recorded
size/digest mismatch.

For online preservation of settled native files, use
`server/scripts/migrate-run-evidence.ts --preserve-settled-native-files` with
the existing company, cursor, limit and apply options. This separate mode does
not require global idle. It requires a native run with a finished status and
an explicitly released finalizer in `committed` or `terminal_failure`, no pending
attempt, no physical finalization owner, no retained allocation for that run,
and no task execution or checkout bound to it. A stale controller deadline or
historical PID does not establish this authority. Unknown recovery states stay
blocked; a terminal failure's existing blocked warning remains unchanged.

The online path locks the native finalization scope and rechecks the source
row, owner generation and reference before publication. The source must use its
canonical company/agent/run filename, with no aliases, symlinks or hard links.
It streams and verifies the exact local bytes, then publishes the read-only
archive and an activity receipt in one guarded transaction. Originals remain
on disk. A changed source or owner leaves the original reference unchanged.
This mode keeps raw history separate from canonical native-event coverage,
including when the original source has an integrity warning.

An archive preserves historical evidence; it does not certify a complete native
transcript. The run's status, canonical events, and original completion metadata
remain unchanged. Archive readers do not append missing native events, and
writers cannot reopen or modify the archive. Its source cursor remains zero.
The canonical importer retains its strict native coverage checks. Both the
background worker and online preparation may delegate a settled native source
with unproven coverage to the guarded read-only archive path.
Rollbacks after enrollment require readers that support `s3_archive`.

A finalized local log can grow after its size and SHA-256 were recorded, for
example when a later attempt of the same run appended to the file. When the
recorded size and SHA-256 match a prefix of the current file, both the online
and offline paths archive every current byte as a read-only `s3_archive` log,
update the run's size and SHA-256 to the archived bytes, and record the original
prefix proof and the archived proof in a `run.historical_log_archived` activity
entry in the same transaction. When the recorded proof matches no prefix of the
file, the log stays on the volume and is reported as
`legacy_recorded_log_not_a_prefix`. The longer bytes must come from the local file;
a longer mirror copy stays blocked as `mirror_completeness_unproven`. While the
run still has a pending or leased attempt, the log stays blocked as
`legacy_writer_retry_pending`, and the publication rechecks this condition.

An interrupted trace import keeps an `s3-import-v1:` reference: reads still use
the original local sidecars, while deletion and expiry retain responsibility for
the staged object prefix. The automatic worker resumes the verified switch after restart or retry.
Ordinary local traces have no S3 cleanup dependency.

Keep the volume until every retained item has been verified from a clean web
filesystem. Rollback must use a compatible reader against the same remote state.
An older binary or stale local volume is not a valid rollback target after new
external writes. Enforce that floor in the owning deployment procedure.

<a name="source-doc-run-evidence-storage--qualification"></a>

#### Qualification

Run the storage, recorder, migration, privacy and retention tests. The opt-in
S3/Postgres integration fixtures use `PAPERCLIP_LOG_TEST_S3_ENDPOINT` and a dedicated
`PAPERCLIP_RUN_EVIDENCE_MIGRATION_DATABASE_URL` ending in `_test`. They create
unique test buckets and schemas, and remove only those resources. The privacy
route suite also accepts `PAPERCLIP_RUN_LOG_PRIVACY_TEST_DATABASE_URL` for a
dedicated, fully migrated database ending in `_test`; it clears its fixtures.

`server/scripts/qualify-object-run-logs.ts` exercises the actual AWS SDK against
a loopback test backend, confirms exact replacement reads and stale-writer
rejection, and reports requests/bytes/timing. It uses synthetic credentials and
refuses a non-loopback target. This proves its tested transport and workload;
production-provider qualification and actual Railway deployment remain separate.

`server/scripts/qualify-native-log-recovery.ts` uses the real Rust
`recovery-fixture` example, real Postgres, the control port, production recorder,
and S3 backend. It kills the controller after Runner ACKs but before the S3
cursor catches up, deletes that controller's directory, and restores sparse
control state into a fresh controller. It checks exact source order, no duplicate
records, the same surviving Runner PID, and control/Stop responsiveness. Build
the example with `cargo build --locked --manifest-path packages/paperclip-runner/runner/Cargo.toml -p paperclip-runner-core --example recovery-fixture`.
It accepts the same two explicit loopback test endpoints and creates a private
schema and bucket. This deterministic protocol experiment does not qualify a
live provider, remote execution environment, or production S3 vendor.

---

<a name="source-doc-run-identity-reads"></a>

## Run identity reads

来源 `doc/run-identity-reads.md`

<a name="source-doc-run-identity-reads--run-identity-reads"></a>

### Run identity reads

`captureRunIdentity` locks the task before the run. It validates company, agent,
and active status. Pending steering still requires its durable acknowledgement.
The accepted requester is read for each operation. No scope adds a cache or skips
these checks.

Callers choose a typed read scope:

| Scope | Retained run data | Consumers |
| --- | --- | --- |
| `identity` | Run and accepted requester identifiers, status | Gateway, native connection tools, connection intents, project skill setup |
| `task_authorization` | Identity, task bindings, wake request, conversation generation, skill-test marker | Projects, workspace repositories, Slack, voice, connection management |
| `token_broker` | Identity, invocation source, task/project/routine and requester attribution | Connection token broker |
| `project_execution` | Task authorization plus runtime mode and the complete saved native execution input | Muse project admission |

Narrow return types omit unselected columns. JSON projections preserve the types
of retained values. The default full read remains available for compatibility and
explicit inspection. Existing GitHub-credential and request-authentication scopes
keep their current contracts. Execution preparation and recovery retain their
separate complete-input reads.

The synthetic real-PostgreSQL benchmark captures the actual locked query and
compares every retained column, context and identity result. It keeps the same
five-query reconciliation transaction, checks the unchanged stored run, records
plans and alternating timings, and measures raw PostgreSQL DataRow bytes:

```sh
pnpm --filter @paperclipai/server exec tsx ../scripts/benchmark-run-identity-projections.ts --baseline-ref=623f1dc289a14a699ebbe3f09b94179d38fc2ae2
```

The default uses disposable embedded PostgreSQL. `PAPERCLIP_TEST_DATABASE_URL`
can select a disposable local database whose name ends in `_test`. DataRow bytes
exclude response metadata, TLS and TCP. Byte reduction does not establish a
production latency or billing change.

---

<a name="source-doc-runner-api-tools"></a>

## Runner API escape hatch

来源 `doc/runner-api-tools.md`

<a name="source-doc-runner-api-tools--runner-api-escape-hatch"></a>

### Runner API escape hatch

`search_api` and `call_api` extend the native runner when an available dedicated
operation cannot express the requested work. Use `set_task_monitor` to schedule or clear a one-shot task check; after confirming
the receipt, finish with `yielded` and `continuation.kind: "monitor"` to await that
task’s timer. The monitor workflow remains preferred; REST calls use the same route authorization as legacy agents.
Existing tools remain preferred;
agents do not have to search before using them. Only two tool definitions are
advertised. The API catalog is returned on demand, never injected into the
initial prompt.

<a name="source-doc-runner-api-tools--default-availability-and-operator-controls"></a>

#### Default availability and operator controls

The escape hatch is enabled by default. No environment variable is required.
The native `hire_agent` tool shares this availability policy.
Set `PAPERCLIP_RUNNER_API_TOOLS_ENABLED=false` on the server to disable these
tools. An explicit `true` also enables them; other explicit values fail closed.

Operators can restrict availability with `PAPERCLIP_RUNNER_API_TOOLS_COMPANY_IDS`,
a comma-separated list of company UUIDs. An unset list allows every company;
an explicitly empty list allows none. IDs must match exactly. This restriction
also applies when the enabled flag is unset.

A server-owned binding can disable these tools for a baseline eval but cannot
override an operator restriction. The server checks the policy when advertising
tools, when accepting a call, and immediately before HTTP dispatch after
preparing any files. Existing dedicated tools remain available. Operators must
update the environment of each server process and restart it for deployment-level
changes; this environment switch is not a live settings API.

All company, run, work-mode, credential, and route authorization checks below still apply.

<a name="source-doc-runner-api-tools--discovery-and-requests"></a>

#### Discovery and requests

```json
{"query":"create project","limit":5}
```

Search is deterministic lexical ranking over OpenAPI paths, summaries and the
old skill reference. It supports task/issue and other terminology, exact
`METHOD /api/path/{parameter}` lookup, and opaque query/catalog-bound pagination.
Results include resolved request schemas, response descriptions, authorization
metadata, work modes, examples where available, and relevant dedicated tools
with their supported parameters. `limit` defaults to five and is capped at ten.

```json
{"operationId":"PATCH /api/projects/{id}","pathParams":{"id":"PROJECT_UUID"},"body":{"description":"Updated project description"}}
```

The catalog determines method and path. `companyId` is filled from the active
binding. Scalars and arrays are accepted in `query`. `body` defaults to JSON;
`contentType` supports text and raw uploads. `files` accepts entries containing
exactly one authorized `artifactId` or task-workspace `path`, and an optional
multipart `field`. No arbitrary URL, headers, authentication, or remote file URL
can be supplied. Routes still validate payloads and enforce permissions.

Writes put every request field in `body`. A POST or PUT whose request schema
names required fields, or a PATCH with a required body, is refused before it is
sent when `body` (and `files`) are missing; the error names the received
arguments and the shape to resend. `query` and the read-only options never carry
request fields.

For lossless input to a local helper, call the separate `save_api_response`
tool with an authorized non-sensitive GET `operationId`, `pathParams` and
`query`. It has no request body and cannot run a write, so `call_api`'s write
path carries no read-only save option. This saves the complete response bytes as an immutable artifact
even below the inline threshold. A zero-byte successful response instead returns
`empty: true`, `byteSize: 0` and `data: null`, without an asset or storage
reservation. JSON empty results such as `[]` are nonempty bytes and export normally.
Artifact receipts contain `artifactId`, `byteSize` and `sha256`. For artifacts up
to 10 MiB, pass those exact values to `download_artifact` with a workspace-relative
destination. Larger text snapshots (up to the 1 GiB capture limit) remain readable
through `GET /api/assets/{assetId}/content` with `responseText`; follow
`nextOffsetBytes` until null. They cannot be installed with `download_artifact`;
narrow or paginate the source query for local helper input. Pass downloaded files
to the helper instead of recreating JSON in model output. Pagination metadata remains in the receipt; each
artifact contains one complete HTTP response, not all pages of a list. Continue
list pagination explicitly. The file remains untrusted data.

Sensitive endpoints are rejected before dispatch. Older saved `call_api` calls
that carry `saveResponse: true` remain valid for recovery and follow the same
rules; `saveResponse` cannot be combined with `responseText`, and is rejected
before dispatch for mutations. Denied or partial HTTP responses
are not exported. Failed response receipts include the full `byteSize` and a
`truncated` flag when their inline diagnostic body is incomplete. It uses the same capture limits, storage admission, actor access
and integrity validation as automatic large-response artifacts. The original
request runs once. Default inline behavior is unchanged when the option is absent.

Requests have a 16 KiB URL limit and 10 MiB request/upload limit. **New response
captures are limited to 1 GiB of decoded bytes.** This is separate from the 24 KiB
inline/page limit. The receiver rejects an oversized Content-Length before
reading and counts actual bytes before writing, including chunked or compressed
responses. Oversized responses return `api_response_too_large`; narrow the query
or use the endpoint's own pagination. A mutation may already have committed, so
inspect its state rather than retrying it to obtain a smaller response.

Connection setup and stalled response reads time out after 30 seconds. An active
capture has a 10-minute total download deadline. Responses above 24 KiB stream
into a private temporary file, then into a company-owned asset scoped to the
issuing agent and responsible user (plus authorized board administrators).
Ordinary task or run visibility does not grant access to another actor’s API
snapshot. Explicit deliverables use the existing attachment/work-product flow. Memory stays
bounded by the inline prefix and stream buffers. Binary responses also become
assets; text previews are limited to 2,000 bytes.

Large captures reserve 1 GiB against a **durable 4 GiB per-run capture budget**
before creating a file. A completed capture settles to its actual byte count;
failed/interrupted captures retain the full reservation to bound retry loops.
A process restart does not reset that budget. Small inline responses without explicit export and reads
of existing assets need no reservation. Concurrent large captures are limited
to **two per company and four per server process**, including the storage upload
and temporary-file cleanup. Budget exhaustion returns `api_response_capture_limit`.
Successful REST reads can wait up to two seconds for a slot, with at most two
waiting reads per company and eight per server process. A release lets an eligible
read finish its existing response. If the queue is full or the wait expires, the
read returns `api_response_capture_busy` with `retryAfter` in seconds. Mutation
responses still fail immediately at slot contention. A **20 GiB company-wide quota** counts all stored `runner-api` snapshots plus
unattached reservations. Admission uses a company database lock, so runs and
server processes share the same quota. Existing snapshots from before this
change count too. Attaching an asset converts its reservation to actual stored
bytes; deleting the asset frees that capacity. Small binary snapshots also need
storage admission. Ordinary inline text/JSON and existing-asset pages do not.

Operators can set `PAPERCLIP_RUNNER_API_COMPANY_CAPTURE_MAX_BYTES` to a positive
safe integer of at least 1 GiB. Invalid values fall back to 20 GiB. No zero or
unlimited setting is accepted. This quota covers API snapshots, not all company
attachments. Storage capacity and backend limits still apply.

Handled pre-storage failures release the company reservation after temporary
file cleanup, but retain the run's charge against retry loops. After a metadata
transaction fails, a locking read must prove the asset was not committed before
the uploaded object is removed. Confirmed cleanup refunds the company quota. A crash, failed
cleanup, or ambiguous storage write keeps an unattached reservation. Operators
must reconcile possible orphan files/objects before deleting that reservation
from `runner_api_response_reservations`; no automatic expiry silently refunds
possibly occupied space. Linked rows are removed with their asset. Deleting a
run does not release its unattached company reservations.

Temporary files are removed on success or failure. Long captures revalidate the
active run at least every MiB or at the next chunk after one second, and again
before returning the snapshot. Stopping the run stops its download.

To inspect saved text without creating another artifact, call its authorized
content operation with `responseText`:

```json
{"operationId":"GET /api/assets/{assetId}/content","pathParams":{"assetId":"RETURNED_ARTIFACT_ID"},"responseText":{"offsetBytes":0,"limitBytes":8192}}
```

The result contains `data` as text (including JSON), plus `responseText` with
`offsetBytes`, `nextOffsetBytes`, and `totalBytes`. Continue at `nextOffsetBytes`
until it is null. Windows end at UTF-8 boundaries. The limit defaults to 24 KiB
and accepts 4–24,576 bytes. The server rejects binary content, invalid UTF-8,
and offsets inside a code point or beyond the response. This option only works
with GET; never repeat a mutation to retrieve another part of its response. On
a write, an empty or default `responseText` (`{}` or `offsetBytes: 0`) and
`saveResponse: false` change nothing, so they are dropped and the write is sent
once. A new write whose `responseText` sets a window (`limitBytes` or a later
offset) is refused before it is sent: it never carries request fields, so resend
the write once without it and with its fields in `body`. Older saved calls stay
valid for recovery.
Read the saved artifact for a stable snapshot instead of paging a changing live
response. A text-window call against a live response above 24 KiB also returns
that snapshot's artifact reference; continue on its content operation. A saved
asset page never creates another asset. An unpaged asset read also fetches only
a bounded preview and returns the existing reference instead of copying the file. Offsets and total sizes use safe integer
byte counts, including values above 2 GiB. Existing assets larger than the 1 GiB
capture limit remain readable because each request transfers only a bounded range.
Request/upload limits and all route
authorization remain.
Saved asset pages use authenticated HTTP byte ranges. The storage provider reads
only the requested window, with at most two extra bytes for UTF-8/EOF handling.
The client validates `Content-Range`, the total size, and the received byte count;
it rejects unsupported or inconsistent ranges instead of downloading the whole
asset for every page. Other GET routes are fetched once in full to create the
snapshot, so use the returned asset for subsequent pages. S3 uses streamed
multipart uploads for large snapshots. Asset sizes are stored as PostgreSQL
`bigint`, preserving the existing numeric API shape.

<a name="source-doc-runner-api-tools--verified-artifact-installation"></a>

##### Verified artifact installation

Native standard-mode runs can use `download_artifact` to install an authorized
saved API artifact into the admitted execution workspace. Pass `artifactId`, a
workspace-relative `destination`, and the exact saved `byteSize` and `sha256`.
The parent directory must already exist. The transfer is bounded to 10 MiB;
larger snapshots remain readable through the existing paged content API.

The controller reuses asset content authorization (including company, capture
owner and responsible-user restrictions), checks the complete stored bytes, then
uses the lease-owned command runner for remote execution. The execution host
checks size and SHA-256 on a private staging file before atomic create-only
publication. Linux directory descriptors reject parent/destination symlinks and
traversal. Existing different files are never overwritten; an identical retry
verifies the existing file. A lost promotion acknowledgement is an unknown outcome:
the native recovery path rechecks current authority and verifies the destination
against the same size and hash without installing again. Missing or conflicting
destinations return tool errors. An explicit identical retry remains safe. Interrupted staging can
leave a reserved scratch file if cleanup cannot reach the provider, but never a
completed destination. File synchronization after the turn remains owned by the
normal workspace lifecycle.

Current support is Linux local execution and remote native command-runner
transports (including Daytona and SSH). Plugin-owned tasks without an installer,
Dot, Muse, Grok and nonstandard work modes do not advertise this capability.
The API-tool rollout policy can disable it. Every attempt rechecks live task/run
and content authority before storage reads and promotion, and writes content-free
`runner.artifact_install` audit records. No API credentials enter the execution
command. Stored content remains untrusted: installation does not promote source
trust, execute artifact instructions, or provide an alternative for content that
screening denied. Existing API paging, upload and deliverable tools keep their
current contracts.

The synthetic regression in
`server/src/services/native-runtime/artifact-transfer.integration.test.ts` verifies
388131 Unicode/escape-containing bytes and independent downstream hashing with
real PostgreSQL and filesystem operations. Filesystem fault tests exercise the
actual command with simulated provider transport; they do not establish a live
Daytona RPC or deployed recovery.


<a name="source-doc-runner-api-tools--image-generation-for-openai-api-key-codex-agents"></a>

##### Image generation for OpenAI API-key Codex agents

Codex shows its built-in `image_gen` tool only when it signs in with ChatGPT.
A Codex agent that uses an OpenAI API key does not get that tool. The runner
also keeps the provider key out of the agent's shell, so the imagegen skill's
`scripts/image_gen.py` fallback cannot run.

For these agents, the controller advertises `generate_image`. The tool is
advertised only when all of these conditions are true:

- The run is a native Codex standard-mode run.
- The run was admitted on an OpenAI `api_key` connection with no custom routing.
- The run has a workspace.

Dot, Muse, Grok, native reviews and plugin-owned tasks do not get the tool.

The server reads the key from that same connection on each call. It sends the
key only to `https://api.openai.com/v1/images/generations` (model
`gpt-image-2`). The key never enters the provider process, the execution
command or the tool result.

Every call does these checks again before any spend:

- The live run, task and budget authority.
- `issue:mutate` permission.
- The connection grant, audience and agent installation.

A budget hard-stop that pauses the agent refuses the call before OpenAI is
contacted.

The PNG is saved as a new, create-only file in the workspace root:

- Local hosts use symlink-confined opens.
- Remote targets use the same installer as `download_artifact`.

The result returns the relative path, the size and the SHA-256.

Each generated image records one `cost_events` row (`metered_api`,
`costStatus: "estimated"`) from a reviewed `gpt-image-2` rate card. The row is
recorded even when saving the image fails. Each call also writes
content-free `runner.image_generate` audit records.

A per-call receipt in the run result makes a retried or recovered call replay
the first result instead of paying again.

<a name="source-doc-runner-api-tools--media-files-and-upload-limits"></a>

##### Media files and upload limits

The 1 GiB limit covers new snapshots returned by `call_api`, such as large JSON
exports or binary API downloads. It does not raise attachment upload limits or
limit files an agent creates and edits inside its workspace. Saved asset downloads
stream from storage and support byte ranges, including video seeking.

`PAPERCLIP_ATTACHMENT_MAX_BYTES` separately defaults to 10 MiB for uploads and
native file handoffs. `call_api` uploads also have their own 10 MiB limit. Several
upload and handoff paths buffer complete files in memory; raising those defaults
to GiB sizes requires streaming ingestion and corresponding admission/budget
controls first. For a future video attachment workflow, 2 GiB per streamed file
is a reasonable default, with an operator override and storage quotas. Do not
claim that this response-paging change enables GiB attachment uploads.

Tool responses identify the HTTP route with `apiOperationId`. The native protocol
reserves `operationId` and `callId` for semantic tool-call identity; API metadata
must not masquerade as that envelope. Saved mutation receipts are normalized at
the tool boundary as well, without repeating their HTTP request.
All redirects are refused. Interrupted mutation responses have an
unknown outcome, requiring inspection before another mutation.
Mutation responses with HTTP 5xx, HTTP 408, redirects, or malformed JSON also
retain an unknown outcome. A server may have committed the write before it
failed to return a valid response.

<a name="source-doc-runner-api-tools--authority-and-replay"></a>

#### Authority and replay

The server revalidates the active native run, assigned task and actor, then
creates a server-held agent JWT bound to that company and run. Requests go
through the actual HTTP router with its authorization, validation and domain
audit behavior. Skill-test runs retain the same task-scoped `skill_test` JWT
as legacy REST runs, including after later edits to the task mode. An additional `runner.api_called` receipt attributes mutations
to the run even where older route audit events omit that field.
The run and work mode are checked again after asynchronous file preparation, so
a stopped run cannot dispatch an upload prepared under its earlier binding.

`call_api` is an authenticated REST transport, with the same endpoint and payload
permissions as a legacy agent using REST. It does not maintain a second denylist
for routines, runtime services, skill tests, recovery, invitations, secrets,
exports, lifecycle fields or approval routes. Existing HTTP routes enforce their
company/resource scope, ownership, grants, redaction, run requirements and board
or approval gates. A board-only route still denies an agent call. Dedicated tools
remain preferred for common workflows, including native completion and monitors.

Ask and pre-acceptance Plan retain their existing read restrictions and specific
mutation exceptions (task titles and conversational confirmation recording).
Protocol endpoints still require their existing clients. Active-run validation,
server-owned credentials, file containment, transfer bounds and replay handling
also remain in place. REST parity does not grant board identity or new permissions.

Mutation call IDs reserve a durable receipt in the run's existing `resultJson`
before dispatch. Replays return the recorded result. Reusing an ID with different
arguments is rejected. A crash after reservation leaves an unknown outcome and
never automatically resends the mutation. The limit is 512 mutation receipts per
run. No database migration is needed.

Workspace uploads use the existing workspace resource containment checks,
no-symlink file opens covering every path component, and bounded descriptor reads.
Local uploads require Linux or macOS; authorized artifacts work on other hosts.
Artifacts must belong to the bound company and pass the same actor access checks
as downloads, before and after reading their bytes. Private API response snapshots
cannot be used as public company logos or bundled into company exports. An owner
can explicitly publish a copy through the existing attachment upload path.
Request bodies and uploads go
through the route's validation and authorization; the fallback does not reject
fields that an agent can supply through REST. Route-authorized responses normally use the bounded inline/artifact capture and
replay mechanism. Credential-bearing responses (secret values, issued keys,
invites, webhook secrets (including restored triggers) and gateway credentials) stay inline, with a 10 MiB
response bound. They never spill into plaintext files or saved response assets.
Their durable mutation receipts encrypt the response with the existing local
secret provider. Replays decrypt it only inside the authorized run; no HTTP
request repeats. A working secret store is checked before credential dispatch.
Other API responses retain the existing 24 KiB inline and 1 GiB capture limits.

API request and response bodies are omitted from persisted native tool events,
checkpoints and completion results. Saved events retain operation identity, HTTP
status and a payload digest for replay conflict detection. The model still receives
the original authorized HTTP response; this redaction affects durable history.
Completion retries compare expected and persisted events through the same
idempotent redaction projection. Repeated projection preserves the original
payload digest. Provider recovery uses the same projection to compare saved
completion results with provider history. Changed private bodies still conflict.
Restart preparation preserves the run's admitted REST credential scope, even
when the task mode changes. The stored fields are defined where the run-log event is written.

The server-issued REST credential for the bound run is never returned to the model.
Streaming, WebSocket, MCP and authentication
handshakes are documented as protocol operations requiring their existing clients.

<a name="source-doc-runner-api-tools--catalog-maintenance"></a>

#### Catalog maintenance

`runner-api-catalog.ts` builds from the server OpenAPI registry. Experimental
pipeline, Cases and smoke-lab routes now share their validators with discovery.
Seven Cases/pipeline route shapes are multiplexed by resource identity: the Cases
router intentionally forwards unknown resources to the pipeline router. Their
separate catalog entries explain which resource identifier is required. Registry
authorization descriptions are documentation; actual route checks are authoritative.

Regenerate old-skill enrichment after editing its API reference:

```sh
node scripts/generate-runner-api-reference.mjs
node scripts/generate-runner-api-reference.mjs --check
node scripts/generate-runner-experimental-api-metadata.mjs
node scripts/generate-runner-experimental-api-metadata.mjs --check
```

Mounted-route coverage tests include experimental routes. Three WebSocket mounts
are explicitly classified in the catalog. Shared protocol-action catalogs,
provider projections and generated compatibility checks include both tools.

<a name="source-doc-runner-api-tools--verification-and-paid-evals"></a>

#### Verification and paid evals

The companion `paperclip-evals` worktree contains `evals/runner-api-tools`.
Its README documents explicit case/model selectors, the cumulative budget ledger,
fixture reset, progressive batches, and Evalbook generation. No command defaults
to running the entire paid suite. Capability, forced operation contracts and
paired common-operation regressions are reported separately.

Provider-free integration tests exercise real runnerd → PRP → authority → HTTP,
route validation and audit, stale bindings, Ask/Plan restrictions, identity
spoofing, file containment, uncertain mutation receipts and fixture isolation.

The Evalbook viewer uses the existing shared viewer and stylesheet on master.
The report retains actual persisted-state summaries for private local inspection;
public replay continues to withhold company-state details.

The ACPX sidecar includes the upstream terminal-usage accounting correction from
`origin/codex/evalbook-default-chat-sept6`. Its qualified Claude executable requires
Linux x64. The first macOS stage records a zero-cost ACPX admission failure. A later user-authorized
OpenCode/OpenRouter Sonnet profile reached a real HTTP read, but the attempt failed
on a missing harness completion contract and incomplete terminal accounting. The
harness contract is corrected. The missing fourth request was subsequently
recovered from the matching OpenRouter session and generation billing record;
the original failed attempt remains immutable. New attempts retain an append-only,
flushed event journal and bounded provider trace outside disposable runtime files.
Provider-free startup succeeds for OpenRouter Sonnet and DeepSeek. See
`doc/plans/2026-09-07-runner-api-production-readiness.md` for remaining release gates.

---

<a name="source-doc-runner-created-skills"></a>

## Skills created by the Runner

来源 `doc/runner-created-skills.md`

<a name="source-doc-runner-created-skills--skills-created-by-the-runner"></a>

### Skills created by the Runner

<a name="source-doc-runner-created-skills--search-and-load-company-skills"></a>

#### Search and load company skills

Native agents can use `search_skills` and `load_skill` to read accessible company
library skills even when those skills are not assigned to them. These read-only
tools are available in Auto, Ask and Plan modes without generic API access or a
mounted workspace. The closed Muse, completion-review and skill-test profiles
keep their existing tool scopes.

Call `search_skills` with a `query` to match a name, key, slug or description.
An empty query browses the library. Results include IDs, version IDs, source type,
trust level and compatibility. `limit` is at most 20. Follow `nextCursor` with the
same query until it is null. Search reads stored metadata; it does not synchronize
sources, install catalog entries or fetch repositories.

Call `load_skill` with the returned skill ID and `versionId`. An exact key also
works; a slug must be unique. The default file is `SKILL.md`. To read a referenced
text file, pass its relative `path` and the same version ID. The response includes
a SHA-256 digest on the first text page (`null` on continuation pages), byte size,
and up to 6,000 UTF-16 characters. Retain the first page's digest. Follow `nextOffset`
in `offset`; a version ID is required for subsequent pages. The file list contains
up to 50 entries; use `nextFileOffset` as `fileOffset` to read more entries. Do not
switch to the latest version partway through a read. Missing or retired versions
return an error instead of silently substituting different content.

Loads use the existing saved package reader, including repository skill wrappers
and supporting files. Text files above 16 MiB are rejected before body reads;
accepted text is cached for the run with a 64 MiB budget and at most 64 files.
Later pages reuse cached text and still check current access. Evicted files are
read again. Repository reads use verified warm files or isolated recovery without
holding the company startup lock. Supporting paths use the saved package limit
of 4,096 characters plus the generated repository prefix.
Binary files and unsafe paths are rejected. Access is
checked against the current run and the existing company and project source
boundaries, including after file I/O. Loaded content does not change persistent
assignments, pinned runtime bundles, permissions, connections, or approval gates.
Skill mutation policy continues to govern authoring and installation through the
existing APIs. Reading instructions does not authorize actions described in them.

<a name="source-doc-runner-created-skills--create-and-update-skills"></a>

#### Create and update skills

The native Runner exposes `create_skill` in Auto and skill-test work. An agent
can save a reusable, single-file skill directly in the company's skill library.
The tool is unavailable in Ask and pre-acceptance Plan modes.

The native Runner also exposes `update_skill` in the same modes. Read the
existing skill and its `currentVersionId` through the company skill API before
editing. Supply the **complete** primary file, not a fragment:

```json
{
  "skillId": "<existing skill UUID>",
  "expectedVersionId": "<current version UUID>",
  "markdown": "---\nname: release-review\ndescription: Review release notes.\n---\n\n# Review\nCheck each release note and its tests.\n",
  "idempotencyKey": "review-update-1"
}
```

The tool uses the existing Skill Studio file endpoint and company `skills.edit`
policy. It returns a skill ID, path, resulting version ID, and Skill Studio
path. Retry a lost response with **exactly** the same key and inputs; that
returns the original receipt without another version or activity record.
Reusing the key with different inputs, or updating after the version changes,
returns a conflict. After a version conflict, reread the skill and choose a
new key for the revised edit. Policy is checked again even on exact retries.

```json
{
  "name": "release-review",
  "description": "Review release notes.",
  "markdown": "---\nname: release-review\ndescription: Review release notes.\n---\n\n# Review\nCheck each release note against its change.\n",
  "idempotencyKey": "release-review-1"
}
```

The name is lowercase with hyphens. The complete `SKILL.md` must have matching
name and description frontmatter and a nonempty instruction body. An optional
`slug` must equal the name. Company, task, agent and run identity come from the
authenticated run; they are not tool inputs.

The tool uses the same company skill policy and storage as Skill Studio. Skills
are open by default unless company policy restricts creation. Creating a skill
does not assign it to an agent or introduce a new approval step. Once the skill
is saved, the task can finish normally if no other work remains.

The result contains the skill ID, name, slug, description, version ID and Studio
path. Reuse the same idempotency key and inputs after a lost response. A retry
returns the existing skill without another creation event. A key reused with
different inputs, or a name that belongs to another skill, returns a conflict.
Published files are never replaced as part of a competing creation request.
Deleting a managed skill releases its name for a later creation. Deletion uses
the same name lock as creation and retains its source files until the database
deletion commits. Imported local and project source folders are not removed.

<a name="source-doc-runner-created-skills--user-interface"></a>

#### User interface

Successful creation adds a **Skill created** card to the originating task's
feed. The card opens a named skill tab in the task sidebar. Repeated clicks
focus that tab. The tab reads the company skill directly, so it is not a second
editable copy of the instructions.

**Open in Skill Studio** opens that same skill for editing. After saving and
returning to the task, the sidebar shows the latest saved version. Reloading the
task restores the tab. The historical card remains a creation receipt even if
the skill is later edited or removed. The sidebar reports missing skills,
denied access and retryable load errors explicitly.

<a name="source-doc-runner-created-skills--verification"></a>

#### Verification

Server regressions cover authenticated creation, company isolation, policy
denials and revocation, mode restrictions, initial version/file persistence,
idempotency, conflicting retries and concurrent creation. UI tests cover the
creation card, saved tabs, frontmatter-free preview and error states.

The companion Runner Eval case `create-skill` tests provider tool use against
the seeded mock control plane, not production storage or company policy.
The standalone mock uses a generated production frontmatter parser and schema
validator. Regenerate it with
`node packages/shared/scripts/generate-runner-skill-frontmatter.ts` after changing
the shared frontmatter contract. A shared-package test checks synchronization.
Invalid inputs are covered by deterministic tests: a live model should not be
penalized for declining to send a schema-invalid request. Product E2E's
`create-skill-studio` case checks real creation, task completion, the feed card,
sidebar, Studio editing and the updated skill after returning to the task.
See [the eval guide](evals.md) for the difference between these suites.

---

<a name="source-doc-runner-integration-templates"></a>

## Native Runner integration working templates

来源 `doc/runner-integration-templates.md`

<a name="source-doc-runner-integration-templates--native-runner-integration-working-templates"></a>

### Native Runner integration working templates

Use these with the [Runner integration playbook](AGENTS-AND-RUNS.md#source-doc-runner-integration-playbook).
They cover adding a harness/provider to the **new, native Paperclip Runner**.
Legacy direct-adapter authoring and migration are outside scope; existing behavior
is preserved through compatibility checks. The templates require no historical
chat, private task, evidence archive, or separate private repository.
Copy only the sections needed for the current integration. Replace placeholders;
these are documentation templates, not executable schemas or proof of completion.
Repository plans belong in dated `doc/plans/YYYY-MM-DD-<harness>-integration.md`
files. A Paperclip issue's requested plan belongs in its plan document.

<a name="source-doc-runner-integration-templates--1-release-contract"></a>

#### 1. Release contract

```markdown
# <Harness> integration — <date>

Owner:
Source baseline / branch / prerequisite:
Requested finish line: <reviewable PR / merged experimental / staging / production>
Authorized actions and spending:

## User outcome

<The ordinary task, actual execution location, and inspectable result.>

## Scope

- Native Runner harness driver, provider translation, and transport:
- First acceptance environment:
- Supported OS/architectures and required proof level for each:
- Authentication/setup path:
- Runtime-auth versus repository/MCP connection method, ownership, and grants:
- Save/reopen/Test/reconnect/revoke proof and selected probe environment:
- Caller-selected model/mode policy:
- Acceptance model/reasoning/mode, separately from product policy:
- Required capabilities and applicable acceptance cell IDs:
- Deferred/unsupported capabilities and product treatment:
- Accounting requirements and unknowns:
- Campaign/account/key/infrastructure/review limits:
- Retry policy and cleanup obligations:
- Publication/deployment/merge authority:

## Architecture

- Provider-owned translation and launch code:
- Shared contracts that need a new provider-neutral capability:
- Instruction/tool/credential admission:
- Recovery identity and allowed refreshes:
- Cancellation and terminal settlement:
- Packaging and normal installation:
- Database constraints, migrations, and generated declaration/catalog sources:
- Clean PR-layer builds and normal local/remote artifact resolution:
- Existing native-provider and legacy-direct-adapter behavior preserved:

## Acceptance and delivery

<Link capability matrix, acceptance ledger, immutable evidence, operator recipe.>

## Scope changes

| Date | Decision and authority | New scope | Preserved exclusions/failures |
| --- | --- | --- | --- |
```

<a name="source-doc-runner-integration-templates--2-capability-inventory"></a>

#### 2. Capability inventory

Use one row per capability or meaningful field. “Implemented” and “qualified”
are separate columns. An absence claim needs evidence at the relevant layer.

| Capability/field | Exact harness/version/mode | Native evidence | Transport/wrapper | Runner mapping | Durable product/UI | Qualification | Loss/reason/next action |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Example: active steering | `<version>` | `<method or observed absence>` | `<preserved/dropped>` | `<control mapping>` | `<visible action>` | `<attempt ID + environment>` | `<why unavailable or what remains>` |

Allowed evidence labels: documented; source-observed; credential-free observed;
authenticated observed; product-qualified; unverified; confirmed absent in the
specified implementation. Do not collapse them into a single supported flag.

<a name="source-doc-runner-integration-templates--3-acceptance-and-attempt-ledger"></a>

#### 3. Acceptance and attempt ledger

Keep one row per required cell, with every attempt linked. A pass on another
profile/environment is historical evidence, not this row's pass.

| Gate | Exact cell/environment | Required observation | Candidate identity | Attempts | Current verdict | Remaining action/owner |
| --- | --- | --- | --- | --- | --- | --- |
| Normal task delivery | `<catalog ID>` | `<native completion + task Done + verified download + cleanup>` | `<candidate record>` | `<failure 1, pass 2>` | `<pass/fail/unattempted/blocked>` | `<specific action>` |

Keep deferred capabilities in the release contract, outside the denominator.
Keep cleanup failures visible even when task assertions passed. Never calculate
the denominator by counting only attempted or successful cells.

Report totals explicitly: `<passed> passed, <failed> failed, <unattempted>
unattempted, <blocked> setup-blocked of <required>`. Record whether each failed
attempt reached its intended boundary; a startup failure did not exercise Stop.

Example candidate record:

```yaml
candidate: <stable campaign-local name>
application_commit: <40-character SHA>
runner_source_commit: <SHA if distinct>
shipping_source_dirty: false
profile_version: <value>
profile_digest: <digest>
provider_package_version: <name@version>
wrapper_and_patch_digests: <manifest reference>
dependency_lock_digest: <digest>
daemon_and_provider_pack_digests: <manifest reference>
public_package_digests: <manifest reference>
image_digest: <immutable digest or not-applicable>
environment: <local/SSH/Daytona + actual architecture>
platform_proof: <native-live/native-startup/emulated-startup/build-only>
model: <explicit exact ID>
mode_and_reasoning: <exact settings>
product_fixture_commit: <SHA>
protocol_case_revision: <repository-relative case files + commit/digest>
catalog_or_definition_digest: <digest>
grader_revision: <revision>
credentials: <binding identifiers only; never values>
spending_bound: <authorization + verified cap + remaining reservation>
shareable_evidence: <reviewer-accessible sanitized inputs, results, and reproduction steps>
sensitive_evidence_store: <restricted location if needed; not a prerequisite for understanding the claim>
durable_resume_record: <manifest, budget window/holds, active jobs, gates, cleanup; outside temporary storage>
published_review_head: <exact commit or unpublished>
shipping_base_and_dependencies: <base commit, PR ordering, required fixtures/installers>
```

<a name="source-doc-runner-integration-templates--4-failure-and-retry-decision"></a>

#### 4. Failure and retry decision

```markdown
### <Attempt ID> — <timestamp>

- User outcome and target boundary:
- Exact candidate / cell / environment:
- Expected observation:
- Actual observation and first divergence:
- Was the target boundary reached?
- Was required concurrency observed (pending input, attached child at finish)?
- Did the observer capture native order, or only delayed projection/persistence?
- Relevant native request/tool/turn identity (redacted where necessary):
- Original grade and retained evidence:
- Primary class: product / model-provider / grading-evidence / infrastructure
- Supported cause, confidence, and alternative explanations:
- Cleanup result and remaining resource obligations:
- Measured cost / estimate / unknown / budget reservation:

Correction:
<Owning boundary and smallest general change; no fixture-specific product hack.>

Cheap discriminating proof:
<Real dependency or controlled replay; positive and negative cases.>

Retry decision:
<Changed input, existing authority, selected cell, new attempt ID, budget.>

Evidence impact:
<Which previous results remain relevant; which require fresh measurement.>
```

<a name="source-doc-runner-integration-templates--5-active-work-ledger"></a>

#### 5. Active work ledger

| Handle | Kind | Owner | Candidate/cell | Started | Next useful observation/deadline | Budget reserved | Cleanup |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `<actual job/process ID>` | `<build/cell/review>` | `<owner>` | `<identity>` | `<time>` | `<expected state>` | `<amount/unknown>` | `<required action>` |

After compaction, inspect actual handles and persisted state before restarting.
Record superseded jobs and their disposition. A stale lock file or previous
commentary is not evidence that a job is live.

Before a long pause, persist this ledger, the candidate manifest, retained results,
budget window, reservations, and cleanup obligations in a durable destination.
Record secret references only. Recover them before spending or duplicating work;
missing temporary files do not reset the campaign's budget or prove old outcomes.

For a real publication approval gate, record the action, exact artifact identity,
destination, existing authority, and whether it is current or superseded. Keep
source publication, build, image publication, and credential transfer distinct.
Do not introduce new approval requirements beyond the actual execution policy.

<a name="source-doc-runner-integration-templates--6-release-handoff"></a>

#### 6. Release handoff

```markdown
<Harness> is ready for <exact target> with <explicit limitations>.

User-visible outcome:
<What works and where it runs.>

How to try it:
<Normal install/setup, configuration, task action, result access, Stop/restart.>

Evidence:
- Shipping commit/package/image/profile:
- Required Product cells: <passed/required>, environments, attempts:
- Runner protocol results, reported separately:
- Clean installation and actual platform proof:
- Real authenticated canary, if required:
- Cleanup and resource disposition:
- Required CI/local checks, incomplete runs and retained failures:
- Budget: measured / reserved / unknown:

Limits:
<Unverified models/platforms/capabilities, accounting and recovery constraints.>

Rollout/rollback:
<Fresh admission, active sessions, historical reads, artifacts, recovery.>

Next action:
<Exact remaining review/merge/publish/deploy action and its authority.>
```

Do not write “production ready” when only the source patch or protocol probe is
ready. Do not write “all tests pass” when required cells were unattempted or the
full command was interrupted. Link the concrete evidence instead of a local
scratch directory. For Paperclip issue work, register the artifact/work product
and link it before setting the final issue status.

Before sharing, make every principle and conclusion understandable from the
record itself. Include the failure mechanism, correction, reproducible test,
expected result, and actual sanitized observation. Do not use private chat/task
links, personal filesystem paths, or inaccessible campaign archives in place of
that explanation. Code references should be repository-relative; external
research references should be public official sources. Secrets and raw sensitive
traces remain restricted and never enter the shareable skill or playbook.

---

<a name="source-doc-runner-launch-preparation"></a>

## Runner launch preparation

来源 `doc/runner-launch-preparation.md`

<a name="source-doc-runner-launch-preparation--runner-launch-preparation"></a>

### Runner launch preparation

Core selects the provider, model, instructions, tools, and task permissions.
The execution environment supplies executable paths and filesystem locations.

The built-in TypeScript implementation constructs the provider descriptor in
`createRunnerProviderLaunch`. The transport sends this descriptor with
`run.prepare`. Provider backends keep their existing validation and session rules.

By default, the SDK prepares local files. It stages remote files through the
existing execution driver.

<a name="source-doc-runner-launch-preparation--remote-skill-packages"></a>

#### Remote skill packages

During an SSH or sandbox launch, Core reads `runtimeSkillPackagesVersion`
from the existing Runner build metadata check. Version 1 enables the
`runtime-skill-packages` command. The saved runtime context and its v1 bundle
digests stay unchanged. An older Runner gets the existing directory payload.
An older Core can continue to stage directories on a new Runner.

At publication, Core records the projected bundle and manifest digests, file
count, size, archive eligibility and optional policy path on the skill version.
These values describe one entrypoint. Different entrypoints can share a
package. Selection uses this receipt only when its package and manifest hash
match the current company-scoped storage record. Older versions use the original
projection until package maintenance fills the receipt. This metadata does
not change the saved launch digest or the recovery proof.

Core checks the admitted run, company, agent, current skill access and pinned
versions before offering package references. The Runner replies with missing
positions in that selection. Core transfers each missing compressed archive
once through the managed file transport. The request carries no storage
credentials or object keys. Older inline versions, generated assets without
a package, and projections that would disclose unrelated archive files retain
directory delivery. These can share a launch with archived skills.

Runner verifies archive length and SHA-256 before extraction. It accepts only
bounded regular files under the package prefix, preserves executable modes,
and publishes sealed directories under the session's runtime context. For
repository skills the wrapper and optional policy accompany the repository
tree. The isolated Codex home exposes only the selected runtime names.

The Runner keeps compressed archives by digest in the session. Each new
launch checks the compressed bytes against the length and hash from Core.
It rebuilds the selected directories and isolated discovery home, since an
earlier agent may have changed either tree. This avoids network transfer
on a hit. It still incurs local extraction and projection. Reattaching to a
running session does not launch a new process or replace its files.

A missing or damaged cached archive requests a new transfer. If Core cannot
read the archive, the pinned installer can recover the directory from saved
bytes or an authorized commit. Transfer failures still stop launch. Session
cleanup can remove both the archive cache and the extracted files.

<a name="source-doc-runner-launch-preparation--managed-sandbox-storage"></a>

#### Managed sandbox storage

Core holds a 256 MiB runner relaunch reserve only in managed sandboxes. It
creates the reserve when there is at least 2 GiB of additional free space and
1,024 free inodes. It leaves scarce capacity available to an existing agent.
A relaunch releases that reserve before it stages the replacement runner.
This reserve is recovery headroom; it does not limit the agent's downloads.

When runner diagnostics confirm a full sandbox disk, the saved run error and
run details show that cause ahead of a later lost-turn or restore error. Raw
failure diagnostics remain in the run's diagnostic evidence. Older saved runs
with `sandbox_disk_full` get the same display without a data migration.
Download budgets and image policy belong to the deployment environment.

<a name="source-doc-runner-launch-preparation--environment-owned-preparation"></a>

#### Environment-owned preparation

An execution driver can supply `prepareLaunch`.
The callback receives `RunnerProviderLaunchRequirements`.
It returns `PreparedRunnerProviderLaunch`.

Requirements contain the selected provider, model, policy, run identity, and
runtime context. They do not contain task text, process callbacks, provider
credentials, or controller executable choices. Resource paths identify source
locations. They do not grant filesystem access on the execution host.

The environment resolves its resources and prepares the provider descriptor.
It can use `bindRunnerLaunchResources` to replace registered context locations.
It can use `createRunnerProviderLaunch` for the existing descriptor projection.
The transport does not perform its built-in file preparation in this mode.
The process owner supplies the Runner artifact and process lifecycle.

The result contains a configuration ID, a requirements digest, and a provider
descriptor. The transport checks Core's selected profile and policy before
registration and launch. Core still supplies authorized tools and completion
criteria through PRP. A failed preparation does not enable a fallback launch.

<a name="source-doc-runner-launch-preparation--codex-probe-policy"></a>

##### Codex probe policy

Core can select `settings.disableCodexProjectInstructions` for a hello probe.
Preparation must preserve it as `project_doc_max_bytes=0` before `app-server`,
after any environment-supplied overrides. Core validates this setting alongside
`disableCodexWebSearch`. Ordinary tasks retain project instructions when the
setting is absent or false. This does not change the selected filesystem policy.

<a name="source-doc-runner-launch-preparation--working-directory"></a>

##### Working directory

In this mode the environment chooses the provider working directory. Core does
not supply one. The backend uses `workingDirectoryAuthority:
"runner_prepared_launch"`, and its controller environment stays empty.

- Core authorizes the agent, task, projects, and workspace binding.
- The environment resolves that assignment into mounts and the descriptor's
  `cwd`. For a projectless task it selects its own default directory.
- The transport accepts only a normalized absolute `cwd` that is not a
  filesystem root. Runnerd validates the directory on its own filesystem.
- The transport reports that `cwd` to the driver. The driver records it in
  session context, snapshots, and recovery, and ignores the caller's directory.
- Recovery and run attachment must keep the same `cwd`. A runner snapshot or
  recovered thread that reports another directory fails recovery. Core does not
  substitute a controller-local or temporary directory.

`remote_runner` remains the mode in which Core assigns the remote directory
through `PAPERCLIP_WORKSPACE_CWD`.

The transport saves the exact requirements and prepared configuration in its
private `launch-preparation.json` file. The file holds at most two records.
A new attachment keeps the active run's record. Runner commands contain the
provider descriptor once. They do not contain these recovery records.

Recovery within the same run must return the same configuration. This rule also
applies during an interrupted warm attachment. A new run uses its current
requirements. For a new run, `runtimeContext: null` removes the assigned context.
Only an omitted context can reuse the previous context.
Provider session compatibility checks remain in their existing
backends. Close waits for preparation within its deadline. A timeout retains an
unsettled checkpoint and prevents reuse.

<a name="source-doc-runner-launch-preparation--plugin-task-protocol"></a>

#### Plugin task protocol

The [environment task API](plugins/REFERENCE.md#source-doc-plugins-plugin-environment-tasks--launch-preparation)
defines the plugin preparation exchange. The [native plugin integration](plugins/REFERENCE.md#source-doc-plugins-plugin-runner-execution)
connects the callback to task execution. A Launcher implementation remains the
execution owner's responsibility.

<a name="source-doc-runner-launch-preparation--managed-git-helper-interpreter"></a>

#### Managed Git helper interpreter

`githubLauncherSource({ interpreterPath })` can select an absolute Node interpreter
owned by the execution environment. Without this option, generated helpers retain
`#!/usr/bin/env node`. The option changes only the shebang; it does not change PATH,
command discovery, credential handling, or helper behavior. Interpreter paths must
be absolute and contain no whitespace or NUL bytes.

---

<a name="source-doc-sandbox-shell-environment"></a>

## Codex shell certificate trust

来源 `doc/sandbox-shell-environment.md`

<a name="source-doc-sandbox-shell-environment--codex-shell-certificate-trust"></a>

### Codex shell certificate trust

Codex shell environment policies always allow these certificate-trust variable
names through `shell_environment_policy.include_only`:

`SSL_CERT_FILE`, `SSL_CERT_DIR`, `GIT_SSL_CAINFO`, `NODE_EXTRA_CA_CERTS`,
`DENO_CERT`, `REQUESTS_CA_BUNDLE`, `CURL_CA_BUNDLE`.

Sandbox runtimes inject these variables into the execution environment when
they launch the agent, after the controller has already constructed the shell
environment policy. The policy therefore allows the names even when no value
exists on the controller at policy-construction time. Values come from the
execution environment at launch; missing variables remain unset; values are
never serialized into Codex arguments or configuration. The same names pass
the supervised-process and app-server environment filters so an injected value
survives every stage down to the model-issued shell command.

This list carries trust configuration only. Provider credentials keep their
existing exclusions, and shell inheritance stays bounded by the explicit
`include_only` allowlist. Allowing the names also grants no filesystem access:
the CA file or directory a variable points at must already be readable under
the sandbox's existing filesystem policy.

The canonical name list is `CERTIFICATE_ENVIRONMENT_KEYS` in
`packages/paperclip-runner/src/configured-environment.ts`; the legacy adapter
mirror lives in `packages/adapter-utils/src/codex-shell-environment.ts`.

---

<a name="source-doc-sleep-qualification"></a>

## Sleep configuration qualification

来源 `doc/sleep-qualification.md`

<a name="source-doc-sleep-qualification--sleep-configuration-qualification"></a>

### Sleep configuration qualification

This opt-in harness boots the actual server against an explicitly supplied fresh
test database. It measures local SQL, connection and network quiet. A local pass
does not establish Railway or Neon suspension. Keep a separate verdict for each
layer: quiet, eligibility, database suspension, host suspension, backup persistence,
inbound wake, timed wake and return to idle.

<a name="source-doc-sleep-qualification--local-configured-services"></a>

#### Local configured services

Use a reviewed integrated source containing the incoming-wake and domain-deadline
contracts. Provision and migrate a fresh dedicated PostgreSQL database ending in
`_test` through the normal test operator. The suite does not allocate a database,
start embedded PostgreSQL or delete a database. It preserves its fixture rows.
Never supply a live tenant database.

The configured exporter needs the exact optional peer versions already declared
in `server/package.json`. With Node 24 and npm available, explicitly install the
fixture peers into a new temporary prefix and link only missing packages in this
checkout:

```sh
node scripts/sleep-qualification/setup-otel.mjs
```

The setup leaves application manifests and lockfiles unchanged. Retain the printed
setup receipt and temporary package lock. A version mismatch fails without
replacing an installed package. An opt-in CI job must run the same setup command;
setting an OTLP endpoint alone does not qualify an exporter.

The helper records its exact symlink targets in
`server/node_modules/.paperclip-sleep-otel-links.json`. If an owned temporary prefix
disappears, rerunning repairs only those matching recorded symlinks. Existing
matching packages are left alone. An unrecorded dangling link or other entry is
preserved with a recovery error; its pathname is not evidence of ownership.
`node scripts/sleep-qualification/setup-otel.mjs --cleanup` unlinks only matching
owned links. It preserves foreign replacements and keeps temporary install
prefixes for setup evidence. Remove those owned prefixes separately when their
receipts are no longer needed.

Set `PAPERCLIP_SLEEP_CONFIGURED_ACCEPTANCE=1`,
`PAPERCLIP_SLEEP_ACCEPTANCE_TEST_DATABASE_URL` to the owned migrated fixture and
`PAPERCLIP_SLEEP_CLOUD_SHA` to the exact reviewed Cloud source SHA. Set
`PAPERCLIP_SLEEP_CLOUD_CHECKOUT` to that built private checkout; the suite verifies
its HEAD and imports its production broker adapter without copying private source.
Retain artifacts
with `PAPERCLIP_MAINTENANCE_KEEP_ARTIFACTS=1`. Run the two scoped Vitest files with
one worker and no file parallelism:

```sh
pnpm exec vitest run server/src/__tests__/sleep-otel-export.test.ts \
  server/src/__tests__/sleep-configuration-acceptance.test.ts \
  --maxWorkers=1 --no-file-parallelism
```

The first case requires a successful named span at the real local OTLP collector
and no metric or log export during 90 real seconds, beyond the SDK's default
60-second metric cadence. It fails if the production SDK falls back to no-op.
The assembled case keeps
normal automatic backups, announcements, first-party telemetry and OTel enabled.
It creates an agent, useful completed process execution, API credential and future
routine through normal APIs. It waits the real ten-minute authenticated-use
cooldown, then measures at least 90 real seconds without tenant HTTP/SQL observer
polling. A passive listener on the actual app HTTP server counts incoming requests
and WebSocket upgrades, including direct clients outside the harness API helper.
It requires the app's existing request and upgrade handlers before installing;
it cannot become the sole upgrade listener and change unsupported-upgrade handling.
IPC snapshots record its capture identity, installation/validity, cumulative safe-integer
counts and observation times. Both snapshots must enclose the complete quiet interval,
remain valid and yield an exact zero delta. No URL, headers or body are recorded;
snapshot reads themselves make no HTTP requests or SQL queries. Missing or detached
capture, malformed counts and the legacy empty `observerRequests` list cannot prove
quiet. The passive protocol proxy separately measures database effects. It obtains
two owned signed safety reports after the window and preserves fixture history.
After ordinary API reactivation it waits another full real ten-minute cooldown,
measures another 90 seconds of quiet and requests fresh owned eligibility proof.
The helper keeps its legacy defaults for existing maintenance tests.

Announcements are enabled and the actual route/feed service validates and caches
the known fixture. An owned test-child module wrapper injects the existing feed
transport seam for the exact default HTTPS URL; unmatched requests fail. Startup
fails if the wrapper did not intercept the actual app constructor. The receipt
requires one named fetch and no subsequent calls during quiet. Browser mode also
requires the fixture copy to render. The production DNS/HTTPS address guard stays
unchanged and is not exercised in this combined case; its owning tests cover that
boundary separately. Active user activity can legitimately keep an instance awake.

The assembled scenario includes real tool approval rejection/delivery retirement
and signed chat-webhook completion followed by ordinary endpoint removal. That
removed-endpoint subcase is separate from the retained enabled GitHub connection:
the latter uses actual encrypted user credentials, refresh/continuity owners,
signed broker bindings and the production event delivery worker. The host wake
capability comes from the production connector store. Local in-memory broker
storage and synthetic GitHub HTTP responses remain explicit external boundaries;
this does not establish deployed broker durability or host suspension. These
assembled paths require a successful run against the reviewed integration before
their receipts can qualify them; source presence alone is not evidence.
Unknown plugins, persistent provider sessions, unfinished delivery/accounting,
uncertain writes and cleanup remain real blockers. Every inventory family needs
an explicit disposition before claiming all configurations qualified.

<a name="source-doc-sleep-qualification--evaluate-a-receipt"></a>

#### Evaluate a receipt

```sh
pnpm exec vitest run server/scripts/sleep-qualification.test.mjs --maxWorkers=1
node scripts/sleep-qualification/evidence.mjs receipt.json expected.json report.json
```

`expected.json` binds `appSha`, `cloudSha`, `target` and a SHA-256 `configDigest`.
The digest uses `logicalSleepConfiguration(configuration)`: explicit backup interval
and checkpoint policy, announcements, telemetry activation, OTLP activation/protocol,
and UI activation in a fixed order. It excludes ephemeral loopback ports. Compute
the expected logical contract independently before starting the fixture; the
evaluator recomputes the receipt digest. Keep actual `collectorOrigins.telemetry`
and `.otel` separately, matching the actual configuration and optional expected
origin bindings.

Configured coverage must also have recorded observations. Announcements require
actual interception, a request for the expected feed, and no unmatched URL.
`signalObservation` records telemetry requests, trace requests, actual OTLP span
records and the named qualification span separately. Metric, log, malformed-trace
and unexpected request counts must be explicitly zero. The assembled case freezes
these observations after each quiet window; feature booleans are derived from
them and the observed backup checkpoint. Missing or malformed counts fail local
qualification even when a feature flag claims success.

Before the normal cooldown, a signed diagnostic-only inventory saves both raw
reports. It explicitly expects the active API cooldown aggregate and the skipped
backup diagnostic; every other reported blocker must be absent. Aggregate local
probes cannot identify which probe is present, so this early inventory never
proves eligibility. Its hold is released before the full unchanged cooldown.
After quiet, raw ordinary reports are saved before assertions; a refusal also saves
a diagnostic report under that hold.

Automatic backup coverage requires a new archive from the normal idle checkpoint,
not an enabled flag. After quiet counters freeze, the harness reads every new
owned gzip through its trailer, hashes compressed bytes, checks nonempty SQL for
the fixture identifier without retaining contents, and observes the wake marker
and absence of backup failure markers. This local evidence carries no provider
volume or restore claim. The owning backup suite separately qualifies restoration.
Archive provenance uses a positive finite opened-file birthtime, falling back to
positive finite content mtime only when the filesystem reports birthtime as zero.
The selected timestamp and its source are recorded. Existing names, old positive
birthtimes, malformed timestamps and future chronology remain disqualifying.
Original receipts are retained as produced; the new evidence fields are not
retroactively added to earlier runs.
The historical Full Y at `487e450b` and short composition at `57744f4e` wrote an
unmeasured empty observer-request list. Their recorded SQL, connection, outbound,
browser and producer observations remain pinned to those runs, but that list does
not meet the corrected inbound-observation contract. A new combined qualification
requires both real cooldowns and quiet windows with the installed incoming counter;
a short injected-poll regression cannot retroactively establish observer absence.
Receipt finalization follows all observations and runs the same evaluator before
writing the final receipt. A return-to-idle claim also needs explicit in-run quiet
start/end timestamps spanning at least 90 real seconds after the latest wake;
a duration field alone cannot prove it.
The evaluator rejects mismatched identities and chronology. Missing evidence stays
`INCONCLUSIVE`; a measured failed condition is `NOT VERIFIED`, including an
identity-verified active Neon endpoint or exact Railway service with running deployments. It does not produce
provider proof from local counters, fake time, a registry sleep flag or a successful
control response. Preserve original failures and their raw logs after a retry.

<a name="source-doc-sleep-qualification--deployed-boundary"></a>

#### Deployed boundary

No deployment target is authorized by this document. The private Cloud companion
provides a gated read-only provider observer. An operator must first approve one
exact owned disposable staging target, revisions, configuration, provider refs,
fixture operations and finite observation deadline. A named connector or shared
QA workspace is not that authorization.

Capture app/Cloud identity and effective policy while awake. Use only provider and
central control-plane metadata during sleep; tenant health/API/SQL probes can wake
the target. Confirm the exact Neon endpoint is idle and all owned Railway services
have stopped deployments. Observe ordinary authorized API, broker and deadline
wake cycles separately. Verify useful persisted results and return to idle.
Automatic backup persistence additionally requires an exact attached volume
covering the configured home/backup directory and a fsynced sentinel/archive
continuity receipt across the owned stop/wake. A writable local fallback directory
is insufficient. Missing live access leaves these layers `INCONCLUSIVE`.

For actual foreground/background browser coverage, first build the shipped UI into
`server/ui-dist` in the same reviewed checkout. Install the normal Playwright
Chromium runtime and run on a display-capable worker. Set
`PAPERCLIP_SLEEP_BROWSER_ACCEPTANCE=1` for the configured suite. The harness loads
the actual UI, records an ordinary active reload, opens another real foreground
tab and requires Chromium to report the app tab hidden. It observes 90 real
seconds without app API traffic, then closes the browser before the server quiet
window. Failure to establish real visibility fails that mode; it never substitutes
a fake visibility event or frozen page. Without this explicit mode, the receipt
claims closed-browser coverage only.

The browser uses a fresh owned Chromium profile and loopback debugging endpoint.
It attaches with `connectOverCDP({ noDefaults: true })` to the native default
context. Normal Playwright contexts install focus emulation that kept real
background tabs visible in the measured failure. This path avoids that override.
The receipt includes native window IDs, initial/final visibility and passive
visibility events for the entire 90-second interval. An intervening activation
fails the observation. Cleanup disconnects, terminates only the owned process and
removes its temporary profile. It never attaches to a user's existing browser.


<a name="source-doc-sleep-qualification--managed-fixture-preflight"></a>

#### Managed fixture preflight

Configured qualification uses the supported managed authenticated profile. The
actual app runs on loopback, with a lifetime-stable fixture vault key and the
normal managed configuration. A fixture Cloud front door supplies trusted tenant
headers to invoke the real primary-company/user/membership provisioning path;
ordinary company creation remains forbidden. Bearer-key and signed-control
requests omit tenant headers. Native browser headers can reach only the owned
app origin; foreign HTTP/WebSocket transports are blocked and fail qualification.

Managed application storage requires S3. A bounded loopback protocol fixture
supplies the remote object service for actual SDK requests; unsupported operations,
framing and conditional requests fail closed. This establishes neither provider
IAM nor durable S3 storage. The instance home and database archives remain real
local filesystem paths. Normal managed migration, historical cleanup and routine
owners remain enabled. The logical digest binds managed activation, auth mode and
storage provider; actual ephemeral transport origins are recorded separately.

Before another long campaign, run the opt-in `sleep-managed-preflight.test.ts` on
its own root-leased fresh external database using
`PAPERCLIP_SLEEP_MANAGED_PREFLIGHT=1` and an explicit dedicated
`PAPERCLIP_SLEEP_MANAGED_PREFLIGHT_TEST_DATABASE_URL`. Retain artifacts with
`PAPERCLIP_MAINTENANCE_KEEP_ARTIFACTS=1`. It uses the same profile and negotiated
broker receiver, provisions real authority, admits and completes one process run,
and proves real key activity through signed diagnostics. It performs no browser,
ten-minute wait or quiet-window claim. No embedded allocation or automatic drop.
Loopback execution requires the host tool's explicit network/runtime permission.

Setup and successful browser receipts are written immediately before later
assertions. Early diagnostics first use the existing owner-settled contract; they
reject durable blockers immediately and retry only observed local in-flight /
generation inspection incompleteness, up to three rounds. Every attempt is saved.
Both accepted reports must be strict, complete, structurally matching and under
the exact live hold, with each internal `inspection.generation=none` and no active
work before/after. Real HTTP authentication itself changes the global work
counter, so equality across deliberate observer requests is not asserted.

A fresh successful opaque-key request anchors the later full real cooldown.
Neither setup stabilization nor the fast preflight substitutes for both real
600100ms cooldowns, both untouched 90000ms windows and useful reactivation. S3
observations are saved before and after owned app cleanup, including failures;
cleanup preserves the original error. Full provider sleep remains a separate
unqualified layer until an exact deployed target is authorized and observed.

---

<a name="source-doc-task-recovery"></a>

## Automatic task recovery

来源 `doc/task-recovery.md`

<a name="source-doc-task-recovery--automatic-task-recovery"></a>

### Automatic task recovery

Infrastructure recovery belongs to the system. A task shows one working state,
one scheduled retry, or an ordinary **Retry** action. Approval, credentials,
assignment, budget and deliberate pause remain separate user decisions.

<a name="source-doc-task-recovery--admission-and-execution"></a>

#### Admission and execution

`POST /api/issues/:id/retry` accepts `{ idempotencyKey, observedRunId }`.
It requires authenticated board task-mutation authority. It records an
`agent_wakeup_requests` receipt before physical work. Company/key uniqueness
covers completed and failed receipts as well as pending ones. Concurrent clicks
attach to accepted work. A new deliberate click after exhaustion can create a
new generation; a repeated HTTP request cannot. A click does not renew an
exhausted generation that already requires an alternative strategy and has no
fresh attempt. The click binds to that generation and continues without
repeating the failed step. A Retry never silently drops the agent's work:

- If the task's own local workspace (a git worktree or isolated directory) is
  safe to reuse, the Retry continues there with a fresh session. Uncommitted
  files, Git history and the task branch stay in place. Reuse requires the same
  one local directory the failed run used, still bound to and owned by this
  task, not a shared project workspace, and not under remote storage authority.
  The prior executor must be stopped, its leases released, and the recovery
  generation settled. No other lease, failed cleanup or running workspace
  operation may hold the directory. A restart orphan does not count: an
  operation of the stopped source that started before the source settled and
  before the current server process started. Operations with no run, of
  another run, or started in the current process still block reuse. Its Git status must still be readable from
  that directory itself. Workspace-export failures keep their repair path.
- Otherwise the Retry continues in a fresh isolated attempt seeded from
  committed files. The previous directory is retained unmodified. The retried
  run's continuation context names it in `priorWorkspace`: its path, branch
  and a bounded list of its uncommitted files, read without Git optional locks.
  This hint is given only for a task-owned local directory with a settled
  recovery generation, no pending workspace repair and no other writer. The
  file list is given only when Git resolves to that directory itself.

Either choice consumes the generation's one alternative attempt. Preparing the
same attempt again after a restart reuses the directory that attempt already
created and bound; it does not ask for another fresh directory. A native
restart re-prepares from its admitted workspace. When that is the task's
current task directory, it keeps the directory strategy; a task directory is
never the base of a new git worktree. A git worktree base is always the
project's checkout or the task's own worktree. If a restart's re-preparation
still fails before the provider starts, the run settles its native coordinator
as a terminal failure, so a later Retry is admitted instead of waiting on an
open recovery claim.

The existing exact-run retry endpoint retains its source-bound contract.
Connected conversations use their existing inbound authorization owner. A board
Retry preserves external principal, conversation access and publication checks.
A GitHub Retry selects already-saved, undelivered input before replaying the
failed run's older request. The selected receipts transfer to the retry owner
under the dispatch transaction. They link to its one successor, including after
a restart or a lost dispatch response. Rejected, unadmitted retries release the
saved input for another deliberate Retry.

A deliberate GitHub Retry can admit saved input after the same App reconnects.
It verifies the App binding in the accepted delivery or its historical working
comment receipt, then checks current sender, repository, conversation and task
access. The retry records the current runtime generation and credential-reference
fingerprint. Another reconnect invalidates that admission. Historical deliveries,
stale webhook callbacks and the exact-run retry contract retain their fences.
Legacy input that predates saved App IDs can also use an earlier processed
response ledger from the same company, endpoint, conversation and agent. Its
server-owned App binding must predate that input and retain a processed delivery
and inbound source link. The endpoint's non-null App claim cannot be replaced;
this proves historical identity without replaying the earlier response. Missing
proof or an explicit conflicting App binding still rejects Retry.

Task Retry keeps the complete saved-input batch, including batches larger than
the exact-run endpoint's limit. Source rows, receipts and invalidations are read
in batches. Within one transaction, messages with the same principal and automatic
policy context share a current-access check; every message still proves its App,
destination, comment link and immutable source. Different automatic policy contexts
receive separate access checks. Input in another conversation remains queued.

A connected-conversation Retry can save its exact request while the matching
system recovery generation verifies the old executor. Saving that wait grants
no execution authority. The chat owner rechecks the same board intent, external
principal and source batch when it resumes the deferred receipt. Containment,
current access, task eligibility, pause and budget gates must still pass before
one successor starts. Restarts reuse the receipt; they do not create another
Retry generation or another external publication.

Resuming a chat Retry preserves its exact authorized input batch. Independent
board messages keep their own queue receipts and enter a separate turn. If an
older queue merged those messages and dispatch refused the batch before any
provider work, a new deliberate Retry can restore the undelivered receipts.
Restoration requires the exact bootstrap failure, no execution or allocation,
current chat authority, unchanged board input and no prior delivery. It records
an audit event and retains the failed run and original skipped receipts.

Several retained recovery holds can describe the same failed execution. A
historical hold without a system recovery record uses the current exact Retry's
workspace strategy for that run. It does not borrow another run's strategy or
skip any hold's independent containment and effect checks. Attaching a Retry to
active automatic recovery preserves its generation, attempt count and deadline.

A deliberate Retry can bind that intent to failed historical predecessors within
a 32-run chain of persisted retry edges. Every run must retain the same company, task and
agent, a terminal state and an ordered creation time. Missing, cyclic, contradictory
or overlong lineage stays held; transcript hints confer no authority. Completed
ancestors retain their existing recovery generation. A failed historical native
source with an inherited session requires verified saved work, settled ownership
and exact stop receipts before a fresh user turn. Its bounded host preparation
settlement must prove no provider work; input, result, process, output and provider
usage evidence still prevent admission. Prior action outcomes remain recorded and
are never replayed by this authorization.

A new user message, a saved undelivered message, or a deliberate board Retry can
continue a failed native preparation after its saved remote workspace is verified.
The source must retain its unresolved native adapter claim and the server's
failed-preparation settlement records, with no
provider execution, session, input or result evidence, and no active controller
or native coordinator. An inherited `sessionIdBefore` is prior context, not proof
that this attempt started a provider. An admitted continuation starts a fresh
session. The saved message is consumed once when execution starts, and the new
run clears the prior failure notice.
Every source lease must have exact stop and cleanup proof. The saved snapshot
must match the source, workspace epoch, generation and clean writer state. Resolving the
preservation action does not discard the canonical Retry source. The same
request resumes through normal admission and current repository access checks.
Unknown execution, operator Stop, changed ownership and missing receipts keep
the request held. Preservation alone does not authorize automatic replay.

Preparation can initialize an object run log before provider dispatch. A finalized
log with zero bytes and the SHA-256 digest of empty content is compatible with
the no-output proof when its reference binds the exact company, agent and run.
Output progress and nonempty excerpts still block admission. Unknown size or
digest, another log backend, and incomplete preparation settlement remain held.

Agent Chat additionally requires the current conversation owner and enabled
Agent Chat. Admission and dispatch both recheck these conditions under the
issue lock. An unadmitted receipt from a former owner cannot own the current
owner's Retry.

The normal dispatch queue rechecks task eligibility and claims saved input.
An accepted native result goes back to its existing finalizer. Recovery does
not create a second agent to reproduce that result.

<a name="source-doc-task-recovery--files-ownership-and-effects"></a>

#### Files, ownership and effects

The source recovery action holds a validated `systemRecovery` record. Its
revision and generation fence late bookkeeping writes. Physical exports still
use the existing workspace ownership lock and controller stop receipts.

The export owner can reopen its exact stopped sandbox through the environment
runtime's recovery path. This path checks the current source action, run,
environment, allocation, stop-only intent, and physical ownership claim before
calling the provider. The retained-source fence still blocks ordinary resume
and destruction. Recovery does not clear it to gain access to the saved files.

The reopen moves the original stop receipt into the stop-only intent before it
calls the provider. The lease shows no receipt while the reopen is in progress.
When the provider returns the reopened allocation, recovery discards the old
receipt, and the allocation needs a fresh stop. If the reopen fails, recovery
asks the provider to stop the allocation. If that stop also fails, recovery
restores the original receipt and lease state, so a stopped source never stays
without a receipt. A reopen that fails because the sandbox disk is full ends the
generation with `source_unavailable`. Saved input and Retry then continue in a
fresh isolated workspace.

Execution containment and file preservation are independent facts:

- Another agent needs authoritative containment of the old executor.
- Copyback needs a quiescent writer and a verified destination.
- A fresh attempt uses a new execution workspace and the separate
  `isolated-workspace-attempts` namespace. It does not modify the original
  directory or satisfy that source's preservation/cleanup obligation. It is
  used only when the task's own workspace cannot safely continue the work.

A missing managed sandbox cannot answer another stop request. Core can request
a signed absence observation from Cloud under a host-bound server capability.
Cloud reads the exact allocation in the historical credential's organization.
Only a fresh signature for the exact stack, company, issue, run, lease,
allocation and physical recovery owner can settle execution absence. Permission
failures, a changed organization, unsigned answers and provider timeouts remain
inconclusive. This protocol requires Cloud support before the Core consumer.

An absence receipt does not recover files or complete the task. The original run
stays failed and its source remains protected. Existing authorized input may use
normal fresh workspace admission only after every executor is contained. Known
publications and uncertain external effects retain their normal receipt fences.

Fresh attempts currently require Core-managed storage. Plugin-owned storage
does not yet support importing these preserved snapshots. Preparation stops
before calling that provider or acquiring an environment. It retains the
original workspace rather than reopening it as a fresh attempt.

Valid native baselines use the existing merge. A bound historical source
without a merge baseline is exported to configured storage as an immutable,
verified snapshot. Upload operations have stable identities and manifests.
Recovered snapshots attach separately with provenance; they never become an
invented baseline for overwriting newer files.

When that owned files-only export reports a full sandbox disk, recovery can
reclaim a verified inactive native provider installation and retry the same save
once. The failed source must have a terminal coordinator with no controller
owner or resumable failure, and its Core-verified provider-pack admission must
match the exact run, company, agent, workspace and lease. Unverified historical
installations remain held for operator repair.

Only the reserved provider-pack `node_modules` and `provider-assets` directories
are eligible. The installation manifest, task files, Git history, sessions,
checkpoints and action receipts stay intact. A read-only inspection supplies
manifest and directory identities for a source-bound journal in Core's database.
That journal commits before cache contents change. Where directory creation
times are available, cleanup needs only reads and deletion, so it can start even
when archive-helper writes fail for lack of space.

On filesystems without creation times, deleting children changes the directory's
fallback timestamp. Recovery first releases blocks by truncating only regular
installation files with no additional hard links through verified file handles. It
skips files without write permission and stops scanning as soon as marker space
is available, including when an earlier eligible cache supplied that space. It
then moves the cache to an operation-specific path and pins a small identity
marker in the existing Core journal before recursive deletion. An interrupted
cleanup can resume against that marker without accepting a new installation,
a replacement staged directory or a copied marker. The emptied staged directory
and its marker remain in reserved runtime storage as generation evidence; the
canonical installation path stays absent so later installation rebuilds it.
Neither task files nor sessions enter this staging path. Changed identities or
symlinks keep the original export failure.

Inspection, optional staging and deletion each have a bounded remote call. The
block-release scan visits at most 8,192 entries across the eligible caches and
stops once 256 KiB is available for the markers. If capacity cannot be read, it
uses a bounded 256 KiB estimate of released blocks. Journal creation and
cleanup record separate terminal operations; neither is a file-save receipt or
a new background obligation. An uncertain acknowledgement never proves that
files were saved. This adds no provider turn, recovery generation or retry budget,
and the normal save and stop receipts still govern continuation.

A restore of the last save can also find a full disk. When the sandbox was
resumed from an earlier run, its own files are the cause, not the saved
workspace. The run's lease then drops its reuse scope and records
`reusableSandboxLeaseSuperseded` with reason `sandbox_disk_full`. The restore
is retried within the normal bootstrap budget. That retry's acquisition treats
the full sandbox as obsolete and cleans it up through the obsolete-lease path,
which keeps its export and parked-file protections. Then it restores on a new
sandbox. A sandbox created for the run has nothing from an earlier run, and a
new one has the same disk, so a full disk there still goes to the board.

When a final workspace save on a managed sandbox needs the read-only fallback
or finishes with less than 2 GiB free, Paperclip also retires the reusable
sandbox lease after the snapshot commits so the next run starts on a fresh
sandbox. During disk-full save recovery on managed sandboxes, if inactive
provider-pack reclamation does not free space, Paperclip also reclaims
well-known package-manager caches under `$HOME` and untracked dependency
directories (`node_modules` next to `package.json`, Python virtualenvs with
`pyvenv.cfg`) that workspace snapshots already exclude before retrying the save.

Known publication receipts and exact API mutation receipts carry forward.
Uncertain API mutations and upstream tool mutations remain fenced across run
replacement. Reads and independent work remain available. Generic upstream
tools have no universal result-query protocol, so their unknown mutations
require authoritative reconciliation rather than a new call key. Existing
GitHub publication reconciliation stays with its dedicated receipt owner.

<a name="source-doc-task-recovery--retry-policy-and-historical-adoption"></a>

#### Retry policy and historical adoption

Maintenance allows an initial attempt and five retries at 30, 60, 120, 240 and
480 seconds with persisted ±20% jitter. Scheduling stops 30 minutes after the
first failure. A longer provider cooldown takes precedence. Restarts, phase
changes and rescans do not replenish the budget. Existing stricter execution
retry limits remain separate.

The maintenance sweep classifies at most 50 historical records per tick.
Indexed source queries and durable policy markers prevent repeat adoption.
It includes retained leases, legacy runs without native descriptors, exhausted
actions and resolved actions that still owe preservation. Historical failure
evidence remains intact.

Saved authorized follow-ups may continue through normal dispatch. A task with
no waiting request requires Retry before another agent turn. Completed,
cancelled, deliberately paused and superseded tasks do not reopen merely
because old files need maintenance.

`historicalRecoveryCounts` reports classification, preservation, input delivery,
waiting-for-Retry and unresolved-source counts for protected diagnostics.
Adoption alone is not proof that files were recovered.

<a name="source-doc-task-recovery--local-diagnostics-and-presentation"></a>

#### Local diagnostics and presentation

Recovery and its durable failure evidence stay inside the stack. Exhausted
attempts remain on the system-owned source recovery record with their failure
code, evidence fingerprint and retry budget. The existing local server log
records preservation failures. Recovery does not add a Cloud incident endpoint,
notification worker or outbound reporting channel.

The task interruption projection drives thread, composer and list status.
Thinking is optimistic presentation, not a fake run or provider-start record.
Unknown admission reconciles the same request key. Backoff and real user gates
replace Thinking when work is not active. Saved input is editable; Steer and
Interrupt require a live target. Technical diagnostics remain inspectable.

<a name="source-doc-task-recovery--qualification"></a>

#### Qualification

Run the focused PostgreSQL/filesystem suites from `server/`:

```sh
../node_modules/.bin/vitest run --config vitest.config.ts \
  src/services/system-recovery-state.test.ts \
  src/services/task-retry.test.ts \
  src/services/workspace-recovery-retry-copyback.test.ts \
  src/services/workspace-recovery-preparation.test.ts \
  src/services/workspace-recovery-preparation-proof.test.ts \
  src/services/workspace-recovery-preparation-dispatch.test.ts \
  src/services/workspace-recovery-preparation-gates.test.ts \
  src/services/workspace-recovery-warm-handoff.test.ts \
  src/services/workspace-recovery-admission.test.ts \
  src/services/explicit-native-continuation.test.ts \
  src/services/heartbeat/workspace-preparation.test.ts \
  src/services/native-runtime/native-chat-workspace.test.ts
```

`server/scripts/workspace-recovery-provider.test.mjs` is an opt-in controlled
Daytona probe. It requires `PAPERCLIP_RECOVERY_LIVE=1`, `DAYTONA_API_KEY`,
`PAPERCLIP_DAYTONA_SDK_PATH` and an immutable `PAPERCLIP_RECOVERY_IMAGE`.
An immutable provider snapshot UUID in `PAPERCLIP_RECOVERY_SNAPSHOT_ID` can
replace the image digest. The probe checks its ID and active state first.
It interrupts export,
joins the first controller, starts a second controller and verifies files,
preservation receipts, agent-start count and external-operation count before
cleanup. It does not claim an abrupt controller kill or a live LLM/GitHub test.

The local browser fixture uses the actual API, PostgreSQL and native runner
with a deterministic model process. Verify immediate Thinking with delayed
HTTP, one successor, the independent directory, unchanged source files, a
useful result and stable completion after reload.

Neither this probe nor a green build proves hosted recovery. Hosted acceptance
requires the actual served revision, the original saved input, readable
preserved files, and confirmation that completed publications were not repeated.

---

<a name="source-doc-workspace-activity-query-performance"></a>

## Workspace activity query performance

来源 `doc/workspace-activity-query-performance.md`

<a name="source-doc-workspace-activity-query-performance--workspace-activity-query-performance"></a>

### Workspace activity query performance

The workspace activity query reads three compatibility keys from each retained
run context. Wide contexts made those separate JSON extractions expensive. The
same scope also materialized complete run rows for cleanup checks that consume
only six lifecycle fields.

The implementation extracts `issueId`, `taskId`, and `executionWorkspaceId`
together through `jsonb_to_record`, after native task bindings and bound
checkout/execution-run pointers have had a chance to match. Strict JSONPath
passes only a top-level object to the record function. Arrays, scalars and JSON
null therefore retain their former unmatched legacy-key behavior; their native
bindings remain independent. PostgreSQL documents the
[strict path and type semantics](https://www.postgresql.org/docs/17/functions-json.html#FUNCTIONS-SQLJSON-PATH-MODES).

The full tree's textual IDs are materialized once for the decoder's membership
checks. This also prevents recursive cardinality estimates from inflating the
correlated decoder's startup cost enough to trigger expensive JIT compilation.
The key set has no result limit. Empty trees produce an empty set.

<a name="source-doc-workspace-activity-query-performance--contract-and-blast-radius"></a>

#### Contract and blast radius

The safety fact is that the same runs supply the same lifecycle fields. Native
and legacy bindings remain independent, including conflicting bindings. The
run scope retains descendants, tasks bound outside the tree, explicit bound
checkout/execution pointers, exact textual UUID comparisons, company scope,
duplicates and null behavior.

| Consumer | Fields read from the run scope | Consequence of a missing run |
| --- | --- | --- |
| `gitWorkspaceLastActivityAt` | Created, started and finished timestamps | Expiration may be scheduled too early. |
| `isGitWorkspaceExpirationEligible` | ID, status, all three timestamps, controller lease expiry | A live run or its persistence/cleanup obligation could stop vetoing deletion. |
| Task-directory `orphanConsumer` | ID, status, finish time, controller lease expiry | An orphan folder could be removed while a run, finalization or lease still needs it. |
| `workspaceMoveEligible` | ID, status, finish time, controller lease expiry | Re-home could move a workspace used by a live controller. |

All six fields remain projected. The task, recovery, finalization, environment
lease and runtime-service checks keep their existing mode-specific rules.
Deletion still rechecks current eligibility after the `beforeDelete` boundary,
under the existing source/lifecycle locks. Shared-path rejection still precedes
run-history evaluation.

The deterministic database tests exercise nine independent binding paths,
downstream pending-cleanup leases referenced only through a run ID, conflicting
native/legacy bindings, multiply bound runs, case-sensitive legacy IDs,
cross-company decoys, current controller leases, new consumers between reads,
and null/scalar/array/nested-array contexts with and without native bindings.
Fixture insertion disables the scope-normalization trigger in disposable
databases so legacy-path tests cannot silently become native-binding tests.

The benchmark compares complete positional caller results and the complete
multiset of all six relevant-run fields. This is evidence level 4 from the
blast-radius workflow: real code and real PostgreSQL. Deployed behavior and
production latency still require a rollout and fresh measurements.

<a name="source-doc-workspace-activity-query-performance--reproduce-the-measurements"></a>

#### Reproduce the measurements

The baseline is `db70c5acd92f50fa37fb4f0dea3da0e7685089a2`. The harness loads
that service source with its unchanged current imports and captures the actual
SQL generated by the baseline and checked-out service. Reports save source
snapshots, SHA-256 digests, the source diff, all samples, complete SQL/parameters,
database settings, and `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)` plans.

The Docker option creates and removes its own disposable PostgreSQL 17
container, applies normal migrations, and uses synthetic data. It does not use
`DATABASE_URL`. Without that option the harness uses the normal embedded
PostgreSQL test helper.

```sh
pnpm --filter @paperclipai/server exec tsx ../scripts/benchmark-workspace-activity.ts \
  --baseline-ref=db70c5acd92f50fa37fb4f0dea3da0e7685089a2 \
  --docker-postgres=17 --reject-new-jit --output-dir=/tmp/workspace-activity-stress
```

Run the other controls with `--small`, `--descendants=250`, and
`--small --descendants=250`, using separate output directories. Defaults are two
warmups and five measured samples per version, with baseline/treatment order
alternating. `--samples=1 --warmups=0` is diagnostic only. `--reject-new-jit`
saves non-executing preflight plans and stops before repeating a newly expensive
JIT plan.

Each timing sample includes eight sequential workspace queries. The stress
fixture has 4,813 runs; the small control has 141. Every wide run has roughly
32 KiB of incompressible context padding and 32 KiB of result padding, with a
unique context nonce. The large-tree controls have 250 descendants per
workspace. Statistics are refreshed before timing.

The accepted source SHA-256 is
`cd784320265af7857b534d705dbdbe09e732014f2be160971dd89e6d6219029a`.
All four reports have that digest. These measurements used PostgreSQL 17.11 on
Linux/aarch64 in Docker, with `work_mem=4MB`. The run relation including indexes
and TOAST was about 331.8 MB for stress and 9.15 MB for the small controls.

| Fixture | Query | Before median, ms/8 | After median, ms/8 | Before / after |
| --- | --- | ---: | ---: | ---: |
| Stress, 1 descendant | Last activity | 1,071.54 | 743.45 | 1.44x |
| Stress, 1 descendant | Closed eligibility | 814.29 | 713.86 | 1.14x |
| Stress, 1 descendant | Idle eligibility | 721.46 | 481.69 | 1.50x |
| Small, 1 descendant | Last activity | 20.53 | 15.06 | 1.36x |
| Small, 1 descendant | Closed eligibility | 21.85 | 16.64 | 1.31x |
| Small, 1 descendant | Idle eligibility | 21.91 | 17.74 | 1.23x |
| Stress, 250 descendants | Last activity | 740.35 | 582.55 | 1.27x |
| Stress, 250 descendants | Closed eligibility | 678.95 | 549.16 | 1.24x |
| Stress, 250 descendants | Idle eligibility | 948.03 | 728.78 | 1.30x |
| Small, 250 descendants | Last activity | 45.51 | 38.09 | 1.19x |
| Small, 250 descendants | Closed eligibility | 61.11 | 62.82 | 0.97x, neutral |
| Small, 250 descendants | Idle eligibility | 46.28 | 38.02 | 1.22x |

The stress last-activity samples did not overlap: baseline 920.27–1,111.22 ms
and treatment 689.14–880.40 ms per eight workspaces. Closed-eligibility timings
were noisier; its stress range was 649.58–2,138.92 ms versus 546.43–842.67 ms.
Treat that smaller median gain as directional. The combined closed-eligibility
control also had overlapping ranges, 59.01–82.96 versus 48.41–121.52 ms; its
1.72 ms median difference per eight workspaces is neutral evidence.

The plans support the mechanism independently of timing noise. Stress
last-activity buffer accesses fell from 113,202 to 38,081. The decoder ran
4,752 times for 4,812 company rows, retaining native short-circuit behavior.
Materialized eligibility run width fell from about 1,414 to 57 planner bytes.
All final plans retained one history scan without JIT. Every measured caller
result and complete relevant-run multiset matched the baseline.

<a name="source-doc-workspace-activity-query-performance--rejected-query-shapes"></a>

#### Rejected query shapes

These failures informed the final shape and are not accepted performance results:

| Candidate | Decisive result |
| --- | --- |
| Split binding joins without parameterization | Legacy hash joins caused additional wide-context scans; roughly twice the baseline SQL time. |
| Per-tree-node indexed probes | A 250-descendant fixture activated JIT and became roughly 5–8 times slower. |
| Aggregate-key-set per-node probes | Removed JIT, but small history plus 250 descendants chose one sequential scan per node and became 43–56 times slower. |
| Separate `ANY(ARRAY(...))` binding queries | Cleared the small/large-tree regression but performed separate history scans on the stress fixture and became roughly 1.7–1.8 times slower. |
| Correlated record decoder reading the recursive tree directly | A non-executing preflight found new JIT with estimated cost 156,621; rejected before repeated timing. |

The final query retains one history scan and shares the materialized membership
key set. It changes neither scheduling frequency nor retention policy. Batching
the advisory last-activity reads is deferred so this change keeps the existing
reaper lifecycle and destructive freshness checks intact.

<a name="source-doc-workspace-activity-query-performance--before-merging-or-rolling-out"></a>

#### Before merging or rolling out

Run the binding/eligibility tests and the existing Git expiration, directory
retention and repository re-home suites. They cover actual filesystem removal,
restoration, unique work, unresolved consumers, reopening and concurrent changes.

```sh
pnpm --filter @paperclipai/server exec vitest run \
  src/__tests__/git-workspace-activity.test.ts \
  src/__tests__/git-workspace-expiration-eligibility.test.ts \
  src/__tests__/git-workspace-expiration.test.ts \
  src/__tests__/isolated-task-directory-retention.test.ts \
  src/__tests__/isolated-repository-rehome.test.ts
```

Also complete the repository's required typecheck, full tests and build on the
final source. After an authorized rollout, confirm the deployed revision and
compare fresh query-statistics deltas and cleanup behavior. Local synthetic SQL
measurements do not establish a production latency improvement.

---

<a name="source-doc-workspace-repositories"></a>

## Workspace repositories and checkouts

来源 `doc/workspace-repositories.md`

<a name="source-doc-workspace-repositories--workspace-repositories-and-checkouts"></a>

### Workspace repositories and checkouts

How task workspaces get their directories and repository checkouts, and how caches and finished worktrees are cleaned up.

<a name="source-doc-workspace-repositories--workspace-metadata-reads"></a>

#### Workspace metadata reads

Task detail, heartbeat context, and closed-workspace admission guards read stored
workspace metadata. They do not inspect Git or refresh live runtime health.
Task context includes persisted runtime service state; delivery state is unknown
until an explicit close-readiness or lifecycle inspection computes it. Workspace
detail reads also return unknown delivery state without running Git or contacting
a storage provider. Use close-readiness for current Git safety checks.

<a name="source-doc-workspace-repositories--default-agent-workspaces"></a>

#### Default Agent Workspaces

When a local agent run has no resolved project/session workspace, Paperclip falls back to an agent home workspace under the instance root:

- `~/.paperclip/instances/default/workspaces/<agent-id>`

This path honors `PAPERCLIP_HOME` and `PAPERCLIP_INSTANCE_ID` in non-default setups.

For `codex_local`, Paperclip assigns new and updated agents an isolated Codex home under the instance root and blocks shared host/company Codex homes:

- `~/.paperclip/instances/default/companies/<company-id>/agents/<agent-id>/codex-home`

Paperclip also persists an empty `OPENAI_API_KEY` override for those agents so a host-level `OPENAI_API_KEY` cannot leak into Codex runs through process inheritance. If an operator explicitly configures `adapterConfig.env.CODEX_HOME`, it must not point at the shared company `codex-home`, `$CODEX_HOME`, or `~/.codex`.

Codex shell commands keep sandbox-injected certificate-trust variables (for
example `SSL_CERT_FILE` and `GIT_SSL_CAINFO`) even though the shell environment
allowlist is constructed before the sandbox injects them. See
[Codex shell certificate trust](#source-doc-sandbox-shell-environment).

If the `codex` CLI is not installed or not on `PATH`, `codex_local` agent runs fail at execution time with a clear adapter error. Quota polling uses a short-lived `codex app-server` subprocess: when `codex` cannot be spawned, that provider reports `ok: false` in aggregated quota results and the API server keeps running (it must not exit on a missing binary).

Local adapters require their corresponding CLI/session setup on the machine running Paperclip. Self-hosted instances can install external adapters through the adapter/plugin flow without hardcoded imports in `server/` or `ui/`.

Cloud-managed instances use only adapter implementations supplied by the release image. A tenant server token or the presence of `PAPERCLIP_MANAGED_CONFIG` enforces this boundary. Startup and UI parser requests do not read external adapter registrations or packages. Install, reinstall, reload, remove, and override operations return `403` with `adapter_install_platform_managed`, including for instance admins. Legacy `adapter-plugins.json` files stay untouched and do not change the built-in registry.

<a name="source-doc-workspace-repositories--filesystem-access-boundary-2026-10-20"></a>

##### Filesystem access boundary (2026-10-20)

Filesystem isolation belongs to the OS, execution environment, and storage layout.
Paperclip authorizes the current task/run, company, explicitly selected configuration,
execution policy, and repository credentials. It does not infer file permissions from
other tasks or agents that previously used the same directory, overlapping roots,
symlink aliases, or shared Git storage. Existing files under an authorized task root
may be read subject to OS access and API path containment.

Private task records, comments, attachments, run logs, full workspace metadata, and
operation logs retain their app authorization. Workspace `_issuePrivacySources` and
operation privacy metadata protect app-record disclosure; they do not grant or deny
filesystem execution or task-bound file browsing. Current trust and sandbox policy,
publication receipts, binding checks, and lifecycle locks remain authoritative.

<a name="source-doc-workspace-repositories--project-repository-checkouts"></a>

#### Project Repository Checkouts

Plugin-managed Git workspaces keep a unique branch for each new reservation.
An older unfinished reservation can still have the same branch name as an
earlier workspace. At preparation, Core replaces that task-owned reservation
with a new workspace and a unique branch. It changes the task binding and records
the old reservation's removal in one transaction. The provider settles any
unfinished preparation before cleanup removes that reservation. The worker
replays the committed removal while the task continues in its replacement
workspace, after rechecking that no task, lease, or running operation uses the
old reservation. Failed removals keep their existing identity and backoff. The earlier
checkout stays intact. Prepared workspaces, explicit existing branches, borrowed
workspaces, and reservations with live leases or running operations keep their
existing recovery path.

Tasks use every distinct repository attached to their project, including repository-only sources with no local folder. Paperclip creates a managed checkout when no local folder is configured. The selected repository remains at the task workspace root. Other project repositories have editable Git checkouts under `.paperclip-repositories/<name>-<key>`. Workspace hints expose each checkout path to the agent. A repository without a configured local folder is checked out as a Git worktree of one shared managed clone per project and repository URL, on its own `paperclip/<id>/<branch>` branch tracking `origin/<branch>`, so its objects are stored once; see [Recoverable disk cleanup](WORKFLOWS.md#source-doc-recoverable-disk-cleanup--nested-project-repository-worktrees). Existing standalone checkouts keep working.

When an additional repository has a configured local checkout, Paperclip seeds the task copy from its current commit and uncommitted files. Git-ignored files stay out of that copy. Subsequent task edits stay in the task copy. They do not overwrite the configured source folder. Existing task copies retain their work across runs.

Sandbox staging, including Daytona, transfers each repository's Git history and working files. Restore merges files and commits back into each local task checkout independently. Durable sandbox recovery keeps the same repository snapshots. Normal ignore and workspace exclusion rules still apply. A clone failure stops task preparation with an error so the agent does not start with only part of the project.

An interrupted legacy run can retain a file recovery hold after its automatic
replay decision is resolved. The task's recovery notice remains authoritative.
After recovering and verifying files from the original workspace, a board member
with runtime access can record the evidence in that notice. This operation checks
the exact source run and stop receipts, leaves the task status unchanged, and does
not start another run. A chat reply cannot clear the file recovery hold.

Staging preserves relative symlink targets in secondary repositories, including skill links such as `.claude/skills/demo -> ../../skills/demo`. It does not rewrite them to host temporary paths or copy their target contents in place of the link. Daytona still rejects outbound archives with absolute or escaping link targets before extraction.

If a repository is detached or its source configuration changes, its previous task copy is retained under `.paperclip-runtime/detached-repositories/` and excluded from future sandbox transfers. Referenced projects continue to use the separate read-only multi-project workspace behavior.

<a name="source-doc-workspace-repositories--isolated-repository-object-cache"></a>

##### Isolated repository object cache

Fresh task-private GitHub HTTPS sources use a pristine upstream object cache at
`<instance root>/repository-object-cache/<company>/<opaque scope>`. The scope
includes the repository URL and current credential fingerprint. Credentials
are not stored in the cache. Other remote providers retain the ordinary clone
path. Existing task sources and local dirty source copies keep their current
behavior.

Every new checkout still contacts the remote with current Git credentials.
`git clone --reference-if-able --dissociate` reuses objects but selects the
remote's current refs and creates independent storage. An unavailable or denied
remote cannot fall back to cached files. A failed reference clone retries once
without the cache and resolves credentials again. Task commits and dirty files
never populate this cache. Reproducibility checks continue to use a fresh upstream object store for
their independent proof; they do not use this cache.

Cache publication is optional and never waits for another publisher. It keeps
at most 64 entries and 4 GiB per company, with 2 GiB per entry. Temporary cache
construction can use one additional entry's space; the existing manifest free
space reserve applies. Priming uses a five-second cooperative work budget and
a 4,096-entry scan allowance; individual filesystem calls and cleanup can
exceed that time. Existing entries and abandoned pending entries count
against capacity. A full, corrupt or unavailable cache leaves ordinary cloning
available. No cache eviction is performed. Credential rotation selects another
scope and can reduce reuse after capacity is exhausted. There is no link from
an admitted task checkout back to this cache, so cache removal cannot remove
task Git objects.

<a name="source-doc-workspace-repositories--workspace-git-scan-protection"></a>

#### Workspace Git Scan Protection

Paperclip applies one process-wide scheduler to expensive host-side workspace Git enumeration, including changed-file browsing, runtime/finalization cleanliness guards, and adapter sandbox-sync snapshots. The scheduler defaults to two active scans and a bounded queue of 32. Identical buffered scans of the same canonical worktree share one subprocess, while successful changed-file listings are cached for 10 seconds. Streaming snapshot scans have caller-owned sinks, so they use separate jobs in the same queue and are never cached or coalesced. Correctness-sensitive runtime guards bypass the result cache.

The shared scan subprocess sets `GIT_OPTIONAL_LOCKS=0`, including when a caller supplies an environment. This prevents background `git status` from rewriting the index's stat cache and competing with workspace writers. Git still computes current tracked and untracked changes. Required write locks remain enforced; existing lock files are never removed or treated as stale by a scan. This avoids optional index refresh work but may make later scans repeat stat checks. See Git's [background refresh guidance](https://git-scm.com/docs/git-status#_background_refresh).

Workspace snapshots list ignored paths with `git ls-files --others --ignored --exclude-standard --directory -z` so ignored directory contents do not require a full status walk. Changed, untracked, deleted, and ignored filename lists stream into private SQLite manifests. There is no total filename-list byte limit. The parser and each sink chunk are limited to 64 KiB, and each SQLite connection uses a 1 MiB page cache with disk-backed temporary storage. Records must be complete NUL-delimited UTF-8 paths. Invalid, oversized, or incomplete records fail the scan. Explicit file selection excludes files created after the scan. Buffered browser/guard and referenced-source scan bounds stay unchanged. Snapshot failures retain their typed cause instead of becoming a non-Git-folder result. During pre-provider setup, scan timeouts and queue saturation use the existing two automatic failure retries with a 30-second delay. Cancellation, output limits, and other Git errors stop with specific recovery guidance.


Snapshot scans default to a 30-minute execution deadline, including disk backpressure, rather than the short interactive scan deadline. Set `PAPERCLIP_WORKSPACE_GIT_SNAPSHOT_TIMEOUT_MS` to allow slower storage or larger trees (1 second to 24 hours). Disk capacity, filesystem path limits, Git's own resource use, and this execution budget remain practical limits. Each manifest is admitted with a page allowance equal to one quarter of the available bytes above the host reserve at creation. SQLite enforces that allowance before page allocation, so one snapshot cannot consume all available storage. This is a disk-capacity admission policy, not a fixed filename-list byte or record limit. Nested repository and baseline manifests receive separate allowances from the remaining capacity. Manifest writers also check available disk space before creation and at most every 1 MiB of input thereafter. They stop below a 256 MiB free-space reserve. `PAPERCLIP_WORKSPACE_MANIFEST_MIN_FREE_BYTES` can raise or lower the reserve, with a 64 MiB minimum. Concurrent writers can consume space between checks; filesystem quota and write errors still fail the operation. The scheduler keeps the active slot until the child, pipes, and pending sink write finish. Snapshot failures cancel sibling producers and settle all started producers before removing temporary storage.

Workspace baselines, nested-repository subsets, and merge lookups also use disk-backed manifests. Local archive input uses NUL list files. Deletion replay uploads a NUL manifest and runs bounded argument batches with ancestor symlink checks. Git ignored paths are literal indexed exclusions for staging, baseline capture, and the host merge. Restore transport uses the fixed/configured archive exclusions; it can transfer a remotely created ignored file, but the host merge excludes it. The v2 native recovery descriptor contains manifest references, not file arrays. Recovery checks controller-owned paths and content digests before reading records. Existing v1 descriptors remain readable. Transient manifests are removed on preparation failure and restore completion; native manifests remain until the durable recovery lifecycle is cleaned up.

These bounds apply to application filename storage, not total process memory. Repository metadata scales with the number of managed repositories; directory iteration retains bounded buffers per nesting level. Git, tar, and provider SDKs have their own memory use. Some provider transfer APIs still return entire archive buffers. Legacy v1 recovery and the separately bounded referenced-source ignore resolver retain their older arrays. This change does not claim constant memory for those paths.

Workspace preparation resolves an existing root symlink before reading the snapshot and uses that resolved directory for the rest of the operation. Overlay staging checks the captured root identity and each selected path's ancestors before and after copying. A replaced root or a symlink in an ancestor directory stops staging before upload. A missing source file can be skipped; other source inspection errors stop staging. Selected symlink entries remain symlinks.

Execution-workspace close-readiness and branch-reconciliation status checks allow up to 32 MiB of buffered output. This accommodates nested task worktrees while preserving exact untracked-file counts. Larger output fails the scan and blocks destructive cleanup. Other buffered scan bounds stay unchanged.

Heartbeat configuration, environment selection, and finalization read persisted
workspace records through the company-scoped `getStoredById` service method.
Those reads do not inspect Git, refresh runtime service health, or resolve PR
delivery. Workspace detail responses still load live display state, and the
execution and cleanup boundaries retain their live branch and cleanliness
guards. Close readiness derives ancestry from its existing ahead/behind
comparison, avoiding a second history walk with `merge-base`.

Measure the avoided reads on synthetic workspaces with
`pnpm --filter @paperclipai/server exec tsx ../scripts/benchmark-workspace-record-reads.ts`.
The benchmark checks identical persisted fields and reports wall time and actual
Git command counts. Use `--resident-mib=1536` to exercise a large Node process on
Linux. It measures workspace reads, not end-to-end agent latency.

The cache intentionally trades up to a few seconds of changed-file freshness for stable server latency. The file browser retains an explicit refresh action, does not start its query while the panel or browser tab is hidden, and presents overloads as retryable failures rather than an empty workspace. A full queue returns `503` with code `workspace_git_scan_saturated`; a scan exceeding its wall-clock limit returns `504` with code `workspace_git_scan_timeout`. Both responses include `Retry-After: 1`.

Sandbox Git sync treats only the selected repository root as a clone source. A selected subfolder uses directory sync within that folder, applies the enclosing repository's ignore rules, and does not transfer parent files or Git history.

Environment overrides:

- `PAPERCLIP_WORKSPACE_GIT_SCAN_CONCURRENCY` (default `2`, range `1`–`16`)
- `PAPERCLIP_WORKSPACE_GIT_SCAN_QUEUE_CAPACITY` (default `32`, range `0`–`1024`)
- `PAPERCLIP_WORKSPACE_GIT_SCAN_TIMEOUT_MS` (default `8000`, range `100`–`120000`, buffered scans)
- `PAPERCLIP_WORKSPACE_GIT_SNAPSHOT_TIMEOUT_MS` (default `1800000`, range `1000`–`86400000`, streaming snapshots)
- `PAPERCLIP_WORKSPACE_GIT_SCAN_CACHE_TTL_MS` (default `10000`, range `0`–`60000`)

Structured `workspace_git_scan` logs expose the operation name, a non-reversible workspace-path hash, queue and execution durations, active/queued counts, cache and single-flight use, and terminal outcome. Saturation and timeout warnings are rate-limited so an overload does not create a second logging storm.

<a name="source-doc-workspace-repositories--reconstructable-git-cache-expiration"></a>

#### Reconstructable Git cache expiration

The terminal-workspace worker can expire Paperclip-owned isolated Git worktrees
24 hours after every task in their tree is done or cancelled, independently of
PR merge or delivery status. Enable it with
`PAPERCLIP_GIT_CACHE_EXPIRATION_ENABLED=true`. It defaults to dry run; set
`PAPERCLIP_GIT_CACHE_EXPIRATION_DRY_RUN=false` after inspecting the structured
`execution_workspace.git_cache_expiration` logs. Logs report candidate and
reclaimed bytes, base removal, and skip reasons. The existing bounded lifecycle
sweep supplies scheduling and shutdown cancellation.

The eligibility query first rejects paths shared with another execution or
project checkout. This prevents a known shared-path veto from scanning retained
run contexts. Unshared paths still require every existing task, run, recovery,
lease, service and filesystem check in the same lifecycle lock.

Before deletion the worker fetches the exact commit into a fresh object store
using the company's normal Git identity (anonymously when no identity resolves
outside an agent run, which still proves public repositories; a private
repository that cannot be verified keeps its workspace) and commits a versioned restoration
recipe to workspace metadata. Current runs, previews, pending reopening,
unresolved recovery, dirty/untracked files, unknown ignored files, unproven
ownership, and unsupported or unique Git state prevent deletion. Ignored files
can be discarded only when they are repository-ignored regenerable output,
ignored `.claude/settings.local.json` saved as an encrypted snapshot of at most
64 KiB, or a managed project checkout under `.paperclip-repositories/<repo>-<hash>`
whose exact commit, branch, and source identity are saved in the restoration recipe.
Tracked settings, oversized settings, symbolic links, and unknown files remain protected. A checkout qualifies only when its name maps back to one of
the project's repositories and it passes the same checks as the worktree
(clean tree, no hidden index flags, allowed local config, no in-progress
state), stock Git storage (no custom hooks), no linked worktrees, no
unreachable objects, and every commit reachable from its refs or reflogs is
reachable from a current upstream branch or tag, read fresh from the project
repository's URL with the company's Git identity. A checkout that is a worktree of the project's shared clone is
checked against its own `HEAD`, `HEAD` reflog, index and branches under its
`paperclip/<id>/` prefix instead of the clone's storage and other tasks' refs.
Task repositories
(`task-repo-*`) always prevent deletion. Inspection runs Git with
`core.fsmonitor` disabled, so a repository's local config cannot make it run a
command. Standard linked-worktree `FETCH_HEAD` records are retained unless every
referenced commit is an ancestor of the saved HEAD or passes a fresh upstream fetch.
Malformed records, symbolic links, and more than 32 distinct fetched commits prevent
expiration.
Deletion first renames the worktree to recorded trash; restart and reopening
finish that cleanup under the same source/lifecycle locks.

`PAPERCLIP_GIT_BASE_EXPIRATION_ENABLED=true` additionally permits removal of an
owned isolated remote-source base after all consumers expire and all remaining
refs and files are verified reproducible. Shared project clones remain intact.
Normal authorized reopening recreates a missing source and checks out the saved
commit, including nested project repositories, even after upstream advances.
Settings bytes and permissions restore before provisioning; their encrypted payloads
are bound to the company, workspace, and relative path and require the instance
secrets master key. The worker rechecks the complete saved contents before deletion.
A changed workspace is retained and made usable instead of deleting newer work.
Interrupted settings publication and partial nested restoration are retryable.
Normal preparation retains the saved nested repository selection when project
ref or path settings change. A durable contents checkpoint lets provisioning
retry without overwriting files it changed. Expiration records ownership before
publishing native Git locks; restart recovery removes only those owned locks.
Inaccessible upstream produces an explicit
retryable restoration failure. It never substitutes the default branch.
Reopening failures reject the consuming request with HTTP 409 before saving a
comment or changing its task. The response preserves the restoration message, so
the composer keeps an editable draft and permits retry after access is restored.
It also carries `diagnostic: { step, kind }`, and the server log records the same
pair. Both are closed values: `step` names the failed stage (for example
`source_materialize`, `restore_point` or `saved_commit`), and `kind` names the
failure class (`remote_unavailable`, `auth_rejected`, `commit_unavailable`,
`timeout`, `verification`, `filesystem`, `git_command` or `unknown`). They never
contain paths, repository URLs or Git output.
Nested checkout failures retain their original restore step. The checkout
wrapper keeps process error codes and timeout flags privately for classification;
it does not attach the raw command error as a cause or add those flags to the
public error object.

Both enable switches default off. Rollback disables further expiration while
leaving saved recipes and restoration support intact. Recovery archives, runner
backups, non-Git workspaces, and immutable skill snapshots are unaffected.

<a name="source-doc-workspace-repositories--isolated-repository-source-re-home"></a>

#### Isolated repository source re-home

Workspaces created with a private per-issue clone under
`isolated-repository-sources/` can be moved onto the project's shared managed
clone, after which the private clone is deleted. Enable it with
`PAPERCLIP_ISOLATED_SOURCE_REHOME_ENABLED=true`; it runs only when
`PAPERCLIP_GIT_CACHE_EXPIRATION_ENABLED=true` and defaults off. Set
`PAPERCLIP_ISOLATED_SOURCE_REHOME_DRY_RUN=true` to log candidates without changing
anything. Each attempt logs `execution_workspace.isolated_source_rehome` with its
outcome, skip reason and reclaimed bytes. See
[recoverable disk cleanup](WORKFLOWS.md#source-doc-recoverable-disk-cleanup--isolated-repository-sources)
for the conditions and the verification it performs.

<a name="source-doc-workspace-repositories--nested-clone-migration"></a>

#### Nested clone migration

Tasks prepared before nested project repositories became worktrees of a shared
clone still hold a full standalone clone in each `.paperclip-repositories/`
checkout. Enable `PAPERCLIP_NESTED_CLONE_MIGRATION_ENABLED=true` (default off) to
let the terminal workspace reaper convert those checkouts in open tasks into
worktrees of the project's shared clone, keeping their exact state and local
history, and delete the standalone clones. Set
`PAPERCLIP_NESTED_CLONE_MIGRATION_DRY_RUN=true` to log candidates without changing
anything. Each attempt logs `execution_workspace.nested_clone_migration` with its
outcome, skip reason and reclaimed bytes. See
[recoverable disk cleanup](WORKFLOWS.md#source-doc-recoverable-disk-cleanup--converting-existing-standalone-nested-clones)
for the conditions, verification and crash recovery.

<a name="source-doc-workspace-repositories--terminal-workspace-compaction"></a>

#### Terminal workspace compaction

A finished task often keeps its worktree for a long time: the reaper archives a
worktree only when its delivery is merged and its files are clean, and then only
after the cooldown. Most of a worktree's size is installed dependencies and build
output, not work. Compaction removes those files and keeps everything else, so a
finished task does not hold gigabytes while it waits for the reaper (or forever,
when it has no merged pull request or has leftover files).

The reaper compacts a workspace once per terminal cycle, after
`PAPERCLIP_WORKSPACE_COMPACTION_DELAY_HOURS`. Server startup waits for the
reaper's first sweep, so that sweep never compacts; later sweeps do. A workspace
qualifies when all of these hold:

- the workspace is an isolated linked Git worktree (never a shared workspace or a
  project's main checkout);
- every issue in its tree is done or cancelled;
- no queued or running heartbeat run works on the tree or the workspace;
- no runtime service runs from the workspace.

Compaction removes only directories that have a regenerable name
(`node_modules`, `dist`, `build`, `coverage`, `storybook-static`, `target`,
`.cache`, `.next`, `.nuxt`, `.parcel-cache`, `.svelte-kit`, `.turbo`, `.vite`),
that the repository's own `.gitignore` files ignore (a negated pattern, a global
excludes file, or `.git/info/exclude` does not count), and that hold no tracked
file. A directory with such a name
that does not qualify (for example a tracked `build/`) is searched in turn, so
ignored dependencies inside it still go. It never enters `.git` or
`.paperclip`, and it never follows a symlink. It checks each directory's ignore
status on its own, so dependencies below an ignored parent (for example
`vendor/tool/node_modules`) are found. Its Git reads have a deadline and stop
when the sweep stops. Tracked files, uncommitted changes,
untracked files, other ignored files (such as `.env` or local data), the branch,
and its commits all stay. The workspace row stays active.

The removal is a rename into `.paperclip-compaction-trash` beside the worktree,
made while the reaper holds the workspace lifecycle lock. The reaper checks the
conditions above before the rename and again after it, in the same transaction.
If the task reopened or a run started in between, the directories move back.
Otherwise the trash is deleted. Trash that an interrupted compaction or a failed
delete leaves behind is deleted by a later sweep once it is more than an hour
old. The sweep checks each worktree parent directory at most every 30 minutes,
whether or not anything is left to compact.

A compacted worktree is in the same state as a freshly created one, so when the
task resumes, whatever produced those files the first time produces them again:
reuse runs the workspace provision command (or a repository's
`scripts/provision-worktree.sh`), which can reinstall dependencies when
`node_modules` is missing. Repositories without
a provision command rely on the agent's own install step, as they do for a new
worktree.

<a name="source-doc-workspace-repositories--remote-repository-admission-saves"></a>

#### Remote repository admission saves

Remote admission validates each registered repository against its current sandbox,
origin, and pinned commit. A matching descriptor in the committed snapshot receipt
allows admission without another archive upload. New repositories and legacy
repositories without that receipt require one workspace snapshot for the admission
batch. Repository ready receipts publish after the snapshot commits. An upload
failure remains retryable even when the clone directory already exists. Later
workspace saves retain repository coverage only for directories present in the
captured archive. Deleted checkouts lose coverage and can be acquired again.
A failed batch upload marks the affected repository rows as needing repair.

---

<a name="source-doc-workspace-restore-locks"></a>

## Workspace restore locks

来源 `doc/workspace-restore-locks.md`

<a name="source-doc-workspace-restore-locks--workspace-restore-locks"></a>

### Workspace restore locks

Workspace restore and agent-file collection serialize writes to each canonical
target directory. Their lock files live in
`<instance root>/locks/directory-merge`, outside the writable target. All writers
must use the same instance root and a filesystem with reliable SQLite file
locking. Network filesystems that do not provide that locking are not supported.

Each target has a permanent `<hash>.lock.sqlite` file. An open SQLite
`BEGIN IMMEDIATE` transaction holds its reserved file lock for the entire write
operation. Contenders retry without blocking the Node event loop, up to the
existing 30-second limit. Closing the connection releases the lock; the operating
system also releases it when the process exits or crashes. Independent targets
use different files and can proceed concurrently.

This uses the same built-in `node:sqlite` dependency as workspace manifests.
See [SQLite file locking](https://www.sqlite.org/lockingv3.html) for the reserved
lock contract. No application database or schema migration is involved.

The adjacent `<hash>.lock.owner.json` records a PID and creation time only for
bounded timeout diagnostics. Missing, stale, or incorrect metadata cannot grant
or retain ownership. PID reuse, PID namespaces, and wall-clock changes do not
decide whether a writer owns the lock.

A timeout error (`ERR_WORKSPACE_RESTORE_LOCK_TIMEOUT`) carries that holder
evidence. `directoryMergeLockTimeoutDiagnosticsFor` reduces it to the closed
agent-directory operation label, the owner state (`alive`, `dead`, `unknown`,
`missing`, or `invalid`), whether this process knows of a local holder, whether
the owner is this process or predates it, the owner's age, and the contender's
wait in milliseconds (each capped at seven days). Unknown labels and invalid
values are omitted. The record never includes the owner's PID or file paths.
Run-failure reports use it for their `restoreLock*` fields. When the server
reports an uncaught timeout to Sentry, the event gets this record as an
event-local `directory_merge_lock` context and an
`error_code=workspace_restore_lock_timeout` tag. The error message, which names
the lock file, and default grouping are unchanged. An owner much older than the
contender's wait points to a stuck holder; a recent owner points to contention.
Reporting does not change acquisition, timeouts, or retries.

An unchanged returned snapshot still acquires the target writer lock and runs
both authorization/publication hooks. If every returned path, type, file hash,
file mode and symlink target matches the baseline, there is no incoming delta.
The merge then skips the host snapshot scan and leaves concurrent host edits
untouched. Changed exports retain the full conflict preflight. Checkpoint and
archive validation still run before the merge.

**Never delete, replace, or move a `.lock.sqlite` file while an instance can
write to it.** Its stable inode is part of the locking contract. Replacing it
could let two writers lock different files for the same target. Files remain
after release, including for targets that no longer exist. Their diagnostic
owner sidecars are normally removed after release.

<a name="source-doc-workspace-restore-locks--upgrade-from-directory-locks"></a>

#### Upgrade from directory locks

Older versions created `<hash>.lock/owner.json` and checked only whether the
recorded PID existed. A server restart could reuse that PID and leave an orphaned
lock permanently protected. Those records cannot establish a process lifetime or
PID namespace, so the new implementation never guesses that a legacy holder is
dead. An existing legacy directory continues to block admission.

Do not run old and new lock protocols concurrently against the same instance
root. An old process does not participate in the SQLite lock protocol.

1. Drain and stop **all** old server and worker processes that can write to the
   instance root, including processes on other hosts or in other containers.
2. Preserve any unfinished-run evidence needed for recovery. After all writers
   are stopped, move leftover legacy `<hash>.lock/` directories to an operator
   scratch directory outside the lock root. Do not remove `.lock.sqlite` files.
3. Start all writers on the new version. Verify that a run completes both the
   provider turn and file collection/restore. A successful model response alone
   does not prove that its local file changes were saved.

The same drain requirement applies to rollback. Existing permanent SQLite files
can remain on disk; older versions ignore them. Do not infer that a legacy lock
is safe to remove from its age, an absent PID, or a successful task response.

This change prevents new orphaned ownership. It cannot recover file changes
that an earlier failed collection discarded.

<a name="source-doc-workspace-restore-locks--required-remote-restore-failures"></a>

#### Required remote restore failures

The copy-back first repairs itself. While the run still holds its merge
baseline, a workspace copy-back that fails before writing any host file is
retried up to three times in total, with a short backoff. This covers dropped
transfers, provider errors, and a merge lock held by another restore. An unsafe
archive, a permission failure, or any failure after the merge started writing
host files is never retried. Only a copy-back that still fails reaches the
repair hold below. Adapter environment Tests restore into a throwaway temp
workspace, so they opt out of these retries and report a failure at once.

When a legacy sandbox run cannot copy required workspace files back, the server
keeps the original allocation for repair. It writes the failed run, the exact
lease retention intent, and a board-owned repair hold in one transaction. The
hold survives reassignment and conversation resets and coexists with newer
recovery incidents; it never supersedes them.
Cleanup stops that allocation and verifies its provider receipt. It does not
use ordinary ephemeral destruction or return the source to warm reuse. Stop
failures use the existing cleanup retry and backoff policy.

The retained source uses `retain_on_failure`. A stopped source can still incur
provider storage charges. It stays available until an operator recovers or
explicitly discards it; elapsed time never proves that its files were copied.
The task's `GET /api/issues/:id/recovery-actions` response lists these repair holds
alongside any newer active incident, including the original lease IDs. Inspect
those exact leases through `GET /api/environment-leases/:leaseId`,
confirm that cleanup stopped them, recover the missing files, and record
`workspaceRepairEvidence` through the existing recovery-action resolution API.
Send `POST /api/issues/:id/recovery-actions/resolve` with the exact recovery action
ID, `outcome: "restored"`, the task's **unchanged**
`sourceIssueStatus`, and `executionReconciliation` for the recorded source run.
Only a board operator can record this repair. It preserves the current task
owner, conversation generation, status, and execution locks. It does not queue a
continuation or replay the stopped run; after repair, any new work still follows
the normal admission rules.
The original legacy run may be `succeeded` while required files still need
repair. Verified file-only repair accepts that terminal result and keeps it
unchanged. It still requires the retained-source record, exact remote stop
receipts, and recovered-file evidence. A successful result does not permit a
normal execution retry, and a queued or running source cannot be repaired this
way. Later saved messages can continue through ordinary admission after the
file hold clears.
The task shows a compact operator-attention notice and an Inspect run link.
Diagnostics and repair guidance stay under Recovery details. It does not ask the
task user to certify recovered infrastructure files. Operators use the guarded
resolution API with recovered-file evidence; the API verifies the original stop
receipts and returns the exact action and lease IDs. Provider access may require
an instance administrator or Cloud support.
Then use the provider's operator console to remove that exact retained
allocation when its files are no longer needed. Verify its immutable provider
allocation ID against the recorded lease before removal. The ordinary reusable
sandbox cleanup does not select `retain_on_failure` sources; do not use
environment deletion as proof that this allocation was removed. Keep the
environment and its provider credentials until recovery is complete. Recording a
repair decision does not automatically destroy it.

A new message, Retry, or `/new` cannot clear this workspace repair hold. Ordinary
local lock-timeout retries and runs without a required remote copy-back failure
keep their existing policy. This change preserves future failures; it cannot
recover files from an allocation that was already destroyed.
