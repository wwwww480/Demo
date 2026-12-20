# Idle work and background scheduling

**第 1 部分** · [第 2 部分](IDLE-WORK-2.md)

- [Agent timer deadlines](#source-doc-idle-agent-timers)
- [Approval queue seeding without retention polling](#source-doc-idle-approval-queue-seeding)
- [Approval retention without idle polling](#source-doc-idle-approval-retention)
- [Approved tool-action recovery](#source-doc-idle-approved-tool-recovery)
- [Decision-archive notification delivery](#source-doc-idle-decision-archive-delivery)
- [Decision continuation delivery while idle](#source-doc-idle-decision-continuations)
- [Idle decision-effect recovery](#source-doc-idle-decision-effect-recovery)
- [Decision TTL expiry while idle](#source-doc-idle-decision-expiry)
- [Idle decision target invalidation](#source-doc-idle-decision-targets)
- [Discord command registration while idle](#source-doc-idle-discord-command-registration)
- [Negotiated domain deadlines](#source-doc-idle-domain-deadlines)
- [Idle environment cleanup](#source-doc-idle-environment-cleanup)
- [Execution-control workers and idle instances](#source-doc-idle-execution-control)
- [Gateway credential expiry and idle behavior](#source-doc-idle-gateway-credential-expiry)
- [Idle Grok routine dispatch](#source-doc-idle-grok-dispatch)
- [Authenticated incoming-wake proof](#source-doc-idle-incoming-wake)
- [Interrupted tool-action recovery](#source-doc-idle-interrupted-tool-recovery)
- [Issue monitor scheduling](#source-doc-idle-issue-monitors)
- [Join request retention while idle](#source-doc-idle-join-request-retention)
- [Idle login cleanup](#source-doc-idle-login-cleanup)
- [Native status reassessment without idle polling](#source-doc-idle-native-status-reassessment)
- [Plugin job scheduling without idle polling](#source-doc-idle-plugin-jobs)
- [Secret-proposal expiry and idle behavior](#source-doc-idle-secret-proposal-expiry)
- [Automatic idle sleep safety](#source-doc-idle-sleep-safety)
- [Teams abandoned attempts and idle work](#source-doc-idle-teams-attempt-recovery)
- [Teams consent expiry and idle work](#source-doc-idle-teams-consent-expiry)
- [Terminal workspace scan and retry deadline precision](#source-doc-idle-terminal-workspace-pagination)

<a name="source-doc-idle-agent-timers"></a>

## Agent timer deadlines

来源 `doc/idle-agent-timers.md`

<a name="source-doc-idle-agent-timers--agent-timer-deadlines"></a>

### Agent timer deadlines

The agent timer worker reconstructs its next deadline from existing agent,
company, issue, run, and cost records. It no longer receives a wake from the
server's recurring heartbeat interval. The queue service owns timer policy and
admission; scheduling selects eligible agents and registers the earliest result
with the shared delivery coordinator. No table or independent scheduler is added.

<a name="source-doc-idle-agent-timers--deadline-and-quiet-conditions"></a>

#### Deadline and quiet conditions

For an enabled timer with a positive interval, the ordinary deadline is
`(lastHeartbeatAt ?? createdAt) + intervalSec`. Reading it does not advance it.
A due timer retains the existing atomic timestamp claim and queue admission
checks. Successful finalization updates the last heartbeat and moves the next
deadline. An attempted admission still follows the existing claim semantics;
this change does not promise replay of every elapsed interval.

Only active companies and invokable agents with valid reporting chains qualify.
Worktree execution suppression and the worktree issue creation cutoff still
apply. A disabled timer or zero interval has no deadline. When
`skipTimerWhenNoActionableWork` is enabled, the queue's existing actionable-work
predicate must match an assigned, visible, non-conversation task in Todo or
In Progress without a user assignee. Completed history does not qualify.

A reached positive daily run or cost cap defers work until the next UTC day,
or the ordinary interval deadline if later. Either zero cap leaves no timed
obligation: only a policy change can make that timer runnable. An accounting
correction or released run claim can lower today's usage and bring a saved
midnight deadline forward. These producers notify the worker.

Enabled timers that do not require actionable work remain real periodic
obligations. This migration does not silently disable those timers. With no
eligible timer, unresolved transaction, or pending reconciliation, the worker
has no recurring SQL or network scan.

<a name="source-doc-idle-agent-timers--producer-and-transaction-ownership"></a>

#### Producer and transaction ownership

Every notification is registered before the relevant write in its existing
transaction. Nested transactions retain outer commit/rollback ownership through
`packages/db/src/work-signals.ts`. Durable records are the source of truth;
notifications request another read and are not an in-memory queue length.

| Changed facts | Owning producers |
| --- | --- |
| Timer configuration or reporting chain | Agent configuration service, including `updateAgentConfigurationInTransaction`; agent deletion's report reassignment |
| Agent eligibility | Lifecycle status transition hook, including rejection through a saved hire approval |
| Company eligibility | Company update/archive; company budget pause/resume |
| Last heartbeat and daily run claim | Queue timer claim/skip paths, suppression claim release, heartbeat finalization, active-run watchdog finalization |
| Actionable task creation/status/assignment/visibility | Issue create/update/checkout/release/admin release/delete, including checkout's second adoption transaction |
| Restored or reassigned tasks | Subtree cancellation restoration, member archival reassignment, native workspace reconstruction |
| Direct task disarm paths | Queue's invalid workspace block, unrecoverable execution disposition, expired skill harness hiding |
| Conversation/worktree eligibility | Agent conversation prepare/settle; external conversation resume/settle |
| Daily cost corrections | Accounting correction transaction |
| Worktree activation | Experimental settings owner; scheduling requests a fresh suppression read |

Agent creation/approval remains governed by lifecycle preparation and its eventual
status transition. Company deletion requires completed agent termination, which
already removes timer eligibility. Ordinary run insertion, execution-lock changes,
monitor metadata, nonnegative cost accumulation, and terminal run retention do
not create earlier timer eligibility by themselves. In particular, a conversation
cannot satisfy the actionable-task predicate, but its status can change the
separate worktree cutoff gate, so those status writers are still covered.

Supported live writers are the serving process's API and service boundaries.
Independent SQL writers and additional server replicas do not share process-local
notifications. Startup reconstructs their saved state, but there is no live
cross-process delivery promise or unconditional recovery polling fallback.
Such writers require an explicit ingress or durable notification contract.

<a name="source-doc-idle-agent-timers--lifecycle-and-failure-behavior"></a>

#### Lifecycle and failure behavior

Notifications coalesce for up to the configured heartbeat interval, normally
30 seconds; already-known deadlines can run sooner. Failed reconciliation keeps
bounded retries through the shared coordinator. Intent uncertainty is resolved
by the shared transaction protocol, never by assuming an empty query means a
write cannot commit later.

Idle and maintenance drains pause timer work. The worker retains its request
without passive database polling, then retries in memory until admission resumes.
The timer scan checks cancellation/admission between agents. A skipped candidate
keeps its unclaimed deadline; shutdown stops local scheduling, and restart
reconstructs deadlines from the database. This uses the shared `registerDeadlineWork`
generation protocol rather than a timer-specific recovery loop.

<a name="source-doc-idle-agent-timers--verification-and-limits"></a>

#### Verification and limits

`agent-timer-deadlines.test.ts` exercises real PostgreSQL producers, the queue's
deadline policy and CAS, and the delivery coordinator. It measures no SQL after
settlement for empty, disabled, completed-history, capped, and disarmed states;
first-work reactivation; outer commit and rollback; restart; failed reads;
concurrent claims; both drain modes; and interruption between due agents.
Native reconstruction and external conversation suites separately verify outer
transaction visibility and timer notification at their realistic boundaries.
The timer scheduling fixture substitutes adapter enqueue, so these tests do not
prove provider execution or replace existing queue/admission regressions.

Worker quiet is not host sleep qualification. The Cloud alarm protocol still
covers only its explicitly supported durable schedules. Legacy agent timers
remain blocked by the existing sleep-safety proof; this change neither exports
them as Cloud alarms nor relaxes that proof. Deployed database suspension,
host suspension, and wake correctness require separate qualification.

<a name="source-doc-idle-agent-timers--october-29-master-reconciliation-and-current-acceptance"></a>

#### October 29 master reconciliation and current acceptance

The existing agent-timer slice was reconciled with the qualified issue-monitor
parent using normal merges. Four conflicts needed explicit composition. Startup
keeps both task-drain expiry registration and the timer worker's fresh drain read;
scheduled work keeps the new timer deadline owner; a comment-only conflict has
no runtime effect. The shared deadline helper retains the parent's explicit
continuation interval alongside the new per-worker minimum scan spacing. All
other paths match the automatic merge, and packages remain byte-identical to the
qualified profile-80 parent tree.

Source `32db86c1974dcbf794f01a8c5e42024e2ad071fc` passed **1,710 cases in 49
complete files**, without skips, in 653.08 seconds. This includes the 35 previously
qualified monitor/deadline-consumer files plus real timer policy, CAS and producer
coverage, stale-queue invalidation, native workspace reconstruction, Slack
conversation lifecycle, skill/settings/configuration producers, claim isolation,
five agent-lifecycle module suites, and the new deadline composition regression.
Database build, production server typechecking/build, module boundaries, migration
order and Runner profile identity pass. Twenty-nine fresh PostgreSQL 17 schemas
plus per-file fixtures applied all 412 journal entries through index 413. Every
selected source hash and temporary fixture import was restored exactly.

Four new deadline cases check future and overdue work with and without an explicit
minimum spacing, no dispatch before the selected time, and complete disarming
after settlement. A controlled mutation discarded only the inherited continuation
option while retaining timer spacing: the regression failed. Restoring the
composed source made all four cases pass with the same assertions and timers.
This guards against fixing the timer floor by restoring a 30-second delay for
other workers that deliberately use shorter bounded continuations.

The final monitor-parent publication changed only its audit. All production trees
and 49 selected test hashes remain identical to this accepted source. Final
publication must also adopt the actual merged prerequisite and receive fresh
exact-head CI, security and reviews. No full local repository-suite, live provider,
external alarm delivery, measured instance/database suspension or fleet-cost claim
is made. Existing Cloud alarm coverage and timer sleep-safety gates remain intact.

---

<a name="source-doc-idle-approval-queue-seeding"></a>

## Approval queue seeding without retention polling

来源 `doc/idle-approval-queue-seeding.md`

<a name="source-doc-idle-approval-queue-seeding--approval-queue-seeding-without-retention-polling"></a>

### Approval queue seeding without retention polling

<a name="source-doc-idle-approval-queue-seeding--obligation-and-stack-dependency"></a>

#### Obligation and stack dependency

The attention maintenance scan does two different jobs: retention and automatic
queue membership. Its call to `materializeSeededQueues` adds pending approvals to
the PR queue when the first linked issue has a pull-request work product. Queue
API readers use saved membership; they do not first build the attention feed.
Removing approvals from maintenance therefore lost automatic queue population.
A real PostgreSQL regression reproduced an empty queue with a pending linked
approval and PR work product, without an attention reader.

This slice owns automatic PR-queue membership for approvals. It depends on the
approval producer boundaries introduced in #17497 and is required with that
retention migration before treating the combined behavior as complete. Join
requests have no issue association or matching seed rule. Other attention-source
seed discovery remains in the existing feed scan and must migrate with an
explicit owner before those sources leave that scan.

<a name="source-doc-idle-approval-queue-seeding--source-of-truth-and-ownership"></a>

#### Source of truth and ownership

Existing approvals, issue approvals, issue work products, queues, and queue items
are the only durable state. No new table, outbox, external API, or provider branch
is introduced. `approvalQueueSeedingService` selects missing memberships for:

- A pending approval in an active company.
- Its first linked issue, ordered by issue ID, in the same company and eligible
  under the attention feed's execution-issue visibility predicate.
- A pull-request work product belonging to that issue and company.
- A missing PR queue or an enabled seed rule without this approval's membership.

Disabled rules, nonmatching approvals, completed approvals, and existing seeded
history are passive. A pending approval itself prevents its linked Slack/Speko
conversation from projecting as idle, so this source does not depend on every
other conversation-state producer. Hidden/harness/conversation-container issue
changes retain their explicit signals.

The queue service owns seed matching, creation, membership uniqueness, and audit
writes. The feed and worker use the same writer through a small normalized source
contract. The candidate lookup and writer share the pull-request product SQL
predicate, so the matching policy has one owner. A worker does not construct a presentation-layer AttentionItem. Queue
reads keep their existing source authorization checks. A queue-rule update and
seeding serialize on the existing queue row. Existing memberships are not pruned
when an approval resolves. This preserves current behavior; pruning is a separate
change, including the proposal in #13364.

<a name="source-doc-idle-approval-queue-seeding--producer-audit"></a>

#### Producer audit

| Producer | Commit boundary and effect |
| --- | --- |
| Approval create, cancel, revision, resubmit, resolve | `writeApprovalChange` notifies retention and company-scoped queue seeding before writes in the owning transaction. Approve/reject/cancel retain their explicit tool-review notification; ordinary mutations do not wake those queues. |
| Shared approval records, budget approvals, formal tool approvals | The same approval notification covers their existing transactions. |
| Issue approval link, unlink, link-many, tool-created links | Existing approval transaction helper. Link removal can expose a different first issue. |
| Issue visibility changes and issue deletion | Existing approval notification before the update or cascading delete. Routine failure cleanup retains this signal. |
| Company activation, pause, archive, deletion and budget pause/resume | Existing company notification wakes both approval consumers. |
| Work-product create, type/issue update, import batch, delete | The owning work-product transaction notifies seeding when a pull-request row is involved. |
| PR queue creation, rule update and manual approval membership removal | The queue mutation transaction notifies seeding. An enabled rule can re-add a still-matching manually removed item, as the old scan did. |

Other direct work-product writes only create artifacts or update title, metadata,
or trust. They cannot create a pull-request match. Supported writes use these
in-process service boundaries. Independent SQL writers and multiple server
replicas are not covered by local transaction signals.

Retention-only keep/archive/revive changes do not create queue projection debt.
The old seed writer ran before retention filtering, so archived or kept approvals
still follow the same seeding rule. User-specific dismissals do not filter the
unscoped maintenance feed. No new deadline is inferred from those display states.

<a name="source-doc-idle-approval-queue-seeding--worker-lifecycle"></a>

#### Worker lifecycle

Startup reconstructs missing memberships across the instance. Each later committed
producer carries its company ID and wakes only that company's reconciliation.
Pending scopes coalesce in memory; one company's ordinary mutations cannot restart
a global scan. Scope rotation prevents one failing company from starving another. Each sweep processes at most 100 approvals, with an ID cursor and a fixed upper ID per scan cycle. The cursor advances past
failures and finishes that finite cycle before revisiting them; new arrivals cannot
extend it indefinitely. Each row is rechecked under
an approval lock before the queue writer runs. One bad row cannot permanently
hide later candidates. Atomic existing membership uniqueness prevents duplicate
rows and duplicate insertion audit events.

After a sweep, another lookup decides whether actual projection debt remains.
Unprocessed pages and newer committed signals retain a one-second continuation.
Failed scopes back off exponentially from one second to one minute. A successful
nonempty batch resets consecutive failures; an empty cursor rollover while debt
remains preserves outage backoff. New signals
do not reset a failing scope's backoff; other companies can proceed independently.
The next retry is registered with the shared scheduler, with no SQL during the
wait. A failed scope remains tracked until its owed memberships are reconciled. The generation check follows the final awaited lookup, so a commit arriving
during an empty read cannot be erased. Once reconciled, there is no deadline and
no recurring worker SQL. The shared coordinator preserves requested work during
drain. Passive pending checks inspect memory only; startup reconstructs from rows. Shutdown aborts between rows
and waits for an admitted transaction; unprocessed rows remain recoverable.
Registration follows the existing heartbeat-maintenance enablement switch.

This slice does not extend Cloud alarm coverage or loosen host sleep admission.
It proves a worker's quiet/reactivation behavior, not deployed host or database
suspension. The remaining attention maintenance interval is still present for
other source owners.

<a name="source-doc-idle-approval-queue-seeding--verification"></a>

#### Verification

- Before the fix, the PostgreSQL regression found no PR queue after the normal
  maintenance path excluded approvals. After the fix, the queue API finds it
  without a full attention read.
- Twenty-one real-database worker tests cover empty-to-active-to-quiet behavior,
  startup and completed history, actual approval/link/work-product producers,
  batch import, first-link selection, company isolation, hidden targets, queue
  rule enablement, company activation, resubmission, outer commit and rollback,
  first write during drain, database failure through drain, multiple pages,
  failed-page progress and retry, concurrent resolution, archived/kept history, shutdown/restart, and an admitted transaction at shutdown.
- 115 existing tests pass across queue routes, attention, approval retention,
  approval service, work products, and startup wiring. The shared writer still
  passes existing plan/question/PR seed tests and authorization tests.
- Workspace typechecks and the production build pass. Fresh PR checks are
  tracked in the PR and must pass before readiness is claimed.
- The actual pending lookup on 40,000 completed approvals plus one pending PR
  approval uses the existing partial pending-retention index. The probe runs in
  a rolled-back transaction; execution took 0.094 ms on this local fixture. No new index or migration is needed for this case.

The first expanded test run caught two fixture errors: a hand-inserted queue
omitted required creator attribution, and a failure test expected no idle hold
while committed projection work was still unresolved. The corrected test waits
for the active attempt to finish and checks passive SQL directly while preserving
that required hold. Neither required weakening the worker's recovery contract.

Review found a queue/item lock inversion between seeded insertion and manual
membership changes. A two-connection PostgreSQL regression reproduced `deadlock
detected`. Manual add/remove now lock the queue before touching its items, matching
the seed writer. The regression and the existing queue route suite pass (27 cases).
Server typecheck and build pass after the repair. Fresh-head CI/review is required.

Security review found that normal producer wakes could restart a cross-company
scan. The regression reproduced another company's queue being populated by an
unrelated company write. Producers now include company hints, including batch
imports and nested transactions. A separate controlled PostgreSQL test holds the
final empty read while a real producer commits and verifies the retained wake.

After company scoping, all 169 selected cases pass across approval queue seeding,
approval retention, queue routes, approval services, work products, and issue
comment routes. Server typechecking passes. The preceding run suffered timeouts
and a consequent cleanup foreign-key error; it is not counted as passing. The
route suite separately exposed cold imports inside timed tests. Moving those
imports to suite loading preserves assertions and prevents timed-out requests
from leaking into later mock state. The watchdog fixture collision from CI uses
monotonic identifiers instead; its 19 real-PostgreSQL cases pass.

The next CI run passed the security gate and the two originally failing shards.
Its remaining server shard caught a historical cleanup test checking 33 provider
inspections after only 32 had completed. The test advanced fake time before the
previous asynchronous page had necessarily published its next deadline. It now
waits for all 33 inspections, then retains the zero-further-work assertions. All
14 environment cleanup cases pass on real PostgreSQL; production code is unchanged.


Further review reproduced 120 failed transactions in two simulated minutes for a
persistently failing projection. Per-scope backoff now bounds that test to at most
eight attempts, even with new signals every second. Removing the fault recovers
the membership. A real coordinator/producer case proves thirty seconds without
SQL during backoff, another company's successful queue seeding during that wait,
and eventual recovery without losing the original work. All 25 worker cases pass.
The first consumer command omitted the external DB setting for queue routes and
skipped those six cases; the corrected command executes and passes all six.
The shared PR predicate is exercised by both those writer tests and worker tests.
Server typecheck and build pass; fresh remote review/checks remain required.

The final startup, approval-retention, and attention consumer run passes all 93
cases. With the 25 worker and six queue cases, 124 affected tests pass.


<a name="source-doc-idle-approval-queue-seeding--current-retention-parent-integration"></a>

#### Current retention-parent integration

The seeding worker reuses `firstApprovalIssueId` from the approval-visibility
owner rather than retaining its own first-link SQL. Company IDs are part of the
approval notification contract because projection reconciliation is scoped.
Generic approval writes notify retention and seeding only; the existing terminal
approve/reject/cancel owners alone notify tool-review consumers. Current precise
issue-deletion target notifications, unseen retention controls, finite retention
cycles and the real source-row lock regressions are preserved.

All 522 cases in fifteen complete suites pass at `4e725e2055`, with server
typecheck and production build. This includes seeding, queue routes, work products,
issue comments, both retention workers, approvals, attention, retention controls,
budgets, tool gateway, startup, scoped deadlines, environment cleanup and task
watchdogs. Four new disposable fixtures were cloned from the already migrated
parent fixture; this is not a fresh-empty-schema claim. The other suites used
separate existing disposable databases. No database was shared with another
concurrent local test run. The subsequent parent merge changes only two documents;
all tested runtime and acceptance sources remain byte-identical.

The first integration typecheck caught two incorrect gateway company references.
They now use the existing session company, and typecheck plus the complete gateway
suite pass. Earlier deadlock, cross-company wake, backoff, skipped-fixture and
teardown failures remain in the historical sections above. The parent's attention
cleanup timeout and expiry-test CI assertion are recorded in its document; this
larger current run passes without changing their assertions or timeouts. Fresh
exact-head reviews and CI remain required before this dependent PR can merge.


<a name="source-doc-idle-approval-queue-seeding--final-master-and-review-repairs"></a>

#### Final master and review repairs

Join retention merged as `8406047b4e`. The normal master reconciliation first
proved that landed tree equals the existing parent. Conflict resolution preserved
the complete tested seeding tree; it also removed a duplicate helper introduced
by automatic merge. The PR again differs from master in only its original 25
seeding paths. Database schema and migration metadata are identical to master.

Three retry regressions failed before repair: ongoing arrivals skipped a recovered
membership, a partial successful batch retained the old sixty-second failure
penalty, and resetting that counter on an empty cursor rollover weakened outage
backoff. The worker now fixes the upper ID per cycle and resets consecutive
failures only on real successful progress or complete reconciliation. Exact
one-second recovery and two-second consecutive-failure assertions pass; repeated
signals still cannot reset a failing scope's delay. No new table or retry wrapper
is introduced.

The external seeding, queue-route and watchdog fixtures now apply pending
migrations before creating their client. Each of three empty-database regressions
failed with missing tables before this setup repair. All 55 cases then passed on
a second set of genuinely empty databases, with the suites applying their own
migrations. The final additional rollover guard brings the three complete suites
to 56 passing cases (28 seeding, 6 queue-route, 22 watchdog), using those now
migrated fixtures. Server types/build pass at `7948136ef8`. The earlier 522-case
integration run remains evidence for its stated revision and unchanged consumers;
it is not relabeled as a current full-suite run.

The first expanded fresh run passed 54 cases and failed the new backoff test's
cleanup expectation: after an entirely failed full page, a separate empty pass
ends the cycle before the next pass revisits rows. The corrected fixture permits
that explicit continuation and still checks complete recovery and the exact retry
deadline. Earlier failures remain recorded. Fresh final-head CI and reviews are
required before merge.

---

<a name="source-doc-idle-approval-retention"></a>

## Approval retention without idle polling

来源 `doc/idle-approval-retention.md`

<a name="source-doc-idle-approval-retention--approval-retention-without-idle-polling"></a>

### Approval retention without idle polling

This slice removes approval retention from the recurring attention-feed sweep.
It does not migrate the other attention source kinds or establish host sleep.

<a name="source-doc-idle-approval-retention--obligation-and-owner"></a>

#### Obligation and owner

A pending approval in an active company is eligible for automatic archiving
90 days after its last approval activity, unless kept or already archived.
This is a presentation/attention archive: it does not approve, reject, cancel,
or delete the approval. The deadline and policy are unchanged.

Approval rows are the source of truth, including those never viewed in the
attention UI. Scheduling only existing `decision_retention` rows would miss
unseen approvals because the old feed reader materializes those rows lazily.
`approval-retention.ts` discovers eligible approvals directly and registers
the earliest actual deadline with the existing delivery coordinator.

The query retains the attention feed's first-linked-issue rule and consumes
`executionIssueCondition` from the issue visibility owner. Hidden, harness and
agent-conversation tasks remain excluded. A waiting external conversation with
a linked pending approval is active under that same shared visibility policy;
its chat state alone cannot hide this approval. Tests exercise the Slack case.

Each pass visits at most 100 candidates in activity/id order. The cursor keeps
the database timestamp as text so sub-millisecond precision cannot repeat a
failed page. A failed row does
not prevent later pages from progressing. The failed durable record remains
eligible for recovery. Each candidate is re-read and locked before archiving,
so a resubmission committed while the worker waited cannot archive the new
activity using an old selection. Existing retention version, keep and archive
compare-and-set checks remain authoritative. This does not add cross-table
serializability for concurrent link/visibility/company policy changes.

<a name="source-doc-idle-approval-retention--producer-coverage"></a>

#### Producer coverage

| Supported producer | Notification boundary |
| --- | --- |
| Approval create, cancel, revision, resubmit | SQL write transaction in approval records |
| Approval resolution, including hire lifecycle | SQL write, retaining the caller's outer transaction |
| Hard budget approval and budget resolution | Existing accounting transaction |
| Formal tool approval and issue link | SQL write transaction; provider work is outside it |
| Link, unlink and bulk link | Issue approval write transaction |
| Issue visibility changes and deletion | Existing issue mutation transaction |
| Routine creation rollback cleanup | Existing transaction before cascading issue deletion |
| Company activation, pause, archive and deletion | Existing company/accounting transaction |
| Keep, manual archive, revive and accepted archive manifest | Existing retention mutation transaction |
| Retention materialization or source activity change | Signal only when inserting or changing actual state |

Approval comments do not change approval activity under the existing policy.
Company portability imports do not write approvals; restored durable records
are reconstructed at startup. Signals belong to the application DB owner and
its dedicated child pools. Independent SQL writers or another active process
need explicit integration; this change does not claim to observe them.

<a name="source-doc-idle-approval-retention--shared-contracts-and-lifecycle"></a>

#### Shared contracts and lifecycle

The main maintenance feed excludes the approval source before collecting it.
Public attention reads keep their existing default behavior. Other attention
sources remain in the aggregate sweep until separately migrated.

The retention service accepts the source fields it actually uses rather than
requiring fabricated full UI attention items. Its existing versioned state,
audit writes, authorization and archive-notification outbox are reused. No new
queue table is introduced. Transaction-aware notifications retain intent until
the outer transaction settles, including nested writes and rollback.

The deadline worker uses the shared scheduler's generation and drain behavior.
Startup reconstructs pending work; idle drain retains requests without passive
SQL; resume reconciles them. Failed work retains a 30-second recovery spacing.
No eligible approval means no recurring deadline or query. Completed history,
kept/archived approvals, and inactive companies are quiet until a supported
mutation changes eligibility. Shutdown joins admitted work and stops between
candidates. Notification delivery remains owned by the separate archive worker.

A pending-only `(updated_at, id)` index bounds deadline lookup independently of
resolved approval history. The migration uses concurrent, idempotent creation
and the existing migration runner's nontransactional execution list.

<a name="source-doc-idle-approval-retention--verification-and-limits"></a>

#### Verification and limits

Real-Postgres lifecycle tests cover unseen sources, future deadlines, retained
history, keep/unkeep, archive/revive, revision/resubmission, company activity,
linked issue visibility/deletion/order, normal versus maintenance attention
reads, nested commits/rollback, startup and first-write drain, failed database
writes through drain, bounded progress past failure, shutdown, and a concurrent
resubmission. The waiting-Slack case also checks durable notification creation.

Existing approval, attention, retention, budget, tool-gateway and startup suites
are relevant consumers. Track final results and any failures in the PR and the
[stack ledger](plans/2026-10-24-recurring-server-sleep-stack.md).

The Cloud sleep guards are unchanged. An in-process deadline cannot wake stopped
compute, and this approval deadline has not been added to Cloud's durable wake
contract. This proves only the named worker's quiet/reactivation behavior.


<a name="source-doc-idle-approval-retention--initial-review-repair-verification"></a>

#### Initial review repair verification

The feed and retention worker now share `approval-visibility.ts` for the first
linked issue and its execution visibility. The feed still applies actor-specific
read access before including a linked approval. Both link orders are covered:
hidden first/visible later stays excluded; visible first/hidden later stays
eligible. The worker's current-state recheck remains under the approval row lock.

Manual keep, archive and revive materialize an unseen approval on demand inside
the existing retention write transaction. They lock the company-scoped approval
row in the same order as automatic archival, read its real activity timestamp,
and use the existing versioned `syncItems` operation. Missing or unauthorized
sources retain their existing rejection; other source kinds are unchanged. This
adds no eager startup materialization or recurring scan.

Four real regressions failed before repair: unseen young keep/archive/revive
returned 404, and the atomic materialization test could not reach the keep write.
All pass after repair. A failing keep update rolls back the inserted retention
row and emits no audit; the next successful keep persists exactly one audit.
All 26 lifecycle cases pass, including the existing timestamp-precision failure
rotation. The complete eight-suite consumer selection passes 311 cases at
`063b61584d`: approval worker/service, attention, retention, budget, tool gateway,
startup and scoped deadlines. Server typecheck and production build pass.

Normal parent reconciliation preserves every historical parent SQL file and all
390 parent journal entries. The approval index is regenerated through the normal
workflow as concurrent/idempotent `0392_small_frightful_four.sql`; five generated
snapshots remain (0388–0392). Schema drift, safety/numbering and actual fresh
migration apply/replay on five isolated PostgreSQL databases pass. Earlier
transaction-stub, budget-import, query-probe and CI failures remain recorded in
the stack ledger. Fresh current-head CI and both reviews are required.


<a name="source-doc-idle-approval-retention--wake-amplification-repair"></a>

#### Wake amplification repair

Ordinary creation, links, revision requests and resubmission signal retention
only. Tool-review queues are notified by the actual terminal transition owners:
approve/reject in approval resolution, and cancel in the approval service. These
are the same terminal transitions that notified tool reviews before this PR.
Cancellation must remain a producer because it settles parked tool actions as
unavailable. No extra wrapper or scope argument is threaded through those calls.

The aggregate retention worker now coalesces sequential notifications for thirty
seconds after a successful reconciliation. This is a single instance-wide read
budget, stricter than granting each company an independent thirty-second budget,
and matches the former default maintenance cadence. Known business deadlines
still preempt the coalescing window. The window schedules no work on its own;
without a notification or saved deadline the worker remains quiet. Newly changed
eligibility can wait up to that window, as under the old default maintenance.

Three new real regressions failed before repair: approve and reject cases
observed unwanted tool-review signals from ordinary mutations, and four
sequential tenant writes caused eight global reads rather than one two-read
reconciliation. Terminal approve/reject/cancel signals are now tested explicitly.
With another company's pending approval present, sequential writes cause no extra
SQL within the window and one reconciliation when the window ends.

The first coalescing fixture incorrectly expected the pending-work hold to clear
before the requested reconciliation; it now lets the deferred wake remain owed
and measures SQL directly. The first broad repair passed 313 cases and failed
the existing parked-review cancellation case. Restoring the original cancel
producer fixed that regression without weakening its outcome assertion. All
315 cases in eight full suites now pass at `dd844f4e8c`, including 30 approval
worker cases; server types/build pass. The earlier security check at `5991f257bb`
was action-required and Greptile reported service error reference
`8fb1835c-e564-476b-b802-d5be164ea915`. Neither is claimed as passing; the repaired
head requires fresh security, CI and both bot reviews.

---

<a name="source-doc-idle-approved-tool-recovery"></a>

## Approved tool-action recovery

来源 `doc/idle-approved-tool-recovery.md`

<a name="source-doc-idle-approved-tool-recovery--approved-tool-action-recovery"></a>

### Approved tool-action recovery

Approved tool actions recover at startup and after committed review changes.
The aggregate maintenance tick no longer scans approved requests. The existing
request and invocation rows remain authoritative; this change adds no queue table.

<a name="source-doc-idle-approved-tool-recovery--work-and-quiet-states"></a>

#### Work and quiet states

The gateway owns the approved-work predicate. A signed agent action with
`executionOnApprove: true` owes execution through the normal approval path.
A legacy signed action without that flag remains deliberately inert. A Test-tab
approval can owe execution even when no agent run exists. Recovery uses the saved
origin and current authorization/target checks; the scheduler sees only whether
another attempt is needed.

Startup discovers companies with saved approved requests. Committed review
signals carry the affected company ID; subsequent discovery and recovery reads
filter by that company. The shared scoped worker coalesces changes and dispatches
one company per pass with a one-second minimum spacing. A company writing reviews
does not scan or lock another company's approved backlog.

Recovery pages that company's approved requests in ID order using a partial index. It does not
let a full batch of unavailable approvals starve later work. A failed read or
unresolved executable approval retains a 30-second retry. New writes preserve
that company's retry deadline, while other companies can run independently.
A company pass still drains all its pages; this change does not cap provider
calls within that pass or alter the provider's existing execution timeout. Once a pass leaves no
such obligation, there is no recurring approved-recovery query. An empty system,
configured idle tools, completed history, and deliberately inert approvals are
quiet after reconciliation.

<a name="source-doc-idle-approved-tool-recovery--producer-and-transaction-ownership"></a>

#### Producer and transaction ownership

The existing tool-review notification boundary now signals both pending expiry
and approved recovery. This covers human review transactions, gateway approval
and accepted-interaction inference, administrative interaction resolution, review
queue invalidation, and the gateway's approval claims and managed-argument
invalidation. The notification is awaited before SQL in the existing transaction;
caller-owned outer transactions retain commit/rollback ownership.

A pending-only change can cause one empty company-scoped discovery read. It does not
create a periodic scan. No per-route recovery bookkeeping or database listener
is added. Signals use the existing database owner's single-active-writer model.
Independent SQL writers or another process need a separate notification contract.

<a name="source-doc-idle-approved-tool-recovery--single-execution-and-outcome-ownership"></a>

#### Single execution and outcome ownership

Agent actions retain their existing approved-to-executing claim. Test-tab
foreground approval and recovery now share an equivalent claim before provider
dispatch. The invocation then starts only if the request still holds that claim.
Provider calls and target discovery remain outside SQL transactions. Current rate-policy admission and its receipt commit together in a short database transaction.

The Test-tab invocation outcome and terminal request status commit together.
Claim timestamps fence late settlement. A later audit failure cannot overwrite
an already committed outcome. Recovery repairs legacy approved Test-tab requests
from a saved terminal invocation without decoding old arguments or calling the
provider. A legacy executing invocation moves to the existing interrupted-work
path; it is not dispatched again.

If the provider may have run but its result cannot be persisted, the executing
claim remains authoritative. The existing stale-execution recovery quarantines
unknown outcomes. This slice does not promise exactly-once external effects or
replay an uncertain provider call.

<a name="source-doc-idle-approved-tool-recovery--lifecycle-and-remaining-duties"></a>

#### Lifecycle and remaining duties

The shared deadline worker coalesces notifications, preserves changes during a
pass, and retains skipped work across idle drain/resume. Startup reconstructs
saved approvals. Company deletion invalidates cached recovery and retries through
the same transactional notification boundary. Shutdown stops its coordinator registration. With heartbeat
scheduling disabled, startup keeps the existing one-off recovery behavior.

Pending expiry is owned by the preceding slice. Interrupted execution and
interaction projection repair remain in the old sweep until their own migrations.
The public combined sweep retains all duties for manual/recovery callers.
No Cloud eligibility or external-wake proof changes here; worker quiet does not
establish deployed database or host suspension.

<a name="source-doc-idle-approved-tool-recovery--verification"></a>

#### Verification

Real PostgreSQL service/startup tests cover producer commit and rollback,
startup reconstruction, empty/configured/history quiet states, concrete retries,
first-write drain/resume, legacy inert approvals, and multi-page recovery.
Controlled Test-tab provider tests cover both foreground/recovery race winners,
completed legacy outcomes, interrupted legacy calls, target changes, and a failed
atomic outcome write followed by quarantine without another provider call.

The service/startup selection passes 123 tests. The existing gateway acceptance
suite passes 92 tests. The strengthened paging and outcome-failure cases pass
again after their final edits. Workspace typecheck and build pass. Full CI and
review remain separate PR gates; no real external provider was invoked by these
fixtures.

Review found that a one-shot success-write failure could fall into the provider
error handler and save a false failure on its second attempt. The added sequence-
based PostgreSQL fault reproduces that bug before the fix. Provider execution,
pre-dispatch validation, and outcome persistence now have separate error
boundaries. Both persistent and one-shot result-write failures retain the claim
for quarantine without repeating the call. The complete 123-test selection and
92 gateway acceptance cases pass after the repair, as do typecheck and build.

The existing tool-access service regression now expects a completed Test-tab
request to be executed and verifies exactly one provider call before asking for
a new approval. Its full 469-test suite passes. The initial local command skipped
its database cases; the suite now honors its supplied disposable database through
the standard test-database guard independently of embedded Postgres support.

Company-scoping regression: a real signed/reviewed action in company A previously
caused an unfiltered approved-request SELECT over company B's inert legacy action.
The captured-SQL test fails before this repair and passes with scoped reads. Added
lifecycle cases check retry preservation across committed writes, independent
company progress, and disarming after the real company-deletion producer. These
checks supplement the earlier execution, transaction, and paging evidence above.

After company scoping, the complete gateway-service and startup selection passes
149 tests against a disposable PostgreSQL database, and server typecheck passes.
Stack integration, workspace checks, and fresh remote CI remain separate gates.

<a name="source-doc-idle-approved-tool-recovery--preparation-failures-retain-an-approved-test-tab-action"></a>

#### Preparation failures retain an approved Test-tab action

A real PostgreSQL policy-read timeout reproduced a permanent-failure bug after
claiming a Test-tab action: the provider had never been called, but both request
and invocation were saved as failed, so approved recovery could not retry them.

The preparation boundary now distinguishes explicit validation/access rejections
from unexpected dependency errors and transient HTTP errors. The existing
`tool-approval-execution` owner releases only its exact claim: invocation and request
are locked in the established order, their link/company/claim timestamp must
match, and the invocation must still await approval with no recorded start.
The request returns to `approved` with a transaction-aware notification. Signed
arguments and the human approval remain unchanged; the error propagates so the
existing recovery worker retains its retry obligation.

This boundary ends before `runTestToolInvocation`. Provider dispatch and outcome
persistence keep their existing conservative no-replay behavior. A changed claim,
started invocation or prior-dispatch evidence cannot be released by this path.
If the requeue transaction itself fails, the error propagates and no terminal
failure is fabricated; existing interrupted-execution reconciliation remains the
fallback. This change does not infer replay safety from a failed requeue.

Before the fix, both foreground and recovery timeout regressions failed. They
now observe the committed claim under a real PostgreSQL table lock, wait for
`55P03`, verify unchanged approval and no provider call, then prove automatic
recovery invokes the provider once and becomes quiet. Additional real-row cases
cover changed ownership, mismatched invocation, a started call, prior-dispatch
history, and outer-transaction rollback. A released claim cannot start execution.
All 117 gateway-service cases pass on the owning slice, including existing target
invalidation, provider-outcome persistence failures and unknown-outcome no-replay
cases. Integrated consumer checks, workspace verification and remote PR gates
must still be recorded after propagation.


<a name="source-doc-idle-approved-tool-recovery--agent-origin-preparation-and-dispatch-ownership"></a>

#### Agent-origin preparation and dispatch ownership

Agent-origin approvals use the same pre-dispatch retry contract as Test-tab
approvals. Previously, a policy or identity dependency failure after claiming an
approved action permanently failed it; earlier issue/signing failures could
leave the claim executing. Preparation now has one owning error boundary around
issue, signature, identity, target, policy, managed-argument, and content checks.
Validation and nontransient access rejections retain their terminal handling.
Unexpected dependency failures and transient HTTP errors release only the exact,
still-undispatched claim to the existing approved queue and publish its existing
transactional work signal. No table, maintenance scan, or retry wrapper per
producer is added.

`tool-approval-execution.ts` owns the shared claim token, release, and dispatch
transition. Its Test-tab claim/outcome functions remain specific to that consumer.
Both origins use the same invocation-then-request locks and verify invocation,
company, request linkage, claim timestamp, awaiting-approval state, and absence
of an earlier start before dispatch. An agent that loses its claim during
preparation cannot call the provider or overwrite its successor. The Test-tab
unapproved direct-call path retains its original behavior.

Only preparation is retryable here. Recording the invocation start, provider
execution, and outcome persistence remain outside that catch. A provider error,
unknown outcome, or failed durable release does not establish replay safety.
Existing interruption handling remains the conservative fallback. Closed-issue
expiry, signature/target invalidation, identity authority, and policy rejection
remain enforced, including the final issue check before recording dispatch.

Real PostgreSQL lock-timeout cases cover foreground approval and recovery:
observe the committed executing claim, block the policy read, then require the
same signed request to remain approved with no invocation start and zero provider
calls. Recovery after releasing the table lock executes once and becomes quiet.
A separate contention case replaces the claim while preparation is blocked and
proves the old owner cannot dispatch; the surviving approval later executes once.
A provider-error case proves that an already-started call is not requeued as a
preparation failure. The existing Test-tab timeout and ownership cases exercise
the other consumer of the shared boundary.


<a name="source-doc-idle-approved-tool-recovery--new-or-edited-rate-rules-during-approval"></a>

#### New or edited rate rules during approval

A reviewed invocation already has durable `consumedRateAdmissions` in its policy
explanation. The original read-only recheck retained unchanged rules correctly,
but new or edited rules only inspected their counters. Two approved actions could
therefore both execute against one available slot. The real recovery regression
failed for both a newly added limit and an increased limit before this repair.

The policy service now owns `admitInvocation`: lock the company-scoped invocation,
validate its exact actor/task/tool/argument binding, recheck current policy, spend
only admissions not already recorded for that policy generation, and save the
receipt atomically. The gateway supplies its execution claim; that claim is locked
and checked by ID, invocation, company, executing status and timestamp. This also
supports historical approved requests whose invocation still says pending, without
accepting a stale claimant. Existing claim/start/settlement owners still control
provider execution. No queue table, periodic query, or per-route wrapper is added.

Counter updates preserve the number of already spent slots when the limit changes.
A rejection by a later policy or failure to save the receipt rolls back new charges.
A retry of a committed admission retains the saved receipt, including concurrent
rechecks. Read-only approval preflight and browser authority probes stay read-only;
trust-rule usage is not counted again during execution revalidation. The policy
service and its metric helper accept only the database capabilities they use, so
transaction clients do not require a cast to a root connection.

The owning gateway and policy suites pass all 181 cases against disposable real
PostgreSQL databases. Coverage includes two competing invocations, concurrent
retries of one invocation, changed limits, failed receipt writes, rejection after
an earlier rate charge, unchanged admissions, historical approvals, scope mismatch,
claim loss, quiet recovery and unknown provider outcomes. Server typechecking
passes after preparing current runner dependencies.

Earlier verification failures remain part of this evidence: the first full run
was stopped because an old claim-loss fixture held the policy table while trying
to revoke the newly locked invocation. It now pauses discovery before admission
and retains the no-provider-dispatch assertion. A new receipt assertion was fixed
to permit the intended additional receipt while preserving original fields. The
next full run exposed an overly strict historical-approval check; exact execution-
claim validation fixed it. Typechecking then exposed root-client-only signatures,
which were narrowed to their actual database capabilities. The final complete
suites and TypeScript check pass; stack integration and current-head CI remain
separate gates. This proves worker and admission behavior, not deployed host sleep.


<a name="source-doc-idle-approved-tool-recovery--managed-argument-expiry-ordering"></a>

#### Managed-argument expiry ordering

Latest-head CI exposed a preparation-order regression in
`tool-gateway.test.ts`: a valid historical Shopify approval whose managed UCP
arguments were obsolete became `failed` instead of `expired`. The new consuming
admission compared the current invocation identity before the existing managed
argument expiry owner ran. It prevented dispatch, but bypassed the correct saved
expiry outcome.

Approved execution now verifies target/signed/managed arguments and content
before consuming admission. Exact claim fencing, fresh policy checks, atomic
rate receipts, and the final issue-open check remain before dispatch. No check
was removed and stale payloads are not permitted to execute.

The existing regression reproduced the CI failure on this owner in
`/tmp/sleep-approved-managed-expiry-red.log`. All 92 gateway acceptance cases
pass after the ordering change (`/tmp/sleep-approved-managed-expiry-full.log`),
including the historical approval's expired request, failed invocation with
`approvalState: expired`, and zero provider requests. Server typecheck passes
in `/tmp/sleep-approved-managed-expiry-types.log`. Latest-head remote CI and
combined-stack acceptance still need their own results.

<a name="source-doc-idle-approved-tool-recovery--delegated-test-tab-admission-after-policy-changes"></a>

#### Delegated Test-tab admission after policy changes

A delegated Test-tab call has an originating agent but no gateway token. The
named-gateway admission path therefore did not evaluate its caller policy. If a
rate rule was added while approval was pending, approval charged only the target.
A shared company/tool bucket then rejected the caller against that same charge;
a caller-specific rule instead allowed execution without recording its charge.

The Test-tab owner now supplies its caller/target policy evaluation to the existing
claim-transaction admission API. Both decisions use the claimed invocation's
receipts. The target can share the caller's charge only when the rule and bucket
match. Both receipts commit together. A denial rolls back new charges and receipts.
Management reauthorization and credential identity checks remain with their owners,
and provider execution stays outside the transaction. This adds no queue or timer.

Three actual HTTP/PostgreSQL cases cover a newly added shared rate rule, separate
caller and target rules, and a target denial after caller admission. The unchanged
implementation failed the first two cases: the shared rule rejected execution,
and separate rules left only one charge. The denial case already passed. After
the repair, all three pass, including duplicate approval, both saved receipts,
one provider execution, and rejection of a subsequent authorized call.

The full connection-management suite passes all 78 cases against a fresh database.
All 92 existing gateway tests and the server production typecheck also pass.
Intermediate fixture failures remain accounted for: the new assertion initially
used a nonexistent counter count field instead of remaining; the subsequent-call
fixture first reused an ended run and then lacked responsible-user authority.
The final fixture uses a new live run with the original responsible user. A reused
full-suite database also retained a conflicting Slack bot identity; final acceptance
uses a fresh isolated database. These are local checks, not current-head CI or a
host-suspension qualification.


<a name="source-doc-idle-approved-tool-recovery--historical-argument-identity-compatibility-repair"></a>

#### Historical argument identity compatibility repair

Earlier invocations stored the hash of their redacted argument preview. Modern
admission correctly requires the complete request identity, including a keyed hash
for sensitive arguments. The gateway already verified signed historical arguments,
but admission rejected their saved preview hash even with no rate policy. That
permanently failed an otherwise valid approval before the provider call.

Both agent-origin and Test-tab preparation now bind the verified complete identity
for a historical invocation before current policy admission. Signature, reviewed
target and managed-argument checks still run first. The approval execution owner
performs the identity transition in an invocation-then-request lock transaction.
It requires the exact current claim, company and invocation relationship, an
undispatched awaiting-approval invocation, and the expected reviewed/preview hash.
Unrelated saved hashes are not accepted. Modern matching identities do not add
this transaction. Current policies and rate charges still apply afterward.

Four real-PostgreSQL regressions reproduced the defect: valid sensitive historical
arguments, with and without a newly configured rate rule, through each of the two
origins. Four controls keep invalid signatures and unrelated invocation hashes
rejected without dispatch or identity changes. The provider receives the original
verified arguments exactly once, rather than their redacted preview. A separate
real-transaction case proves a replaced claim cannot change the saved identity.

The first draft fixtures used a nonexistent request-level tool name and then
non-sensitive arguments whose preview and complete hashes were equal. Those
fixture failures are not credited as product regressions. The corrected four
positive cases fail before the repair and all eight parameter cases pass after.
The complete gateway, policy and startup selection passes 230 cases with no skips;
server types pass. The complete assembled-server connection-management suite also
passes all 78 cases, including delegated approval and rate-policy behavior. Fresh
remote CI and reviews remain required after publication.


The repair was then integrated with the master-based parent, including #17918's
tracing changes, at `81231824d773a79fc50c835eccf7d9b3977e79fc`. Server types and the
production server build pass. The gateway, policy, startup and preparation-timing
suites pass all 242 cases. The complete HTTP management suite passes all 78 cases
on a fresh dedicated database, for 320 passing cases across the accepted runs.

The first combined integrated run passed 319 cases and failed the Slack setup
case because its reused HTTP database still held the previous run's bot identity.
The existing ownership guard correctly rejected the duplicate connection. A fresh
dedicated fixture resolved that environment collision; no product behavior or
assertion changed for the rerun. That failed run remains part of the evidence.


<a name="source-doc-idle-approved-tool-recovery--gateway-admission-uses-its-transaction-connection"></a>

#### Gateway admission uses its transaction connection

Review of the master-targeted branch exposed a delegated gateway deadlock: the
admission transaction held the sole pool connection while issuer/token authority
reads used the root client. Foreground approval and approved recovery each failed
the real one-connection regression; a revoked-issuer control already passed.
The admission callback now receives its transaction and passes it through the
existing issuer authority checks. Both connection authorization checks and the
token read use that connection. Ordinary checks retain their root client, and
current authority, claim, company and rate enforcement remain in place.
The three constrained-pool cases pass, as do all 81 HTTP integration cases and
190 gateway, policy, startup and deadline consumer cases. The initial consumer
command selected an incorrect policy filename and omitted the gateway database
override; it was interrupted and is not counted as passing evidence.

<a name="source-doc-idle-approved-tool-recovery--pending-historical-approvals-retain-their-original-admission"></a>

#### Pending historical approvals retain their original admission

A second review finding concerned the normal foreground approval gate, before
execution has claimed and rebound historical arguments. A real PostgreSQL
regression with signed sensitive arguments and an already-consumed limit of one
failed with `rate_limited`; the Test-tab and invalid-signature controls passed.
The gateway now supplies the preview digest only after verifying the signed
payload and matching either supported form of the review's canonical digest. Policy may match that digest
only in a read-only preflight, with every other invocation-context field and
stored rate-rule receipt still checked. The consuming admission continues to
require the complete keyed identity, rebound under the exact execution claim.
New or changed rate rules still apply. Historical recovery, invalid signatures,
foreign invocation hashes, stale claims, and provider argument preservation stay
covered. This adds no schema, recurring query or additional connection.

The preceding CI head also failed E2E shard 3/8. Its failure is retained in the
validation record; local gateway checks do not erase it. Fresh-head CI and both
required automated reviews remain merge gates.

The five full gateway/policy/startup/deadline suites passed 329 cases before the
additional mixed historical identity control. The first combined attempt is
retained: a Test-tab failure-result assertion incorrectly expected a thrown
error, and reusing the earlier HTTP database left formal-approval foreign keys
that prevented gateway acceptance setup. The assertion now checks the existing
failed-result contract, with unchanged no-provider, hash and counter checks;
the complete acceptance rerun used an independently migrated gateway database.
Server production typechecking and build passed. The earlier E2E failure was a
500 during the agent-chat project-plan fixture restoration, with a PostgreSQL
deadlock in cancellation; it remains a fresh-head CI gate.

---

<a name="source-doc-idle-decision-archive-delivery"></a>

## Decision-archive notification delivery

来源 `doc/idle-decision-archive-delivery.md`

<a name="source-doc-idle-decision-archive-delivery--decision-archive-notification-delivery"></a>

### Decision-archive notification delivery

Auto-archive already writes `decision_archive_notification_outbox` in the same
transaction that archives its retention row. The old retention sweep called
notification delivery on every maintenance tick, including an empty outbox.
Delivery is now its own coordinator worker. Retention scanning remains a separate
migration; this PR does not change what is archived or when.

<a name="source-doc-idle-decision-archive-delivery--ownership-and-producer-audit"></a>

#### Ownership and producer audit

`decision-retention.ts` owns eligibility, current-version checks, source authority,
origin resolution, and archive writes. Its sole outbox producer is `autoArchive`.
It now awaits the delivery notification immediately before inserting the outbox
row in the existing transaction. Caller-owned transactions and savepoints retain
outer commit/rollback ownership through the shared database signal mechanism.
Manual archive/revive and reviewed-manifest archive do not create these
notifications today; this change does not add notifications to those actions.

`decision-archive-delivery.ts` owns claim recovery, selection, grouping, delivery,
and settlement. `decisionRetentionService.deliverNotifications` remains a
compatible delegate. Its notification callback and batch type retain their
existing contract. The scheduler only sees the delivery operation and next
work deadline. Claim and acknowledgement writes belong to this worker; they do
not broadcast self-generated wakes. No table is added. A concurrent partial index supports the pending delivery
order on the existing outbox.

The server registers the worker in enabled-heartbeat startup housekeeping and
removes notification delivery from `runRetentionSweep`. Registration scans saved
work before the retention pass can enqueue more. The disabled-heartbeat branch
continues not to dispatch agent notifications. A service without a callback
leaves outbox rows intact and does not attempt notification delivery.

<a name="source-doc-idle-decision-archive-delivery--work-and-deadlines"></a>

#### Work and deadlines

Pending outbox rows are due for delivery. Each pass claims up to 500 rows and
groups them by company and origin agent, preserving company scope and the
existing notification payload. Failed or remaining pending rows retain a
30-second retry. Never-attempted rows sort first, then the oldest attempts, so
one failing batch cannot repeatedly hide later rows.

A delivering row retains its existing five-minute claim deadline. Startup
reconstructs that deadline from `lastAttemptAt`; a legacy missing timestamp is
immediately recoverable. A worker waiting only for a future claim deadline does
not repeatedly query until that deadline. Settlement and failure reset require
the same claim timestamp, so a delayed old result cannot settle or release a
replacement claim. Delivered counts include only rows actually settled.

An empty outbox or retained delivered history has no worker deadline and no
recurring SQL. The coordinator coalesces writes and prevents overlapping passes.
The shared deadline worker preserves first enqueue during drain, changes during
delivery, and failed retries across drain/resume. Coordinator shutdown joins
in-flight work. These guarantees do not replace the durable rows.

<a name="source-doc-idle-decision-archive-delivery--recovery-and-limits"></a>

#### Recovery and limits

A failed enqueue rolls back both the archive mutation and its outbox insertion.
An uncertain transaction retains the shared intent until its outcome is known.
A notification failure returns the same rows to pending. A process stopping
while delivering leaves the claim for deadline recovery on restart.

Delivery remains at least once. A wake accepted before a lost acknowledgement
can be retried. This change does not promise exactly-once agent wakeups or add
new deduplication storage. The five-minute stale threshold is unchanged.

Supported producers share the process-local database signal owner. Independent
SQL or another active server needs a separate wake contract. The existing Cloud
sleep proof still blocks this outbox conservatively; no external-wake coverage
or sleep guard is relaxed. Worker quiet does not prove actual database or host
suspension. Retention scanning and decision continuations remain separate duties.

<a name="source-doc-idle-decision-archive-delivery--verification"></a>

#### Verification

The original migration selection passed 54 tests: 15 real-PostgreSQL retention/delivery cases
and 39 startup cases. Twelve new cases cover configured idle, retained delivered
history, real enqueue, restart, exact stale-claim timing, legacy missing timestamps,
first enqueue during drain, failed-delivery retry through drain, outer commit and
rollback, enqueue failure rollback, writes during delivery, more than 500 rows,
and stale-result fencing. Quiet assertions observe no reads or writes across an
hour of controlled time. Workspace typecheck and build pass.

The first 52-case selection passed. Adding fault/concurrency tests then exposed
two fixture errors: duplicate globally unique issue identifiers across two seeded
companies, and asserting quiet before rollback reconciliation had run. Seeded
identifiers now use their company prefix; quiet checks advance the retained retry
and await authoritative settlement. All 54 cases passed on rerun. No production
hold, recovery deadline, or timeout was weakened. Full repository CI and fresh
review are required before this PR is ready.


<a name="source-doc-idle-decision-archive-delivery--review-repairs-startup-claim-results-and-backlog-selection"></a>

#### Review repairs: startup, claim results and backlog selection

Startup regressions now exercise `startServer` itself. Enabled startup must
register `decisionArchiveDelivery` and invoke the delivery owner; calling the
captured heartbeat interval still performs retention reads without another
notification delivery. Calling the registered worker invokes delivery again.
The disabled-heartbeat case explicitly preserves the existing no-notification
contract. An initial expanded test incorrectly expected that disabled mode to
register the worker and failed; inspection confirmed the documented disabled
contract, so the test now asserts it rather than enabling new background work.

The real stale-claim regression first returned `notifiedAgents: 1` after the
replacement claim prevented any settlement. The counter now increments only
for a group that actually settles rows, while the existing timestamp fence and
at-least-once delivery contract remain intact. Failure reset uses one timestamp
for `lastAttemptAt` and `updatedAt`.

Generated migration `0387_boring_professor_monster.sql` creates a concurrent
partial index on `(last_attempt_at NULLS FIRST, created_at, id)` for pending rows.
The existing top-level migration executor handles concurrent creation and
invalid-index recovery. No history migration or existing journal entry changes;
the generated snapshots retain the five newest versions.

A real migration and query-plan check used a separate database with 50,000
outbox rows, including 30,000 pending. The existing claim-selection query returned
500 rows in both cases. Without the new index PostgreSQL sorted the pending
backlog with a top-N heapsort and touched 944 shared buffers; with the index it
used an index-only scan without sorting and touched 505 buffers. The baseline
index removal was rolled back inside that dedicated database, and the migrated
index was confirmed valid afterwards. These local measurements establish the
access path, not production latency or cost savings.

All 58 cases across real PostgreSQL delivery/retention, startup and the shared
deadline worker pass. Generated snapshot drift, migration numbering/safety,
server types and build pass. The earlier stale-counter failure and invalid
scheduler-disabled expectation are retained above. The existing 500-row batch
limit and thirty-second retry for remaining pending work are unchanged. Fresh
current-head CI, Greptile and Ponytail remain required before merge.

---

<a name="source-doc-idle-decision-continuations"></a>

## Decision continuation delivery while idle

来源 `doc/idle-decision-continuations.md`

<a name="source-doc-idle-decision-continuations--decision-continuation-delivery-while-idle"></a>

### Decision continuation delivery while idle

A terminal decision can owe an agent wake. Its existing row stores that debt:
`continuationPolicy = wake_origin_agent`, `metadata.continuationPending = true`,
and either expired/cancelled status or a decided status with succeeded/partial/
failed execution. Open decisions and running effects are not ready to deliver.
This migration adds no queue table and changes no wake payload.

<a name="source-doc-idle-decision-continuations--ownership-and-producers"></a>

#### Ownership and producers

`decisions.ts` owns decision creation, authorization, signatures, effects, and
state changes. Its ten update sites now use a narrow transaction-aware write
helper before the SQL statement. These cover the running claim; ordinary effect
completion; archive-proposal signature, manifest, and execution failures; archive
success; TTL rejection on use; cancel; direct dismissal; and background expiry.
The helper acquires intent in the existing outer transaction or its savepoint.
It does not include effect execution, provider calls, activity publication, or
agent wake callbacks in a new database transaction.

Creation and bundle creation insert open decisions, so they do not create ready
continuation debt. Acknowledgement only clears debt and belongs to the delivery
owner; it does not signal itself. The production decision services are created
by server startup and routes with the application's DB handle. Independent SQL
writers and additional active processes require a separate notification and
ownership contract. This change does not make wake-producing service methods
safe to call inside an uncommitted caller transaction; only their SQL mutation
boundary has the existing outer-commit guarantee.

`decision-continuations.ts` owns the readiness predicate, delivery, and recovery.
Each worker pass attempts at most 100 candidates. A saved in-memory cursor
advances past failed candidates between passes and wraps after the last page.
Remaining durable work retains another pass. This avoids starving later rows behind a failing first page.
A partial ID index contains ready pending continuations only. The predicate uses
fixed SQL literals so a prepared generic plan can still use that index.

The shared DB package exposes an opaque work-scope identity. Raw DB object
identity is insufficient because dedicated and liveness child pools already
share their owner's signals. The key is shared by those children and nested
transactions; independent roots have different keys. No connection credentials,
private transaction state, or decision policy are exposed. Existing signal
consumers and transactions that do not register work keep their behavior.

<a name="source-doc-idle-decision-continuations--foreground-recovery-and-failure"></a>

#### Foreground, recovery, and failure

Foreground delivery remains immediate. All service instances sharing the DB
owner coalesce a simultaneous wake for the same decision into one promise.
Delivery re-reads durable readiness after claiming that local flight, so a late
foreground call cannot resend a continuation already acknowledged by recovery.
The promise is removed on success or failure. Effect execution and its final
state write also share one local flight per decision. This prevents concurrent
archive callers from turning a successful archive into a stale-manifest failure. This is process-local coalescing,
not a new durable claim or an exactly-once guarantee.

Effect completion requires the row to remain running. A competing completion
cannot restore pending metadata after another caller has completed and delivered
it. Effects retain their own existing durable claims and authorization checks.
The delivery worker never executes effects.

A wake failure leaves pending metadata intact. A failed acknowledgement also
leaves debt, so a later attempt can send the wake again. A crash after accepting
the wake but before acknowledgement retains the existing at-least-once contract.
An uncertain producer transaction remains held until the shared work-signal
protocol establishes settlement; one empty scan cannot clear that uncertainty.

<a name="source-doc-idle-decision-continuations--lifecycle-and-scope"></a>

#### Lifecycle and scope

Startup reconstructs pending delivery. Committed changes wake the worker through
the existing coordinator. Failures or remaining ready debt retain a 30-second
retry. Open/running decisions, no decisions, and delivered history have no
recurring continuation scan or deadline. Changes during a pass retain another
request. Drain/standby defer dispatch without consuming that request; shutdown
waits for the current admitted delivery and stops before starting another.
The shared deadline adapter forwards its existing AbortSignal to task execution;
existing callbacks that do not consume the signal keep their behavior. A future process-local retry is not a Cloud alarm.

Enabled-heartbeat startup registers this worker before the combined decision
sweep. The main tick skips that sweep's independent continuation scan. Its public
API retains combined behavior by default. Expiry or effect recovery can still
deliver their newly produced continuations immediately. Disabled-heartbeat
startup keeps its existing behavior and does not dispatch this new worker.

Decision expiry, invalidated-target scanning, interrupted effect recovery, and
retention remain separate migrations. Existing Cloud safety blockers are not
relaxed. This establishes worker quiet under the named conditions, not deployed
host/database suspension or measured fleet savings.

<a name="source-doc-idle-decision-continuations--verification"></a>

#### Verification

The selected run passes 93 tests: 50 real-PostgreSQL decision cases, 39 startup
cases, and four database work-signal unit cases. Fifteen new continuation cases
cover real decide/cancel/dismiss/expiry producers, running-to-terminal completion,
foreground contention, dedicated child pools, stale caller re-read, restart,
failed acknowledgement, outer rollback/commit, first write during drain, failed
retry through drain, changes during delivery, shutdown, and paging past a failed
candidate. Quiet checks observe no SQL calls across an hour of controlled time.
Nine pre-existing embedded-PostgreSQL signal tests are skipped locally because
the embedded runtime is unavailable; CI must run that supported environment.
Workspace typecheck and build pass. The final literal-predicate adjustment also
passes all 49 decision tests before the additional archive-race regression.

The original continuation index applied and replayed without error. After parent integration it is generated migration `0388_ambitious_micromax.sql`; the fresh apply and replay also pass. A rolled-back synthetic
40,000-row history with one pending continuation uses the partial index under
`force_generic_plan`, reads two shared buffers, and executes in 0.015 ms on the
local PostgreSQL server. This is query evidence, not a production latency claim.

The first test selection had 90 passes and one failure: the injected PostgreSQL
acknowledgement error is wrapped by Drizzle, but the assertion expected its
message at the top level. The assertion now checks the original cause. No
production retry, hold, or timeout was weakened. A recursive unit-fixture type
initially prevented migration generation; an explicit fixture type fixed it.
Full CI and fresh review remain required before PR readiness.


Review found two real regressions. Before repair, a controlled concurrent archive
reported failed after archiving successfully, and shutdown sent a second wake
after stop was requested. Both regressions failed before the fix. Shared local
effect ownership fixes archive completion; bounded passes and abort propagation
fix backlog shutdown. The 93-case selection passes after repair. The paging test
also proves a failed first candidate cannot hide the 101st candidate across
bounded passes. A result-type alias initially made the known decision ID optional;
the alias now matches the existing outcome contract.

The existing tool-review and archive-delivery consumers also pass 124 real-DB
tests after AbortSignal propagation. Together with the decision/startup/signal
selection, 217 selected tests pass; the same nine older embedded-only cases
remain locally skipped. Workspace typecheck passes after the outcome type fix.


<a name="source-doc-idle-decision-continuations--explicit-archive-failure-delivery"></a>

#### Explicit archive-failure delivery

The three archive-proposal failure paths now explicitly set
`continuationPending: true` for `wake_origin_agent`, rather than assuming the
pre-read running row already carries that metadata. The existing running-state
fence remains, so stale settlement cannot re-arm an acknowledged result.
Invalid signatures, manifest mismatches and archive execution failures each
failed a real-PostgreSQL recovery regression before repair. Each now saves the
failed result, wakes once, acknowledges delivery and remains quiet on replay.

Normal parent integration preserves the projection interaction-link index and
archive pending-order index. The unmerged continuation index was regenerated
as 0388 from the parent's generated metadata; every parent journal entry is
unchanged, five snapshots remain, the SQL uses the existing top-level concurrent
executor, and snapshot/schema drift passes. No generated snapshot was hand-edited.

The final affected selection passes 111 cases: 53 decisions, 15 retention/archive,
42 startup and one scoped-deadline case, with all four suites exercised. The
first combined command used the wrong retention DB variable and skipped those
15 cases; the corrected external-PostgreSQL retention run passes all 15. Server
typecheck and build pass. The historical nine embedded-only work-signal skips
above are not reclassified as executed by this selection. Fresh CI and reviews
remain required.


<a name="source-doc-idle-decision-continuations--bounded-notification-driven-recovery"></a>

#### Bounded notification-driven recovery

Security review identified that sequential decision writes could each start an
instance-wide continuation scan. A real-producer regression reproduced six
sweeps for six sequential cancellations. The worker now uses the existing
`notificationCoalesceMs: 30_000` option. The first wake after a quiet window still
reconciles promptly, and subsequent notifications in that window share its end
deadline. Foreground continuation delivery is unchanged and immediate. Recovery
can wait up to thirty seconds, matching the prior maintenance cadence. This
bounds global scan frequency; it does not make queries company-scoped or add a
cross-process notification contract.

The regression verifies one scan during repeated real create/cancel writes,
retention and eventual delivery of a later pending row, and no recurring SQL
after settlement. Its first green attempt wrongly expected zero active work
while the coalesced request was pending. The existing intent hold correctly
remains until reconciliation; the test now checks that hold's actual terminal
boundary through the existing quiet assertion. No production hold was removed.
All 293 integrated cases across decisions, archive, gateway/projection, startup
and scoped-deadline suites pass without skips; server types/build pass. Fresh
security review, Greptile, Ponytail and exact-head CI remain merge gates.


The archive contention regression no longer waits a fixed 100 ms. A dedicated
single-connection contender signals its decision read; two FIFO SQL round trips
then establish that it reached shared execution while the first archive remains
held. The test requires one contender decision read and one archive execution.
Temporarily removing the effect-flight guard made this test fail (two reads);
restoring the production guard passes. The mutation was restored before commit.
This verifies actual cross-pool contention without a timing delay or a new
production-only test hook.


Archive #17475 is merged. Normal reconciliation with its exact squash
`5785090ff1` preserves all 31 independent incoming master files, including
Runner controller-authority recovery. All 97 decision/startup/deadline cases and
server types/build pass after that integration. The Runner vendor rebuilt from
its changed inputs. The preceding full five-suite selection passed 293 cases;
the continuation owner's production behavior is unchanged by reconciliation.
Fresh exact-head reviews and CI remain required on the master-target candidate.

---

<a name="source-doc-idle-decision-effect-recovery"></a>

## Idle decision-effect recovery

来源 `doc/idle-decision-effect-recovery.md`

<a name="source-doc-idle-decision-effect-recovery--idle-decision-effect-recovery"></a>

### Idle decision-effect recovery

Interrupted decision effects now have a dedicated deadline worker. The main
maintenance tick no longer scans running decisions. Target invalidation remains
in that tick; TTL expiry and continuation delivery have their own workers.

<a name="source-doc-idle-decision-effect-recovery--obligation-and-activation"></a>

#### Obligation and activation

The existing decision row is durable truth. A row with `status = decided` and
`executionStatus = running` owes effect recovery. Its next deadline is
`updatedAt + PAPERCLIP_DECISIONS_RECOVERY_GRACE_MS`, default 60 seconds. Zero is
supported; invalid or negative values retain the existing default. Reads do not
move the timestamp. Open decisions and completed history create no recovery debt.

The existing `writeDecisionChange` transaction boundary signals effect recovery
for running claims, effect/archive settlement, cancellation, dismissal and expiry.
The generic `notifyDecisionChange` helper signals continuation and expiry only;
open-decision creation does not owe effect recovery. Notifications are awaited
before writes. Outer commit activates work; rollback does not publish a claim.
The additional topic does not wrap provider work or agent wakes in SQL transactions
and does not introduce a new queue table.

Committed notification bursts coalesce for up to one second after a successful
pass. This bounds sequential tenant writes to at most one notification-driven
global pass per window, rather than only coalescing overlapping scans. A saved
recovery deadline can preempt that window. New obligations discovered by a signal
can wait up to one second; foreground effects still execute immediately. The
window alone never schedules work when there is no notification or saved debt.

The supported writer model is the application DB signal owner and its child pools.
Independent SQL clients and multiple active writers need a separate notification
contract. Startup reconstructs committed claims; it does not observe future writes
from unsupported writers.

<a name="source-doc-idle-decision-effect-recovery--ownership-and-recovery"></a>

#### Ownership and recovery

`decision-effect-recovery.ts` owns selection, grace, bounded paging, and earliest
deadline lookup. `decisions.ts` owns execution, current membership, effect claims,
audit, archive policy, and continuation delivery. The worker adapter only binds
that domain contract to the shared coordinator. Startup registers it only when
heartbeat scheduling is enabled. The public combined sweep retains its default
recovery behavior for existing callers.

Each pass honors the existing configured batch size (default 100, finite values
clamped to at least one integer). Its timestamp/ID cursor advances past failed
candidates within a frozen final timestamp/ID. Newer due claims wait for the next
rotation, so a continuous stream cannot postpone an earlier failure forever.
Both cursor positions retain PostgreSQL precision. Genuine execution or settlement
failures retain their retry obligation.

A missing saved decider or chosen option is a deterministic malformed outcome.
Recovery rechecks it under a row lock, records an audited failed outcome (partial
if a completed effect receipt exists), and preserves all effect receipts. It
creates no authority and executes no effect for the malformed claim. The failure
reason and continuation obligation are saved in the same transaction as the audit.
An audit or settlement failure rolls back and leaves the claim pending. A claim
repaired before the lock is acquired remains eligible for normal recovery.

The decision service re-reads current status before recovery. Foreground and
recovery execution share the existing per-decision flight scoped to the DB owner.
Individual effects keep their durable records and transaction advisory locks.
Completed effects are not repeated after a failed final decision status write.
Recovery derives authority from the saved decider's current active membership.
It preserves the current authorization intersection and current target checks.

The scheduler has a 30-second minimum retry spacing for pending or failed work.
A first claim or failed retry during drain retains its wake without passive SQL.
Shutdown stops subscriptions and checks cancellation between candidates. An
already admitted effect/continuation is awaited; later candidates remain durable
for restart. No periodic pass remains after all claims settle.

<a name="source-doc-idle-decision-effect-recovery--existing-guarantees-and-limits"></a>

#### Existing guarantees and limits

Regular effects preserve their existing per-effect transaction boundaries.
Continuation delivery retains its separate at-least-once wake/acknowledgement
contract. This migration does not establish exactly-once external delivery.

Archive proposals have a separate versioned manifest contract. Recovery still
verifies the saved signature/manifest and current authority. A crash after an
archive commits but before the decision settles can encounter the changed
manifest version on restart. The existing result is a failed decision with an
archive error, while the archive remains committed once. The new worker preserves
and tests that outcome; it does not claim to repair this preexisting atomicity gap.

Cloud sleep guards remain conservative. The internal next deadline is not a
persisted external alarm and does not authorize host sleep with running decisions.
This change establishes worker quiet, not actual instance/database suspension.

<a name="source-doc-idle-decision-effect-recovery--verification"></a>

#### Verification

The new real-PostgreSQL suite covers 17 cases: empty/open/completed-history quiet,
real foreground claim and failed settlement, exact grace and zero override,
restart from a claimed effect, active foreground/recovery overlap, outer commit
and rollback, first claim and failed retry through drain, revoked authority,
continuation failure, aggregate exclusion, fair paging past missing-decider and
malformed claims, archive recovery before and after an archive commit, a claim
created during delivery, and shutdown between candidates. Quiet assertions observe
SQL methods through one hour of fake time after settling.

The combined selection passes 212 tests: the 17 new cases, 50 existing decision
service cases, 14 TTL cases, 39 startup cases, and 92 agent-history route cases.
The first 15-case recovery run also passed. Workspace typecheck/build and the
final server typecheck pass. No failure was suppressed or timeout increased.

The current regenerated migration `0390_salty_killraven.sql` adds one partial index concurrently, with `IF NOT EXISTS`, through
the migration owner's top-level statement path. Generation retains the newest
five schema snapshots. Fresh application, replay, safety, and numbering checks
pass. With 40,000 completed decisions and one running claim, both due selection
and earliest-deadline lookup use the partial index and read two buffers (0.012 ms
and 0.003 ms in the local probe). The probe transaction is rolled back.

Full PR CI and review must pass separately before this slice is ready.

A follow-up regression seeds a legacy invalid claim with a PostgreSQL-generated
microsecond timestamp ahead of a valid claim. With a one-row page, the original
Date cursor selected the invalid claim again and starved the valid effect. That
regression failed before repair. Recovery now retains the timestamp as database
text for cursor comparisons, leaving business grace deadlines unchanged. The
unresolved claim remains durable debt and is revisited after paging wraps; the
valid claim progresses without repeating its completed effect. The regression
now holds a candidate unresolved through the dispatch callback, because known
malformed claims receive a durable failed outcome as described above.
All 18 effect-recovery lifecycle cases and server typechecking pass after repair.

<a name="source-doc-idle-decision-effect-recovery--foreground-join-test-timing"></a>

##### Foreground join test timing

CI exposed a timing assumption in the foreground/recovery overlap test: it
expected exactly two lifetime recovery sweeps. A controlled PostgreSQL replay
waited for the committed claim's deadline discovery before advancing time. It
recorded two completed, zero-resumption scans before the deadline (startup and
claim notification), followed by the legitimate deadline scan. The old assertion
then failed deterministically with three calls. No recurring idle poll or duplicate
effect was found in that sequence.

The test now waits for discovery, measures the deadline recovery relative to that
point, and proves that its promise stays pending while foreground execution holds
the effect lock. Advancing through several retry periods cannot start another
sweep or effect. After release, recovery completes, one comment and one continuation
wake exist, and the worker performs no SQL through the existing hour-long quiet
check. Counting actual lock attempts also distinguishes joining from a second
execution blocked on the same PostgreSQL advisory lock. A temporary mutation that
removed flight joining made this stronger assertion fail; production code was
restored before final verification. No runtime code, retry policy, timeout, or
business deadline changed.

All 123 tests across the four complete effect-recovery, decision-service, expiry,
and startup suites passed, followed by server typechecking. Evidence:
`/tmp/sleep-effect-join-red.log`, `/tmp/sleep-effect-join-green.log`,
`/tmp/sleep-effect-join-mutation.log`, `/tmp/sleep-effect-join-owning-tests.log`,
and `/tmp/sleep-effect-join-root-types.log` with their status files. The initial
failure and mutation failure are expected evidence, not passing runs. Remaining
review findings and fresh stack CI remain separate acceptance requirements.


<a name="source-doc-idle-decision-effect-recovery--recovery-review-repairs-october-26"></a>

##### Recovery review repairs (October 26)

Two regressions failed before repair: an old failure was not revisited while newer
due claims kept each page full, and creating an open decision caused an unnecessary
effect-recovery scan. Frozen rotation boundaries now preserve both retry fairness
and forward progress. Creation still signals its continuation/expiry consumers;
the effect queue is signaled by the existing claim/settlement write boundary.

Four malformed-outcome cases also failed before repair. Recovery now records
`effectRecoveryError` and a `decision.recovery_failed` activity atomically. Live
activity publication follows commit. Existing completed effect receipts remain
unchanged, and the normal continuation owner delivers the result. A real audit
insert failure leaves both status and audit uncommitted, then later recovery
settles successfully. A real PostgreSQL row-lock test repairs a claim while
settlement waits; the locked recheck leaves that claim running, and its valid
effect executes once on the next pass.

The shared execution flight now loads the current claim and derives recovery
authority together. Recovery no longer performs a redundant full-row lookup
before entering the flight. Foreground overlap, current membership checks,
per-effect locks, continuation behavior, and the resumption count are preserved.
Only the two known malformed states are terminalized; other failures retain their
existing retry policy. No schema, queue, or external-wake contract is added.

All 24 recovery lifecycle cases and server typechecking pass. Controlled failures
and final evidence are retained in `/tmp/sleep-effect-fairness-red.log`,
`/tmp/sleep-effect-invalid-red.log`, `/tmp/sleep-effect-owner-tests.log`, and
`/tmp/sleep-effect-owner-types.log`. Broader stack and remote acceptance remain
separate requirements; these results do not prove host suspension.

The owning branch also passes all 129 cases across the four complete recovery,
decision-service, expiry, and startup suites. Database-backed suites use separate
migrated disposable databases. See `/tmp/sleep-effect-review-owner-acceptance.log`.


<a name="source-doc-idle-decision-effect-recovery--bounded-notification-review-repair"></a>

##### Bounded notification review repair

Ten sequential real cancellation transactions reproduced ten extra recovery
scans. After enabling the existing shared notification-coalescing capability,
the same transactions cause one follow-up scan and then return to SQL quiet.
A separate real-database case preserves an already loaded deadline 500 milliseconds
away. The initial deadline fixture observed the scheduler while its SQL pass was
still active; waiting for that read removed the fixture race before the baseline
was recorded. The cancellation amplification still failed before the production fix.

All 131 tests in the four complete recovery, decision-service, expiry and startup
suites pass at the owning branch, as does server typechecking. The helper's optional
coalescing capability is promoted from the later plugin scheduling slice into this
PR; consumers that omit it keep their previous behavior. The integrated stack is
verified separately before publication. The original full-suite and external-wake
limitations remain.


<a name="source-doc-idle-decision-effect-recovery--current-parent-integration"></a>

#### Current parent integration

The expiry and continuation review repairs are integrated normally. The running
claim index is regenerated as 0390 after parent 0388/0389, with concurrent creation
registered in the existing executor. All 388 parent journal entries are unchanged;
the five newest generated snapshots remain. Schema drift, numbering/safety and
fresh migration apply/replay pass. No generated snapshot was hand-edited.

All 141 cases in the five complete effect-recovery, decision/continuation, expiry,
startup and scoped-deadline suites pass. This includes all 26 recovery cases and
the parent's deterministic cross-pool archive contention test. Server types and
build pass. The first integrated run passed 140 cases and failed an old scheduler
assertion: the coordinator now also holds an earlier continuation-coalescing
deadline. The overlap test services that earlier registered wake, then still
requires the original effect grace deadline, one active effect flight, two total
advisory-lock attempts (test gate plus foreground), one committed effect and one
continuation. No production timing or retry was changed to pass the test.

Existing one-second effect-notification coalescing and thirty-second failure
retry remain. Continuation notification coalescing is owned separately by the
parent. Extra upstream embedded-only tests attempted during parent integration
could not initialize locally; fresh current-head CI must cover that environment.
Full CI and both automated reviews remain merge gates.


After normal integration of master-target expiry parent `f7c61e9912`, the
effect-recovery owner, worker, decision execution and notification implementations
are unchanged. All 69 current recovery/startup/deadline cases and server types/
build pass with the updated Runner vendor. The earlier full 141-case selection
remains evidence at its stated revision. Parent migration history is an exact
prefix and five generated snapshots remain. Fresh head CI and both automated
reviews are required after this parent integration.


<a name="source-doc-idle-decision-effect-recovery--landed-expiry-integration-and-ci-interruption"></a>

#### Landed expiry integration and CI interruption

Expiry-only creation notification from `aa03d2c4c2` is integrated. All 143 cases
in the complete recovery, decision, expiry, startup and scoped-deadline suites
pass, including single/bundle creation without continuation signals. The normal
merge of landed expiry `3421366903` also preserves all 21 independently merged
master files. The same 143 cases pass after that reconciliation.

The previous candidate `f54a707d74` had both reviews at 5/5, but CI run
40597921712 failed because server shard 6 was interrupted. Its test step was
cancelled and orphan cleanup ran; no failing test assertion or suite summary was
reported. The workflow eventually completed with that shard and its dependent
verify gate failed. It was not retried or presented as passing. The necessary
expiry parent repair creates a new candidate with fresh CI and reviews required.

---

<a name="source-doc-idle-decision-expiry"></a>

## Decision TTL expiry while idle

来源 `doc/idle-decision-expiry.md`

<a name="source-doc-idle-decision-expiry--decision-ttl-expiry-while-idle"></a>

### Decision TTL expiry while idle

Open decisions already contain an `expiresAt` deadline. The expiry worker now
uses that timestamp instead of scanning TTL candidates on each maintenance tick.
This slice owns time-based expiry only. Target invalidation, interrupted effect
recovery, and retention remain separate duties.

<a name="source-doc-idle-decision-expiry--producers-and-transaction-ownership"></a>

#### Producers and transaction ownership

Creation and bundle creation call `notifyDecisionCreated` before the decision
insert in their existing transaction. It signals expiry only: an open row cannot
owe continuation delivery yet. Existing decision updates share `notifyDecisionChange`, which now
signals expiry as well as continuation delivery. Cancellation, dismissal, and
execution claims therefore remove obsolete expiry deadlines. All production
inserts and updates are in the decision owner; acknowledgement only changes
terminal delivery metadata and cannot change an open expiry. No supported API
currently edits an existing decision's expiry timestamp. A future such writer
must use this same notification boundary.

The helper adds no recovery wrappers to routes. Outer transactions and nested
savepoints retain the shared commit/rollback and uncertain-outcome protocol.
Creation without a committed row cannot publish a business deadline. Startup
reconstructs saved deadlines, including already-overdue work. Independent SQL
writers and another active server process need their own wake contract.

`decision-expiry.ts` owns due selection, the next deadline, and expiry settlement.
`decisions.ts` delegates expiry-on-use and the existing target-driven expiration
transition to that owner. Target selection remains outside the TTL worker.
Startup registers TTL work before the combined decision sweep. The periodic
combined sweep opts out of TTL selection and cannot expire a row merely because
its TTL elapsed. Its public default still includes TTL and preserves the
configured combined-sweep batch limit.

<a name="source-doc-idle-decision-expiry--deadline-settlement-and-recovery"></a>

#### Deadline, settlement, and recovery

The next deadline is the earliest open `expiresAt`. A partial index on
`(expires_at, id)` covers open decisions. The query selects one indexed row;
retained terminal history does not enlarge the deadline lookup. Expiry is due
when `expiresAt <= now`, including equality. The old combined path skipped the
exact equality despite selecting that row; this migration fixes that boundary.

Each worker pass honors `PAPERCLIP_DECISIONS_SWEEP_BATCH_SIZE` (default 100),
ordered by expiry and ID.
Its in-memory cursor advances across failures and wraps after the last page.
Remaining overdue work retains a one-second continuation through the saved
earliest deadline after a successful pass.
Failures retain the existing 30-second retry throttle. New earlier creation or
resolution of the earliest decision causes deadline reconciliation. When only a
future expiry remains, the worker does not query again until that deadline or a
committed change. No open decisions means no recurring expiry work.

Settlement requires the row to remain open. TTL settlement also rechecks that
the saved deadline is due. Metadata is merged into the current row. The existing
expiry activity is persisted in the same transaction as the terminal transition.
Publication and origin continuation follow commit. If the audit insert fails,
the expiry and continuation obligation both roll back. A deadline-driven expiry
records `ttl`; target-driven expiration retains its own reason. When both causes
are possible, the first successful terminal transition determines the reason.
Continuation failures belong to the continuation worker after the decision is
expired. Neither owner replays decision effects.

Drain and standby defer dispatch while retaining the request. The worker checks
the coordinator's AbortSignal between candidates. Shutdown finishes the admitted
expiry and leaves untouched candidates for restart. It does not process the
whole backlog before stopping. There is no new queue table or permanent DB
listener, and no provider call is held inside a new transaction.

<a name="source-doc-idle-decision-expiry--limits"></a>

#### Limits

The disabled-heartbeat branch keeps its existing behavior and does not register
this worker. Expiry-on-use remains enforced independently of background work.
The in-process deadline is not an external Cloud alarm. Existing conservative
sleep blockers remain; this migration does not permit an instance to sleep with
unsupported future obligations. Worker quiet is not proof of host or database
suspension.

<a name="source-doc-idle-decision-expiry--verification"></a>

#### Verification

The original combined selection passed 103 tests: 14 initial real-PostgreSQL expiry worker
cases, 50 decision service/continuation cases, and 39 startup cases. It covered
empty and terminal-history quiet, actual create and bundle producers, exact
expiry, moving the next deadline earlier, cancellation, restart, outer rollback
and commit, first creation during drain, failed retry through drain, failed wake
delivery, separate aggregate/TTL ownership, 101 candidates with a failed first
row, creation during delivery, and shutdown/restart with outstanding candidates.
The parent archive race and bounded continuation shutdown regressions also pass.

The first selection had 97 passes and one fixture failure. The fault test cleared
its error collector before an already-admitted failed query had finished. It now
checks all collected causes after recovery settles. The next selection passed
101 cases; after the parent review repairs and bounded expiry/shutdown coverage,
all 103 pass. No production hold, retry, or timeout was weakened.

The original index applied and replayed successfully; after normal parent
integration it is regenerated as `0389_brave_hulk.sql`. Fresh apply also passes. With 40,000 synthetic decisions
and one open row, the next-deadline query uses the partial index, reads two shared
buffers, and executes in 0.022 ms locally. The probe transaction rolls back. This
is query evidence, not a production latency or savings claim. Workspace
typecheck and build pass on the combined branch. Full PR CI and fresh review
remain required before readiness.

A follow-up paging regression uses 101 overdue rows sharing a PostgreSQL
microsecond timestamp, with the first 100 writes failing. The original Date-based
cursor rounded the timestamp to milliseconds and repeatedly selected that failed
page, starving the last valid row. The cursor now carries PostgreSQL timestamp
text into its tuple comparison; business deadline calculations still use Date.
The regression failed before the fix and verifies progress past the failed page,
then recovery of all failed rows after the fault is removed.
The repaired expiry suite passes all 15 cases, and server typechecking passes.


<a name="source-doc-idle-decision-expiry--current-review-repairs-and-verification"></a>

#### Current review repairs and verification

Three review findings failed real PostgreSQL regressions before repair: the
standalone worker ignored the configured batch limit, a successful overdue
backlog waited thirty seconds between batches, and a failed audit write left the
row expired without durable activity. The worker now honors its existing batch
configuration and continues successful overdue work after one second. The
shared deadline adapter accepts an optional `continuationMs`; omitted values
preserve every existing consumer's retry interval. Errors still retain the
existing thirty-second retry. Expiry and durable activity commit atomically,
then publish activity and deliver the origin continuation. Provider calls stay
outside that transaction.

All 129 selected cases pass: 18 expiry, 53 decision/continuation, 15 archive, 42
startup and one scoped-deadline case. The archive selection exercises an existing
shared-deadline consumer with the new option absent. Server typecheck/build and
generated snapshot/schema drift pass. Parent journal entries remain unchanged
and five generated snapshots remain. No snapshot was hand-edited.

The first complete selection passed 113 cases and failed the future-startup
assertion because it inspected the scheduler before an additional committed
notification reconciliation finished. Coordinator `ready` awaits the first
admitted pass, while a notification arriving during that pass can schedule
another immediate pass. The assertion now waits for reconciliation to expose
the exact saved future deadline, then still proves the decision does not expire
early. The three production regressions and this fixture failure remain
recorded; no error retry or business deadline was relaxed to pass the tests.
Fresh current-head CI and reviews remain merge gates.


After normal integration of continuation recovery's final coalescing and
deterministic contention tests and pinned master `8161f2a813`, all 130 selected
cases pass: 76 expiry/archive/startup/deadline cases plus all 54 decision cases.
Server types/build pass. Existing notification coalescing remains thirty
seconds for continuation recovery; expiry's successful backlog continuation is
one second, and failure retry remains thirty seconds. Migration replay reports
no pending migrations and the parent journal remains an exact prefix. Extra
upstream embedded-only tests attempted during parent integration could not
initialize locally; fresh CI must cover that environment, as recorded in the
archive parent PR.


Normal integration with master-target continuation parent `18f682863c` preserves
expiry, deadline and producer implementations exactly. All 61 expiry/startup/
scoped-deadline cases and server types/build pass with the rebuilt Runner vendor.
The previous full 130-case selection remains evidence at its stated revision.
No migration SQL changed, and five generated snapshots remain. Fresh head CI
and reviews are required after this parent integration.


<a name="source-doc-idle-decision-expiry--creation-notification-review-repair"></a>

#### Creation notification review repair

Single and bundle creation previously notified continuation recovery even though
the inserted decision was open. Two real producer regressions failed before
repair because continuation received intent and settlement. Creation now uses the
existing central notification file's expiry-only `notifyDecisionCreated` helper.
Update and terminal transitions keep `notifyDecisionChange`, including the normal
continuation signal. No optional flags, per-route bookkeeping or new table is
needed. Both regressions verify the exact future expiry, no early wake, and a
subsequent cancellation that still signals and delivers continuation normally.

All 117 current expiry/decision/startup/deadline cases pass, including 20 expiry
cases. Server types/build pass. The preceding f7 candidate's identical-tree
merge proof remains history; this subsequent creation-signal repair changes
runtime behavior and has its own acceptance above. Fresh current-head CI and
both reviews are required.

---

<a name="source-doc-idle-decision-targets"></a>

## Idle decision target invalidation

来源 `doc/idle-decision-targets.md`

<a name="source-doc-idle-decision-targets--idle-decision-target-invalidation"></a>

### Idle decision target invalidation

Open decisions no longer require a periodic target scan. The target worker
reconciles committed issue changes and decision creation. Startup reconstructs
open decisions in bounded pages. After reconciliation, valid open decisions and
completed history cause no recurring SQL. TTL expiry, continuation delivery,
interrupted effects, and retention remain separate responsibilities.

<a name="source-doc-idle-decision-targets--domain-policy"></a>

#### Domain policy

Only strict effect references participate. The existing shared
`decisionEffectTargetIssueIds` helper includes primary and secondary references.
A missing or cancelled target expires a decision with `target_gone`. If all
strict targets are done and at least one was not done in the proposal snapshot,
it expires with `target_completed`. Lenient decisions and proposals intentionally
acting on already-done targets remain open. A target that reopened before
reconciliation is checked in its current state; the notification is not authority
to expire it. The existing open-status compare-and-set arbitrates expiry against
other decision transitions.

`decision-targets.ts` owns this policy and scoped reconciliation. It delegates
expiry, activity, and continuation to the existing expiry owner. Startup
registers the target worker when scheduling is enabled. The combined internal
`sweepExpired` method is removed after the final duty is split. No new table or
migration is added.

<a name="source-doc-idle-decision-targets--producer-audit"></a>

#### Producer audit

| Producer | Intent before write | Scope |
| --- | --- | --- |
| Decision creation, including bundles and caller-owned transactions | Existing creation transaction, before insertion | Decision ID |
| `issueService.update` entering/reasserting done or cancelled | Existing issue update transaction, before the patch | Issue ID |
| Issue removal | Lock the issue and capture linked open decision IDs in the existing transaction, before deletion | Affected decision IDs; no signal when none |
| Routine dispatch failure deleting its created issue | Same locked pre-delete lookup in the existing dispatch transaction | Affected decision IDs; usually no signal |

The existing target link table supports ordinary issue scopes. Before a target
is deleted, the decision owner locks its issue row, reads distinct linked open
decisions in the same company, and signals their IDs. The links may then cascade
without losing notification scope. The row lock closes the race in which a new
proposal could add its target reference after discovery but before deletion.
This remains part of the caller's existing transaction; no provider operation
is wrapped in a new transaction. Production hints require an issue or decision
ID, so routine cleanup and repeated removals do not restart full startup paging.

Company deletion no longer signals target work. With no decision rows it cannot
create a same-company invalidation obligation. Pre-existing restrictive origin
run/issue foreign keys still prevent deleting some companies with decisions;
that separate limitation is unchanged. This migration does not claim to implement
complete decision-data deletion for those companies.

Other direct issue writers were inspected: checkout/adoption enter in-progress;
conversation writers enter todo/in-progress/in-review; recovery enters blocked;
release preserves existing terminal status; administrative release changes locks
and assignment. Tree restoration excludes terminal snapshots. Route aliases and
raw privacy SQL do not write terminal status. These paths do not create new
invalidation obligations. They can restore a target before the worker runs; the
worker reads its current status.

The initial decision feature (0197 / commit `9c1f8e7887`) already stored primary
and secondary target links in the creation transaction. The later shared-helper
extraction `ef33c1d9ed` preserved that behavior. There is no newly assumed legacy
secondary-link backfill. Direct SQL writers or damaged/incomplete link data are
outside the supported live writer contract; startup still examines all open rows.

<a name="source-doc-idle-decision-targets--scheduling-and-lifecycle"></a>

#### Scheduling and lifecycle

The owning service holds pending scopes and cursors, not a second durable queue.
The database decisions, options, snapshots, and target rows remain truth. Each
pass examines at most 100 rows/scopes, ordered by expiry and ID using the existing
open-decision index. The cursor retains PostgreSQL timestamp text, including
microseconds, rather than rounding through a JavaScript Date. An empty scope consumes one unit of the pass budget. It
rotates unfinished scopes so a long startup scan does not starve new changes.

A settled notification replaces its scope with a fresh cursor. An admitted pass
cannot delete that replacement when it completes. Failed rows receive individual
retry scopes while later rows continue; query failures retain their scope.
Retries use the coordinator's existing 30-second cadence only while reconciliation
is unfinished. Unknown hints request a bounded full scan. Once all scopes settle,
`hasPending` returns from memory and no future target scan is scheduled.

Intent registration is awaited before writes. Nested writes belong to the outer
transaction. Rollback does not publish a change; ambiguous outcomes retain the
existing XID reconciliation contract. Notifications cover the application's DB
owner and child pools, not arbitrary SQL writers or independent active processes.

Drain preserves pending scopes without passive target SQL. Resume processes them.
Shutdown checks cancellation between rows and awaits admitted expiry/delivery.
Startup reconstructs anything left after process exit. Cloud's conservative
sleep guards are unchanged; this establishes worker quiet, not permission to
sleep with unsupported obligations or proof of host suspension.

<a name="source-doc-idle-decision-targets--current-verification"></a>

#### Current verification

All 248 cases in seven complete suites pass: 25 target, 80 routine, 54 decision,
26 effect-recovery, 20 expiry, 42 startup and one scoped-deadline case. PostgreSQL
suites use separate migrated external fixtures. Server typecheck and build pass.
No new migration or table is added. The normal parent merge preserves landed
expiry and all 21 independent master files. Server types and build use the
updated Runner vendor (1,524 inputs and 1,563 outputs).

Four real regressions failed before repair: sub-millisecond paging, deletion
behind a full valid startup page, unrelated deletion notifications and successful
empty-company deletion notifications. They all pass. The new concurrency test
observes the proposal's actual PostgreSQL lock wait while deletion is held.
Temporarily removing the issue-row lock made the test fail because the proposal
was accepted instead of waiting; restoring it passes. The mutation was restored
before commit. No timeout or production hold was weakened.

The combined internal method had no production caller after this split. The
server package exposes only its startup module; neither its exports nor the
plugin SDK exposes the decision service. Its tests now call the dedicated TTL,
target, effect and continuation workers, preserving their outcome assertions.
The obsolete cursor, scan options and exported target-policy method are removed.
HTTP and plugin SDK contracts are unchanged.

Fresh current-head CI and both automated reviews remain required. Historical
fixture and CI failures below remain part of the verification record. Extra
upstream embedded-only tests attempted during parent integration could not
initialize locally; CI must cover that environment.

<a name="source-doc-idle-decision-targets--earlier-verification"></a>

#### Earlier verification

The initial 17-case real-PostgreSQL target suite passed. The combined selection
passed 233 tests: those 17, 17 effect-recovery cases, 14 TTL cases, 50 decision
service cases, 39 startup cases, 80 routine-service cases, and 16 routine-route
cases. The final target run passed all 18 cases, including a change to the same scope
during reconciliation. In total, 234 selected cases pass across these runs.

Coverage includes actual issue update/removal, decision creation after cancellation,
secondary targets, all-target completion, intentional done targets, lenient history,
outer commit/rollback, startup after deleted links, first change and failed expiry
through drain, reopened targets, scope isolation, more than one page of valid
open rows, failure fairness, creation during delivery, and shutdown. The original routine
failure test observed intent and settlement around its cleanup transaction. The
current test requires no target signal when that created issue has no linked
decisions.
Quiet assertions observe SQL through one hour of fake time after settlement.

Workspace typecheck/build passed before the final test-only addition. No runtime
test failure was suppressed or timeout increased. Existing warnings from startup
fixture signal listeners remain visible. The routine suite now supports the
validated disposable external test database path, so local embedded PostgreSQL
unavailability does not silently skip its 80 cases.

A local query probe with 40,000 completed decisions, one open decision, and 40,001
target links used existing indexes: scoped lookup read five buffers (0.012 ms),
full open-page lookup two (0.003 ms). The probe was rolled back. No new schema
index is needed for this change. Full PR CI and fresh review remain required.

<a name="source-doc-idle-decision-targets--earlier-review-and-ci-repair"></a>

#### Earlier review and CI repair

Review found that an absent deletion hint was dropped when the outer transaction
also carried a scoped hint. Both delete-before-update and update-before-delete
regressions reproduced the missing expiry after the target links cascaded away.
That revision sent the explicit `all` hint alongside scoped hints; the current
pre-delete decision-ID contract below supersedes the global hint.
The repaired target suite passes 20 cases; the TTL suite passes 14 cases.

The initial CI run failed the TTL worker's drain assertion. It measured SQL
before already-admitted sweeps had finished. The test now joins those specific
sweep promises before measuring passive SQL; unresolved-intent holds remain
intact. Waiting for the entire idle count to reach zero was tested and rejected:
that count correctly includes the retained recovery holds. No production drain
or retry behavior changed for this test repair.

---

<a name="source-doc-idle-discord-command-registration"></a>

## Discord command registration while idle

来源 `doc/idle-discord-command-registration.md`

<a name="source-doc-idle-discord-command-registration--discord-command-registration-while-idle"></a>

### Discord command registration while idle

Command registration uses the shared delivery coordinator and existing saved
registration deadlines. It no longer runs as a side effect of the recurring
Gateway runtime reconciliation. Foreground configure and resume still attempt
registration immediately under their existing credential lease.

<a name="source-doc-idle-discord-command-registration--existing-obligations-and-authority"></a>

#### Existing obligations and authority

The registration store owns `chat_actions` records of kind
`discord_command_registration`. The existing `chat_discord_command_owners` table
retains the application namespace owner even after endpoint or company deletion.
No table, trigger, listener connection, or private timer is added.

A valid successful receipt has a five-minute remote verification deadline. Other
saved outcomes retain their existing retryAt, including Retry-After. An indefinite
retry remains parked. A genuinely unowned namespace is immediately due. Invalid
receipts, foreign owners, and orphaned ownership tombstones do not become new
registration work. The deadline reader is only a hint; the existing protocol still
checks authority, generation, credentials, identity, and receipt state before
provider operations and commits. An uncertain create is recovered by reading
remote state, never by blindly repeating a create.

Eligible endpoints are Discord, verifying/active/attention, with an active enabled
connection and a known bot/application ID and guild ID. Attention plus failed
connection health remains excluded. These are the old runtime discovery filters;
company status and unrelated endpoint metadata do not add new policy.

<a name="source-doc-idle-discord-command-registration--receiver-construction-and-ownership"></a>

#### Receiver construction and ownership

The shared leased receiver owner may renew during construction only while the
exact runtime context remains in the service's pending initialization map.
Renewal still checks the company, endpoint, generation, credentials and original
lease token. A missing listener alone grants no ownership. Once attached, the
registered runtime must match that context. The service verifies durable ownership
before it calls listener initialization and retains its checks after that await.
That verification waits for an older in-flight renewal, rechecks local ownership,
and then performs a fresh durable renewal. The older result alone is insufficient.
Token loss, pause, removal,
replacement and shutdown retain their existing fences and listener stop order.
This also applies to the Photon receiver through the same ownership module.

<a name="source-doc-idle-discord-command-registration--scheduling-and-lifecycle"></a>

#### Scheduling and lifecycle

Startup reconstructs eligible state in UUID keyset pages of 100. Committed hints
refresh only the affected endpoint, connection, or deleted company. Refresh and
retry passes have a 30-second minimum spacing when no already-due backlog
remains. A bounded batch with more due rows continues after one second. There is no periodic inventory
scan after all hints settle. Due dispatch rechecks persisted eligibility and the
saved deadline, invokes the command owner, and reloads its durable result.

Each pass admits at most 25 commands, taking turns across companies and preserving
oldest-first order within each company. A company cursor rotates between passes,
including when more companies are due than fit in one pass. A failed or no-progress
attempt backs off from 30 seconds to five minutes; a future stored deadline wins.
A returned promise alone does not prove registration settled.

Dirty scopes received during work remain pending. Drain and warm standby retain
requests without passive SQL. Discovery checks cancellation between rows/pages.
Shutdown stops the coordinator before the chat service and joins an already
admitted provider operation through settlement. A local Gateway is refreshed
through its existing owner after command work; command failure does not replace
or tear down a healthy listener.

<a name="source-doc-idle-discord-command-registration--producer-coverage"></a>

#### Producer coverage

| Producer | Wake contract |
| --- | --- |
| Registration store | Register intent before initial owner/action insert, state/receipt transitions, and retry-result updates in their existing transaction |
| Configure, reconnect, resume, pause, remove | Existing endpoint-work helper now also signals command scheduling by connection ID |
| Setup test completion | The same endpoint-work helper covers activation |
| Credential reference publication/removal | Signal before binding and reference writes, while retaining the credential lease |
| Gateway connecting, ready, availability and failure callbacks | Scoped endpoint signal when health/status can change eligibility; existing runtime generation fences remain |
| Provider availability reconciliation | Signal available/restored and disabled/removed endpoints |
| Provider-effect, publication and interaction failures | Signal before endpoint attention and failed-health writes |
| Accepted inbound task mutation | Signal the endpoint before its status/connection activation writes; message metadata-only writers stay exempt |
| Generic tool connection API | Existing chat connection transaction helper covers enable/disable and credential/configuration changes |
| Generic connection removal | Signal the SDK connection before archival |
| Generic manual health observation | Chat-owned dispatcher signals SDK connections; other transports do not wake this worker |
| Membership/credential revocation | SDK connections signal before reference removal or disablement |
| Company deletion | Signal the company before the company cascade; namespace tombstones survive |

Draft endpoint creation has no eligible identity and waits for configuration.
Endpoint display names, reach preferences, resource metadata, publication/event
timestamps, and capability-only runtime projection do not create a registration
obligation. Other providers' setup, OAuth, and registration protocols do not
become Discord work. Direct SQL and independent writers still require explicit
wake integration; process-local hints are not cross-replica notification delivery.

<a name="source-doc-idle-discord-command-registration--verification-and-limits"></a>

#### Verification and limits

Selected local verification covers 40 real-PostgreSQL protocol/lifecycle cases,
three fair-batch cases, 93 Discord integration cases, 487 tool-access/access
consumers, and 20 chat-worker/startup consumers: 643 unique tests. Workspace
typechecking and build pass; the final small fairness addition also receives
server type/build verification before publication. The full local `pnpm test:run`
is not claimed: embedded PostgreSQL is unavailable on this host. Remote CI must
complete the full matrix before acceptance.

The large-backlog fairness regression failed before selection was repaired.
Other observed failures were fixture issues: duplicate live-bot IDs, uncertain
transactions retained by prior fault tests, installing a fake clock after creating
a real timer, pausing a connection still in setup, and removing a fixture twice.
Repeated broad runs on a reused database also found an unchanged hard-coded bot
ID and a global comment-body assertion reading earlier fixtures. The final broad
Discord run uses a fresh schema-only disposable database and passes all 91 cases;
production constraints and the unrelated assertions were not relaxed. See the
[dated audit](plans/2026-10-25-discord-command-registration-sleep-audit.md).

This migration proves the command worker's quiet periods. Runtime inventory,
receipt-to-runtime projection, active Gateway lease renewal, persistent sockets,
voice, Teams, and other chat maintenance remain separate obligations. The remaining
runtime poll can still read command receipts; it no longer initiates command
registration or remote verification. Cloud sleep eligibility and durable alarm
coverage are unchanged. A timer in this process cannot wake a stopped host.


Review follow-up: a 300-command regression failed under the old 25-per-30-second
limit. Bounded one-second continuations now drain the controlled due backlog
within 15 seconds, then remain quiet until real verification deadlines. An unknown
scope hint also reproduced loss of a later valid wake. Parsing now occurs inside
the recovery boundary; an invalid scope requests full reconstruction rather than
dropping queued scopes or retrying a poison hint forever. Both regressions and
all 62 combined command/health/batching cases pass.

The real producer integration covers credential rotation and company deletion in
addition to configure/removal. The deletion test first lacked a configured agent
lifecycle worker; after adding the controlled host driver it exposed an existing
restrictive endpoint-to-agent foreign key failure. Prerequisite #17561 fixes the
deletion order in its own PR. The command intent is now registered before endpoint
cleanup in the owning transaction. The test verifies deadline cancellation, SQL
silence, and retained ownership tombstones. All seven automatic-registration
integration cases pass; 1,413 deselected cases are not counted as executed.

A test invocation during prerequisite merging failed before execution because an
import conflict was unresolved. The conflict was repaired preserving both imports,
then the test ran successfully. Final server typecheck/build pass. Fresh CI and
reviews are still required after publication; prior-head Greptile 5/5 and Actions
results do not establish acceptance of this head.


The prerequisite's history review moved cleanup ahead of issue deletion as well.
The dependent signal moves with it, before the first endpoint delete. All seven
producer integrations and six expanded deletion cases pass after propagation;
rollback restores conversation/publication history. The finding remains recorded
in the prerequisite document rather than treating the earlier endpoint-only
fixture as sufficient evidence.


<a name="source-doc-idle-discord-command-registration--failure-path-capacity-and-ci-isolation-repair"></a>

#### Failure-path capacity and CI isolation repair

Required CI at 58a1ac7595 found one command-inventory select after the removal test
had observed `nextWakeAt() === null`. That scheduler observation can occur during
an admitted reload; it does not prove notification settlement. The assertion then
threw before restoring DB spies and contaminated a later Slack grant-transaction
test with recursive spies. The quiet-window tests now wait for both no tracked
active work and no deadline, and restore spies in `finally`. The downstream Slack
test is included in verification. The CI failure, rather than a local reproducer,
is the evidence for the original race; no timeout or SQL-quiet assertion was relaxed.

Review also identified a genuine failed-item throughput bug: the shared
coordinator ignored `nextRunAt` after a thrown sweep and always waited its fallback
retry. A controlled 300-command regression with one persistent credential failure
reproduced only 25 attempted commands within 15 seconds. The coordinator now keeps
its fallback scheduled, then allows an explicitly future worker deadline to
preempt it while dispatch is admitted. An overdue/null/unreadable deadline cannot
cause a tight error retry loop; drain retains the ordinary fallback. A failed
deadline reader is reported together with the original failure. Workers without
a deadline keep their existing behavior. Domain retry/backoff remains owned by
the worker; no provider policy enters the coordinator.

After repair, all 300 commands are attempted within 15 seconds, the failed entry
is attempted once in that window, and its later retry does not recheck the 299
healthy entries. Five coordinator cases verify future deadlines and fallback
behavior for overdue, later, unreadable, and drain states. All 87 command,
coordinator, and health cases pass; eight real automatic-registration/Slack cases
pass (1,412 other integration cases deselected); 57 delivery/warm-standby/startup
cases pass. Server typecheck/build pass. The health parent is propagated through
company cleanup, retaining both notification paths in the three overlapping
producer sites. The six prerequisite cleanup cases pass. Remote acceptance of
the new Discord head remains required.

<a name="source-doc-idle-discord-command-registration--updated-parent-acceptance-october-27"></a>

#### Updated parent acceptance, October 27

A normal merge at `5b50224785252fe49a4501d9695063cf9621e528` includes
company-cleanup parent #17561 at `21be75d2b0` and health #17554 at `8c1d293d1a`.
Only the original 26 Discord-owned paths differ from that parent. The shared
producer sites preserve both health and command notifications; no provider
behavior, schema, or coordinator contract changes in this integration.

The four complete command-store, company-batching, coordinator, and startup
suites pass 119 cases. Eight real Discord automatic-registration and Slack
held-transaction cases pass separately; 1,581 other chat integration cases are
not counted as executed. These 127 distinct targeted cases use separate isolated
PostgreSQL 17 databases cloned from the migrated health test schema, not an
unmigrated-database fixture proof. The first name filter selected only the Slack
case; the corrected verified group selector then executed all eight cases.
Server typecheck and build pass. Startup tests still emit the recorded
SIGINT/SIGTERM listener-count warnings without assertion failures.

The earlier failed baselines and remote CI history above remain evidence for
their stated revisions. Fresh current-head reviews and all CI are required, and
both prerequisites must land before this child can merge into master. This does
not establish host suspension, external Cloud alarms, or provider cost savings.


<a name="source-doc-idle-discord-command-registration--acceptance-after-the-company-deletion-parent-landed-october-27"></a>

#### Acceptance after the company-deletion parent landed, October 27

The branch integrates master at `f8563d25077b17681ab6ef5949f7b07415a58ede`,
including the landed health and company-deletion repairs. Squash ancestry caused
merge conflicts. Resolution applies only this slice's exact 26-file patch from
its recorded parent `21be75d2b0` to that pinned master. Every other file matches
master. The migration 0394 and current lockfile remain unchanged by this slice.

All 141 distinct targeted cases pass: 78 command-store, batching, coordinator and
startup-timing cases; 8 real automatic Discord and held-transaction Slack cases;
and 55 complete startup/export and company-deletion cases. The company-deletion
fixture starts on an initially empty isolated database and applies migrations.
The two Discord fixtures use separate migrated database clones. The remaining
1,581 chat integration cases were deselected. Server typecheck and build pass.
The startup suite retains the existing signal-listener warnings without an
assertion failure. Source files did not change after these results; subsequent
edits record this acceptance. No full local matrix or deployed sleep is claimed.
Fresh exact-head reviews and CI remain required before merge.

---

<a name="source-doc-idle-domain-deadlines"></a>

## Negotiated domain deadlines

来源 `doc/idle-domain-deadlines.md`

<a name="source-doc-idle-domain-deadlines--negotiated-domain-deadlines"></a>

### Negotiated domain deadlines

The `domain_deadlines_v1` catalog extends the existing owned idle-sleep handoff.
Cloud requests `scheduledWake=domain-deadlines-v1` and signs the fixed catalog in
`idleCapabilities.deadlineCatalog` on its stack-bound `task-drain:read` assertion.
A query parameter or an ordinary credential cannot grant this capability.
The response uses idle-safety version 3 with a scheduled proof of version 2,
kind `domain_deadlines`, catalog `domain_deadlines_v1`, opaque generation and
canonical UTC `nextWakeAt`. Every requested catalog also returns an outer
`deadlineProof: { catalog: "domain_deadlines_v1", generation }`, including when
there is no future alarm. Any scheduled proof must use that same generation.
Cloud rejects an omitted receipt, an older ingress-only version 3 response, and
a changed no-alarm generation on the final read. Legacy requests and versions
keep their prior rules.

The proof combines existing routine and issue-monitor obligations with:

- Eligible agent interval timers, using the same actionable-work, organization,
  daily-run and daily-cost policy as ordinary heartbeat dispatch. Inspection
  does not claim a timer or advance `lastHeartbeatAt`. Restore and worktree
  scheduling overrides remain conservative blockers.
- Plugin jobs with a valid future `nextRunAt`, matching current declaration and
  an exact worker-owned quiet catalog. An explicitly manual-only declaration
  adds no timer. Missing worker/deadline, unfamiliar status, unfinished run or
  settlement, and catalog changes refuse sleep.
- Retained finalized provider traces at their original 24-hour expiry. Active
  capture/import, expired data and unfinished object deletion remain work.
  Capture expiry and deletion retain their ordinary owner; sleep never extends
  retention or changes reveal authorization.
- Personal GitHub grant continuity, using the owner's token-expiry-minus-one-hour
  and 30-day access-refresh rules. Broker enrollment alone is insufficient:
  exact ingress binding and actual grant deadline must both be proven. Missing
  credentials, inactive/missing owner-scoped vault definitions or current token
  versions, refresh leases, binding synchronization and unresolved retry records
  remain blockers. Inspection reads credential ownership/version metadata and
  never resolves plaintext token material.

Pending watchdog first-run grace (15 seconds) and automatic merge-confirmation
checks (five minutes) remain awake. They provide no useful safe sleep window
under the unchanged Cloud minimum of five minutes. Their cadence is preserved;
there is no merge observation migration or invented future timestamp. Grok
bindings and unfinished Grok routine recovery remain outside this catalog.
`grok-bot/routine.ts` owns `recoveryRequiredAt`, stale `sending` dispatches
(after 30 seconds), and accepted dispatch `expiresAt` (created with a ten-minute
lifetime). These are authorization/recovery obligations, not ordinary recurring
routine timestamps, and their bindings remain blocked. No alarm exemption is
inferred from the shared table name or a revoked UI connection.

Each inspection reads one repeatable-read snapshot under the owned admission
hold. Its generation binds the process, owner and expiry, passive state,
ordinary routine/monitor proof, exact domain rows and plugin worker identities.
Any changed state, cancellation, moved deadline, owner replacement or restart
invalidates the old proof. Unknown or malformed states fail closed.

The timer owner batches UTC-day run counts, exact decimal cost sums and actionable-work inputs. Credential ownership and selected current/previous version metadata use bounded chunks; they never read credential material or value hashes. Managed GitHub OAuth user and agent grants retain their owner deadlines. Other grant shapes grant no continuity exemption.

The additional domain projection is bounded to 64 data reads, a two-second monotonic budget for
starting further reads and 10,000 rows per family, while reserving 60 seconds of hold headroom. Overflow refuses sleep;
it never truncates the proof or changes a schedule. These limits supplement the
transaction's statement timeout. A query already in progress may still take its five-second statement timeout;
SQL execution can therefore finish about seven seconds after the projection
starts, plus bounded local projection/driver overhead. No subsequent data query
starts after budget exhaustion. This is not a strict two-second wall-clock
promise. The final hold and generation checks remain mandatory.

Cloud persists one existing registry alarm under its current sleep lease before
final proof validation and provider stop. It compares every proof field on the
final read and checks the time window again. The worker wakes 120 seconds before
the actual obligation, retries failed/deferred wakes after 30 seconds and keeps
its existing expiring claims and replacement fences. No tenant timer definitions
or new per-timer tables are stored in Cloud.

After wake, ordinary domain services retain authorization, budgets, concurrency,
atomic claims, cancellation and missed-work policy. Cloud wakes the stack; it
does not dispatch a business effect. Disable new registrations for rollback
while continuing to serve existing alarms, or wake their stacks before removing
the alarm service. Host support must precede enabling app exemptions. Local
unit/PostgreSQL evidence establishes the handoff logic, not deployed host or
Neon suspension, measured startup margins or fleet savings.

---

<a name="source-doc-idle-environment-cleanup"></a>

## Idle environment cleanup

来源 `doc/idle-environment-cleanup.md`

<a name="source-doc-idle-environment-cleanup--idle-environment-cleanup"></a>

### Idle environment cleanup

Pending lease cleanup and historical resource verification use the existing
transaction signals, delivery coordinator, and in-process scheduler. They no
longer run unconditionally from the server maintenance tick. The run reaper
performs its inline pending-cleanup sweep only after actually recovering a run
or an orphaned active lease. Explicit user retry keeps its existing direct path.

<a name="source-doc-idle-environment-cleanup--work-and-ownership"></a>

#### Work and ownership

| Duty | Truth | Trigger and next deadline | Quiet condition |
| --- | --- | --- | --- |
| Failed teardown | Existing `environment_leases` rows in `pending_cleanup` | Commit signal; later of row backoff and saved retry/ownership deadline | No pending lease or deferred orphan |
| Interrupted acquisition | `sandbox_creation_operations` committed before provider creation | Transaction signal; saved acquisition deadline; five-minute backoff after recovery failure | Normal lease or one claimed cleanup lease owns the resource; unsupported uncertainty requires operator reconciliation |
| Historical provider verification | Existing failed ephemeral leases and finished custom-image setups without matching cleanup proof | Commit signal; five-minute retry while an unverified candidate remains | No unverified candidates, including retained verified history |

`environment-cleanup-state.ts` owns the deadline query and the shared safe reader
for retry/ownership metadata. Cleanup claims and the scheduler use that same
reader, including malformed-number handling and the existing maximum horizon.
Startup retains the immediate scan, but never bypasses a saved in-flight claim or
retry cooldown. Subsequent scans respect the five-minute row backoff. Claims,
provider readiness, Stop authority, workspace retention, copyback, receipt
validation, and escalation rules stay with their current owners.

`environment-cleanup-work.ts` registers two independent workers. Their generation
counters preserve a wake until successful reconciliation, including a first write
during drain, changes during a sweep, and failure followed by drain. The existing
heartbeat interval bounds pending-cleanup starts after bursts of writes. Historical
verification has a separate minimum five-minute spacing, including commit-triggered
passes, and does not delay server readiness. No timer remains once
there is no obligation. A self-generated write can require a final reconciliation
before quiet. A failed sweep retains a retry. Shutdown unsubscribes local buffer
wakes; the delivery coordinator stops subscriptions/timers and joins active work.

<a name="source-doc-idle-environment-cleanup--producer-coverage"></a>

#### Producer coverage

The shared `writeEnvironmentCleanup` helper registers and awaits intent before a
write in a transaction. Existing transaction owners call
`notifyEnvironmentCleanup(tx)` directly. Nested calls retain outer transaction
settlement and uncertainty handling through the shared DB implementation.

- `environments.ts`: orphan insertion, release, metadata replacement, and run-wide
  release. These stores cover normal provider teardown and failed acquisition.
- `environment-runtime.ts`: reusable sandbox cleanup claims and their settlement,
  and Stop/export cleanup claims. Renewal of an already active claim retains its
  bounded timer; it cannot create new pending work.
- `heartbeat/recovery.ts` and `heartbeat/run-control.ts`: orphan-active recovery,
  retry settlement, and explicit recovery of historical leases.
- `environment-task-runtime.ts`: unconfirmed plugin task termination and plugin
  replacement creations. Replacement intent commits before the provider call.
- `sandbox-creation-operations.ts`: admission, atomic lease transfer, and bounded
  recovery. An unavailable database stops admission before external creation.
- `sandbox-stop-and-retain.ts`: persisted Stop intent and its settlement.
- `native-workspace-export-resume.ts` and `native-workspace-export-retry.ts`:
  terminal-export cleanup, resumed-export cleanup claims, and settlement.
- `workspace-recovery.ts`: verified copyback schedules destruction.
- `native-workspace-sync.ts` and the native session executor's backup stamp:
  writes that can invalidate an existing historical row-version proof.
- `environment-custom-images.ts`: provider state, terminal state, and promotion.
  Initial active setup insertion is not a historical verification candidate.

Other lease metadata writes neither create pending cleanup nor change the
row-version/provider identity of a matching historical proof. Changes to an
already pending claim remain covered by its existing deadline. Deletion removes
work; an already scheduled reconciliation observes that removal. Independent SQL
writers and another server process are not covered by these process-local signals.

<a name="source-doc-idle-environment-cleanup--creation-ownership"></a>

#### Creation ownership

A creation operation retains company, original environment, run, request identity,
provider, and nonsecret configuration references. Its environment FK uses SET NULL;
company/run/task identifiers remain after those records are removed. One operation
owns each company/environment/run/request until it is resolved. A retry of an
attached operation returns its active lease. Pending or unresolved ownership never
authorizes another create. An attached operation resolves when its lease is proven
stopped, checked at the next creation with the same key: the closed lease must
carry the stop proof same-run recovery requires (`remoteExecutionHasStopped`), a
termination receipt for the sandbox this operation created, whether release, the
Runner `complete` operation, or a destroyed reusable successor supplied it. That
creation resolves the operation and records its replacement in one transaction,
so concurrent recoveries make one provider call. A recovered cleanup operation
resolves when its cleanup lease settles. Failed cleanup, success without a
receipt, a receipt for another sandbox, a retained lease, and pending cleanup keep
the operation and its key.
Normal success transfers operation ownership and the lease in one transaction.
Current company binding and run authority are checked again at attachment.
Declared secret-reference fields retain only their references and nonsecret value
hashes. Recovery refuses lookup under a changed credential value; it records manual
reconciliation instead of treating a missing resource in a new account as proof.
A missing, deleted, disabled, or archived saved secret, a missing or inactive saved version,
or an explicitly disabled/coming-soon provider vault also records manual
reconciliation before provider lookup. Admin-disabled credentials require operator
reconciliation; recovery does not reactivate or use them. Temporary secret-provider
or database failures retain the pending operation and its retry deadline.

Recovery never resumes partially prepared execution. It asks a capable provider to
inspect the stable creation identity, validates its ownership envelope, and transfers
one cleanup lease under the operation lock. The existing claimed cleanup worker
owns deletion and confirms resolution. Failed lookup/transfer records a bounded
retry and permits other operations to proceed. An attached operation cannot transfer
to cleanup. Pending creation blocks instance sleep until its obligation transfers.

Daytona version 0.1.10 declares creationOperationVersion 1. It uses the committed
operation UUID in its existing creation name and labels. Recovery uses an explicit
creationOperation request on the existing read-only inspect hook and strict failed-creation deletion path. Normal lease
inspection still uses its recorded resource ID; creationOperationId metadata is
provenance only. A missing name alone cannot prove a late allocation will never appear. Missing identity or an
unsupported provider records needs_reconciliation and an operation-scoped warning.
A deleted company also records manual reconciliation before credential lookup or
cleanup transfer. A company lock fences deletion during the transfer transaction.
That manual diagnostic has no automatic timer and does not prevent idle. The row
must be reconciled before retrying the same request. Other providers do not yet
claim automatic creation lookup. Generic plugin operations retain identity only, including a returned task resource
ID before expiry checks or lease attachment. A failed or ambiguous attachment keeps
that known ID for reconciliation; it does not authorize unconditional release.
These operations do not copy credentials, resolved configuration, or provider
payloads into the operation record. A lost provider reply can still leave the
resource ID unknown.

<a name="source-doc-idle-environment-cleanup--legacy-deferred-orphan-buffers"></a>

#### Legacy deferred orphan buffers

Runtimes that hold an unwritten orphan register their flusher in a registry scoped
to the shared database handle. Registration wakes the worker without contacting
the database. A sweep flushes registered runtimes as well as its own startup spool;
this reaches a producer runtime's buffer even when it differs from the heartbeat's
runtime. The registry retains only runtimes with unresolved buffer ownership.

Unreadable directories, records, and malformed records retain a retry; a missing
spool directory is an empty spool. A spool read failure still allows other runtimes to flush their buffers and
persisted leases to clean up, then fails the sweep so recovery stays scheduled.
Each concrete cleanup pass reloads existing legacy spool entries, including entries
beyond buffer capacity. Normal acquisition and plugin task replacement do not append
new fallback files. Retained entries remain available for the separate cutover inventory.
No empty-spool filesystem or database polling is introduced. Existing limits on a simultaneous database,
spool, and buffer-capacity failure remain; this is not a new durable queue.

<a name="source-doc-idle-environment-cleanup--verification-and-boundaries"></a>

#### Verification and boundaries

The PostgreSQL worker tests exercise quiet configured state and verified history,
real store activation, persisted backoff, failed teardown and restart, nested
commit/rollback, drain/resume, cross-runtime deferred work, failed spool reads,
shutdown joining, provider uncertainty, and historical pagination. Existing
runtime, reaper, Stop, custom-image, and workspace tests cover the underlying
cleanup authority and provider contracts.

The runtime fixture now gives each simulated instance its own DB handle and spool.
Its journal-write failure injection targets the transaction boundary rather than
the direct update that moved inside that transaction. Fake-clock worker tests wait
for PostgreSQL I/O and distinguish an executing sweep from a retained next wake.

This does not migrate discovery of orphaned active leases or legacy shutdown
workspace settlement from the broader run-recovery loop. Custom-image *active
session expiry* also remains on its existing tick; only historical verification
moves here. Other maintenance duties, external probes, and connected transports
still affect idle traffic. No Cloud alarm coverage or host-sleep exemption changes.
These tests prove the changed workers become quiet and recover; they do not prove
deployed suspension or fleet savings.

<a name="source-doc-idle-environment-cleanup--custom-image-setup-expiry"></a>

#### Custom-image setup expiry

Setup expiry uses a separate `custom-image-expiry` worker. The custom-image
service owns the active-status predicate, the earliest saved `expiresAt`, and
provider cancellation. Startup registers the worker in the existing enabled
heartbeat housekeeping path; the maintenance tick no longer calls its sweep.

All supported setup producers live in `environment-custom-images.ts`: initial
creation, provider refresh, cancellation/failure status, and promotion. They
register intent in their owning transaction. A provider refresh can move the
deadline earlier; a terminal transition removes it. Historical verification
metadata does not change active expiry eligibility and does not need this signal.
Environment deletion can only remove obligations; an already scheduled pass
observes the removal. Independent SQL and other DB roots are outside the existing
process-local notification contract.

No active dated session means no recurring reads or provider calls. Overdue
batches and failures retain a bounded retry, while first writes and failed
reconciliation survive drain. A missing expiry retains the existing behavior
(no inferred expiration); sleep safety still treats unsupported live resources
conservatively. Provider cancellation, failure state, and historical resource
verification keep their existing semantics. No Cloud alarm coverage changes.

<a name="source-doc-idle-environment-cleanup--historical-retry-test-observation"></a>

#### Historical retry test observation

The historical verification worker intentionally does not delay server readiness.
Its provider sweep finishes before the following database pending-state read
registers a retry deadline. The regression test now waits for that future
deadline before inspecting it; sweep completion alone is not scheduler settlement.
The runtime worker, retry interval, and readiness contract are unchanged.

A controlled 150ms delay before the real pending-state query reproduced the
current CI failure: the immediate assertion observed a null deadline. The
corrected assertion passed with the same delay. The temporary delay was removed,
and all 14 cleanup tests passed against an isolated PostgreSQL database. The
existing external test-database hook is carried at the stack foundation so
intermediate branches can use this same verification path.

An initial attempt at the foundation could not start embedded PostgreSQL because
that earlier branch lacked the external fixture hook. A broader fixture wait for
all idle holds to clear then failed three cases that legitimately retain pending
cleanup obligations. That wait was removed. Only the historical deadline assertion
changed; its requirement is now a deadline strictly in the future. The complete
suite passes with the original readiness and idle-hold behavior preserved.

---

<a name="source-doc-idle-execution-control"></a>

## Execution-control workers and idle instances

来源 `doc/idle-execution-control.md`

<a name="source-doc-idle-execution-control--execution-control-workers-and-idle-instances"></a>

### Execution-control workers and idle instances

Execution-control maintenance uses the shared delivery coordinator instead of an
unconditional 15-second interval. This changes when recovery is inspected; it
does not change the authority, evidence, locking, idempotency, or cleanup rules
inside the six owning services. No table or migration is added.

<a name="source-doc-idle-execution-control--duties-and-durable-state"></a>

#### Duties and durable state

| Duty | Trigger and durable source | Remaining scheduled work | Quiet condition |
| --- | --- | --- | --- |
| Abandoned finalization | Committed control-deadline writes on `heartbeat_runs` and `native_run_finalizations`; committed run transitions that leave a result-less `observed` owner on a failed, timed-out, or interrupted native run | Earliest non-null control deadline, or earliest lease expiry of such an owner whose environment leases are settled; a due row still present after recovery retries after 15 seconds | No control deadlines and no such owner |
| Safe native replacement | Committed run transitions and reconciliation decisions; existing failed run/coordinator rows | Retry while the existing replacement predicate selects a candidate, including one awaiting provider termination or sandbox release | No replacement candidate, or a recorded successor/denial |
| Reconciled continuation | Committed recovery-action marking/resolution; `evidence.continuationDelivery` | Retry pending delivery after 15 seconds | No resolved action awaiting continuation delivery |
| Execution status | Committed run status writes; `execution_status_delivery_id` | Retry while a delivery marker remains | All markers acknowledged |
| Automatic disposition | Committed run/recovery-action changes; existing eligible recovery-action queries | Retry while a selected action still needs disposition or an obsolete conversation hold remains | No eligible action/hold; resolved history alone is quiet |
| Local login cleanup | Committed local login creation; existing `adapter_auth_sessions.expires_at` | Earliest local login expiry; retry overdue failed cleanup | No local login expiry remains |

Each worker runs once on startup to restore durable obligations. Passes are
coalesced at the former 15-second resolution: a tenant's repeated writes cannot
force continuous global scans. This is a minimum spacing between requested
passes, not a recurring poll; an empty worker never arms that spacing by itself.
A newly discovered deadline within the spacing window runs at its end, retaining
the former maximum 15-second scheduling resolution. Future deadlines outside
that window retain their exact due time. Workers remain
independent: a slow replacement proof cannot stall status delivery. Batches and
failed obligations retain the existing 15-second retry budget; empty workers do
not repeatedly inspect the database. Login authorization still checks expiry on
use even before physical cleanup completes.

<a name="source-doc-idle-execution-control--producer-contract"></a>

#### Producer contract

`notifyExecutionRunWork(transaction)` signals the run transition's status,
finalization, replacement, and disposition consumers before the write. Existing
transaction owners call it directly. Standalone deadline and recovery-action
writes use `writeExecutionControl` to give the write a transaction boundary.
Nested transactions retain the existing outer-commit notification semantics.

Producer coverage includes heartbeat status transitions, legacy terminalization,
native finalization and restart/failure settlement, replacement successors and
denials, recovery-action upserts/resolution, operator reconciliation, control
deadline creation/cancellation, and local login creation. Workers acknowledge
existing records rather than creating a second queue. The replacement and
disposition pending checks reuse the executing services' eligibility queries.

This is the existing single live server / shared `createDb` owner signal model.
Independent SQL writers or separate replicas must integrate notifications; these
workers do not continuously discover unannounced external writes. Startup still
recovers committed rows after process loss. Uncertain commit handling remains in
`packages/db/src/work-signals.ts`.

<a name="source-doc-idle-execution-control--lifecycle-and-verification"></a>

#### Lifecycle and verification

A worker consumes a requested generation only after its sweep and deadline
inspection succeed. Writes during a sweep, startup during drain, and a failure
before drain remain pending for resume. Passive waiting during drain performs no
worker SQL. Shutdown uses the coordinator to unsubscribe and await in-flight work.

`server/src/__tests__/execution-control-work.test.ts` covers empty and retained
history with the real sweep implementations, a real producer inside an outer
commit/rollback, saved deadlines, deadline replacement/cancellation, durable
status retries, recovery continuations, independent duties, and drain/resume.
Database tests use embedded PostgreSQL by default. An isolated external test
instance can be supplied through `PAPERCLIP_EXECUTION_SLEEP_TEST_DATABASE_URL`;
the database must have a dedicated name ending in `_test` and is cleared by the
suite. Never use a tenant database.

Worker quiet is not host sleep authorization. The existing idle-safety blockers
remain, and Cloud's external wake contract does not gain coverage for execution
or login deadlines through this change. Provider suspension and wake must be
qualified separately before relaxing those blockers.

---

<a name="source-doc-idle-gateway-credential-expiry"></a>

## Gateway credential expiry and idle behavior

来源 `doc/idle-gateway-credential-expiry.md`

<a name="source-doc-idle-gateway-credential-expiry--gateway-credential-expiry-and-idle-behavior"></a>

### Gateway credential expiry and idle behavior

Gateway sessions and named gateway tokens already persist their expiry times.
`cleanupExpiredSessions` remains the owner of physical deletion. Authentication
continues to check expiry, revocation, company scope, run ownership, and active
run state on use. No table, authorization rule, or external alarm is added.

<a name="source-doc-idle-gateway-credential-expiry--producer-inventory"></a>

#### Producer inventory

- `createSession` registers intent before inserting a run-bound session in a
  transaction. Its existing audit and returned credential remain unchanged.
- `createNamedGatewayToken` registers intent before inserting an expiring token
  in a transaction. A token without an expiry owes no expiry cleanup and does
  not notify this worker.
- Last-use updates do not change expiry. Token/session revocation, including
  heartbeat completion and connection removal, also leaves the saved expiry
  intact. Revoked rows retain the same physical deletion deadline.
- Gateway/company deletion removes dependent rows and can leave one harmless
  stale deadline. It cannot create overdue work. No supported service changes
  a saved credential expiry after creation.

The database signal layer owns outer commit, rollback, savepoints, and uncertain
outcomes. The worker supports producers sharing that signal owner. Independent
SQL writers and another process need a separate live ingress contract. Startup
reconstructs existing rows but does not provide continuous replica discovery.

<a name="source-doc-idle-gateway-credential-expiry--worker-contract"></a>

#### Worker contract

`nextCredentialExpiryAt` reads one earliest non-null expiry from each table using
expiry-first indexes, then compares those at most two values. The migration adds
the session expiry index; the token expiry index already exists.
An empty credential store or retained non-expiring tokens returns no deadline.
`registerGatewayCredentialExpiryWork` supplies cleanup and deadline selection to
the shared `registerDeadlineWork` helper. Provider and authentication behavior
stay in the gateway service; startup only registers the worker.

The worker starts where the old startup cleanup ran. With heartbeat scheduling
enabled, committed changes and actual expiry times replace the recurring cleanup
call. With heartbeat scheduling disabled, the existing startup-only cleanup is
preserved. Tool action-review recovery is a separate obligation and is unchanged.

Token and session deletion are each bounded to 500 rows per pass. Session
selection orders by expiry and rechecks expiry when deleting the selected IDs.
A remaining overdue expiry schedules another pass after 30 seconds. Failed reconciliation also
retries at that bound. No unfinished reconciliation or future expiry means no
recurring SQL. A generation retains writes arriving during reconciliation.
Startup restores deadlines; drain retains first writes without passive SQL;
resume completes overdue cleanup. The coordinator owns shutdown and waits for
in-flight work.

Sequential committed writes are coalesced for up to 30 seconds after a
successful cleanup pass, matching the former heartbeat cleanup cadence. A
previously loaded expiry can preempt that window. A newly reported credential
may physically remain until that bounded follow-up; authentication still rejects
it immediately at expiry. A successful pass with no future expiry and no new
notifications creates no timer. This uses the shared optional notification
coalescing capability, promoted from the later plugin/decision recovery slices;
workers that omit it retain their existing behavior.

<a name="source-doc-idle-gateway-credential-expiry--evidence-and-limits"></a>

#### Evidence and limits

The concurrent session index runs through the migration executor's existing
per-file top-level path. Initial application and repeat application were tested.
A PostgreSQL plan with 20,000 sessions and 20,000 tokens, including 19,000
non-expiring tokens, used both expiry indexes and read one row from each.
This establishes bounded lookup on that fixture, not production latency.

The new PostgreSQL suite exercises real session/token creation, configured idle
state, non-expiring history, expiry ordering, revoked-token cleanup, outer commit
and rollback, startup reconstruction, a backlog larger than one cleanup batch,
and drain/resume. It tests expired authentication before deferred physical
cleanup, through both session and named-gateway entry points. Existing gateway
acceptance and server-startup tests cover the changed integration boundaries.

Use only disposable migrated databases for the test URL overrides. Their names
must end in `_test`; the suites delete their fixtures. Ordinary CI uses embedded
PostgreSQL. Test credentials are synthetic and no external provider is contacted
by the expiry suite.

The migration proves worker behavior, not host suspension. Existing Cloud idle
proof remains conservative. An in-process deadline cannot wake stopped compute;
external wake coverage must be verified before changing sleep eligibility.

<a name="source-doc-idle-gateway-credential-expiry--related-unmerged-token-lifetime-work"></a>

#### Related unmerged token-lifetime work

At implementation time, PRs #17221 and #17274 change run-scoped token lifetime
and cleanup eligibility. This slice preserves the current master policy and
changes scheduling only. When combining those changes, the deadline query and
producer signals must use the same token eligibility as cleanup: run-token idle
markers must not schedule the operator-token expiry worker. Keep the run-liveness
reaper with its own owner and retain both regression suites. A conflict-free
text merge alone does not prove this integration.

<a name="source-doc-idle-gateway-credential-expiry--notification-amplification-review-repair-2026-10-27"></a>

#### Notification amplification review repair (2026-10-27)

Ten sequential real session/token creation transactions reproduced ten extra
instance-wide cleanup passes. With coalescing they cause one follow-up pass.
A separate 501-session fixture reproduced the unbounded delete, then passed
with 500 removed initially and the remaining overdue row removed at the saved
30-second retry. A still-valid session survives both passes. The tests also
preserve an already loaded expiry only 500 milliseconds away and verify that a
new one-second session is rejected while physical cleanup waits for coalescing.

The initial full run exposed four outer-transaction tests whose fake-clock wait
expected the intent hold to release before the new coalescing follow-up. Their
settlement helper now advances the clock through that window while preserving
the original commit/rollback assertions. The complete gateway expiry, gateway
acceptance, custom-image deadline, and startup suites pass: 147 tests in four
files. Server typechecking also passes on the owning branch. This is local
behavioral evidence; combined-stack and fresh remote checks remain required.
The full local test:run remains unverified because of embedded PostgreSQL
startup/capacity limits; the two real gateway suites used separate migrated,
task-owned disposable PostgreSQL databases.

A later combined run exposed a test-clock overshoot: repeated blind 30-second
advances could expire the future session before its intermediate assertion.
The settlement helper now lets real SQL settle and advances only to an actually
armed follow-up within the coalescing window. All 12 credential expiry tests pass
on the owning gateway branch with the existing exact-deadline and transaction
assertions intact. This follow-up changes the test fixture only.


<a name="source-doc-idle-gateway-credential-expiry--one-shot-cleanup-preserves-complete-backlog-removal"></a>

#### One-shot cleanup preserves complete backlog removal

Review found that bounding worker passes also truncated startup cleanup when the
heartbeat scheduler was disabled. That path calls cleanup only once, so it could
leave every expired token or session after the first 500 rows indefinitely.

`cleanupExpiredSessions` now drains the existing backlog in 500-row SQL batches
by default, using one fixed expiry cutoff for the invocation. The deadline worker
opts into `singleBatch: true` and retains its existing coalescing and next-page
deadline. Future and nonexpiring credentials survive both paths. The return value
still counts deleted sessions, as before. No periodic fallback was added.

Three real-PostgreSQL regressions reproduced the truncation with 1,001 expired
sessions, tokens, or both, without registering a worker. They pass after the fix.
All 55 expiry/startup cases pass, including the existing worker's 501-row bounded
pass and commit/rollback tests. The original explicit-cleanup compatibility case
and server typecheck also pass. Evidence is in `/tmp/sleep-master-gateway-manual-`
logs: `red`, `green`, `compatibility`, and `types`. This fixes one-shot behavior;
it does not establish provider suspension or complete the stack's CI acceptance.

---

<a name="source-doc-idle-grok-dispatch"></a>

## Idle Grok routine dispatch

来源 `doc/idle-grok-dispatch.md`

<a name="source-doc-idle-grok-dispatch--idle-grok-routine-dispatch"></a>

### Idle Grok routine dispatch

The Grok dispatcher previously started a one-second timer whenever public MCP
was configured. Each tick read experimental settings, even when Grok was
otherwise disabled. Enabled ticks scanned prepared dispatches regardless of
whether any work existed. The disabled baseline regression observed three
settings queries in 3.2 seconds.

The dispatcher now registers with the existing delivery coordinator and shared
scheduler. It performs one startup reconciliation. The worker becomes quiet
when Grok is disabled or when no prepared dispatch remains. Quiet means no
recurring worker SQL or provider calls, including with retained terminal history.
This does not establish whole-instance or database suspension.

<a name="source-doc-idle-grok-dispatch--ownership-and-producers"></a>

#### Ownership and producers

`grokRoutineService.reserve` is the only supported creator of prepared dispatches.
It signals intent before its insert in the existing transaction. Route verification,
manual retry of a confirmed rejection, and native-broker assignment admission all
use this service. The native broker passes its transaction, so the wake follows
the outer commit. Savepoint release is not publication; rollback does not send.

`instanceSettingsService.updateExperimental` signals the same queue before its
existing transactional update. This covers enableNativeRunner
and enableGrokBot changes, including caller-owned outer transactions. It permits
prepared work retained while disabled to resume when enabled. Managed settings
and environment overlays are process configuration and are reconstructed on restart.
Other settings writers update general/default-environment fields, not these flags.

All other dispatch writers move rows away from prepared: send claims, delivery
settlement, acknowledgement, explicit recovery, assignment completion, and
revocation. None reopens a row as prepared. They cannot introduce hidden new work.
A previously scheduled backlog pass may observe cancellation and disarm.

Signals cover the current process's shared database owner and child pools.
Independent SQL writers or another process need explicit ingress integration;
this change does not claim cross-process notifications. Startup reconstructs
committed prepared rows from the existing dispatch table. No queue table is added.

<a name="source-doc-idle-grok-dispatch--delivery-and-recovery"></a>

#### Delivery and recovery

The Grok service continues to own current authority checks, binding locks,
prepared-to-sending compare-and-set, secret access, provider delivery, and outcome
settlement. The worker does not interpret provider payloads or relocate policy
into app wiring. A foreground send and background recovery share the durable
claim; only the winner contacts the provider.

Each pass processes at most ten prepared rows. The next lookup uses the same
predicate and schedules the existing one-second cadence only while prepared work
remains, or after a reconciliation failure. New commits wake the shared worker;
its deadline adapter preserves requested generations through concurrent changes
and drain. The partial created_at/id index keeps both selection and pending-work
lookup independent of retained completed history. The migration builds it
concurrently, is replay-safe, and uses the normal snapshot-retention workflow.

The existing send-error policy is preserved: if sending throws and the row is
still prepared, the dispatcher cancels it. A row already claimed as sending is
never reset or replayed. Accepted, sending, unknown, acknowledged, rejected, and
cancelled rows do not become automatic retry work. Explicit operator retry still
creates a new intent only for confirmed rejection. This migration does not claim
exactly-once delivery or resolve uncertain provider outcomes automatically.

<a name="source-doc-idle-grok-dispatch--lifecycle-and-sleep-boundary"></a>

#### Lifecycle and sleep boundary

The app registers only when public MCP is configured, after the shared coordinator
exists. Registration does not delay readiness for a provider send. The coordinator
tracks startup work and joins admitted sends on shutdown. Abort prevents the next
row from starting; existing HTTP timeouts bound a current transport operation.
Later prepared rows remain durable for restart.

Drain and warm standby retain pending requests without passive worker queries.
Resume uses the same coordinator retry path; a first write or failed sweep cannot
be forgotten merely because dispatch was paused. A disabled feature may retain
prepared rows without scheduling a scan; a committed settings change reactivates
it. Disabled feature state is not permission to discard durable work or relax
Cloud sleep guards. Existing binding/assignment/hold blockers remain unchanged.

<a name="source-doc-idle-grok-dispatch--verification"></a>

#### Verification

- The baseline failed the disabled-feature quiet assertion with three SQL reads.
- 21 real-PostgreSQL lifecycle cases cover disabled/configured idle, first real
  reservation, prepared startup recovery, all six non-prepared states, re-enable,
  outer commit/rollback, drain/startup, failed scan through drain, concurrent
  enqueue, two-page draining, foreground claim overlap, expired unsent work,
  settings transaction rollback/commit, and shutdown joining a send.
- The existing 45 Grok qualification cases and 39 startup cases pass together
  with the new suite: 105 cases total.
- The four affected settings suites pass 154 cases (259 selected cases total).
- Workspace typecheck, production build, migration checks and replay pass. A
  generic-plan probe with 40,000 completed dispatches and one prepared row uses
  the partial index for both queries (six shared buffers including the routine
  join; 0.032ms batch and 0.025ms next-work execution in this local probe).
- Remote PR review and CI must pass before the slice is ready.

The tests use the existing real OAuth/agent/routine fixture and a controlled
provider response. A validated disposable external PostgreSQL option permits
local execution where embedded PostgreSQL is unavailable; CI retains embedded
PostgreSQL by default. Provider-host suspension is outside this local proof.


<a name="source-doc-idle-grok-dispatch--current-parent-reconciliation"></a>

#### Current parent reconciliation

The normal merge of target parent `85ce6545bf` preserves its complete tree outside
this duty's explicit files. Grok dispatch, reservation, settings and app wiring
are unchanged from the preceding candidate. The index is regenerated as
`0391_third_roulette.sql`, with concurrent/idempotent execution. All 389 parent
journal entries are unchanged; five generated snapshots remain (0387–0391).
Schema drift, migration safety/numbering and fresh apply/replay on two isolated
PostgreSQL databases pass.

All 273 cases in nine complete suites pass at `6d81746fe2`: dispatch lifecycle,
Grok qualification, server startup, scoped deadlines and all five instance-settings
suites. Server typecheck and production build pass with the current Runner vendor.
The earlier 259-case and populated-plan measurements above remain historical
evidence; fresh exact-head reviews and CI are required.

An earlier browser CI run failed during agent-chat fixture restoration with a
lock timeout/HTTP 500; the subsequent case observed the experiment left enabled.
Those failures were not dispatcher assertions and are retained in the evidence.
The later pre-reconciliation `a74305e2b4` checks were terminal and green. Neither
that older result nor local acceptance substitutes for this candidate's CI.

---

<a name="source-doc-idle-incoming-wake"></a>

## Authenticated incoming-wake proof

来源 `doc/idle-incoming-wake.md`

<a name="source-doc-idle-incoming-wake--authenticated-incoming-wake-proof"></a>

### Authenticated incoming-wake proof

The Cloud control signer can attach `idleCapabilities.incomingWake` to an owned
`task-drain:read` assertion. The tenant verifies the existing stack, action,
audience, expiry and one-use request ID, then validates the closed capability
shape. A tenant query, browser session, API key or forwarded identity header
cannot install this capability. Unknown versions and routes fail closed.

The report uses outer version 3 and includes the exact version-1 incoming proof.
Cloud compares its requested capability and the initial/final proof before stop.
Without this capability, versions 1/2 and all existing ingress blockers remain.
Older Cloud/app combinations retain their conservative behavior.

<a name="source-doc-idle-incoming-wake--supported-profiles"></a>

#### Supported profiles

`tenant-api-http-v2` allows saved agent and board API key rows to remain while
sleeping. Cloud resolves the target from its verified host registry, coalesces a
bounded wake, waits for tenant readiness, refreshes routing, then forwards the
original HTTP request once. Ordinary `/api/instance` administration routes are
included. The separately reserved Muse protocol, non-API MCP routes, upgrades,
encoded/noncanonical paths and methods outside GET/HEAD/OPTIONS/POST/PUT/PATCH/
DELETE do not gain this wake path.

The Cloud capability authenticates the **host's ability to receive work**. Opaque
tenant keys are authenticated only by the awakened tenant, under current key,
expiry, user, membership, company, agent and resource permissions. No raw key or original
credential hash is copied into Cloud. A signed final-drain projection supplies
only per-cycle derived wake fingerprints. Unknown inputs cannot consume
provider-start quota. Tenant authentication still rejects any later revocation.

Successful current board/agent key authentication followed by a successful HTTP
response retains ten minutes of local API activity, measured with a monotonic
clock. Further successful use extends the deadline. Rejection, expiry, revoked
membership, failed requests and drain refusals do not extend it. The existing
local-work probe observes this timestamp; there is no timer, SQL, renewal or
network work from the hold, and browser-entry metrics are unchanged.

`github-broker-events-v1` uses the durable Cloud connector queue from the existing
connector-event wake protocol. The signed proof binds the current enrolled
connector instance and canonical fingerprint of all current GitHub bindings.
The tenant reconstructs those bindings through the original connection-event
owner and exact completed GitHub bot registration ownership. An active broker
bot can retain its endpoint and paired channel connection only when setup has
finished and every binding matches. Missing, foreign, changed, unsupported or
unsettled binding state prevents sleep. Original GitHub signature verification
and current endpoint/connection authorization still run on delivery.

Personal GitHub MCP connections additionally owe credential continuity work.
This change exposes their required connection IDs but keeps them blocked. The
stacked domain-deadline change must supply its inspected future continuity proof
before those rows can be exempted. A signed catalog name alone is insufficient.
Legacy scheduled alarms remain conservative when combined with ingress until
that downstream composition is present.

<a name="source-doc-idle-incoming-wake--delivery-and-admission-guarantees"></a>

#### Delivery and admission guarantees

Synchronous HTTP is not durable acceptance. A request arriving during stopping
or cold start is held only before forwarding, under finite capacity/time bounds.
An active-route race with tenant drain returns its real 503 and Retry-After;
clients retry through their normal API/domain idempotency contract. A streamed
mutation is never automatically replayed after an ambiguous upstream outcome.
Wake/readiness failure, manual suspension, deployment recovery holds, wrong
hosts and exhausted admission return non-success without acknowledging work.

Broker events have stronger persistence: the existing queue target survives a
lost wake hint, failed wake, process restart and lease expiry. A 202 hint does not
settle delivery. Only the current event lease acknowledgment does. Duplicate
transport delivery uses the domain's existing receipts/atomic claims.

Cloud API admission is explicitly bounded per process: 64 waiting requests,
8 per stack, 4 per source, 32 pending provider preparations; source request
budget 24/minute, source wake budget 3/10 minutes, stack wake budget 8/hour,
and aggregate wake budget 32/minute. Readiness waiting is at most 90 seconds.
A timed-out provider preparation remains coalesced until it actually settles.
The stack budget accommodates ordinary ten-minute quiet cycles with boundary
headroom. These are availability limits, not an unrestricted API promise.
Only the existing explicitly configured trusted-proxy hop contract may resolve
a forwarded source IP; otherwise the socket address is used. A shared proxy/NAT
therefore shares its source limits and can receive truthful retry refusals.

<a name="source-doc-idle-incoming-wake--explicit-remaining-coverage"></a>

#### Explicit remaining coverage

Direct GitHub, routine, Slack, voice and X webhooks retain their existing
configured-ingress blockers until their exact response budget, retry/retention,
authenticated wake and replay contracts are qualified. Cloud X forwarding by
itself does not establish wake. Saved outbound HTTP MCP remains passive under
its existing narrow rule; public MCP/SSE subscriptions, Dot, Muse and gateway
resources retain their own blockers. Discord Gateway, local MCP stdio, and other
required persistent sockets need owner-proved stop, reconnect and sequence replay.
Telegram/Teams/Photon transports require their own actual producer/lifecycle
classification. Hosted previews belong to their separate ingress changes.

The source/loopback/PostgreSQL tests establish the exercised protocol boundaries;
they do not establish a fleet deployment, actual provider/Neon suspension,
provider startup latency or cost savings. Deployed combined qualification remains
separate and must include every enabled transport.


<a name="source-doc-idle-incoming-wake--pre-wake-api-admission"></a>

#### Pre-wake API admission

The v2 API profile requires an authenticated per-sleep-cycle key projection before compute stops. The signed challenge is derived from the newly random owned idle hold and stack. In the same read-only snapshot, the app projects up to 1000 active key rows into domain-separated salted fingerprints; original key hashes and raw keys stay private. Board-key expiry is carried and enforced before wake. Unknown, duplicate, malformed or overflow projection fails closed. The complete initial and final receipts must match; changing a credential or challenge refuses stop.

Cloud stores the final receipt in one internal stack column under the sleep operation lock. Unknown requests cannot consume provider-start quota. Possession of a matching snapshot key only admits a bounded wake; tenant authentication and current permissions still run on delivery. A key revoked after the snapshot can therefore receive no tenant authority, even if it once qualified for wake. Wake claims recheck the exact cycle, matching key and expiry atomically. Normal next sleep re-reads revocations. Successful wake, manual/archive/delete or a known sleep abort clears the receipt; uncertain stop and a same-cycle failed wake retain recovery. A restarted host reads the durable receipt. No global TTL strands nonexpiring saved keys during long sleep, and no periodic credential refresh worker is added.


Removed GitHub endpoints are retained history only after the ordinary removal
writer archives the endpoint with its timestamp and generation, archives and
disables the same-company channel connection, clears its credential references,
and releases endpoint leases. Any retained lease, incomplete registration or
malformed cleanup state still blocks. This exemption covers only GitHub; archived
persistent transports remain blocked. Actions, deliveries and publications keep
their separate completion checks even when their endpoint has been removed.

The service also keeps its existing local-work probe active while runtime
initialization or retirement is unsettled. Both supported runtime registries
report failed retirement even after `get` and `list` hide the runtime. Successful
owner retry clears that debt; a failed full service shutdown retains the probe.
These checks read process-local state and add no polling, network or SQL.

---

<a name="source-doc-idle-interrupted-tool-recovery"></a>

## Interrupted tool-action recovery

来源 `doc/idle-interrupted-tool-recovery.md`

<a name="source-doc-idle-interrupted-tool-recovery--interrupted-tool-action-recovery"></a>

### Interrupted tool-action recovery

An executing tool-action request has an existing ten-minute stale deadline from
its `updatedAt` claim timestamp. Recovery now registers the earliest actual
claim deadline with the shared scheduler. It no longer scans executing requests
on every aggregate maintenance tick.

<a name="source-doc-idle-interrupted-tool-recovery--ownership-and-producers"></a>

#### Ownership and producers

The gateway owns execution claims, provider calls, and result settlement. The
new interruption service owns only the deadline query and stale-row settlement.
The worker uses the existing deadline registration and exposes no provider
protocol or signed argument representation to the scheduler.

The review write helper signals interruption alongside approved recovery and
pending expiry. All three agent claim paths and the Test-tab claim use that
helper. Test-tab outcomes already commit both rows inside it. Agent pre-dispatch
and execution failure settlement uses the same notification transaction, and
successful or failed direct execution request updates now notify before writing.
Administrative review transitions continue to use the same existing boundary.

Unrelated pending review changes can cause a bounded empty reconciliation. They
do not create a periodic deadline. Process-local signals cover the existing
single-active-writer database owner; independent writers require a wake contract.

<a name="source-doc-idle-interrupted-tool-recovery--settlement-and-quiet-states"></a>

#### Settlement and quiet states

The query uses a partial executing-request index and reads one earliest row.
There is no deadline after all executing claims settle. Retained terminal
requests and configured-but-idle tools produce no recurring worker queries.

At the deadline, settlement locks invocation then request, matching the existing
execution-failure lock order. It rechecks the claim status and timestamp after
locking. A changed or completed claim cannot be settled from an earlier scan.
Unknown outcomes atomically mark both rows failed with
`tool_execution_outcome_unknown`. Recovery never calls the external provider.

A saved terminal invocation is authoritative. Recovery repairs its request to
executed or failed without replacing the saved result, failure reason, or
completion time with an unknown-outcome failure. This covers a crash between
legacy invocation completion and request settlement. Interaction projection
runs after the transaction through the existing gateway owner. A failed
projection still relies on the separate projection-repair duty.

A database failure rolls back both outcome rows and retains a 30-second retry.
Startup reconstructs saved deadlines. Drain pauses dispatch without forgetting
the first claim or failed retry; resume processes overdue claims. Completion
notifications cancel unnecessary future scans. The scheduler-disabled path keeps
one startup pass. The public combined review sweep retains its existing duties.

<a name="source-doc-idle-interrupted-tool-recovery--verification-and-limits"></a>

#### Verification and limits

Sixteen new real-PostgreSQL cases cover real foreground execution activation
and completion, configured idle and terminal history, restart/deadline timing,
six saved terminal invocation states, first-write drain/resume, outer commit and
rollback, transactional failure/retry, concurrent claim change, and multi-page
settlement. The service/startup selection passes 136 tests on the combined parent-review
head. Workspace typecheck/build and migration safety checks pass on that head.
Migration application and reapplication passed. The combined run also exercised
469 tool-access tests: 468 passed and an unchanged connection-archive case timed
out under concurrent build load. That case passes in isolation. The separate full tool-access suite passes all
469 tests and gateway acceptance passes all 92 (697 across the final selections).
Fresh full CI/review remains required.

The first typecheck caught optional approval IDs losing narrowing in transaction
callbacks; capturing them before the callback fixes it. Two new fault/transaction
cases initially waited for idle before advancing their next fake-clock retry.
They now advance time while waiting for the authoritative outcome, and the full
selection passes. These are fixture corrections, not permission to clear an
unresolved work hold.

The ten-minute policy is unchanged. Active provider execution, unknown external
outcomes, and other worker obligations still prevent unsafe sleep. No Cloud
eligibility or external-alarm coverage changes here. Worker quiet is not evidence
of whole-instance or database suspension.

<a name="source-doc-idle-interrupted-tool-recovery--sequential-write-cost-correction-october-27"></a>

#### Sequential-write cost correction (October 27)

Review found that sequential tenant writes could each request a global
interruption pass, even when no execution was stale. A real-SQL regression
created ten tool review requests through the gateway and allowed each preceding
pass to finish. It measured 11 stale-claim scans including startup. Concurrent
notification coalescing alone did not cover this sequence.

The worker now uses the existing deadline helper's 30-second notification
coalescing window, matching the former default maintenance cadence. The same
regression measures one startup scan and one follow-up scan for those ten
requests, then no worker SQL through an additional idle hour. A loaded stale
claim deadline only 500 milliseconds away still preempts the window and
quarantines the unknown outcome without invoking the provider. Foreground
execution and result settlement remain immediate. Newly discovered work can
wait up to this window; the ten-minute stale-claim policy is unchanged.

This is the bounded-frequency alternative raised in review. Discovery is still
instance-wide, and real stale backlogs still drain through the existing pages.
It does not claim company-isolated scans or constant cost for a real backlog.
No notification and no saved execution deadline means no periodic scan. No new
table, index, or scheduler is added. Startup, drain, retry and shutdown retain
the existing owners.

The first full verification passed 175 cases and failed three fake-clock waits:
settlement writes leave a notification pending for its coalesced follow-up, so
waiting for the idle hold without advancing that armed deadline cannot finish.
An initial shared clock adjustment then advanced an unrelated five-second
expiry test too far (177 passed, one failed). The adjustment is now confined to
the interruption tests. It lets real SQL finish and advances only to an actually
armed short follow-up. The imminent-deadline test checks quarantine before that
30-second window and separately waits for eventual quiet. Product assertions
were retained.

The final complete gateway-service and startup-wiring suites pass all 178 cases
without skips, and server typechecking passes, on owner source based on
`e255d8eff3363cf0bb63541bdc7ef055d4321f83`. The attempted third test selector
`deadline-work.test.ts` did not exist at this owner; no separate helper-suite
pass is claimed. The shared helper is exercised by the full gateway suites.
Fresh combined-source checks and remote review remain required.

---

<a name="source-doc-idle-issue-monitors"></a>

## Issue monitor scheduling

来源 `doc/idle-issue-monitors.md`

<a name="source-doc-idle-issue-monitors--issue-monitor-scheduling"></a>

### Issue monitor scheduling

Paperclip reconstructs monitor deadlines from saved issue rows at server startup.
While running, supported issue, execution, company, and native-run services
notify the monitor worker when their database transactions commit. The worker
uses those notifications to re-read durable state. It does not depend on a
process-local queue count for correctness.

Notifications are batched for up to the configured heartbeat interval (normally
30 seconds). This bounds global monitor scans during frequent task edits. An
already-known monitor deadline can fire earlier than the batching window.
After all work settles, no periodic monitor scan remains. Pending claims and
failed or deferred admissions retain their bounded deadlines.

A monitor deadline is the earliest time for a check. An active native run or an
unfinished finalization holds the check until the prior work settles. The task
banner and composer monitor notice stay hidden while a task-linked run is queued
or running. A saved follow-up schedule does not mean the active agent is waiting.
Once the run clears, a retained monitor shows its countdown and Check now again.
Finalization notifications restore monitor scheduling from the saved rows; they
do not bypass execution admission.

Both idle drains and ordinary maintenance drains pause monitor dispatch. The
worker retains its pending request without repeatedly reading monitor tables.
After an explicit drain stop or TTL expiry, a bounded in-memory retry resumes
that request. Shutdown cancels local timers; restart reconstructs durable work.

<a name="source-doc-idle-issue-monitors--supported-writers"></a>

#### Supported writers

Use Paperclip's API and services to create or change monitor work. These writers
share the serving process's database-work notification scope, including nested
transactions and uncertain commit reconciliation. Supported import paths also
use these service boundaries or startup reconstruction.

Independent SQL clients, other service processes, and additional server replicas
do not publish into that process-local scope. Their direct writes are not
supported live monitor producers. Restart reconstructs saved rows, but that is
not a live cross-process delivery guarantee. Such integrations need an explicit
ingress or durable notification contract before they can rely on monitor wakes.
There is no unconditional recovery poll for unsupported writers.

<a name="source-doc-idle-issue-monitors--scope-of-the-sleep-claim"></a>

#### Scope of the sleep claim

An idle monitor worker can stop its SQL activity. This alone does not prove that
the host or database will suspend. Cloud's existing external alarm and sleep
safety checks remain in place; an in-process timer cannot wake a suspended host.

---

<a name="source-doc-idle-join-request-retention"></a>

## Join request retention while idle

来源 `doc/idle-join-request-retention.md`

<a name="source-doc-idle-join-request-retention--join-request-retention-while-idle"></a>

### Join request retention while idle

Pending join requests already have durable activity timestamps. Retention now
uses their next 90-day archive deadline instead of including them in the main
maintenance tick's attention-feed scan. The regular attention UI still includes
join requests. This changes automatic retention discovery, not access approval.

<a name="source-doc-idle-join-request-retention--owner-and-eligibility"></a>

#### Owner and eligibility

`join-request-retention.ts` owns candidate eligibility, its locked recheck and
deadline. `decision-retention-sweep.ts` shares bounded paging, per-row retention
transactions and failure handling with the approval-retention owner. The shared
sweep consumes normalized candidates; each owner retains its table/query policy.
A candidate is a pending_approval request belonging to an active company, with
an invite whose company matches the request. Kept and already archived items do
not schedule work. Invite expiration or revocation does not remove the existing
attention item and therefore does not disable its retention. No provider policy
is interpreted by the worker or shared scheduler.

The next deadline is the earliest eligible updatedAt plus 90 days, rounded up
in SQL to the scheduler's millisecond resolution. It must not wake a fraction of
a millisecond early and then wait thirty seconds for recovery. The partial
pending index orders updated_at and id. Resolved request history is excluded by
the index predicate. Each pass attempts at most 100 due rows. The private cursor
preserves database timestamp precision so a failed page cannot starve later work.
Errors keep the shared 30-second retry; successful full pages continue until
work is exhausted. No eligible rows means no scheduled SQL or network scan.

Each candidate is re-read under its request row lock before retention changes.
A writer that wins that lock first is rechecked before archival. If archival
commits first, a later activity write leaves the item archived until explicit
revival; updating activity does not clear existing retention choices. The tests
cover the writer-first race and the archive-first committed outcome. Supported
invite replay expires before the 90-day cutoff and Slack access replay deduplicates;
a future producer that needs to reappear after archival must request revival.
The shared retention owner still controls keep, archive/revive, version checks,
activity logging, and notification creation. Archiving does not approve or reject a join.
Join requests have no origin agent, so their archival creates no agent delivery.
Company and invite joins preserve existing visibility policy; this does not add
cross-table serializability beyond the existing retention contract.

<a name="source-doc-idle-join-request-retention--producer-audit"></a>

#### Producer audit

| Producer | Notification boundary |
| --- | --- |
| Invite acceptance creates a pending request | Existing acceptance transaction, before the request insert |
| Supported gateway invite replay changes activity | Small writeJoinRequestChange transaction around the existing SQL update |
| Automatic human approval after acceptance | Same helper around the status update |
| Explicit approval and rejection | Same helper around the status update |
| Slack self-service access request | Existing platform transaction, before the request insert |
| Company pause, resume, archive, or deletion | Company-level retention notification inside the existing transaction |
| Budget-driven company pause or resume | Same company notification in the accounting transaction |
| Keep/unkeep, manual archive/revive, accepted archive proposal | Existing typed retention notification now routes join_request to its worker |

Provider calls, membership grants, and unrelated route behavior stay outside the
small SQL mutation helper. Nested callers retain the existing outer transaction
settlement and uncertain-outcome protocol. The access router itself requires a
root database connection; it is not wrapped in a caller transaction.

API-key consumption only permits an already-approved request. It cannot create
pending retention work and does not acquire a new wrapper or signal. Invite
acceptance that reuses a human request does not update that request. Revocation,
expiry, and acceptedAt changes do not change the feed predicate. Invite/company
identity is immutable in supported routes; company deletion is the invite delete
owner. A future producer that changes these facts must join the same contract.
Process-local signals do not cover independent SQL writers or another instance.

<a name="source-doc-idle-join-request-retention--lifecycle-and-limits"></a>

#### Lifecycle and limits

Startup reconstructs pending deadlines. The worker is registered only when the
existing heartbeat maintenance switch is enabled. Writes during drain retain a
wake without passive SQL. Failed work retains its retry across drain. Shutdown
joins an admitted archive and stops before subsequent candidates; restart picks
up the durable remainder. There is no new queue table or permanent DB listener.
The in-process deadline is not a Cloud alarm. Existing unsupported-future-work
sleep blockers remain in place.

<a name="source-doc-idle-join-request-retention--earlier-verification"></a>

#### Earlier verification

Seventeen new real-PostgreSQL cases pass. They cover actual invite acceptance,
rejection, human approval, gateway replay, and Slack access requests; empty and
resolved-history quiet; saved deadlines; startup reconstruction; keep and manual
archival controls; company pause/resume; unchanged expired/revoked invite policy;
normal versus maintenance feeds; nested commit/rollback; first writes and failed
work during drain; concurrent source updates; 101-row microsecond paging with a
full failed page; and shutdown/restart.

Another 139 consumer cases pass: 71 invitation/startup cases, 21 approval worker
cases, and 47 shared retention/attention/budget cases. This is 156 selected tests,
not a full local suite claim. The first consumer command used a nonexistent
retention test filename and ran only the approval suite; the corrected selection
ran the actual retention suite against its dedicated external database.

Initial test failures exposed fixture assumptions: the access router cannot run
on a transaction handle; unresolved recovery cannot be expected to become idle;
Slack links require actual endpoint/principal ownership rows; and shutdown tests
must establish admission and deterministic candidate order. Those fixtures were
corrected without weakening assertions or production checks. The first replay
fixture lacked required gateway credentials. The final fixture supplies test-only
credentials. A reused transaction spy retained admission calls during the quiet
assertion; restoring it before the quiet measurement fixed the measurement.

Migration 0387 applies, the full migration set replays, and the concurrent index
statement replays idempotently. Migration safety and numbering checks pass; the
five newest schema snapshots are retained. The actual next-deadline query with
40,000 resolved requests and one pending request uses the pending index and
executes in 0.017 ms locally. The probe rolls back its data. This is query-plan
evidence, not production latency or measured savings. Workspace typechecking and the production build pass. Fresh PR CI/review remain
required before readiness.


<a name="source-doc-idle-join-request-retention--current-review-repair-and-verification"></a>

#### Current review repair and verification

The duplicate approval/join archive loop is now one `createDecisionRetentionSweep`
implementation. Each owner supplies its candidate ordering boundary, page, locked current-state
lookup and next deadline. This keeps eligibility, company/invite joins and
source-row locks with their owner while sharing cursor/error/retention behavior.
The existing 100-row budget, PostgreSQL text cursor and failure rotation remain.
Both workers coalesce notification-driven global reads under a thirty-second
aggregate budget; saved deadlines preempt it and no idle scan is scheduled.

Manual keep/archive/revive can materialize an unseen join request in the existing
retention write transaction, as approvals already can. The company-scoped source
is locked, its real activity is read, and existing versioned state is synchronized.
Authorization, archive choices and other source kinds retain their contracts.
No route bookkeeping, queue table, permanent listener or Cloud exemption is added.

Five real regressions failed before repair: three unseen-request controls returned
404 and both owners rounded a saved microsecond deadline down. All pass. The first
two-owner run passed 50 cases but failed two old producer expectations that used
a truncated JavaScript Date. They now compute the expected scheduler millisecond
independently from integer database microseconds; exact assertions remain.

The first missing-lock mutation exposed a weak test: its timing-only writer gate
released before proving the sweep had reached the lock, so it still passed without
`FOR UPDATE`. The strengthened test observes the actual PostgreSQL lock wait before
releasing the writer. It passes with the production lock and fails with zero waiters
when that lock is removed. The production source was restored in `finally` before
commit. A separate archive-first committed-order case preserves the existing
archived-stays-archived behavior and verifies explicit revival.

All 340 cases in nine complete suites pass at `405c7dcdef`, including all 31
approval and 22 join worker cases. Server typecheck and production build pass.
Normal integration of parent `0b0e844b77` changes only four independently merged
Runner E2E accounting files and the ledger; runtime and acceptance sources remain
byte-identical. Existing results retain their tested revision.

Generated concurrent/idempotent migration `0393_open_grandmaster.sql` adds only the
pending-request index. All 391 parent journal entries and historical SQL files are
unchanged; five generated snapshots remain (0389–0393). Migration safety/numbering,
schema drift and actual apply/replay on six isolated PostgreSQL fixtures pass.
Earlier setup, timing, mutation and CI failures remain recorded here and in the
stack ledger. Fresh final-head CI, security and both 5/5 reviews remain required.


<a name="source-doc-idle-join-request-retention--retry-progress-under-continuing-arrivals"></a>

#### Retry progress under continuing arrivals

Each scan cycle saves the final due `(updated_at, id)` tuple, at full database
precision. Its pages stop at that boundary. Later due rows cannot keep extending
the cycle and postpone failed rows forever. The cursor still advances past an
individual failure, so one bad request—or an entire failed page—does not block
later healthy rows. Once that finite cycle ends, the next cycle revisits failures.
There is no new durable queue or per-row retry registry. Restart reconstructs
eligibility from existing rows.

Two real PostgreSQL regressions failed before this repair: continued newer overdue
arrivals left a recovered approval and join request behind the cursor. Both now
archive in the next cycle. All 55 worker cases pass, including the existing
100-failure-page progress and microsecond-cursor cases. The nine-suite run passed
341 cases but failed the attention suite's cleanup hook after its 16,400-run case:
`delete from heartbeat_runs` exceeded thirty seconds. After vacuum/analyze of only
the disposable attention fixture, all 31 attention cases pass without code or
timeout changes. The other eight suites passed 311 cases in the original run;
342 distinct cases pass across those complete-suite executions. This demonstrates
recovery, not a proven explanation of the cleanup slowdown. Server typecheck and
production build pass at `df1815fbba`; the subsequent master integration has an
identical complete source tree.

Earlier CI at `df1d4d0` also failed the unchanged decision-expiry restart test:
its earliest wake was a thirty-second retry rather than the saved expiry. The
complete unchanged expiry suite passes all twenty cases locally. Its CI timing
cause remains unproven; it is not labeled infrastructure or silently discarded.
Fresh final-head CI and reviews must pass before merging.

---

<a name="source-doc-idle-login-cleanup"></a>

## Idle login cleanup

来源 `doc/idle-login-cleanup.md`

<a name="source-doc-idle-login-cleanup--idle-login-cleanup"></a>

### Idle login cleanup

Adapter device-login and Claude setup-token cleanup no longer scan on each
heartbeat scheduler tick (30 seconds by default). Two independent workers use
existing commit-aware delivery signals and the in-process work scheduler. No
schema or queue table is added.

<a name="source-doc-idle-login-cleanup--ownership-and-triggers"></a>

#### Ownership and triggers

| Duty | Existing durable truth | Trigger / deadline | Quiet condition |
| --- | --- | --- | --- |
| Displayed-code session expiry | `adapter_auth_sessions` | Insert or state change; session expiry, extended by an active promotion claim | No active expiring sessions |
| Displayed-code failed deletion | Session `cleanup_pending` | State change; 30-second retry while pending | Provider confirms deletion and status settles |
| Displayed-code orphan cleanup | Tagged `environment_leases` | Lease tag write, session transition, startup; retry while an orphan remains | No unreferenced active/failed-cleanup tagged leases |
| Setup-token expiry / consumed claims / terminal cleanup | Existing setup-token rows in `adapter_auth_sessions` | Record, state, claim, cancellation or deletion commit; expiry or retry | Cleanup rows removed after release |

`login-cleanup-state.ts` owns the database predicates and reconstructed deadlines.
`login-cleanup-work.ts` registers the independent workers. Domain stores register
intent before each write via `writeLoginCleanup`. The AI connection save path
also signals its session mutation in its existing transaction through
`notifyLoginSessionChanged`. That helper invalidates both sandbox cleanup workers
without choosing a provider. Each worker inspects its own durable predicates; the
unaffected worker becomes quiet after reconciliation. This bounded extra scan
occurs only after a session write, not on a recurring idle cadence. Login flows
still own completion through the callback introduced in PR #17129. Nested writes use
the shared outer-transaction settlement protocol, including rollback and uncertain
commit reconciliation. Notification means inspect durable state, not perform one
unit of work.

Each worker coalesces bursts and starts at most once per configured heartbeat
interval (30 seconds by default). This keeps the old scan budget and cleanup
resolution. Retry intervals use that same configuration. A future deadline beyond that
spacing is scheduled directly. A due or failed obligation retries after 30 seconds;
an empty worker has no recurring scan or timer. A write during a sweep retains a
new generation, including writes made by cleanup itself. A final follow-up scan
can therefore occur before the worker becomes quiet.

Local-subscription sessions share the table but are excluded from these sandbox
cleanup predicates. Their separate local-login worker owns filesystem cleanup.
Completed displayed-code session history is passive. A terminal setup-token row
is still work until its cleanup record is removed.

<a name="source-doc-idle-login-cleanup--acquisition-and-orphan-recovery"></a>

#### Acquisition and orphan recovery

The displayed-code service persists a session and expiry before acquiring a
sandbox. Its production runtime signals the lease-tag write. An unreferenced
lease with that tag must not be deleted while its owning session is active and
unexpired, including a live promotion claim. The session deadline covers an
attachment that never completes. A failed session transition makes the orphan
eligible immediately, subject to worker spacing.

The orphan query examines tagged lease rows directly, so a terminal or missing
session cannot hide a failed cleanup by removing its environment from the scan.
A failed orphan delete remains visible and keeps its retry armed. Existing bound
session cleanup, promotion locking, conditional status updates and provider
confirmation semantics remain with their existing owners.

This is not a new provider-orphan discovery mechanism. A provider resource that
never became a persisted tagged lease still belongs to the existing general
lease cleanup / failed-acquisition spool recovery. Setup-token acquisition still
requires provider-backed expiry before creating its cleanup record. The general
sandbox cleanup worker and its startup recovery remain unchanged. Related
pre-existing setup-token release-outcome and null-lease fixes are tracked in
public PRs #15774 and #14236 (issue #16648); this change does not replace them.

<a name="source-doc-idle-login-cleanup--lifecycle-and-sleep-boundary"></a>

#### Lifecycle and sleep boundary

Workers register during startup housekeeping. They reconstruct current work even
when no producer notification survived a restart. Failed scans keep a retry.
Startup, a notification, or a failed attempt skipped during drain keeps its
requested generation until reconciliation succeeds after resume. Passive waiting
uses memory only. Warm standby and shutdown do not dispatch cleanup. Coordinator
shutdown removes subscriptions, stops timers and waits for in-flight work.

This supports one active server and writers using the shared database handle and
instrumented stores. Independent SQL writers and other replicas do not generate
these process-local signals and require their own integration.

No Cloud wake coverage or host-sleep exemptions are added. Outstanding login
sessions and unresolved resources retain the existing durable idle-safety blockers.
A local future deadline is not an external alarm. These tests establish worker
quiet and reactivation, not measured provider suspension or fleet savings.

<a name="source-doc-idle-login-cleanup--verification"></a>

#### Verification

`server/src/__tests__/login-cleanup-work.test.ts` exercises empty/configured/history
states, real store reactivation, expiry, promotion deadlines, cancellation,
failed-delete retry and restart, live lease attachment, orphan recovery, nested
commit/rollback, setup-token consumption, burst coalescing, concurrent writes,
drain/resume and shutdown. Real PostgreSQL tests count calls through the worker's
database handle and provider release seam while fake time crosses former polling
periods. Existing device-login, setup-token and AI connection regression suites
cover the surrounding login contracts.

The fake-clock database fixture warms its connections and disables pool idle/lifetime
expiry so time jumps test the worker rather than racing socket connection timers.
Database suspension and reconnect behavior require separate qualification.

<a name="source-doc-idle-login-cleanup--ci-fixture-settlement-across-the-migration-stack"></a>

#### CI fixture settlement across the migration stack

The setup-token consume fixture can finish its initial fake-clock jump while
cleanup is still performing database work. A write during that pass can request
another generation whose coalesced deadline lies beyond the jump. Waiting for
zero tracked work without advancing to that registered deadline then times out,
even though cleanup has a valid wake and can finish.

The existing fixture repair from `59f8c8b3e5` is now carried at the earliest stack
branch so every intermediate PR receives it. The helper advances to registered
deadlines only while work remains tracked, preserving its existing five-second
observation limit and all production behavior. All 16 login-cleanup cases passed
on this branch against a dedicated PostgreSQL database; the prior later-branch
verification and failed CI history remain documented in the GitHub review-check
migration audit. No runtime change or weakened quiet assertion is included.
Evidence: `/tmp/sleep-login-settlement-owning-tests.log` and its zero status file.

---

<a name="source-doc-idle-native-status-reassessment"></a>

## Native status reassessment without idle polling

来源 `doc/idle-native-status-reassessment.md`

<a name="source-doc-idle-native-status-reassessment--native-status-reassessment-without-idle-polling"></a>

### Native status reassessment without idle polling

Native status reassessment uses committed changes and the shared delivery
scheduler. It no longer runs on every periodic orphan-recovery pass.

<a name="source-doc-idle-native-status-reassessment--what-creates-work"></a>

#### What creates work

Existing native result, assessment, decision, task and review rows remain the
source of truth. No new queue table or database migration is required.

| Change | Existing producer boundary |
| --- | --- |
| Work-product creation, update, import, removal, attachment or trusted promotion | Work-product/task services and the promotion transaction |
| Task status/version, assignment, execution state or blocker configuration | Task mutation transaction |
| Direct claim release, terminal/stale lock cleanup, queue release, recovery or tree restoration | Existing task-scoped claim mutation transaction |
| Automatic review retirement | Automatic completion review owner |
| Approval/link or interaction outcome, including OAuth card creation/reopening | Approval/review-state notification boundaries |
| Accepted/rejected control-plane run evidence | Run-event append transaction |
| Workspace barrier or physical ownership settlement | Workspace operation, finalizer and verified recovery owners |
| Coordinator claim/retry, effect settlement or run projection | Native finalization and run-milestone boundaries |

These signals request inspection. They do not grant permission to complete a
task. Discovery retains the three existing conditions: changed work-product
history, changed authoritative task status/version, or a retired selected
completion review. The owner still classifies the selected result and appends
assessments and decisions through the existing status committer.

Once an ordinary conversation turn has an applied preserve decision and a
published reply, subsequent active/in-progress and waiting/in-review transitions
belong to the conversation. Status/version drift alone does not append a new
assessment to that answered run. Existing audit history is retained. Changed
work products, retired reviews and changes to other task statuses still enter
the normal reassessment path. Missing replies retain their recovery path.

A settled worker makes no recurring queries. Insufficient evidence is dormant.
Real contention or operational failure keeps a retry. A saved retry or lease
expiry keeps its actual future deadline. Startup reconstructs candidates in
100-row pages; the coordinator processes bounded batches and retains changes
through drain/resume and concurrent dispatch. Shutdown uses its existing owner.

<a name="source-doc-idle-native-status-reassessment--authority-and-separate-responsibilities"></a>

#### Authority and separate responsibilities

Scheduled commit checks the selected source, current task/run, retry and lease,
pending effects and native process ownership inside the status transaction.
Retired-review completion also checks the latest contract, workspace barrier,
physical workspace ownership, governance and dependencies. Evidence is
reclassified under source locks. Contention defers instead of blocking an idle
worker indefinitely or committing stale completion.

The legacy reconciler retains explicit recovery and a one-time startup pass.
Its periodic call skips reassessment but preserves the superseded historical
source guard before independent workspace recovery. Workspace/result settlement,
retained session cleanup, native wake delivery and generic orphan recovery are
separate duties; their recurring scans have not been removed by this slice.

Case-handoff delivery and lease changes do not improve evidence: every persisted
non-cancelled state already counts as accepted. Cancellation is negative evidence
and is fenced by the source lock at scheduled commit. Creation generates the
handoff identity inside its transaction before returning it. No reassessment wake
is added to every lease renewal. Target-agent status is also not a classification
trigger: attention validation checks existence, not whether an agent is invokable.
Creating an agent does not satisfy result criteria or verification. Missing
arbitrary target identities have no row to lock; this change does not provide a
general predicate-lock guarantee for independent identity insertion.

Pending child completion is a guard and a fresh parent-turn obligation. It is not
silently consumed by completing the old result. New contracts supersede the old
result's eligibility; creating one does not revive that old result. Direct SQL
writers and independent replicas do not receive process-local notifications.
The supported producer model remains the active server and integrated transaction
owners; this change does not add a distributed notification transport.

<a name="source-doc-idle-native-status-reassessment--evidence-and-limits"></a>

#### Evidence and limits

Current qualification is recorded in the [audit](plans/2026-10-26-native-status-reassessment-sleep-audit.md).
The broad 9fddb source passes 2731 cases in 28 complete files. The final 5ea3
runtime source, after the evidence-trigger quality fix, passes 1211 cases in five
complete affected files. Their overlapping counts are not added together. Real
producer/transaction coverage includes first writes, rollback/outer commit,
authority races, saved deadlines, drain/resume, claim release and retained history.
The final worker suite includes all 43 cases.

Required quality review remains mandatory on both retired-review and evidence
reassessment. An unmet review produces its existing nonterminal decision and
review recovery action, rather than repeatedly attempting completion as an
operational retry. Real required/optional regressions and controlled coarse-hint
negatives fail before repair and pass afterward without changing time limits.

Historical discovery measurements in the audit retain their original revision:
10,000 selected-history tasks return no company candidates in about 35 ms;
10,000 real candidates require 101 queries and about 1.56 seconds to discover.
This is discovery cost, not complete backlog execution. The current worker still
retains candidates in memory proportional to backlog size. Its permanent
103-item lifecycle case verifies settlement across batches and SQL quiet.
Cancellation is checked between pages, not during an already-running SQL call.

Database build, server typecheck/build, module boundaries and migration-order
checks pass. The host's embedded PostgreSQL bootstrap remains limited by
exhausted System V semaphores; acceptance uses fresh owned PostgreSQL 17 databases
and preserves embedded-only fresh-per-call isolation through the existing recovery
helper. Adapted test imports restore exactly; assertions are unchanged. No full
local repository-suite or live external-provider qualification is claimed.

Remote exact-head CI and review still gate merging. The
[stack ledger](plans/2026-10-24-recurring-server-sleep-stack.md) tracks other duties.
Worker quiet does not establish database suspension, Cloud alarm coverage, host
sleep or fleet cost savings.

---

<a name="source-doc-idle-plugin-jobs"></a>

## Plugin job scheduling without idle polling

来源 `doc/idle-plugin-jobs.md`

<a name="source-doc-idle-plugin-jobs--plugin-job-scheduling-without-idle-polling"></a>

### Plugin job scheduling without idle polling

Plugin cron scheduling uses the instance delivery coordinator. It no longer
queries `plugin_jobs` every 30 seconds when there is no eligible work.

<a name="source-doc-idle-plugin-jobs--ownership-and-durable-state"></a>

#### Ownership and durable state

The plugin scheduler owns cron interpretation, dispatch eligibility, concurrency,
and run settlement. `plugin_jobs` stores schedules and their next deadlines;
`plugin_job_runs` records admitted calls and their outcomes. No table or migration
is added. The application passes its existing coordinator to `scheduler.start`.
The coordinator owns timer execution, transaction uncertainty, and drain gating.

The job store and registry signal before changes inside their transactions.
Definition sync, pause/resume, changed schedules, run creation/settlement, job
removal, and plugin removal invalidate the scheduler. Nested transactions wake
only after their outer transaction settles. An empty manifest is a real sync:
both the loader and lifecycle coordinator pause removed definitions.
Registration and worker status changes provide local lifecycle wakes. The shared
`registerDeadlineWork` helper retains explicit wakes received during drain,
including a worker becoming available without a database mutation.

<a name="source-doc-idle-plugin-jobs--idle-and-dispatch-behavior"></a>

#### Idle and dispatch behavior

- Empty instances, manual-only jobs, invalid cron definitions, paused jobs, and
  unavailable workers have no recurring scheduler SQL after reconciliation.
- Configured future jobs arm their saved next deadline. No SQL is needed between
  reconciliation and that deadline unless a supported producer changes state.
- Startup reconstructs deadlines. An overdue saved timestamp is owed work and
  is not replaced merely because the plugin registered again. A missed schedule
  dispatches once, then computes its next cron time after completion.
- A missing timestamp is initialized from the current cron expression. A changed
  cron clears the old timestamp so the new schedule can be initialized. Registry
  updates lock the job before reading its current deadline, so a concurrent
  completion cannot have its newly advanced deadline replaced by a stale value.
- Claims recheck the definition under a job-row lock and reject outstanding
  queued, pending, or running records. Manual and scheduled dispatch share this
  boundary. Worker RPC calls run outside transactions.
- Active calls consume concurrency slots and remain tracked until settlement.
  Their completion requests a coalesced refresh for waiting work. Slow calls do not
  prevent other available slots from being used.
- Completion and the scheduled job's next timestamp commit together. Failed
  persistence retries the retained settlement, not the plugin side effect.
  A concurrent schedule edit is preserved by the settlement check. Failed
  settlements do not prevent independent jobs from using available capacity.
  The failed job stays excluded from admission until its exact result is saved.
- Stop rejects new admissions, detaches worker subscriptions, and waits for
  admitted work, then flushes retained completion results without another RPC.
  If persistence still fails, stop rejects and retains the result for another
  attempt; it does not report successful shutdown. Existing calls retain their
  RPC timeout. A failed stop still allows application and plugin-worker cleanup;
  teardown then retries the retained settlement once before reporting any remaining
  error, while the database pool is open.

Producer and lifecycle wakes share a 30-second minimum refresh spacing, matching
the former scan budget. Sequential run-status writes coalesce instead of each
causing a full inventory scan. This is a bound on requested refreshes, not a
recurring timer: settled workers without a future obligation remain disarmed.
Manual dispatch still uses its direct claim path. New schedules and completion-
released capacity can wait up to that spacing before scheduled dispatch.

<a name="source-doc-idle-plugin-jobs--limits"></a>

#### Limits

This is the existing single-process writer model. Independent SQL writers and
other app replicas do not emit these local signals. The row lock prevents an
overlapping claim, but does not establish a supported multi-replica wake protocol.

A process crash after a plugin call but before durable completion leaves an
unresolved run. The scheduler does not assume that an unknown external effect is
safe to repeat. Such a run remains outstanding until explicit lifecycle/operator
reconciliation. During a live process, failed completion writes retain their
exact result and retry. This does not invent exactly-once external execution.

Plugin definitions remain instance-scoped, as on the base branch. The separate
company-scoped job proposal is not implemented here. Plugin configuration and
worker authorization retain their existing owners.

The Cloud sleep proof remains conservative for plugin work. An internal cron
deadline cannot wake a stopped host; this PR does not add external alarm coverage,
allow configured plugins to bypass idle checks, or claim measured host sleep.

<a name="source-doc-idle-plugin-jobs--verification"></a>

#### Verification

`plugin-scheduled-work.test.ts` uses real PostgreSQL and controlled worker calls.
It checks idle SQL silence with no jobs and configured future/manual-only jobs;
first writes, pause/resume, worker availability, outer commit and rollback;
restart and overdue execution; removed schedules; concurrent claims; failed
completion persistence without repeated RPC; capacity refill; drain; and shutdown.
Worker responses are simulated. Existing startup, authorization, loader, shared
coordinator, decision-expiry, and warm-standby tests cover affected consumers.

<a name="source-doc-idle-plugin-jobs--review-repair-evidence"></a>

#### Review repair evidence

Real PostgreSQL regressions reproduced three failures: shutdown returned with a
known completed call still marked running; one unwritable completion prevented an
independent job from starting; and a concurrent unchanged registry update restored
an old deadline. All three pass after the repair. The shutdown test initially
expected an unresolved-work hold to disappear, which was incorrect. Its corrected
baseline stops the coordinator, then observes the actual running-row failure.
A further case verifies that persistent shutdown-write failure is reported and
a later stop attempt saves the retained result without repeating the RPC.

A permanent database outage followed by forced process termination still has the
process-loss limitation above. This change does not claim durable storage for an
external effect that the database has never acknowledged.

The final focused run passes 62 cases across plugin scheduling, loader recovery,
warm standby, and the delivery coordinator. Server typechecking passes. Remote
checks and a fresh review remain required for the repaired head.


A second review reproduced 16 full inventory reads during fifteen sequential run
lifecycles on forty manual jobs. Restoring the prior 30-second spacing bounds that
burst to one read, then reconciliation returns to zero SQL. Shutdown regressions
also reproduced skipped cleanup after a settlement error. The shared teardown
boundary now always attempts remaining cleanup and retries a failed stop once;
both application teardown and plugin-loader shutdown use it. A PostgreSQL trigger
case verifies the retained result is saved after cleanup removes the write fault,
without a second worker RPC. Persistent failures remain visible.

The first expanded timing run failed fifteen assertions because the test assumed
one second was sufficient to settle a coalesced wake. Tests now wait for the actual
null/future deadline before measuring three minutes of SQL silence. The corrected
run passed all 75 cases; the additional post-cleanup retry case is verified separately
below. No production timeout or quiet assertion was relaxed.

The post-cleanup retry run passes all 48 shutdown/plugin cases (28 plugin and
20 shutdown). Together with the unchanged consumer selection this covers 76
unique cases. Server typecheck and build pass on the final round-two repair.


<a name="source-doc-idle-plugin-jobs--reservation-and-unregister-races"></a>

#### Reservation and unregister races

A scheduled refresh can yield after selecting eligible jobs while a manual trigger
reserves one of those jobs. Previously the stale scheduled attempt reused the
same set entry, found the manual run under its row lock, and removed that entry.
The manual provider call was still running but no longer consumed scheduler
capacity. Dispatch now performs the synchronous reservation check and insertion
at one boundary; callers cannot remove a reservation they did not create. Refresh
also rechecks active and retained-settlement state after its database read.

Unregister now preserves runs whose real result is retained for settlement. For
other unfinished runs, it locks and rereads the current run before cancelling, so
a completion committed since discovery cannot be overwritten. The existing job
store still owns mutation notifications. Provider calls stay outside transactions;
no new periodic work or durable storage is introduced.

Real PostgreSQL regressions first reproduced both incorrect cancellation of saved
success/failure results and loss of a manual reservation after a delayed query
result. The corrected suite also checks concurrent completion during unregister,
manual/scheduled capacity, retries without another provider call, drain/resume,
startup, shutdown and quiet states. All 33 complete scheduler cases and server
TypeScript checks pass on the owning slice. The first full run crossed the next
hourly cron boundary during a retry fixture and legitimately produced extra runs;
its fixed clock now isolates that test from wall-clock start time while preserving
its assertions. Stack integration and latest-head CI are separate gates.


<a name="source-doc-idle-plugin-jobs--bounded-completion-writes"></a>

#### Bounded completion writes

A retained completion transaction now sets a PostgreSQL statement timeout local
to that transaction, thirty seconds by default. A database row lock cannot hold
the completion attempt forever. Both ordinary reconciliation and the final
shutdown flush use the same retained writer. On timeout, the result remains in
memory and the existing recovery owner can retry it without invoking the plugin
again. Shutdown reports the persistence failure and continues through the existing
cleanup/retry boundary. The timeout resets when the transaction ends; no shared
pool setting or polling loop is added.

The bound applies to PostgreSQL statement execution and lock waits. It is not a
new bound on the plugin RPC, every shutdown operation, or a network failure before
PostgreSQL receives a statement. A retained result is process-local; after process
loss, existing durable run rows and their existing orphan policy remain the source
of truth. This change does not make arbitrary plugin side effects replayable.

A real PostgreSQL regression first observed a completion waiting for a held run
row, then demonstrated that shutdown remained pending. With the repair, PostgreSQL
cancels the write, shutdown reports failure while the lock is still held, and the
saved completion commits after release without a second plugin call. All 34
scheduler cases pass. All 247 cases in eleven complete scheduler/shutdown/startup,
warm-standby, driver-readiness, coordinator, scoped-deadline, approval/join
retention, approval seeding and decision-expiry suites pass, along with server
typecheck and production build, at `36be0bd733`. Earlier failures and their stated
revisions remain above. Fresh final-parent integration and exact-head remote
checks/reviews remain required.


Final parent `51668b8240` changes only approval-seeding behavior/tests and two
documents relative to the 247-case candidate. All plugin implementation, plugin
tests, shared deadline/coordinator and shutdown sources remain identical to that
run. After normal integration, all 63 cases in complete plugin-scheduler,
approval-seeding and scoped-deadline suites pass at `56ce7c1d2a`, plus server
typecheck/build. The original seventeen-file plugin boundary and exact parent
migration metadata are preserved. Publication waits for the parent to land so
final master reconciliation and remote checks can run together.


Approval seeding #17510 merged as `4e27a82a42`, with both final-head 5/5 reviews
and all 58 accepted checks. Plugin scheduling now integrates that actual master
parent. The complete integrated tree is byte-identical to `df78ca3b5e`, so the
247-case and final 63-case verification above retain their exact source scope.
No local checks were repeated on unchanged code. Only final publication docs
change afterwards; fresh exact-head CI and reviews remain required against master.

---

<a name="source-doc-idle-secret-proposal-expiry"></a>

## Secret-proposal expiry and idle behavior

来源 `doc/idle-secret-proposal-expiry.md`

<a name="source-doc-idle-secret-proposal-expiry--secret-proposal-expiry-and-idle-behavior"></a>

### Secret-proposal expiry and idle behavior

Secret proposals already store `status`, `expiresAt`, and encrypted pending
values. This worker uses those records; it adds no queue table or migration.

<a name="source-doc-idle-secret-proposal-expiry--ownership-and-activation"></a>

#### Ownership and activation

`secret-proposals.ts` still owns quotas, authority checks, approval, expiry,
ciphertext scrubbing, dependent binding rejection, audit records, and interaction
reflection. `expiryDeadlines(companyId?)` returns one saved deadline per pending
company. Normal write notifications reload only the affected company. Startup
reconstruction loads all companies once. The manual `nextExpiryAt()` query remains
available to existing callers.
Terminal history does not create a deadline. Approval still rejects an expired
proposal synchronously, even when maintenance is paused.

The supported producers register `secretProposalExpiry` intent before their
writes in the owning transaction:

- `createWithinQuota`: both secret and binding creation, after quota admission.
- `markApproved`: ordinary approval and prerequisite approval during a cascade.
- `transition`: rejection, withdrawal, expiry, and dependent binding rejection.
- Interaction resolution: rejection, withdrawal/cancellation, expiry, and failed
  acceptance execution that resolves a linked pending binding.
- Company deletion: a company hint removes its cached deadline after deletion commits.

Each producer includes its company ID. The remaining proposal write only attaches
an interaction ID and does not change expiry eligibility. Independent SQL writers
or another DB root are not supported live producers of these process-local signals;
startup reconstructs their persisted rows, but it is not a live replica contract.

The shared database signal boundary defers notification until the outer transaction
settles. Nested savepoints, rollback, and uncertain commit outcomes retain the
existing protocol. Callers do not pass recovery counters or reconnect the database.

<a name="source-doc-idle-secret-proposal-expiry--scheduling-and-lifecycle"></a>

#### Scheduling and lifecycle

`registerSecretProposalExpiryWork` runs once at startup while heartbeat scheduling
is enabled. It replaces the secret-proposal sweep in the aggregate maintenance
tick. Disabled heartbeat scheduling keeps its existing behavior.

The worker reloads the affected company's saved minimum expiry after a committed
change. It does not sweep future work. At a due deadline it sweeps at most 100
expired proposals for that company, then reads that company's next deadline.
Companies rotate fairly between bounded passes. Retained history creates no work.
No pending proposal, unresolved write, or failed reconciliation means no recurring
query. Unscoped legacy hints still reconstruct all companies.

`scoped-deadline-work.ts` owns scope invalidation, cached deadlines, fair dispatch,
and failure backoff. It owns no SQL or proposal policy. Failed loads and failed
company sweeps back off independently from 30 seconds to five minutes. A new
write reloads that company without erasing its failed sweep's backoff. Other
companies keep their own deadlines, including already-due work. The coordinator's
optional `nextRunAtOnError` contract permits immediate eligible work only after
the worker has recorded per-item backoffs. Failed transaction reconciliation and
failed pending-state inspection retain the coordinator's normal retry.

Secret expiry opts out of the shared helper's default one-second pass spacing so
newly learned short deadlines are not clamped. Other scoped consumers retain that
default. Custom-image expiry continues to use `deadline-work.ts` unchanged. No
shared scheduler or startup wiring interprets secret-proposal policy.

A request stays pending until reconciliation succeeds. Changes arriving during a
pass, first writes during drain, and failures followed by drain retain a request.
Passive drain performs no proposal SQL. Resume reconciles retained requests;
restart reconstructs deadlines. Coordinator shutdown unsubscribes and waits for
active work. Deferred physical cleanup does not extend approval authorization.

<a name="source-doc-idle-secret-proposal-expiry--verification-and-limits"></a>

#### Verification and limits

The PostgreSQL route suite exercises actual service producers, nested outer commit
and rollback, quiet empty and terminal states, quiet future deadlines, automatic
ciphertext scrubbing and dependent-card resolution, startup reconstruction,
withdrawal, interaction rejection/failed execution, failure retry, and drain/resume.
It also verifies that expired approval fails while cleanup is paused. The existing
coordinator suite verifies fallback retry and uncertainty boundaries. New cases
record actual SQL to prove normal writes and due expiry stay company-scoped; they
also cover five-second deadlines, earlier replacement deadlines, company deletion,
and another company making progress while one sweep fails. A deterministic
shared-worker test covers a 250ms replacement deadline.

The worker tests use a controlled clock and a real PostgreSQL database. Existing
route tests cover quotas, isolation, authorization, concurrency, and lifecycle
semantics. The test-only database URL must refer to a disposable migrated database:
the suite deletes its fixture tables. Ordinary CI uses its isolated embedded DB.

This is worker quiet, not proof of host or database suspension. No Cloud alarm or
sleep-eligibility exemption is added. Existing sleep-safety checks remain in force;
a local expiry timer cannot wake a stopped host. Tool review expiry and gateway
session cleanup are separate migrations.

---

<a name="source-doc-idle-sleep-safety"></a>

## Automatic idle sleep safety

来源 `doc/idle-sleep-safety.md`

<a name="source-doc-idle-sleep-safety--automatic-idle-sleep-safety"></a>

### Automatic idle sleep safety

`GET /api/instance/task-drain?idleSleepSafety=1&ownerId=<owner>` adds an
instance-wide `idleSleepSafety` report for instance administrators and signed
Cloud control callers. Ordinary task drains keep their existing behavior.
Company members and agents cannot read this report.

Cloud callers carrying full idle catalogs use `POST /api/instance/task-drain/status`
with the same read query and `{ "idleCapabilities": ... }` JSON body. A short
`task-drain:read-body` control JWT binds the exact raw-body SHA256. The existing
10 MiB JSON limit, fatal UTF8 decoding, strict catalog parsing, stack/action/expiry
checks and exact byte digest all apply before consuming the single-use request ID
or installing any capability. Embedded catalogs and body digests cannot be mixed.
Unsigned bodies and browser authority alone cannot authorize this Cloud-only read.
GET remains compatible; POST drain start and DELETE stop are unchanged.


Instance administrators and signed Cloud control callers may add
`idleSleepDiagnostics=1` to an owned safety request for fixed-key blocker
diagnostics. This explicit one-shot read evaluates all current predicates in
the same bounded snapshot, and can reconnect/wake the database. Do not poll it
during a suspension observation window. The normal report and its early local
and plugin short circuits are unchanged when the option is absent.

The optional `diagnostics` field reports `none`, `present`, `unknown`, or
`not_checked` per reason. `complete` describes applicable read-inspection
coverage, never stop authorization. Diagnostics do not initiate backup dumps
or unsafe plugin RPCs. Skipped checkpoints remain `not_checked`; unknown or
skipped checks never grant a safety `none`. A changed hold or tracked-work
generation invalidates the observation. Only fixed keys and states are
returned, with no tenant records or error details. See the
[complete reason and traffic inventory](plans/2026-11-02-sleep-blocker-inventory.md).

<a name="source-doc-idle-sleep-safety--hosting-protocol"></a>

#### Hosting protocol

1. Hold external admission at the hosting layer. Queue user requests for wake or
   abort sleep when activity arrives. Do not send traffic into an instance that
   is being stopped.
2. Send `POST /api/instance/task-drain` with
   `{ "purpose": "idle", "ttlMs": 120000 }`. Idle holds require a TTL from 5 to
   300 seconds. Save the returned `ownerId` and `expiresAt`. An existing drain
   returns 409. An unsupported purpose must leave automatic sleep disabled.
3. Poll the report with that exact owner. Only
   `{ "version": 1, "backgroundWork": "none" }` permits ordinary idle sleep. The
   optional routine protocol below requires a durable host alarm as well. Require the same
   `ownerId`, `draining: true`, zero run/wake counters, and enough remaining TTL
   for the provider stop. `present`, `unknown`, missing fields, or errors must
   keep the instance awake. Do not interpret `quiescent` alone as authorization.
4. Revalidate the same hold immediately before stopping the instance. Keep
   external admission closed through the provider stop. Never use an old report
   after a restart, expired hold, changed owner, or failed validation.
5. If sleep is abandoned, send `DELETE /api/instance/task-drain?ownerId=<owner>`.
   A missing or stale owner cannot release another controller's idle hold. The
   TTL clears an abandoned hold if the controller loses its response.

An idle hold rejects new tenant HTTP requests and WebSocket upgrades with 503
and `Retry-After: 1`. Health checks and authenticated task-drain control remain
available. Ordinary deploy drains do not enable this HTTP gate. The host must
handle retry/wake at its ingress before enabling automatic sleep.
Health and control mutations remain tracked through completion, including
signed bootstrap writes. Only the exact GET task-drain read and POST task-drain/status body read skip request tracking.
Its authentication finishes under a separate work token before entering the
report, so it counts concurrent writes without blocking on its own scan.

A matched static UI file served by the admitted, handler-tracked application finishes its request
tracking when its response ends or closes, including a match found after the
client has already disconnected. Unfinished middleware promises remain tracked.
Routers share this application scope. A mounted Express application has hidden
handler promises, so it keeps the existing conservative hold after an aborted
download until the application itself completes the response. An application
without installed handler tracking keeps the same conservative hold. Missing files
continue through the normal fallback and error handlers; they do not exempt
other GET requests or callback-only application work.

<a name="source-doc-idle-sleep-safety--budget-and-agent-lifecycle-work"></a>

#### Budget and agent lifecycle work

Budget accounting commits its charge, admission block, and enforcement generation
before returning to its caller. Cancellation delivery runs separately through the
delivery coordinator, using the existing policy version pair and committed run
Stop records. It can finish already-admitted stops during drain, but cannot start
another paid turn. A provider still stopping, an unacknowledged Stop, a pending
policy generation, and unresolved accounting remain sleep blockers.

Agent lifecycle uses the same transaction-aware coordinator. Hire approval,
configuration invalidation, manual commands, and computed agent budget holds
register work before their transaction writes. Company status transitions register
inherited-hold projection; changing a company name, description, or logo does not.
Projection selects only agents whose company pause/archive hold differs from the
committed company state, in pages of 100 under one company accounting transaction
per page. Pause/archive transactions also persist pausing operations for agents
with cancellable runs, reading only those involved agents in batches. Immediate
reactivation can remove an inherited hold but cannot erase an owed Stop; new
provider work waits for lifecycle readiness. Archive activity counts describe
requested pauses and cancellations, not completed provider termination. Agent
and project budget changes never enumerate company peers.

Startup recovers pending lifecycle operations and inherited-hold mismatches.
Thereafter notifications and stored retry/lease deadlines drive work. Stable ready,
paused, rejected, and terminated history does not trigger recurring policy scans.
Pending phases and inherited-hold mismatches block sleep. Lifecycle execution can
verify configurations or resume queued work, so it waits while admission is
draining or the instance is in warm standby; its durable obligation is retained.
A future in-process retry timer does not grant permission to sleep.

These notifications cover the existing single-active-writer ownership model.
Independent SQL writers and additional processes need an explicit wake protocol;
process-local notifications do not provide cross-replica delivery. Worker quiet
alone is not evidence that the host or database actually suspended.

<a name="source-doc-idle-sleep-safety--retained-completion-history"></a>

#### Retained completion history

The retained chat, tool-review, browser, decision, transfer, public-MCP and
external-agent families use their owning domain's completion receipts. Inspection
does not delete history, expire credentials, cancel work or shorten retention.
A terminal label alone is insufficient. Missing, contradictory, malformed or
foreign company/task/run/binding references keep the instance awake.

Chat input can remain work after processing because its exact wake still owns
the conversation head. Publications retain provider ambiguity, endpoint leases
and file-transfer obligations. Tool reviews retain invocation completion,
interaction projection and continuation delivery. Browser runs require drained
events and settled/released accounting; a stopped browser must belong to the
same closed session. Decision success requires the selected option's full effect
manifest, matching ordinal/type/target receipts and audit records. The owning
dismissal, explicit recovery stop and reviewed archive paths have separate proofs.
Their continuation and archive-notification outboxes remain independent barriers.
Failed company transfers remain resumable. Completed transfers require their
recorded manifest, exact part receipts and matching counts. Completed/cancelled
transfers still block while their registered local spool contains cleanup work.

Chat control tokens can remain issued or become expired after another actor
resolves their canonical interaction. Their exact interaction, publication and
conversation receipts establish completion; a token status alone does not.
Provider submission receipts do not exempt pending source wakes or publications.
Photon attachment provenance remains immutable history after ordinary attachment
removal, but any surviving metadata must agree with its recorded identities and
hashes. This proof establishes completed registration, not storage cleanup.

Public-MCP upload cleanup requires both the existing cleanup stamp and a new
verified-cleanup stamp. Ordinary attachment and issue removal write this proof
only after successful object deletion and an absence readback. Legacy cleanup
stamps are not backfilled: the existing bounded opportunistic sweep can verify
expired or orphaned uploads. Reissuing an uncommitted upload clears both stamps;
a committed/deleted request replay preserves them. An expired or cleaned upload
cannot accept a still-valid old transport ticket.

Voice report refresh remains work for the owner's full 24-hour window after a
provider session ends, even when the report is available. Live session recovery,
unconfirmed inbound cleanup and ambiguous reply submission still block. A
completed provider submission does not prove spoken playback. Speko setup also
requires the existing successful whole-configuration receipt after its individual
tool and webhook writes. Discord command registration retains its own future
check; a completed command invocation does not retire that deadline.

Waiting agent conversations can be passive containers under both ordinary and
scheduled inspection. The same narrow proof requires the exact conversation
agent/company/user, waiting state, no checkout, active run, accounting, monitor
or pending delivery, and a finished wake for every accepted user-comment outbox
entry. An idle presentation state does not exempt an ordinary runnable task.

Sandbox creation records in `pending` or `needs_reconciliation` remain blockers,
including manual uncertainty after company deletion. The pending-only catalog
omission predates the new startup-cleanup recovery path; no complete-instance
unsafe sleep outcome has been demonstrated. A late identified resource transfers
its obligation to the exact cleanup lease, and only the owning successful cleanup
can resolve that creation. Settled startup cancellations without a committed
native result manifest remain conservatively blocked by native finalization;
their cleanup marker alone is not a history exemption.

A retained remote workspace can be passive when its authority has no dirty files
or unfinished writer and names a committed archive for the same company and workspace.
The archive must retain its object reference, hashes, size, key and completed
save or migration operation. The key must use the supported stored encryption
scheme with correctly shaped IV, tag and ciphertext fields. Inspection does not
decrypt the archive. An unchanged save may reuse an older snapshot;
the snapshot epoch must not be newer than the workspace authority.
If the authority still names an allocation, its exact lease must be released
with successful cleanup and a bound stop or host cleanup receipt. A status
label, missing lease, or elapsed expiry does not establish this proof.
An unused reservation can remain passive after an explicitly failed bootstrap:
its run must have ended before provider work, have no retry or live controller,
and carry no native finalization. Every allocation of that run needs exact
release evidence. A reservation without a snapshot must also have no remote
location or retained recovery-file references. These checks retain the source
recipe and reservation; they do not claim that missing file contents were saved.
Inspection does not remove archives, clear allocation references or manufacture
receipts. Dirty files, writers, unknown providers, runtime configuration, due
cleanup and all independent run, operation, lease and recovery checks still block.

Workspace runtime inspection also reads the owner's process-local resource
state. Startup reconstruction must succeed before that probe becomes quiet.
Adopted/live services, provisioning/control/replacement work, live allocation
claims and quarantined exposure ports remain barriers alongside durable rows.
Reset, failed reconstruction and unresolved desired-state restart cannot reuse an
earlier quiet proof. The probe performs no SQL, network request or cleanup and
adds no timer. A stopped row cannot hide a surviving registered process.

MCP completion receipts do not exempt their downstream task, subscription or
upload cleanup. Active grants/subscriptions and Dot/Muse bindings/credentials
retain their transport/deadline blockers. Revoked or expired credential history
does not grant authority on the next request. A fenced external assignment is
not worker termination proof, and Muse transport notification is not input
consumption. Released Muse holds require their actual settlement/attestation
path. Dot stop holds remain unsupported because that owner has no completed
worker-stop receipt. Grok Bot shares Dot tables but has independent routine and
dispatch/recovery obligations; even revoked Grok bindings retain their blocker.

A tenant with OpenAI Dot enabled can pass the MCP front door check once Cloud
acknowledges the current `hosted-dot-v1` client and device mirror and the tenant
records the cutover for the same stack, instance, and origin. The existing
transaction-triggered mirror worker publishes and retires this profile. A missing
or stale acknowledgement, pending legacy device authorization, or unsupported
Grok Bot transport still blocks sleep. The cutover keeps new Dot device mints
under Cloud admission and allows pre-cutover requests already in progress to
finish through their original owner. Bound grants, event delivery, active
assignments, and pending retries still pass their existing sleep checks.

Action/provider variants without an established receipt proof remain blocked.
This includes Photon notice lineage and unqualified legacy action results,
adapter-managed runtime resources, and active persistent transports. These
limits are not evidence of deployed wake support. Existing hosting admission,
generation, accounting, finalization and resource-cleanup checks still apply.

<a name="source-doc-idle-sleep-safety--native-reply-recovery"></a>

#### Native reply recovery

Committed native replies use the shared delivery coordinator and its persisted
retry deadlines. One pass checks at most four independent tasks at a time.
Checks for the same company and task run in candidate order within the batch.
Other scoped deadline workers remain serial unless their owner enables concurrency.
Drain retains unstarted checks, and shutdown waits for every admitted check before
releasing tracked work. Completed history creates no recurring discovery reads;
new committed work reactivates the existing notification path. Pending reply
obligations keep their existing sleep blockers.

<a name="source-doc-idle-sleep-safety--scheduled-routine-wake-protocol"></a>

#### Scheduled routine wake protocol

Historical failed ephemeral leases and terminal custom-image setup sessions can
become idle only after the host observes deletion of their exact provider
resource. Cloud checks bounded batches on already-awake instances, outside the
readiness path. The optional `environmentInspectLease` plugin RPC is read-only:
it must never reconnect, start, stop, or destroy an allocation. Older workers
without this method remain conservative. Daytona accepts its SDK's typed
not-found response; authentication and transport failures are not deletion
proof. Setup checks require the recorded provider-config fingerprint; lease
checks use the recorded plugin and scoped config, never a replacement binding.
For legacy secret references without a version manifest, only an unrotated
initial version with a matching resolved-value hash establishes credential
identity. Rotated/mutable credentials and ambient Daytona keys defer proof;
not-found under another account cannot establish historical cleanup. Inspection
also rejects an ambient API endpoint override when no endpoint was recorded.
The manager permits at most two outstanding inspection RPCs across workers.
Caller timeouts retain their slots until the actual worker reply or exit;
timeouts cannot accumulate additional provider reads in later sweeps.

If a failed ephemeral lease has no usable local inspection path, a managed
Daytona instance can ask Cloud for a cleanup-only absence receipt. Cloud checks
the stack's historical credential organization and reads the exact allocation
with its manager credential. Only confirmed absence can produce a signed receipt
bound to the stack, company, environment, lease, provider handle and nullable run.
The separate cleanup type and audience cannot authorize run recovery. Older
Cloud servers, unsupported providers, invalid signatures, changed organizations
and failed reads leave the lease unresolved. Existing bounded cleanup batches
and retry deadlines own these reads; no new idle polling is added. An explicit
local provider observation is retained rather than replaced by this fallback.

Host-owned verification metadata binds the company, environment, resource,
provider handle, optional run, and exact row version. Concurrent resume,
replacement, cleanup, or configuration changes invalidate verification.
Provider-supplied metadata cannot supply this marker. Inspection preserves
failure outcomes and history and does not create a run-continuation receipt.
Normal setup cancellation and timeout preserve the host's recorded config
fingerprint and RPC company scope for later read-only verification.
Retained allocations, unfinished runs/accounting/retries, export intents and
live setup credentials continue to block sleep.

For a reused remote allocation, a completed predecessor can resolve termination
through the final owner's destruction receipt only when the full host-recorded
lease handoff chain matches. Company, agent, task, workspace, environment, provider
and allocation identities must agree. A stopped successor, broken handoff or
unrelated owner grants no cleanup authority. This resolution does not rewrite
historical leases, execute remotely or claim that uncollected files were saved.
The normal agent-file recovery worker retains the no-save outcome and completes
cleanup after confirmed destruction. A completed cleanup receipt with a stale
retry deadline is reconciled once through the existing deadline worker. Clearing
that deadline compares the receipt so a concurrent cleanup obligation is kept.

Pending human-only connection setup can wait asleep when no active enabled
connection of the requested purpose exists. Available access reblocks sleep so
the existing reconciliation path can run; answering a setup card continues to
use the normal admission and wake path.
The delivery worker uses the same passive-wait proof to release its local
admission hold. On an already-awake instance it keeps its existing five-second
maintenance cadence, without creating a wake alarm. This catches newly available
access even when its write does not notify the connection queue. Pending real
deliveries and their downstream wake requests still block sleep.
An owned drain pauses passive-only maintenance before it admits tracked work,
so a slow pre-sleep backup can finish with an unchanged generation. New producer
notifications still preempt the maintenance timer and invalidate that backup.

An unconfigured Slack draft can also wait for browser setup when its matching
channel connection is disabled and still a draft. It must have no provider
identity, prior activation/activity, or setup error. Partially configured,
enabled, foreign, and other-provider endpoints remain blockers; accepted chat
deliveries retain their independent checks.
An optional Slack slash-command name is configuration only and does not create
background work. Other setup fields still retain their blockers.

Cloud also reconciles missed routine issue-status hooks in bounded batches on
awake instances. Exact company/routine/issue/run ownership and row locks are
required. The normal routine service records completion or transient failure
from the current issue status; a resumed issue can use its existing continuation
rules. This repairs stale handoff bookkeeping without exempting unprocessed
routine runs or consuming deferred comment requests.
Lock contention and retryable transaction failures defer only that candidate;
other repairs continue, and later sweeps retry the deferred row.

Verified signed Cloud control callers may opt into
`GET /api/instance/task-drain?idleSleepSafety=1&scheduledWake=1&ownerId=<owner>`.
Tenant tokens, browser instance administrators, local implicit actors, and agents
cannot request this extension. Ordinary reports retain their existing behavior.

If all other background-work checks pass, active routines may return
`idleSleepSafety: { version: 2, backgroundWork: "none", scheduledWake }`.
The proof has `version: 1`, `kind: "routines"`, a SHA-256 `generation`, and the
earliest `nextWakeAt` across every company. Only enabled, unarchived schedule
triggers with valid cron, timezone and future `next_run_at` qualify. Unsupported
triggers, setup work, due work, unknown states and more than 10,000 active
triggers keep the instance awake. Inactive triggers do not create obligations.
Active routines without enabled triggers have no timed work. Definitions are
read in the same repeatable-read transaction as the other durable checks.

The host must commit one durable alarm for the exact stack under its live sleep
lease before stopping compute. It must then re-read the same owned report and
require the exact generation and deadline. Generation binds the process, hold
owner and routine/trigger catalog, so restart or schedule edits invalidate it.
No routine definitions or tenant identifiers appear in the proof. Failure to
persist or validate the alarm abandons sleep. Cloud acknowledges persistence
inside its controller; this report alone never authorizes scheduled sleep.

Cloud must start waking early enough for measured startup latency and retry
failed or missed wakes across controller restart. After wake, the existing
routine scheduler owns execution, atomic claims and catch-up rules. Local
scheduling is unchanged for self-hosted instances and whenever Cloud declines
sleep. This first extension covers routines only. Agent timers, plugin jobs,
retries, integrations and unsupported queues retain their existing blockers.
All mutations must enter through the host admission/wake path. Independent
database writers are outside this single-process protocol.

Verify a full scheduled sleep/wake/execution cycle on staging before enabling
this host capability. The [tests](../server/src/__tests__/idle-sleep-safety.test.ts)
cover ownership, future deadlines, changed generations and conservative fallback.

<a name="source-doc-idle-sleep-safety--passive-issues-and-scheduled-monitors"></a>

#### Passive issues and scheduled monitors

Signed Cloud control callers can request `scheduledWake=2` to include issue
monitoring alongside routines. Earlier hosts requesting `scheduledWake=1`
retain the routine-only rules, including the conservative open-issue check.
Browser administrators and tenant credentials cannot request either extension.

With the second capability, backlog tasks, unassigned todo tasks, explicit
blocked tasks and human-owned tasks may be passive records. Their presence
alone does not require compute. An assigned onboarding first task is also
passive with an idle assignee before its first run, user-authored comment or user-resolved opening
card. This uses the same awaiting-user predicate as recovery; a seeded greeting
does not start work. User input still enters through the host wake path.
Execution locks, automated pending review,
conversation state, unknown state and dependency repair remain blockers. A
blocked task whose blockers have all finished stays awake for reconciliation.
Enabled task watchdogs and unsupported recovery keep their existing checks.
Incoming changes still require the hosting admission and wake path.

An active issue monitor needs a saved future `monitor_next_check_at` matching
its validated execution policy, a company-scoped agent, no outstanding dispatch
claim, and remaining attempts and timeout. Due, malformed, quota-recovery,
unowned and inconsistent monitors keep the workspace awake. Inspection does
not clear schedules, advance attempts or dispatch an agent.

The combined report uses `version: 2` and a scheduled proof with `version: 1`
and `kind: "routines_and_issue_monitors"`. Its deadline is the earliest required
routine or monitor time across all companies. Its generation binds the current
process, idle owner and inspected catalogs. Hosts must acknowledge this known
proof kind, persist the alarm and validate the unchanged owned report before
stopping compute. Existing hosts reject the new kind. Monitor dispatch and
startup catch-up continue through the existing scheduler and atomic claims;
self-hosted scheduling is unchanged. This capability does not cover all future
work in the instance: every other safety check continues to apply.

<a name="source-doc-idle-sleep-safety--retry-history"></a>

#### Retry history

Retry promotion keeps `scheduled_retry_at` on a run for inspection. That date
is consumed history when the run is terminal, has a finish time at or after the
retry date, and has no accounting work pending. The idle report uses the same
proof for failed ephemeral leases, coalesced wakes, and acknowledged question
responses. A live retry child still blocks through the instance-wide run check.
Unfinished runs, retry dates after the finish time, and pending accounting stay
awake. The inspection does not clear dates or change retry scheduling.

<a name="source-doc-idle-sleep-safety--retained-local-workspaces"></a>

#### Retained local workspaces

Local directories for primary projects and Git worktrees do not require an
awake process by themselves. The report permits their retained rows only in
known modes and states, with no runtime configuration, service state, commands,
pending reopen, or cleanup already eligible. Saved environment references alone
are passive. Shared workspaces with a project workspace remain blockers because
they can inherit runtime configuration. Unfamiliar providers, strategies,
configuration and malformed metadata also remain blockers.

This does not delete files, alter retention, or clear workspace records. Future
cleanup eligibility is an earliest allowed time; eligible cleanup can wait for
the next wake. Due cleanup, unfinished operations, runtime leases and runtime
services still keep the instance awake through their separate checks. The host
must keep workspace storage attached across sleep and preserve its backup policy.

<a name="source-doc-idle-sleep-safety--accepted-work-and-cleanup"></a>

#### Accepted work and cleanup

HTTP admission is installed before body parsing, authentication, webhooks and
MCP ingress. The Express adapter tracks handler promises in nested routers and
error middleware. Sending a response or losing the client does not complete an
async handler. A callback-only handler that abandons its response without ending it remains a
sleep blocker. An async route that settles after a disconnect releases its
request token; normal cancellation does not permanently block sleep. New routes must be registered before this adapter is installed.
Fire-and-forget work must have durable queue state or use `trackIdleWork`; a
response is never a substitute for tracking that work.
Accepted live-event WebSocket authentication remains counted until its promise
settles, including after the raw socket closes. Detached startup reconciliation
for built-in agents, managed homes and persisted runtime services also remains
counted after readiness until its writes settle.

Retained native response presentation also continues after web readiness. Its
fair scheduler and persisted retry deadlines remain in effect; in-flight work
stays counted for idle and is joined at shutdown. Web readiness does not require
the retained reply queue to become idle.

Scheduler work already in flight remains counted until its promise settles.
Idle holds pause new scheduler admissions. Database backup promises remain
counted through success or failure. Configured periodic backups block sleep by
default. The opt-in checkpoint mode below preserves a final backup instead of
running the timer while asleep. A generation counter invalidates a
scan if tracked work both starts and finishes during inspection. Reports remain
unknown until startup recovery and HTTP tracking are installed.

Terminal workspace recovery also registers a local sleep probe. Incomplete
startup pages and failed recovery remain blockers until a successful pass.
Active cleanup and unresolved producer transactions retain their admission holds.
Cooldown and inspection-backoff timers are maintenance hints over retained domain
rows. They can wait for the next wake and are restored at startup; they do not
create external alarm coverage or exempt other persisted work from this report.

<a name="source-doc-idle-sleep-safety--backup-checkpoints-for-idle-instances"></a>

##### Backup checkpoints for idle instances

`PAPERCLIP_DB_BACKUP_IDLE_CHECKPOINT_ENABLED=1` opts an instance with automatic
backups enabled into this mode. Keep its database and persistent backup volume
attached across sleep. All writers must use the instance's admission protocol;
this mode cannot cover independent writers to the same database.
On managed instances, checkpoint-enabled safety reads require a verified signed
Cloud control actor. Tenant instance-admin elevation does not grant platform
backup authority. Self-hosted instance administrators retain operator access.

Each owned safety read first checks local work, plugin drains and durable work.
Known local blockers return before opening a database transaction. If every
other check passes, the server takes a fresh backup with the existing backup
engine and the retention policy from Instance Settings. It reads the full gzip
archive, checks its trailer and nonempty content, and syncs the archive and
directory before returning `none`. The final pre-stop revalidation takes another
fresh backup. Reads can therefore take longer; the host must bound its request
and still leave enough lease time for a confirmed provider stop.

There is no cached backup exemption. Failed, concurrent or untracked backups,
other work during the scan, changed owners and expired holds cannot authorize
sleep. Client timeouts do not clear the backup's in-flight token. Slow backups
may retain an awake instance until a later sleep attempt.

A durable `.idle-backup-wake-required` marker is written before the dump.
No recurring duplicate archives are produced while the instance is asleep.
The last pre-sleep archive and existing history stay on persistent storage;
no retention pruning runs during sleep. On restart, the server attempts a fresh
backup before enabling idle eligibility, then resumes the normal interval.
Only a verified new backup clears the marker. Failure keeps it for the next
scheduled retry. Disabling automatic backups explicitly still disables this
startup backup. Disabling only checkpoint mode restores the sleep blocker and
continues to honor an existing restart marker.

This does not replace filesystem backups, encryption-key recovery or off-provider
disaster recovery. Validate restoration of a staging checkpoint before enabling
the flag on customer instances.

<a name="source-doc-idle-sleep-safety--repeatable-local-checkpoint-qualification"></a>

###### Repeatable local checkpoint qualification

Run the qualification command only against two dedicated, disposable PostgreSQL
DBs with names that end in `_test`. Provision the source and an empty restore
DB first. Use a migrated source when testing the full sleep-safety scan. The
command does not create, drop, or migrate databases. It creates a small fixture
schema in the source. It refuses an existing fixture and any nonempty restore
target. The restore engine uses `--clean`, so never use a DB that holds work.

Set `PAPERCLIP_BACKUP_CHECKPOINT_SOURCE_TEST_DATABASE_URL` and
`PAPERCLIP_BACKUP_CHECKPOINT_RESTORE_TEST_DATABASE_URL`. The command rejects
partial configuration, unsafe database names, URL database overrides, and the
same actual server/database even through different host names. Set
`PAPERCLIP_PG_DUMP_PATH` and `PAPERCLIP_PSQL_PATH` when the matching PostgreSQL
binaries are outside `PATH`.

```sh
pnpm --filter @paperclipai/server exec tsx scripts/qualify-idle-database-backup.ts /absolute/new/output-directory pg_dump
```

Use a fresh source/restore pair and output directory for a second run with
`javascript` as the last argument. This exercises the supported fallback engine
separately. The command verifies the full archive, syncs its bytes and directory,
restores it, checks relational, Unicode and null values, and verifies binary
scalars and one- and two-dimensional arrays, including empty bytes, empty arrays
and null elements, with array dimensions and bounds preserved. It enforces the
restored foreign key and checks identity sequence progress. It writes a JSON
receipt with binary versions, database names, archive size/hash, and results.
Archive hashing reads a bounded stream rather than loading the archive into memory.
It does not write credentials to the receipt. The fixture rows remain available
for inspection. Dispose of these owned databases through the normal test-owner
workflow after closing their clients.

The integration suite is
`server/src/__tests__/database-backup-checkpoint-qualification.integration.ts`. Local
runs use `pnpm --filter @paperclipai/server exec vitest run --config vitest.backup-qualification.config.ts`, require the same explicit URL pair, and use
bounded clients. The dedicated Backup checkpoint qualification CI job provisions
both fixtures and matching PostgreSQL clients. Missing URLs or clients fail this
required integration invocation; it is separate from the default unit suite. The suite
also tests the production backup owner under slow dumps, changed drain ownership,
lease expiry, changed work generation, interrupted checkpoint creation, failed
wake backup, and successful marker recovery. The filesystem and scheduling
suites separately verify sync ordering, integrity failure, retry, drain/resume,
and the normal interval after wake. Set `PAPERCLIP_BACKUP_QUALIFICATION_RECEIPT`
to retain its JSON evidence and temporary archives.

These results prove a local logical backup and restore. A writable directory and
successful `fsync` do not prove that a provider volume stays attached across a
compute stop. Before enabling checkpoint mode, separately verify the deployed
backup flags, provider volume identity and mount, and archive continuity across
a real stop/restart. A missing mount can appear as a new writable local directory;
local tests must not certify that as persistent storage.

The report inspects accounting and sandbox-cleanup spools directly. Any entry,
including malformed JSON, temporary files and failed write probes, blocks sleep.
Read errors and invalid spool paths return unknown. Recovery readers that skip
bad records cannot certify an empty spool.

An orphan cleanup token starts before its spool write and remains held through
buffering, queue splices, flush retries and buffer overflow. It ends only after
the database owns cleanup. Queued usage receipts stay counted until capture
settles. If receipt capture and the database failure fence both fail, a token
continues to block sleep until the failure fence is durably written. A query
that updates zero rows does not clear that debt. Unrecoverable cleanup requires
operator reconciliation; this API does not discard it to save compute.

<a name="source-doc-idle-sleep-safety--persisted-work-and-limits"></a>

#### Persisted work and limits

The report checks all companies in one bounded read-only database transaction.
Queued and orphaned runs, timers, retries, accounting debt, unfinished issues,
cleanup, active routines, integrations, external ingress credentials, and plugin
work block sleep. Completed ordinary run history does not. Less common work
sources conservatively block on any retained records. Active issue watchdogs
block sleep even when their watched issue is complete and no review has started.
Missing migrations, malformed configuration and database errors produce unknown
without exposing SQL or tenant data.

Active `runtime_auth` connections with purpose `ai` are saved credentials, not
independent workers. Their saved configuration does not block sleep. Login
sessions and runs still pass the existing durable checks. Detached subscription
observations and quota reads remain counted through their actual completion,
including token refresh after a quota response times out. Credential-recovery
journals, partial writes and probes block sleep across restart. Empty company
directories left after successful recovery do not; invalid paths and read
failures remain unknown. Credentials and connection records are retained.
Disabled draft connections and saved outbound HTTP MCP connections have no
independent listener. They can permit sleep while accepted calls and credential
work still pass the other fences. MCP connections with a retained GitHub
webhook binding, local stdio processes, channels, and other active transports
remain blockers until their inbound work has a supported wake contract.

With the issue-scheduling capability, pending questions, confirmations,
checkbox confirmations and task suggestions can be passive waits. Their
producer must have finished without retry or accounting debt. The response
audience and continuation policy stay unchanged. Unknown pending siblings,
foreign-company records and unfinished producers block sleep. A resolved card
does not make an otherwise runnable issue passive. The schedule generation
includes response identity and audience, including when only a routine owns
the next alarm.
Merge confirmations remain blockers because GitHub polling can accept them
without a human response and does not yet have a durable wake contract.

Known board escalation actions for stranded work, missing disposition and a
lost review path can also be passive. They require a blocked source in the same
company, board ownership, no automatic wake, no monitor or timeout, and no live
execution binding. The action remains visible and unresolved. Other recovery
causes and autonomous owners remain blockers.

A failed ephemeral lease is history only with successful cleanup, a release
timestamp, and an exact provider termination receipt bound to its company, run,
lease and resource. Its run must be finished without retry or accounting debt.
Pending cleanup claims and export/stop-and-retain intents still block. Failure
labels or cleanup success without that proof do not authorize sleep. Lease
history is retained; this check performs no provider teardown or data updates.
A released local ephemeral bookkeeping lease needs no remote termination
receipt when its exact run has finished and both its provider and environment
are local. It must have no provider resource reference or pending cleanup,
export or retention intent. Unknown drivers and remote resources still block.

Finished login-session history permits sleep only after its promotion claim is
cleared and any retained provider reference has a matching released, expired,
or verified failed ephemeral lease with successful cleanup and a release
timestamp in the same company and environment. The failed lease must satisfy
the same termination and run checks above. Missing cleanup evidence,
`cleanup_pending`, and live login flows
remain blockers. A finished coalesced wake is history only when its exact
company/agent's linked run has finished without retry or accounting debt.
Image-setup history requires a known terminal state, finish timestamp, cleared
connection secret and exact host-owned resource cleanup verification. Promotion
can succeed before teardown is confirmed, so a terminal label alone still blocks.

Completed question-answer deliveries permit sleep only after acknowledgement
and completion of their exact target run in the same company, without retry or
accounting debt. A fallback without a target run requires its exact question's
finished durable wake receipt in the same company. A coalesced fallback also
requires its exact company/agent's linked run to finish without retry or
accounting debt. The question-history index covers every wake status.
Pending deliveries, missing
completion evidence, and unfinished handoffs still block. Failed deliveries
without a pending target are history; other work checks still apply.

Processed connector-event receipts with a processing timestamp are idempotency
history. Delivered connection-intent outboxes also permit sleep once their
exact accepted wakes finish. A system-retired connection card parked behind a
pending response keeps its undelivered outbox intact; the normal response path
resumes delivery. Pending event application, unfinished wakes and all other
execution checks still block. None of these exceptions fabricates completion
or removes a durable receipt.

Enabled plugins require the current worker's verified idle drain. A version
label does not prove that arbitrary worker code has no background activity.
No plugin approval or configuration bypass is supported. Scheduled and
externally triggered work needs a durable host wake mechanism before it can
permit sleep.

The host's agent-runtime lifecycle notification listener has separate ownership
from its SDK worker. A normal owned safety read retires its exclusive listener
client only after admitted delivery and journal work settle. Failed or uncertain
retirement remains a blocker; diagnostics never perform this retirement. Closing
a subscription alone does not prove that its PostgreSQL backend closed. The
client belongs only to lifecycle delivery, so retirement preserves the main
pool and other features' notification channels. Releasing the hold or its existing shared expiry deadline
recreates the listener and reconstructs delivery from the durable journal before
normal dispatch, including events whose notification arrived while it was closed.
This preserves at-least-once delivery and existing company filtering; it does not
promise exactly-once callback invocation or add a wake guarantee for arbitrary
external SQL writers while compute is stopped.

This is a single-process admission protocol. A restart clears the owner. The
host must serialize sleep with deploy/wake operations and bind its final check
to the instance it stops. An unexpected restart after the final check can still
race an external provider stop; a process-local report cannot fence that remote
operation by itself. Multiple replicas require shared fencing. The protocol
does not make existing in-memory-only debt survive an unplanned process crash.

Related public PR #13413 adds runtime-service controller requirements and uses
the same `purpose: "idle"` / `ownerId` vocabulary. Retained stopped local-process
rows use the domain and process-reconstruction proof described above; live,
uncertain and adapter-managed runtime resources remain blockers.

<a name="source-doc-idle-sleep-safety--muse-maintenance"></a>

#### Muse maintenance

Muse maintenance uses the shared delivery coordinator. Startup reconstructs
existing work and marks incomplete receiver evidence once. Pairing, OAuth grant
attachment/revocation/replay, qualification changes and new assignments notify
the coordinator before their transaction writes. Nested writes wake it only
after the outer transaction settles; uncertain outcomes retain the normal hold.

Unrevoked qualifications schedule their saved expiration time. An instance with
no Muse bindings, or with idle bindings and no qualification deadline, performs
no recurring maintenance SQL after startup. Failed reconciliation retries in
five seconds. Offered, claimed, accepted and not-yet-finalized settled assignments
retain that five-second recovery cadence until settlement; this covers terminal
run writers even when their direct reconciliation path fails. Retained finalized
assignment history does not keep that cadence running. Direct SQL or independent
process writers require explicit integration; startup still reconstructs state.

Warm standby prevents maintenance SQL. An idle drain pauses ordinary dispatch
and passive deadlines through the shared coordinator. Startup and notifications
received during drain retain a memory-only wake until a sweep can run. The wait
does not query the database. Producer uncertainty and
outstanding assignment recovery retain its existing admission rules. Shutdown
awaits the worker before flushing the receiver. The receiver's separate batching
timer remains; an empty buffer performs no database work. Existing Muse durable
sleep blockers, external worker stop evidence, and ingress requirements remain
unchanged. This change establishes database quiet for inactive Muse, not host
sleep eligibility for a configured Muse connection.

<a name="source-doc-idle-sleep-safety--skill-package-maintenance"></a>

#### Skill package maintenance

The package delivery worker automatically converts legacy snapshots and versions.
Legacy contents remain authoritative until conversion is verified. Unfinished or
failed conversions, including rows retained while package storage is disabled,
may wait for the next ingress wake and do not block idle sleep. Their persisted
retry dates and package/object/native-asset retention timestamps are earliest
maintenance eligibility, not promised delivery deadlines. Workers reconstruct persisted rows and filesystem
access leases on startup, and use the existing coordinator's drain/standby/shutdown
controls. No external Cloud alarm or provider suspension is established by these tests.


<a name="source-doc-idle-sleep-safety--negotiated-incoming-work"></a>

#### Negotiated incoming work

A signed, stack/owner-scoped Cloud incoming-wake capability can produce a version-3
safety report for saved API keys and exactly bound brokered GitHub bot endpoints.
Tenant authorization still runs after wake. Personal GitHub credential continuity
and unsupported transports retain their blockers. See [authenticated incoming
wake proof](#source-doc-idle-incoming-wake) for scope, HTTP versus durable-event guarantees,
rate/availability bounds, compatibility and remaining transport dependencies.

Photon's `photon-broker-events-v1` route requires a current signed aggregate
of the exact managed receiver bindings and accepted custody, plus a positive
physical-idle inspection of the same App resource owners. Initial clients,
in-flight work, failed closes, uncommitted receipts, missing authority and
partial or uncertain coverage keep the instance awake. Cloud can retain
reception for already enrolled bindings while new enrollment is disabled.
This local safety proof does not establish deployed suspension or wake behavior.

<a name="source-doc-idle-sleep-safety--registered-owner-deadline-coverage"></a>

#### Registered owner deadline coverage

The negotiated domain deadline catalog also inspects the registered status-card,
external-object, skill-sync, watchdog, retry and quota-monitor owners. `index.ts`
passes the actual services and worker reconciliation callbacks to the report.
A route-created service or an arbitrary in-memory `nextWakeAt` cannot establish
this coverage. Missing owner callbacks preserve the original durable work checks.

Each owner reads the supplied bounded, repeatable-read snapshot. Its normalized
state and future deadlines join the existing generation fingerprint. Startup,
dirty reconstruction, failed reconciliation, concurrent revision changes and
stopped workers cannot relax a blocker. The report checks owner revisions again
after inspection and backup preparation. Owner reads share the catalog's query
and elapsed-time budget; exhaustion refuses sleep.

Scheduled retry coverage is limited to a future legacy assignee-task retry and
its exact same-company, same-agent queued wake pointing back to that run. Other
runs and wakes retain their checks, as do accounting, budget-stop, resources and
cleanup. Native retries, review retries, coalesced wakes, claimed cancellation
and tasks with a separate monitor remain conservative. After wake, ordinary
run-dispatch admission and claims still decide whether execution may start.

The reserved legacy quota monitor validates its saved source run and current
assignee or agent reviewer target separately from ordinary issue monitors.
Claimed, due, blocked, malformed, native-source or mismatched-source monitors
remain work. Watchdog inspection reuses its subtree classifier; stopped or
incomplete subtrees remain work. First-run grace remains exactly 15 seconds
from issue creation. Cloud may refuse sleep when a real deadline is too near;
inspection never extends that deadline to make sleep eligible.

A completed or cancelled legacy quota task can retain its reserved monitor policy
and timestamp as history. The scheduler's terminal-status exclusion disarms that
schedule; inspection does not clear or postpone it. The quota owner additionally
requires a valid settled legacy source, idle execution state, no monitor claim or
execution lock, and no linked unfinished run or wake before treating it as
passive. A live task's due monitor remains work. Source uncertainty and unrelated
accounting/resource obligations retain their independent checks.

Pending `budget_evaluation_work` rows also block sleep. The budget owner removes
only the input IDs it has consumed. The queue has no completed-history rows.
The durable check still applies when a worker is absent or has not reconstructed
its work; a process-local idle count does not replace this check.

---

<a name="source-doc-idle-teams-attempt-recovery"></a>

## Teams abandoned attempts and idle work

来源 `doc/idle-teams-attempt-recovery.md`

<a name="source-doc-idle-teams-attempt-recovery--teams-abandoned-attempts-and-idle-work"></a>

### Teams abandoned attempts and idle work

Teams transport-attempt recovery now runs from committed transfer changes and
saved claim deadlines. The shared coordinator and scheduler own its lifecycle.
Together with consent expiry, this replaces the periodic Teams maintenance
callback. It adds no table, schema or independent timer.

<a name="source-doc-idle-teams-attempt-recovery--durable-obligation"></a>

#### Durable obligation

A transfer in `consent_sending`, `uploading`, `file_info_sending`, or `conflict`
with `attemptExpiresAt` has an outstanding claim. The existing protocol writes
an attempt ID and a 90-second deadline before provider I/O. A normal receipt
clears both. A conflicting callback retains the original in-flight claim until
its deadline; the conflict is not proof that the original operation stopped.

The protocol's central versioned update registers an awaited notification before
the write, within the existing transaction. This includes normal claims,
settlement, callbacks and caller-owned operator resolution. The DB work-signal
boundary owns outer commit, rollback and uncertain transaction settlement.
Inserts create unused consent, so they do not create an attempt obligation.

Startup reconstructs eligible attempts in 100-row UUID pages. A committed hint
reloads its transfer ID. PostgreSQL timestamps round upward to a millisecond.
An inspection does not move the saved deadline. A changed claim is reloaded
before recovery; settled or deleted rows remove the cached obligation.

<a name="source-doc-idle-teams-attempt-recovery--recovery-preserves-uncertainty"></a>

#### Recovery preserves uncertainty

At the deadline, the existing Teams owner locks publication then transfer,
checks integrity, and rechecks the current phase and deadline. It clears the
expired attempt and changes a sending phase to its corresponding unknown outcome.
Conflict stays conflict with its original reason and private evidence. Publication
projection and transfer mutation remain atomic. Lock waits remain bounded.

Recovery does not call a provider, resend a card or file, manufacture a receipt,
or assert that an unknown effect never occurred. A delayed foreground receipt
still has to match its current attempt ID and phase. Existing operator resolution
and on-use authorization rules remain unchanged.

Unknown outcomes with no live attempt are passive review evidence. Unused consent
is owned by the separate consent-expiry worker. Neither keeps attempt recovery
querying. Failed loads, locks or projections retain bounded retry work; fair
batches allow healthy rows and other companies to progress. Worker errors redact
SQL parameters and private transfer envelopes.

<a name="source-doc-idle-teams-attempt-recovery--lifecycle-and-ownership"></a>

#### Lifecycle and ownership

The Teams module selects phases and deadlines. The existing protocol performs
recovery. Shared startup only registers the worker and admission gates. The
shared scoped worker coalesces writes, preserves dirty scopes through drain,
reconstructs after restart, and joins in-flight work during shutdown. An unresolved
write may still need transaction-status reconciliation while dispatch is paused;
this is not an empty maintenance scan.

The explicit combined `expireAndRecover` and attempts-only diagnostic methods
remain available. Production `processPublicationMaintenance` no longer invokes
Teams recovery. Other chat maintenance reasons are separate pending migrations.

Supported writes use this process's owning DB client. Another active server or
independent SQL writer requires a separate notification contract. Cloud external
alarm coverage and conservative sleep eligibility are unchanged. A registered
local deadline cannot wake a stopped host. This migration proves worker quiet,
not measured provider suspension or fleet savings.

<a name="source-doc-idle-teams-attempt-recovery--verification"></a>

#### Verification

Real PostgreSQL tests exercise all sending stages, conflict during a live send,
normal settlement, interrupted receipt persistence, saved deadlines across restart,
quiet history, drain/resume, rollback, precision, atomic projection failure,
102-entry paging/fairness and shutdown. The real Board producer integration
registers the worker before sending, observes the saved claim while the provider
receipt is held, and verifies that the committed receipt disarms recovery. Existing
Teams authority, consent and publication cases remain covered. See the
[audit and failure ledger](plans/2026-10-25-teams-attempt-recovery-sleep-audit.md).


Current parent acceptance is recorded in the audit's
[current-parent section](plans/2026-10-25-teams-attempt-recovery-sleep-audit.md#current-consent-parent-preparation-and-acceptance-october-28):
239 selected cases pass, with the old inherited rate-window CI failure and its
already-landed fixture fix preserved. Actual landed-parent reconciliation and
fresh remote checks remain merge requirements; historical counts are not current
full-workspace verification.

---

<a name="source-doc-idle-teams-consent-expiry"></a>

## Teams consent expiry and idle work

来源 `doc/idle-teams-consent-expiry.md`

<a name="source-doc-idle-teams-consent-expiry--teams-consent-expiry-and-idle-work"></a>

### Teams consent expiry and idle work

Unused Teams file consent now uses the shared delivery coordinator and scheduler.
Existing `chat_teams_file_transfers` rows own its state. There is no new table,
independent timer, provider request or external-wake capability.

<a name="source-doc-idle-teams-consent-expiry--obligation-and-trigger"></a>

#### Obligation and trigger

Only `consent_pending`, `awaiting_consent` and `upload_pending` rows are eligible.
Each uses its saved `expiresAt`. Registered startup reconstruction yields after
one 100-row UUID page per scope refresh and resumes through the shared scheduler.
Registration resets the owner’s cursors so a partial scan restarts safely. The
explicit one-shot inventory method still returns the complete inventory. Committed writes reload the affected transfer ID. The service registers
intent before insertion and its central versioned update, within the existing
transaction. Nested savepoints wait for outer settlement. The shared work-signals
protocol retains ambiguous outcomes; callers do not manage recovery wrappers.

Configured endpoints, completed history, unknown outcomes and active transport
attempts do not keep this worker scanning. Pending consent retains its actual
future deadline. PostgreSQL submillisecond timestamps round up to the next
millisecond; checking a deadline does not extend it.

<a name="source-doc-idle-teams-consent-expiry--expiry-and-recovery"></a>

#### Expiry and recovery

At the deadline, the worker reloads the current row and delegates to the existing
Teams protocol owner. That owner locks publication then transfer, verifies the
current authority digest, rechecks phase and expiry, and updates the transfer
and publication projection in the same transaction. It does not send a consent
card, upload data or send a file-info card. Lock waits remain bounded. A changed
phase is re-evaluated; a deleted or settled row removes the cached obligation.

A failed load, lock or projection retains retry work. Corrupt rows do not starve
other transfers or companies. Errors emitted by this worker are generic and do
not contain SQL parameters, private transfer envelopes or provider capabilities.
The shared worker owns coalescing, batching, dirty hints, drain/resume and shutdown.
Shutdown joins an in-flight expiry; restart reconstructs the saved deadline.

The explicit `expireAndRecover` diagnostic method retains combined behavior.
Production periodic maintenance now selects and executes abandoned attempts only.
Attempt recovery is a separate remaining migration. Unknown provider outcomes
remain quarantined; this change does not authorize a resend.

<a name="source-doc-idle-teams-consent-expiry--ownership-and-limitations"></a>

#### Ownership and limitations

Provider phase selection and expiry live in the Teams module and existing Teams
transfer service. Shared app wiring only registers the owner and lifecycle gate.
The queue topic is a notification namespace, not a new durable queue. Other
providers and the shared scheduler receive no Teams protocol policy.

Supported producers use the process's owning DB client. Independent SQL writers
or another process require their own wake contract. On-use authorization remains
with the protocol. Cloud eligibility and external alarm coverage are unchanged:
a future in-process deadline cannot wake stopped compute. This proves the changed
worker can become quiet, not fleet savings or complete instance suspension.

<a name="source-doc-idle-teams-consent-expiry--verification"></a>

#### Verification

Real PostgreSQL protocol cases cover all three phases, producer activation,
rollback and held outer commit, restart, pre-deadline quiet, timestamp precision,
projection rollback, fairness, drain/resume and shutdown. Production integration
registers the worker before Board publication and proves expiry cancels the
publication without another provider call. Existing authority, publication and
consent suites remain covered. See the [audit and failure ledger](plans/2026-10-25-teams-consent-expiry-sleep-audit.md).


Current local acceptance covers 223 distinct cases: 209 across five complete
protocol/publication/consent/runtime/wiring suites, plus 14 selected real Board
producer and Teams-authority integration cases. The other 1,580 integration
cases were skipped. A real 105-row regression proves bounded startup, same-owner
restart, complete saved-deadline expiry, and quiet SQL. A guarded missing-reset
mutation fails that regression. See the audit for exact revisions, earlier
fixture failures, current-parent integration status and deployment limits.

---

<a name="source-doc-idle-terminal-workspace-pagination"></a>

## Terminal workspace scan and retry deadline precision

来源 `doc/idle-terminal-workspace-pagination.md`

<a name="source-doc-idle-terminal-workspace-pagination--terminal-workspace-scan-and-retry-deadline-precision"></a>

### Terminal workspace scan and retry deadline precision

Terminal workspace maintenance already uses the shared delivery coordinator and
retains deadlines only for outstanding work. Its bounded scan must progress past
ineligible rows so that later eligible work can finish and the worker can park.

The source query orders candidates by `(updated_at, id)`. PostgreSQL timestamps
can contain microseconds. The former cursor used a JavaScript Date, which loses
that precision. A skipped row could then compare greater than its own rounded
cursor. Repeated full pages kept recovery active and prevented later cleanup.

The query now carries the database timestamp as text alongside each workspace.
Only the private scan cursor uses that value. Workspace data, business deadlines,
and the frozen rotation boundary keep their existing types and behavior. The
cursor comparison uses the same timestamp/ID tuple as the ordering. The source
service continues to own cleanup eligibility, authorization, concurrency fences,
page limits, abort handling, failed-page recovery, and rotation under churn.
No scheduler API, queue, migration, producer signal, or external alarm changes.

<a name="source-doc-idle-terminal-workspace-pagination--verification"></a>

#### Verification

The existing full-page starvation regression now gives its skipped rows actual
PostgreSQL microsecond timestamps. Before the repair, the eligible workspace was
never archived. After the repair, the full workspace service and terminal worker
selection passes all 87 tests, including bounded rotation under continuous churn,
changed rows behind the cursor, failed-page recovery, quiet workers, and shutdown.
The service suite accepts the repository's validated disposable external
PostgreSQL URL. Setup applies pending migrations before opening the test client,
then clears fixture tables before the first test as well as after each test. This
supports a fresh database and reuse after an interrupted test run. The database
connection closes during teardown. Server typechecking passes.

This fixes recovery progress. It does not establish provider suspension or change
which active or unresolved resources prevent instance sleep.

Workspace-wide typechecking and the production build also pass. Full sharded CI
and fresh review remain required before this PR is ready.

Review follow-up reproduced the missing-schema failure against a newly created,
unmigrated disposable database. The setup repair migrates that same database
inside the suite; the full workspace-service selection then runs without manual
schema preparation. The production cursor implementation is unchanged.

<a name="source-doc-idle-terminal-workspace-pagination--preserve-one-retry-deadline-through-early-inspection"></a>

#### Preserve one retry deadline through early inspection

Nested-clone migration and isolated-source rehoming kept a retry guard and a
separate advertised scheduler deadline. Each value called the clock separately.
When the clock advanced between those calls, an early inspection copied the
earlier guard back into the advertised deadline. CI observed a one-millisecond
backward change in an otherwise unchanged retry.

Each path now computes one retry timestamp and stores that value in all of its
retry and scheduling state. The cadence, cleanup eligibility, quiet conditions,
rotation, and wake contract do not change. No new timer, queue, or table is added.

The existing nested-clone regression and the isolated-rehome dry-run case now
use a clock that advances one millisecond per read. Both failed before the fix
with the same one-millisecond drift. Both exact-deadline assertions remain. The
complete migration suites passed all 49 cases afterward, using real PostgreSQL
and Git, including preserved files/history and interrupted migration recovery.
The complete workspace-service and terminal-worker suites passed another 87
cases; server typechecking passed. The two focused pre-fix failures used a name
filter intentionally; the reported final 136 cases are four complete suites
without skips. Validated external test database hooks keep each migration suite
on its own disposable database and retain the existing embedded fixture fallback.

These are local correctness and scheduling results, not deployed host-sleep or
external-wake proof. Remote acceptance must be checked at the published head.

<a name="source-doc-idle-terminal-workspace-pagination--external-fixture-migrations-october-26-review-repair"></a>

#### External fixture migrations (October 26 review repair)

Review found that the two migration suites opened external test databases without
applying migrations. The previous verification used prepared databases, which
hid this setup gap. Both selected retry cases failed against new empty disposable
databases with missing `companies` and restore-point tables. Setup now applies
pending migrations before creating its test client, matching the workspace
service fixture. The embedded path is unchanged.

All 49 cases in the two complete suites then passed against those same databases,
including Git/filesystem migration, recovery, and exact retry-deadline checks.
The fixture itself prepared the databases. This repair changes no production
recovery code. Evidence: `/tmp/sleep-workspace-fresh-red.log` and
`/tmp/sleep-workspace-fresh-green.log`.


<a name="source-doc-idle-terminal-workspace-pagination--current-parent-verification"></a>

#### Current parent verification

Approval-retention parent `3efda33812` is integrated with normal merges. All
workspace precision, retry and fixture implementations remain unchanged from the
preceding candidate. All 136 cases in the complete workspace-service, terminal
worker, isolated-rehome and nested-clone suites pass at `9d846c84e7`; server types
and production build pass with the current Runner vendor.

The preceding `f0f0de1f6f` run also passed all 136 cases with three newly created,
unmigrated external databases: the suites themselves applied the current
migrations. The `9d846c84e7` run reused those clean fixtures after the parent's
approval wake repair. This retains actual proof of fixture self-preparation
without mislabeling the reused run as a fresh-database test. No new migration,
queue, wake contract or workspace policy change is added by this PR.

Earlier microsecond starvation, one-millisecond retry drift and missing-schema
failures remain documented above. Fresh exact-head CI and both 5/5 reviews remain
required in stack order; the parent is not claimed merged.
