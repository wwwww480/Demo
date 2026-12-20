# Idle work and background scheduling · 2

[第 1 部分](IDLE-WORK.md) · **第 2 部分**

- [Tool connection health while idle](#source-doc-idle-tool-connection-health)
- [Pending tool-review expiry and idle behavior](#source-doc-idle-tool-review-expiry)
- [Tool-review interaction repair](#source-doc-idle-tool-review-projection)
- [Voice call reports and idle work](#source-doc-idle-voice-call-reports)
- [Inbound voice cleanup without idle scans](#source-doc-idle-voice-inbound-cleanup)
- [Inbound voice history retention](#source-doc-idle-voice-inbound-retention)
- [Voice reply delivery without idle polling](#source-doc-idle-voice-reply-delivery)
- [Voice session recovery without idle discovery](#source-doc-idle-voice-session-recovery)

<a name="source-doc-idle-tool-connection-health"></a>

## Tool connection health while idle

来源 `doc/idle-tool-connection-health.md`

<a name="source-doc-idle-tool-connection-health--tool-connection-health-while-idle"></a>

### Tool connection health while idle

The health worker replaces the aggregate maintenance tick's repeated connection
inventory query. It preserves the existing 15-minute proactive health interval
for eligible connections. This is a deadline migration, not removal of proactive
health checks or proof of host suspension.

<a name="source-doc-idle-tool-connection-health--ownership-and-lifetime"></a>

#### Ownership and lifetime

`tool-access/catalog/health-schedule.ts` owns eligibility and saved deadlines.
The existing health and catalog services still own provider behavior. The worker
uses the shared delivery coordinator for admission, wake coalescing, retry,
drain/resume, and shutdown. Startup reconstructs eligible deadlines from existing
connection rows. No new table, polling listener, or private interval is added.

Eligible rows are active and enabled, excluding `chat_sdk`, `runtime_auth`, and
applications of type `paperclip_plugin`. Disabled experimental connectors have
no deadline until the settings producer enables them. Application status and
company status are not new filters: this migration preserves the old policy.

An unchecked row is due immediately. Otherwise its deadline is `healthCheckedAt`
plus 15 minutes. Individual writes carry a connection ID and reload only that
connection. Application mutations refresh only that application's connections;
company deletion invalidates the company's cache. Startup and instance feature
settings can refresh the whole instance. Inventory reads use UUID keyset pages
of at most 100 rows and observe shutdown cancellation between pages. Refreshes are
coalesced with a 30-second minimum spacing when no due backlog remains.
Batches retain at most 25 checks and continue after one second while already due
rows remain, so the batch limit does not cap dispatch at 50 checks per minute. There is no scheduled refresh when
there are no eligible rows or unresolved changes. Future checks cause no SQL
before their deadline. Each pass checks at most 25 due connections, taking turns
across companies and preserving due order within each company. The company cursor
rotates across passes when more companies are due than fit in one batch.

Before a provider check, the service reloads current eligibility and deadline.
A saved health result, including a failed health observation, owns the next
15-minute deadline. A check that cannot persist an observation retains recovery
debt with exponential backoff from 30 seconds to 15 minutes. A failed scoped
refresh does not prevent checks outside that connection, application, or company. Dirty scopes arriving during
a refresh remain pending. Drain retains them without passive database reads.
Shutdown joins admitted work; it does not abandon a provider call midway.

<a name="source-doc-idle-tool-connection-health--producer-coverage"></a>

#### Producer coverage

| Owner | Scheduling change |
| --- | --- |
| Tool access API and examples | Create, enable/disable, reconfigure, revive, or restore a connection; setup grants, credential bindings, and runtime slots commit before a creation wake |
| Gallery setup and failure handling | Activation, temporary quarantine, failed-identity restoration, and failed setup deletion |
| OAuth callbacks and finalization | Direct, Cloud, Vercel, and personal/shared activation; reauthorization-required disablement |
| Connection removal | Archive and disable in the owning transaction |
| Health/catalog publication | Successful or failed saved health observation moves the deadline |
| Gateway actual use | Saved remote connection health moves the deadline |
| GitHub installation events | Health observation commits with the installation-event transaction |
| Email setup/control/health | REST connection activation, pause/resume/removal, successful receipt health, and failed health observations |
| Shared chat lifecycle | Voice health activation, setup, pause/resume/removal, resource reconciliation, inbound activation, and failure observations; SDK-only chat mutations do not wake this worker |
| Access removal | Losing the last applicable credential grant disables the connection |
| Smoke Lab | Connection setup and fixture health updates |
| Company deletion | Removes cached deadlines after cascading deletion commits |
| Instance settings | Experimental connector eligibility changes use an administrative all-company hint |

Notifications are awaited before the relevant SQL write. Existing transactions
remain the owner; standalone mutations use the same small transaction helper.
Nested calls retain the shared database client's outer-commit, rollback, and
uncertain-outcome protocol. Provider requests are outside newly added
transactions. The health worker never interprets provider protocols.

Credential-only refresh, refresh lease acquisition/release, client registration,
OAuth authorization-start metadata, legacy credential repair, Slack-search OAuth,
aggregator account metadata, and install markers do not change health eligibility
or `healthCheckedAt`. They do not gain health notifications. A due probe reads
current credentials. AI writers use the excluded runtime-auth transport.
Application display/status updates do not change the old health eligibility.
Application deletion refuses linked connections; company cascade is covered.
New draft-only connections remain ineligible until their activation producer.

<a name="source-doc-idle-tool-connection-health--limits"></a>

#### Limits

The supported live writer model is this server's instrumented services. Offline
restore is reconstructed at startup. Independent SQL writers and other replicas
need their own wake integration; process-local hints do not cover them.

Existing manual health checks and catalog operations can overlap. This migration
does not introduce a credential-version CAS or change provider failure policy.
The scheduled worker itself is non-overlapping and rechecks the current row before
probing. A naive `updatedAt` CAS would reject a health check's own catalog writes.
Voice remains eligible under the old sweep's policy even though its generic
health probe can report an unsupported transport. Changing that policy belongs
to the voice owner, separately from this scheduling migration.

The Cloud sleep-safety proof is unchanged. An in-process deadline cannot wake
stopped compute; unsupported external wake obligations remain blockers.

<a name="source-doc-idle-tool-connection-health--verification-in-progress"></a>

#### Verification in progress

The original startup regression showed repeated idle health sweeps. It now proves
one scheduled-worker reconstruction and no health inventory work from aggregate
ticks. Seventeen real-PostgreSQL lifecycle tests pass: empty/configured quiet,
excluded transports, first writes, nested commit/rollback, drain/resume, saved
observations, restart, page progress, real API activation/disable/archive,
company failure isolation, feature toggles, company deletion, voice activation,
concurrent producer writes, failed persistence, and admitted shutdown.

The first consumer run passed 514 cases and failed a rollback fault fixture tied
to transaction call order. The fixture now rejects the actual restoration update
with a PostgreSQL trigger. All 515 startup/tool-access cases pass afterward.
Another 163 gateway/settings cases pass. Server typechecking passes after fixing
two mutable values captured by transaction callbacks. Additional producer/chat
consumers, query-plan inspection, build, and remote review/checks remain pending.

An initial additional-consumer command ran before its external-database fixture
patch applied: embedded PostgreSQL failed to start and 72 tests were skipped.
That run is not passing evidence. The corrected run uses validated disposable
PostgreSQL databases; results will be recorded before PR acceptance.

The corrected producer run first passed all 44 email cases but contaminated the
other suites with shared fixture rows, causing foreign-key cleanup failures.
Separate freshly initialized databases preserve each suite's original isolation;
all 72 access/email/GitHub/smoke-lab cases then pass. Three selected chat credential
and pause cases pass; 1,414 deselected cases are not counted as passing coverage.
The producer mapping/voice wake contract is covered by the health lifecycle test.
Server build passes. The scoped inventory SQL with 40,000 archived and 10 active
rows uses `tool_connections_company_enabled_idx`, 13 shared buffer hits, and
0.022 ms execution; the diagnostic data was rolled back. No new index is needed
for this observed query. The local passing selection totals 770 distinct tests.
Full workspace and remote acceptance gates remain required.

Review repair: a controlled 503 probe persisted its failed health observation,
but the warning regression failed before the fix. Scheduled probe failures now
log company/connection identifiers and a fixed message, without provider prose.
The saved 15-minute deadline still controls the next check. All 64 health/startup
cases and server typechecking pass after repair; total selected coverage is now
771 unique tests. Fresh remote gates are required for this repair.


Review follow-up: fair round-robin company batching replaces the global oldest-25
selection. The two-company regression failed before the repair; 19 health-worker
and three shared batching cases pass afterward. Each probe's pre/post eligibility
query already includes the connection ID, so those indexed current-state checks
remain. A scheduled observation still emits the normal transaction signal and
now refreshes only that connection following the security repair below. This
preserves uncertainty and concurrent-writer recovery without a silent-write exception.

The real-service producer suite now proves AgentMail activation triggers its first
health probe, pause cancels the next deadline, GitHub installation events update
the cached deadline, and member removal cancels a personal connection's deadline.
The GitHub newer-access branch retains its old health deadline, as intended.
These tests use the actual coordinator, transaction notifications, schedule query,
and service mutations; AgentMail also runs the actual health service against its
controlled provider. Subsequent idle windows assert no SQL.

The first run exposed two incorrect fixture expectations: AgentMail setup leaves
healthCheckedAt null until its first probe, and a stale GitHub installation event
does not overwrite a newer access refresh. The tests now preserve those policies.
A targeted rerun reused AgentMail's retained fixture user and failed setup with a
duplicate key; a fresh disposable database fixes that isolation issue without
changing application behavior or weakening assertions. All 66 access/email/GitHub
cases pass on the final run. Server typecheck/build pass. Cumulative selected
coverage is 776 unique tests; full-suite and fresh remote review/checks remain
acceptance gates. No whole-instance sleep or provider suspension is claimed.


The Discord child review also exposed fixed-batch throughput as a risk for health.
A probe-timestamp regression measured a 30.7-second gap before the 26th already
owed check. The worker now schedules a one-second continuation only when the due
selection exceeds its bounded batch. Failed work retains backoff; an empty or
fully future-dated inventory has no continuation. This is scheduling concrete
backlog, not a periodic idle scan. The initial deadline-only assertion passed
incorrectly because a pending transaction notification temporarily reported an
immediate coordinator wake; acceptance measures actual probe timestamps instead.


<a name="source-doc-idle-tool-connection-health--security-review-bounded-refresh-scope"></a>

#### Security review: bounded refresh scope

Security review identified amplification in the original company hints. Five
separate real `updateConnection` calls in a company with 205 eligible connections
returned 1,025 inventory rows. A regression reproduced that result. The repaired
producer contract returns exactly five rows across those updates. Saved probe
observations use the same single-connection scope, so draining a due backlog no
longer reloads its whole company after each batch.

The typed hint accepts an existing connection row (only company and connection
IDs are encoded), or an explicit application target. Company/global scopes remain
for company deletion and administrative feature changes. Smoke Lab allocates a
new connection ID before its insert so the transaction intent is registered before
the write. No schema, outer transaction ownership, or provider policy changes.
Application eligibility changes retain their own scoped refresh. Single-connection
refreshes remove an old cached deadline even when the row was deleted, disabled,
or moved to an excluded application; unrelated deadlines remain intact.

Inventory queries use 100-row UUID keyset pages. A 205-row regression initially
observed one unbounded query and now requires three pages with all 205 distinct
IDs retained. Cancellation is checked between pages. Results replace a scope only
after its complete load succeeds; failed loads retain recovery and other scopes
can proceed. Malformed hint shapes request full reconstruction instead of dropping
later scopes.

The first amplification fixture lacked its required remote endpoint and failed
validation before reaching its assertion. After adding a controlled endpoint
lookup, the baseline reproduced 1,025 versus five. The first typecheck found a
partial access-service projection without companyId; the target now supplies the
already-owned companyId explicitly. These failures are retained as evidence, not
counted as passes. Final verification and remote review are recorded below.


Final scoped-refresh verification: 26 health/batching cases, 63 email/access
cases, 56 GitHub/Smoke Lab/startup cases, 469 tool-access cases, and 92 gateway
cases pass (706 targeted tests on this repair). Server typecheck and build pass.
The full local test matrix was not rerun; prior remote Actions passed at
f8ad26f0ff, which still had the security finding. Fresh remote checks/security
review on the repaired head are required and are not inferred from those results.

<a name="source-doc-idle-tool-connection-health--github-health-unit-fixture-after-master-integration-october-27"></a>

#### GitHub health unit fixture after master integration (October 27)

Fresh CI on #17649 failed server shard 12 in the new GitHub suspended-installation
recovery test. Its minimal database fake only implemented reads and updates;
health changes now go through the existing transactional write owner. The test
therefore received `db.transaction is not a function` instead of its expected
422 response and installation settings links. The same failure reproduced on
this owning PR before correction.

The unit test now substitutes the health-write collaborator while preserving
all of its original error, message, connection-health, and URL assertions. This
is the boundary of that error-projection fixture, not a change to production
transactions or a substitute for transactional acceptance. The separate complete
`tool-connection-health-work` suite still uses the real write owner and a fresh
PostgreSQL database. Both complete files pass all 24 cases with no skips on owner
source based on `d2068f59a30f6f33b4543a79b539016294cbfe15`.

The failed CI job is
[server shard 12](https://github.com/paperclipai/paperclip/actions/runs/40470614670/job/122077293740).
Fresh remote CI is still required on the follow-up head. Other review findings
on health scheduling remain separate; this fixture correction does not resolve
them or claim deployed sleep.

<a name="source-doc-idle-tool-connection-health--acceptance-follow-up-after-the-plugin-parent-merged-october-27"></a>

#### Acceptance follow-up after the plugin parent merged (October 27)

PR #17518 is merged as `96727b3cfefb61f85ffe1fbc29a9b6dd6837efe8`.
The health branch includes that actual master through a normal merge. Its 47
health-owned paths are the only differences from that master; it changes no
database files. All 18 preceding sleep PRs are merged. Older statements above
about an unmerged stack and prior acceptance describe their recorded revisions.

A second security finding exposed a remaining application-wide invalidation in
example installation and Smoke Lab. With 205 unrelated eligible connections
under an installed application, five actual repeated installs loaded 1,035 rows
for the example and 1,045 rows for Smoke Lab. These are failing row-count
regressions, separate from the earlier individual-connection amplification.
Metadata-only upserts now retain connection-scoped hints from the actual fixture
writes. Application-wide refresh occurs only when its type changes eligibility.
The same tests restore an excluded application through each real installer and
require all 205 unrelated connection IDs to return to the live schedule.

The upsert reads the current type under its owning transaction's PostgreSQL
`FOR NO KEY UPDATE` lock. This matches the non-key update and permits foreign-key
key-share locks. An earlier lookup cannot establish the current type after a
concurrent writer commits. A real lock-wait test confirms that the installer
notifies the restored application after the other writer releases its lock.
Replacing that current-type comparison with the earlier lookup reproduces a
missing settled hint; the original source is restored after that mutation check.
No provider call moves inside this transaction.

The latest Greptile finding also reproduced: while 60 healthy due connections
drained in three bounded batches, a different company's failing inventory read
ran three times instead of once. Failed inventory scopes now retain their own
30-second retry deadline. Healthy backlog continuations cannot shorten it, and
cached connections in an unavailable scope cannot be probed from stale data.
The regression requires all healthy checks to continue promptly, failed reads
to remain at least 30 seconds apart, eventual recovery, and SQL quiet after
settlement. Successful global reconstruction clears the covered failed scopes.
This changes only the health owner; coordinator and database contracts stay intact.

The six external-database producer suites now apply pending fixture migrations
before creating their client. All six pass against separate, initially empty
PostgreSQL 17 databases on source `acbf262843`: 26 health, 469 tool-access,
18 access, 45 email, four GitHub-event, and seven Smoke Lab cases (569 total).
Server typecheck and build also pass on that source. The subsequent health
retry repair has a separate failing baseline and passing focused test; its
complete consumer and type/build verification is recorded with publication.
These source checks do not establish deployed suspension, Cloud wake coverage,
a full local repository-suite pass, or savings. Fresh current-head reviews and
all CI gates remain mandatory before merge.

Final retry-repair acceptance: all four complete health, company-batching,
GitHub health recovery, and server startup suites pass 80 cases. Together with
the five complete producer suites above, this covers 623 distinct cases; the
26 earlier health cases are included in that total rather than added again.
Server typecheck and build pass with the retry repair. Startup tests emit the
existing SIGINT/SIGTERM listener-count warnings; no assertion failed. The fresh
fixture results and these final worker results have different source scopes as
stated above. The failed amplification, stale-type mutation, and retry baselines
are retained; a passing acceptance does not erase those failures.

---

<a name="source-doc-idle-tool-review-expiry"></a>

## Pending tool-review expiry and idle behavior

来源 `doc/idle-tool-review-expiry.md`

<a name="source-doc-idle-tool-review-expiry--pending-tool-review-expiry-and-idle-behavior"></a>

### Pending tool-review expiry and idle behavior

Pending tool action requests already save their review deadline in `expiresAt`.
This worker replaces the recurring pending-expiry scan with committed changes,
startup reconstruction, and that saved deadline. It does not add a queue table
or change the one-hour review policy.

<a name="source-doc-idle-tool-review-expiry--ownership-and-producer-inventory"></a>

#### Ownership and producer inventory

The tool gateway owns request signing and authorization. `toolReviewExpiryService`
owns pending-expiry selection and settlement. `registerToolReviewExpiryWork`
supplies company-scoped operations to the existing shared scoped deadline worker. Startup wires
that contract without interpreting tool or provider behavior.

The supported writers are:

- `tool-access-policy.ts` inserts an unsigned pending request without an expiry.
  It creates no expiry obligation yet. The existing signing grace remains intact.
- The normal agent gateway signing path and the board test-call path assign the
  saved deadline. Each signals in its SQL transaction before that update.
- Gateway signing failures, competing-call invalidation, invalid signatures,
  and legacy pending-to-approved/expired transitions signal before removing a
  pending obligation.
- `commitToolActionReview` signals inside its existing human-resolution
  transaction. The issue/interaction locks, human authority checks, and delivery
  enqueue remain owned there.
- Administrative interaction resolution signals in the caller-owned transaction
  before resolving linked requests. Review-queue invalidation signals before
  invalidating unreadable or unsigned requests.
- Company deletion signals its company before removing saved review obligations.
- The expiry worker signals before its own settlement. A compare-and-set against
  pending status and the observed update time protects concurrent resolution.

Every notification requires the company ID. Normal commits reload only that
company's saved minimum expiry; due cleanup selects only that company. Startup
reconstructs all saved company deadlines once. A company with only unsigned
null-expiry requests has no deadline.

Only the SQL mutation is wrapped. Signing, provider requests, telemetry, and
interaction publication are not moved inside an enclosing recovery transaction.
The database signal layer handles nested savepoints, outer commit/rollback, and
uncertain transaction outcomes. No recovery object is passed through callers.
Independent SQL writers and other database owners/replicas still require a live
notification contract. Startup reconstructs saved rows but is not ongoing
cross-process discovery.

<a name="source-doc-idle-tool-review-expiry--state-and-recovery"></a>

#### State and recovery

Expiry updates the authoritative request and invocation in one transaction. If
invocation settlement fails, the request remains pending and the worker retries.
After commit, the gateway reflects the result in the linked interaction. The
existing terminal projection-repair duty remains in `sweepActionReviews` and
repairs a crash or failure between authoritative settlement and projection.
That duty is a separate migration; this worker must not claim it has completed.

The public/manual `sweepActionReviews()` still includes expiry by default. Server
startup and the recurring legacy review sweep pass `includeExpiry: false` when
expiry has its own startup pass or worker. Approved-action recovery, interrupted
execution quarantine, and terminal projection repair retain their behavior.
An unknown external outcome is never replayed by this expiry worker.

The next deadline comes from pending rows only. Startup uses the existing
partial expiry index to reconstruct company deadlines. A company notification
uses an ordered, single-row lookup backed by the partial `(company_id,
expires_at)` index, rather than aggregating that company's pending backlog.
Null-expiry unsigned requests and retained resolved history do not keep this
worker active. The concurrent index migration uses the existing top-level
executor and is safe to apply again after interruption.

The shared coordinator coalesces changes and preserves a write arriving during
reconciliation. Each due pass expires at most 100 rows for one company; companies
rotate between passes until the backlog drains. Failed scopes retry independently
with exponential backoff from 30 seconds to five minutes. Other companies retain
their own deadlines. New writes do not erase a failed sweep's backoff.
Once reconciliation completes with no deadline, it has no recurring SQL. Drain
retains first writes without passive database scans; resume processes overdue
reviews. Startup reconstructs persisted deadlines. Shutdown stops subscription
and timer ownership and joins active work.

Approval still rejects an expired request synchronously before physical cleanup.
With heartbeat scheduling disabled, startup-only expiry remains as before.

<a name="source-doc-idle-tool-review-expiry--verification-scope"></a>

#### Verification scope

Real PostgreSQL tests record SQL to prove signing, human decisions, and due expiry
remain company-scoped. They also verify five-second and earlier replacement
deadlines, company deletion, and bounded multi-pass draining. Existing cases cover
normal gateway signing and human decisions,
configured idle and terminal history, outer commit/rollback, startup/restart,
drain/resume, concurrent producer/read, unsigned rows, multi-page expiry, and
injected invocation-write failure with atomic rollback and retry. Existing
service tests cover approval/execution, interrupted outcomes, and projection
repair through the compatible manual entry point. Startup tests cover wiring.
The external test database override requires a disposable database ending in
`_test`; the suite deletes fixtures and stops the worker before database cleanup.

This is one worker migration, not proof that the instance can sleep. Other tool
review duties remain periodic. Existing Cloud sleep-safety gates and external
alarm coverage are unchanged. An in-process deadline cannot wake a stopped host.

<a name="source-doc-idle-tool-review-expiry--scoped-lookup-review-repair-2026-10-27"></a>

#### Scoped lookup review repair (2026-10-27)

The original scoped aggregate examined 12,004 rows to return one deadline in a
real PostgreSQL regression. The repaired lookup returns the earliest non-null
pending expiry for the requested company with `ORDER BY expires_at LIMIT 1`.
The grouped startup inventory remains unchanged. Existing company signals,
authority checks, expiry settlement, paging, backoff, and sleep gates remain
owned by their existing services.

The additive company-expiry index is migration `0383_tool_review_company_expiry`.
It builds the index concurrently and idempotently through the existing top-level
migration executor. Initially reserving number 0402 passed per-branch checks but
caused CI to reject descendants whose migrations preceded their target branch.
A local 0380 correction fixed that ordering, but master had meanwhile added its
own 0378 and 0379 migrations. The integrated stack preserves master's history,
renumbers its unmerged migrations after 0379 in PR dependency order, and preserves
every migration's SQL bytes. Exact filename references and journal tags/indices
follow the new names. Stack journal timestamps remain ordered after master's
latest entry. Each generated snapshot includes both master and that PR's schema.

Each PR must pass the exact target-branch migration-order gate, in addition to
the existing numbering, safety, five-snapshot retention, and schema-drift checks.
Local branch checks alone did not establish the stack's append-only ordering.
Fresh application, upgrades from the previous numbered task databases, and
replay also require verification. These unmerged stack migrations have not
changed the SQL of migrations already on master.

Two failures shaped the repair. The first migration attempt omitted its explicit
top-level registration and PostgreSQL rejected the concurrent build inside a
transaction; adding the registration fixed application and replay. An initial
three-column index also lost to the global expiry index in the planner, which
filtered 12,001 foreign-company rows before returning a result. The final index
omits the unused request ID. With 12,000 additional pending rows in each of two
companies, including earlier foreign deadlines, all three measured reloads
examine one row. The assertion counts filtered rows as well as returned rows.
This is evidence for the recorded fixture and query plan, not a production
latency guarantee or a claim that PostgreSQL can never choose another plan.

The complete gateway service, gateway acceptance, credential expiry, startup,
custom-image deadline, and schema snapshot suites pass: 223 tests across six
files. The run also exposed a credential test-clock overshoot; its correction
belongs to the earlier gateway PR and waits for real SQL before advancing to
an actually armed follow-up. Commit/rollback and exact expiry assertions remain.
Server typechecking passes. Combined-stack migration upgrades, full build, and
fresh remote checks remain required. Full local test:run is still unverified
because of embedded PostgreSQL startup/capacity limits; real gateway suites used
isolated, migrated test databases in the task-owned PostgreSQL instance.


A later review found an unbound `query` name in the SQL-capture assertion.
The due-row predicate short-circuited before that expression in the passing
fixture, and server typechecking excludes test sources. The assertion now
independently requires both the due expiry scan and the non-null deadline lookup
through each captured `read.query`. The earlier passing run did not detect this
name error; acceptance must include the service suite with both assertions.

---

<a name="source-doc-idle-tool-review-projection"></a>

## Tool-review interaction repair

来源 `doc/idle-tool-review-projection.md`

<a name="source-doc-idle-tool-review-projection--tool-review-interaction-repair"></a>

### Tool-review interaction repair

The tool-action request and invocation are authoritative. The interaction card
is a projection of their outcome. Previously the aggregate maintenance tick
joined these tables repeatedly, even when every card already matched.

The projection worker reconstructs affected companies at startup and reconciles
after committed changes. Producer hints carry the company ID. Subsequent
candidate discovery and paginated repair queries filter by that company; review
writes cannot drive a scan of another company's terminal history. The shared
scoped worker dispatches one company per pass with one-second minimum spacing.
It retains a 30-second retry only for a mismatch or failed reconciliation.
Configured idle tools, pending reviews without terminal outcomes, and matching
terminal history have no recurring projection SQL or provider calls. This is
worker quiet, not whole-instance suspension.

<a name="source-doc-idle-tool-review-projection--ownership-and-trigger-contract"></a>

#### Ownership and trigger contract

`tool-review-projection.ts` owns candidate discovery and pagination. The gateway
retains card interpretation, current-state checks, locks, activity publication,
and the existing continuation callback. The scheduler consumes company discovery,
`sweep(companyId)`, and the returned retry obligation. No provider payload enters shared scheduling.
No table is added. A concurrent company/interaction lookup index supports the
existing link checks and linked-request updates.

The existing review notification helper now also signals projection repair.
Notifications are awaited before writes and inherit the outer transaction's
commit, rollback, and uncertainty tracking. Unrelated review changes can cause
one empty company-scoped reconciliation; they do not create a recurring deadline.
Interaction-only writes first check for an actual linked tool request using the
company and affected card IDs. Generic confirmation kinds alone do not signal
any tool-review queue. This also preserves recovery for legacy linked cards
without current tool payload flags. These reads happen in the mutation owner,
not a background poll. Sibling selection shares the update predicate and runs
under the existing issue lock before publishing the notification.

| Producer | Notification ownership |
| --- | --- |
| Gateway signing, approval inference, execution claims, provider outcomes, and invalidation | Existing `writeToolReviewChange`; the closed-issue expiry path now uses it too |
| Human approval/rejection | `commitToolActionReview` signals in its existing transaction |
| Pending expiry, approved recovery, interrupted claims, Test-tab settlement | Existing review-write boundary |
| Review-queue invalidation | Existing review-write boundary |
| Interaction withdrawal, skip, terminal-issue expiry | Linked-request resolution signals before the mutation |
| Linked tool-card accept/reject, deleted-addressee cancellation | Projection notification before replacing card state in the owning transaction; unlinked confirmations do not notify |
| Sibling supersession, startup duplicate cleanup, new/historical comment supersession | Projection notification before card replacement, including cases where the request is already terminal |
| Comment-based confirmation resolution | Calls the interaction owner inside the same outer transaction; its later comment-ID update shares that signal |

The audited other interaction writers do not create this mismatch: native bridge
and status-committer summary/status-only updates preserve the projection; native
review retirement owns separate completion-review cards; connection and secret
flows own their separate card types. Document-staleness and plan-resume paths
use document targets, while tool cards use `tool-action:` custom targets.
Reflection consent uses its instruction/profile/skill target keys, not tool-action
keys. A future writer that replaces tool-card result state must use the same
transaction notification boundary. A future writer that changes authoritative
tool outcomes must signal the review boundary.

<a name="source-doc-idle-tool-review-projection--repair-concurrency-and-lifecycle"></a>

#### Repair, concurrency, and lifecycle

The mismatch predicate preserves the previous policy: terminal executed, failed,
expired, or cancelled requests with a linked interaction whose displayed tool
status differs. Cancelled requests display `expired`. Invocation error and result
summaries come from saved state. Repair never repeats a provider action.

Candidate queries page in request-ID order, 100 rows at a time. A card that cannot
yet be projected does not starve later pages. Per-row failures do not prevent
attempting the remaining candidates; failures keep the retry. A final mismatch
check retains retries for no-op repairs rather than silently declaring them done.
Failed companies retain their own backoff across notifications while other
companies progress. An unresolved no-op projection retains a 30-second deadline;
a new relevant company change can make it actionable sooner. A company pass
still drains all its pages, preserving progress past an unprojectable card.
The joins inspect that company's history on activation. This change removes repeated
idle scans; it does not introduce an indexed projection-debt table or claim that
an activated reconciliation has constant cost independent of history size.

The gateway locks the interaction and request, then checks the current request
status. If another repair already wrote the same status and outcome fields,
it avoids a second write and duplicate activity. Different saved details still
use the existing update path. Missing projection state remains repairable.

The shared deadline worker retains first writes during drain, failed retries,
and changes arriving during reconciliation. Shutdown joins coordinator work.
Startup reconstructs debt from existing rows. With heartbeat scheduling disabled,
startup still performs one pass, preserving the existing disabled-mode contract.
The public/manual combined review sweep remains available; server maintenance
no longer calls it periodically.

<a name="source-doc-idle-tool-review-projection--continuation-and-sleep-limits"></a>

#### Continuation and sleep limits

Card state is not proof that continuation delivery finished. Existing
`tool_action_deliveries` receipts and their coordinator remain responsible for
that work. Activity publication still occurs after the card transaction; this
slice does not add exactly-once activity delivery or a new outbox.

Signals remain process-local to the supported database owner. Independent SQL
writers and another active server require a separate notification/reconciliation
contract. Cloud eligibility still conservatively blocks retained tool-action
requests. No external wake or sleep-safety guard is relaxed here.

<a name="source-doc-idle-tool-review-projection--verification"></a>

#### Verification

Twelve new real-PostgreSQL cases exercise normal approval and single execution,
quiet configured and terminal-history states, four persisted outcome states,
outer commit/rollback, first write during drain, failure retry through drain,
foreground/worker repair contention, multi-page progress past an unprojectable
card, and an administrative card overwrite that reactivates repair. Quiet checks
observe absence of database reads across an hour of controlled time.

The first focused run caught a missing-projection null access in the new
idempotency check; optional access fixes it. The pagination fixture also attempted
to change a referenced request ID; it now orders the additional candidates without
mutating that key. The focused rerun passed all eleven then-existing tests.
After adding the concurrent repair case, all 148 service/startup tests and 92
gateway acceptance tests passed. Workspace typechecking and build passed. All 469 tool-access and 106 interaction
service tests also pass (815 tests across the final selections). The first
interaction run passed 105 cases but timed out in one cleanup hook during a
53-minute local run; the isolated full rerun passed in nine seconds. No production
change or timeout increase was made to force that result. Full repository tests
will run in CI; the local selections do not claim a complete repository test run.
Fresh PR CI/review remains required.

Company-scoping follow-up reproduced two regressions: captured recovery SQL lacked
a company predicate, and ordinary confirmation creation/replacement/cancellation
published three unnecessary tool-projection wakes. Both regressions now pass
through real producers. Additional coverage keeps failed-company retry timing
independent, proves ordinary mutations still complete without recovery scans,
and exercises administrative repair of legacy cards identified by their saved
link rather than payload flags.

Company-scoping follow-up verification: all 180 gateway and startup cases and all 152 interaction and secret-proposal route cases passed against dedicated PostgreSQL test databases. Server typechecking passed. These are local checks; stack CI and deployed sleep qualification remain separate.


<a name="source-doc-idle-tool-review-projection--indexed-interaction-links"></a>

#### Indexed interaction links

Review found that the new link check had no supporting interaction index. An
ordinary unlinked confirmation could scan all tool-action history for its company.
The generated `0386_steady_epoch.sql` migration adds the non-unique
`(company_id, interaction_id)` index concurrently, and the existing top-level
migration executor handles its creation and interrupted-build recovery. The
schema and generated snapshot describe the same index; older SQL and journal
entries are preserved and snapshot pruning retains the five newest snapshots.

A real PostgreSQL check applied the migration to a fresh dedicated test database
and seeded 30,000 tool-action rows. The ordinary missing-link query returned no
rows in both treatments: without the index it performed a sequential scan,
filtered 30,000 rows and touched 429 shared buffers; with the index it used the
new index and touched two buffers. These are local planner measurements, not a
fleet latency or cost claim. The baseline index removal was rolled back in that
dedicated database, and the index remained valid afterwards. An initial probe
failed while binding a JSON fixture parameter before any comparison; correcting
the parameter encoding made the complete probe pass. That failed fixture is not
counted as a product regression.

Migration numbering/safety checks, generated snapshot drift, server types and
server build pass. All 214 cases in the full gateway/projection/startup/scoped-
deadline selection pass against a separate freshly migrated database, preserving
notification quiet, company isolation, transaction settlement, and interruption
behavior. Latest-head CI and automated reviews remain required merge gates.

<a name="source-doc-idle-tool-review-projection--bounded-projection-and-lifecycle-interruption"></a>

#### Bounded projection and lifecycle interruption

A review found that one company could drain an unlimited backlog in a single
worker pass. Five real PostgreSQL regressions reproduced 501 rows being consumed
instead of the 500-row budget, missing abort/drain handling, and the absence of
continuation past a full page of unprojectable or failed cards.

The worker now gives its existing service a 500-row budget, the coordinator's
abort signal, and its admission predicate. The service checks admission between
rows and reads at most 100 candidates per page. It retains the last attempted
request ID for each unfinished company, including after a failed pass, so a
poisoned early page cannot hide later healthy cards. A truncated pass schedules
a one-second continuation; the existing shared per-company fairness and failure
backoff remain in force. A completed pass that still has an unprojectable card
backs off from thirty seconds to five minutes. Fresh committed company changes
reset that delay and wake the affected scope promptly. These are real unresolved projections,
not an unconditional empty-history scan.

Reconstruction clears continuation state for companies that no longer have
mismatches. A sixth real regression reproduced an abandoned cursor skipping the
first new earlier card after an empty reconstruction; clearing that cursor makes
the first new pass repair it immediately. The maps contain no durable truth:
restart reconstructs from the existing rows, and completed rows stop matching.
There is no cursor table, independent timer or per-producer recovery wrapper.

Legacy manual/global and scheduler-disabled one-shot repair calls retain their
complete-sweep behavior unless they request a budget. The normal coordinator
worker always supplies the bounded options. Cancellation is observed between
rows and pages; an already issued database query or reflection finishes before
the service stops. A sweep never replays a provider tool action.

All 220 cases across the full gateway/projection/interruption, startup and scoped
deadline suites pass, with no skipped cases. The five initial regressions and
sixth cursor regression failed before their fixes; server types and build pass.
The earlier 219-case acceptance remains evidence for the preceding revision.
Fresh integrated-head CI and both automated reviews remain merge gates.


After normal reconciliation with master `f6bc653f7f`, all 320 integrated cases
pass, including the 81 authenticated gateway HTTP cases and the upstream narrowed
identity-read tests. Server types and build pass. Thirty-five independent master
performance files are preserved exactly; the gateway's narrowed identity read
is preserved alongside the projection extraction. The pre-integration 220-case
selection above remains evidence for its stated revision.


<a name="source-doc-idle-tool-review-projection--review-efficiency-follow-up"></a>

#### Review efficiency follow-up

A company-scoped hint now enters the bounded owner directly rather than first
repeating company discovery. Startup/global reconstruction still discovers
companies from existing rows. An empty sweep with no saved cursor returns after
one candidate query; a resumed cursor or attempted reflection still needs the
final query to detect unresolved earlier cards. The reflection callback returns
no settlement result, so an attempted reflection cannot establish that a card
was repaired.

Returned unresolved work now backs off through 30, 60, 120, 240 and 300 seconds,
matching the shared error-backoff cap. Truncated backlog continuation remains
one second. Settlement removes the retry; a new committed hint resets backoff.
No pending row is discarded, and no independent timer or table is added.

The fixed-cadence regression failed before repair and now verifies the full
backoff cap, producer reactivation and quiet after settlement. An initial scan
assertion incorrectly assumed that a complete approval emitted only one wake;
its separate legitimate writes caused two scans even after optimization. The
corrected case isolates one committed hint and verifies one candidate scan with
matching history, followed by an empty direct sweep with one query. All 222
cases in the full gateway, startup and scoped-deadline suites pass without skips;
server typecheck and build pass. Fresh-head CI and both reviews are still required.

---

<a name="source-doc-idle-voice-call-reports"></a>

## Voice call reports and idle work

来源 `doc/idle-voice-call-reports.md`

<a name="source-doc-idle-voice-call-reports--voice-call-reports-and-idle-work"></a>

### Voice call reports and idle work

Voice report reconciliation uses the shared delivery coordinator and scheduler.
It no longer runs from the chat maintenance interval. Existing
`chat_voice_sessions` and `chat_voice_reports` rows own its durable state; this
change adds no queue table, provider endpoint, or independent timer. A concurrent
partial index supports bounded reconstruction of the existing report window.

<a name="source-doc-idle-voice-call-reports--trigger-and-deadline"></a>

#### Trigger and deadline

A terminal session with a provider call ID remains eligible for report refresh
for 24 hours after `ended_at`, inclusive. A missing report is due immediately.
An existing report uses its saved `next_check_at`. The retry starts at 60 seconds
and doubles to one hour, as before. Available reports remain refreshable during
this finite window: provider availability is not a promise that transcript or
billing data can no longer change.

Session transitions and signed callbacks notify the report worker before their
writes, inside the owning database transaction. The reply sender's `call_ended`
result does the same. Healthy active-session observations do not activate report
work. Nested transactions wait for the outer commit; rollback does not publish
new work. The existing work-signals protocol owns uncertain outcomes.

Startup reconstructs eligible sessions in pages ordered by `(ended_at, id)`,
yielding after at most 100 rows per scope refresh. Re-registering the same owner
resets partial scan cursors. The explicit one-shot inventory still loads every
page when requested.
A partial index selects terminal sessions with provider IDs. The query uses
its ended-at range to restrict reads to the current 24-hour window. The cursor retains PostgreSQL timestamp precision. Committed report hints reload the exact changed session. Configuration,
authority and connection metadata changes do not alter report eligibility or
saved retries, so they do not wake report reconstruction. Each cached entry carries the
saved report deadline or the first millisecond after the refresh window ends,
whichever comes first. Submillisecond PostgreSQL timestamps round in the safe
direction. Expiring the window removes the cached obligation without a provider
request. Configured idle endpoints, active calls, old terminal history, and
sessions without provider IDs do not cause recurring report SQL or requests.

<a name="source-doc-idle-voice-call-reports--claims-responses-and-projection"></a>

#### Claims, responses, and projection

The worker locks and rechecks the session and report, then saves its attempt and
next retry before contacting the provider. Network I/O happens outside that
transaction. Settlement compares the saved attempt and retry deadline. A newer
claim or callback that moves the deadline invalidates the older response.
Incomplete or older responses cannot overwrite a retained available report.
Eight failures can mark a pending report unavailable; failure cannot downgrade
an already available report.

Guest transcripts remain confined to the call's quarantined intake task. The
worker reads the retained report, keeps the task's source-trust metadata, and
uses the existing document revision contract. A document lock or conflicting
edit leaves the saved report and retry intact. After the lock clears, the next
successful refresh retries projection. The existing 24-hour eligibility policy
still applies; this PR does not add indefinite transcript repair or extend it.

Provider credentials, call-report parsing, and delivery diagnostics remain in
the voice integration. The shared scheduler receives only normalized work and
deadlines. No provider-specific policy is added to app startup.

<a name="source-doc-idle-voice-call-reports--lifecycle-and-limitations"></a>

#### Lifecycle and limitations

The shared scoped worker coalesces notifications, processes fair company batches,
and retains dirty scopes across drain or failed reads. Shutdown joins in-flight
work. Restart reconstructs the persisted retry instead of immediately repeating
the provider GET. The explicit one-shot voice reconciliation method remains for
diagnostics; production maintenance does not call it periodically.

The supported deployment has one active server process writing voice session
and report state through its owning database client. Active-active servers and
out-of-band SQL writers are not supported by this worker. Process-local signals
do not reach another process; such a deployment needs a durable cross-process
wake contract before removing its reconciliation backstop. This PR neither adds
that transport nor asserts that startup reconstruction covers concurrent writers. This is worker quiet, not a claim of physical host sleep. Cloud alarm
coverage and conservative sleep eligibility are unchanged; a local deadline
cannot wake stopped compute.

<a name="source-doc-idle-voice-call-reports--verification"></a>

#### Verification

`voice-call-reports.test.ts` exercises real PostgreSQL claims, configured-idle
quiet, finite expiry, timestamp precision, retries and restart, committed writes,
rollback and nesting, drain/resume, callback races, concurrent claims, backlog
fairness, result ordering, and shutdown. The full voice integration suite checks
real hangup/callback/reply-error producers and transcript projection after a lock.
The app wiring suite protects removal of the voice maintenance lane.

The audit and evidence ledger is
[voice call-report scheduling](plans/2026-10-25-voice-call-report-sleep-audit.md).


The [historical parent acceptance](plans/2026-10-25-voice-call-report-sleep-audit.md#current-parent-reconstruction-and-migration-acceptance-october-28)
records the earlier 302 distinct passing cases, the bounded startup and same-owner restart
regressions, deterministic company fairness, generated migration 0396 and the
preserved failures. The report owner keeps its finite provider refresh obligation;
this is not an unconditional idle scan or proof of deployed suspension.


The subsequent [configuration-scope repair](plans/2026-10-25-voice-call-report-sleep-audit.md#configuration-scope-review-repair-october-28)
records the earlier 303-case acceptance at `9bf20467df`. Five real connection saves over 205 saved
reports select zero session rows, after reproducing 1,025 selected rows before
the repair. The notification helper accepts only an exact session scope.


The [landed-master acceptance](plans/2026-10-25-voice-call-report-sleep-audit.md#landed-master-migration-and-acceptance-october-28)
records the current 185-case acceptance and generated migration
`0397_known_madrox.sql`, after landed cleanup migration 0396. It preserves all
existing SQL and journal entries, retains snapshots 0393 through 0397, and checks
fresh application migration plus concurrent replay and invalid-index recovery.
The older 302/303-case sections above are historical evidence, not the current
migration filename or a claim that those full groups were rerun on this head.

---

<a name="source-doc-idle-voice-inbound-cleanup"></a>

## Inbound voice cleanup without idle scans

来源 `doc/idle-voice-inbound-cleanup.md`

<a name="source-doc-idle-voice-inbound-cleanup--inbound-voice-cleanup-without-idle-scans"></a>

### Inbound voice cleanup without idle scans

Inbound admission cleanup runs from committed changes and saved deadlines. It
uses the shared delivery coordinator and scoped deadline worker. The recurring
voice maintenance lane now owns only history retention and reports, which remain
separate migrations. Manual reconciliation remains available for diagnostics.

<a name="source-doc-idle-voice-inbound-cleanup--ownership-and-durable-state"></a>

#### Ownership and durable state

An unbound admission owns the existing provider call until approval or guest
intake binds a voice session. The live-session recovery service then owns physical
termination. Admission cleanup never also ends that bound call. It can request
ending through the session row and copy the owner's confirmed terminal result.

Approval now commits the admission binding with the authorized session insert or
guest promotion. Expiry cannot see an old approving admission after that session
commits. Cleanup also locks and rechecks the admission before claiming it; a
candidate from an earlier scan is not permission to terminate a call. Both paths
lock admission before session. Provider requests run outside SQL transactions.
Older interrupted handoffs are repaired only when the existing session matches
the approval actor, authority, request key, task, token, generation and credential
identity. Conflicting ownership retains an error/retry instead of terminating a
call or inventing authority.

The migration adds three nullable fields to `chat_voice_inbound_calls`, not a new
queue table:

- `cleanupConfirmedAt` separates admission status from physical termination.
  An ended or denied admission can still have an unconfirmed provider leg.
- `cleanupNextAttemptAt` survives crashes and restart. The claim saves the retry
  before contacting the provider.
- `providerAccountId` records the account authenticated by the signed pre-call.
  Cleanup can use a rotated key after verifying its account. A key for another
  account cannot inspect or terminate this call. Older admissions lack that
  evidence and require their original credential fingerprint.

The migration is replayable. It backfills only historical ended rows whose old
writer or signed lifecycle audit proves termination. It leaves old guest-denial
rows uncertain when their ended label did not prove physical cleanup. Those rows
receive a real check rather than disappearing as completed history. The partial
index covers unconfirmed admission identities. Startup reads at most 100 rows
per scope refresh and reconstructs deadlines across pages. The historical
backfill commits keyset batches of at most 1,000 rows through the migration
runner. Migration 0395 preserves the landed checkpoint lineage through 0394.

<a name="source-doc-idle-voice-inbound-cleanup--deadlines-and-quiet-state"></a>

#### Deadlines and quiet state

Rejection returns after its decision transaction commits. Its notification wakes
the registered cleanup worker; the HTTP request does not wait for provider account
verification, inspection, or hangup. The saved denial immediately rejects further
unauthorized call input while physical termination remains tracked separately.

Pending unbound admissions retain their original two-minute approval or ten-minute
guest-intake expiry. Rejection is immediately due. A cleanup claim saves a
30-second retry before provider I/O. An unconfirmed end receipt keeps that retry;
inspection, a confirmed end receipt, or a signed terminal callback clears it.
Unexpected failures also receive the shared worker's bounded failure backoff.
Neither a timeout nor an end request by itself proves termination.

Bound live calls leave no admission cleanup deadline. Their existing live-session
worker owns expiry, authorization checks and provider cleanup. Its terminal write
signals admission settlement. Healthy passive provider inspections do not wake
this admission worker. Confirmed history and configured-but-idle endpoints leave
no recurring admission SQL or provider requests.

Feature disable does not discard an outstanding call. Cleanup continues with its
saved identity. Missing credentials or account mismatches retain debt; they do not
permit use of a replacement account. No recovery path creates or redials a call.

<a name="source-doc-idle-voice-inbound-cleanup--producer-audit"></a>

#### Producer audit

| Producer | Commit boundary and wake |
| --- | --- |
| Signed pre-call admission | Endpoint-scoped intent before insert in the quota transaction |
| Approval or rejection | Admission-scoped intent before the locked state write |
| Authorized session insert or guest promotion | Admission binding and intent inside the reservation transaction |
| Guest intake task/session binding | Session-scoped voice change before insert; admission binding shares the transaction |
| Pending tool detects expiry | Admission intent before the expired-state write |
| Signed terminal lifecycle/report callback | Session and admission intents before confirmed termination writes |
| Live-session termination, inspection or no-resource expiry | Existing voice-change boundary also signals inbound settlement |
| Reply provider confirms the call ended | Inbound session intent before the terminal session write |
| Configuration, authority or connection changes | Existing scoped voice-change composition |
| Cleanup claim, legacy handoff repair and confirmation | Admission intent in the owning transaction |

Notifications are process-local hints. Existing database rows remain truth. The
shared transaction layer delays hints until outer commit and retains uncertainty.
Other replicas and independent SQL writers require an explicit integration.

History retention cannot delete unconfirmed cleanup. Company deletion locks its
endpoints, matching ingress, then asks the voice owner to prove inbound cleanup is
settled. It rejects deletion while a provider obligation remains. This prevents
cascade deletion from erasing the evidence needed to finish cleanup. Existing
voice-history foreign-key restrictions otherwise remain unchanged.

<a name="source-doc-idle-voice-inbound-cleanup--verification-and-limits"></a>

#### Verification and limits

Real PostgreSQL tests cover confirmed-history quiet, exact expiry, restart,
transaction rollback/outer commit, stale discovery, old interrupted handoffs,
bound-session ownership, unconfirmed requests, failures, fair paged backlog,
drain/resume, shutdown, retention protection, and deletion protection. Production
service tests exercise signed ingress, rejection, account mismatch and rotation,
feature disable, and atomic ordinary/guest approval. See the dated
[inbound cleanup audit](plans/2026-10-25-voice-inbound-cleanup-sleep-audit.md) for
commands, counts and preserved failures. The current-parent acceptance records
266 distinct passing cases and the guarded batching, restart and approval
regressions. Earlier counts in that audit belong to their stated revisions.

These changes do not migrate history retention or call reports, extend Cloud's
external wake coverage, relax sleep eligibility for live calls, or prove actual
host/database suspension. A registered in-process deadline alone cannot wake
stopped compute.

---

<a name="source-doc-idle-voice-inbound-retention"></a>

## Inbound voice history retention

来源 `doc/idle-voice-inbound-retention.md`

<a name="source-doc-idle-voice-inbound-retention--inbound-voice-history-retention"></a>

### Inbound voice history retention

Inbound history retention uses the shared work scheduler. It does not scan on
the chat maintenance tick. Call-report reconciliation remains a separate duty.

An admission is eligible only when it is denied, expired or ended, provider
cleanup is confirmed, and neither a session nor an intake task owns it. The
existing policy retains it until both expiry and last update are seven days old:
`max(expiresAt, updatedAt) + 7 days`. No new table or persisted state is added.

The voice owner reconstructs eligible deadlines on startup, yielding after at
most 100 selected rows per scope refresh. Re-registering the same service resets
its page cursor so a partial scan cannot skip old deadlines. The existing
`notifyVoiceInbound` boundary now notifies cleanup and retention before writes.
Outer transaction settlement wakes the workers. Rolled-back changes do not
create retention work. Signed callbacks, rejection cleanup, approval/session
handoff and cleanup recovery retain their existing transaction ownership.
Configuration, authority and session-only changes do not change admission
retention eligibility, so they do not wake retention. Startup reconstructs
existing history, and admission writes carry the exact retention hint.

At the deadline, retention locks the admission and rechecks current eligibility
and both timestamps before deleting. PostgreSQL submillisecond timestamps round
up for scheduling. Cached candidates cannot authorize deleting a new binding or
history whose retention deadline moved. Batches page through history and use the
shared worker's company fairness, coalescing, bounded backoff and drain behavior.
Deletion failure retains a retry; a paused first write remains pending for resume.
Shutdown cancels or joins work, and restart reloads remaining durable deadlines.

Configured idle endpoints, ineligible history, and future retained history do not
cause recurring SQL between changes or actual deadlines. Unconfirmed cleanup
remains owned by the cleanup worker. Session/task history is not deleted here.
Explicit one-shot `pruneHistory` and diagnostic reconciliation remain available;
startup does not register those bulk operations as periodic work.

Supported writers must participate in the shared transaction notification
boundary. Independent SQL writers or additional processes require their own
notification/recovery contract. This migration does not extend Cloud alarms or
sleep eligibility: an in-process deadline cannot wake stopped compute. The
external wake owner must cover retention before that deadline can permit sleep.


The [current-parent acceptance](plans/2026-10-25-voice-inbound-retention-sleep-audit.md#current-parent-paging-and-restart-acceptance-october-28)
records bounded paging and restart acceptance. The subsequent
[notification review repair](plans/2026-10-25-voice-inbound-retention-sleep-audit.md#configuration-rescan-review-repair-october-28)
records 282 current passing cases and repeated configuration saves selecting zero
history rows, with the original failures and verification limits preserved.

---

<a name="source-doc-idle-voice-reply-delivery"></a>

## Voice reply delivery without idle polling

来源 `doc/idle-voice-reply-delivery.md`

<a name="source-doc-idle-voice-reply-delivery--voice-reply-delivery-without-idle-polling"></a>

### Voice reply delivery without idle polling

Phone replies wake from committed publication, reply, session, and configuration
changes. The application registers the worker with the shared delivery coordinator.
The one-second chat maintenance lane no longer calls `pushReplies`. Inbound voice
admission, report reconciliation, and other chat duties remain separate migrations.

<a name="source-doc-idle-voice-reply-delivery--durable-truth-and-delivery-boundaries"></a>

#### Durable truth and delivery boundaries

The existing voice sessions, voice replies, chat publications, and chat actions
remain authoritative. No table or migration is added. The worker reconstructs
active phone sessions and outstanding dispatch intents at startup. Notifications
are scoped hints, never permission to replay a provider action.

A reply inserted while its publication is streaming is not yet deliverable.
Both normal publication completion and operator resolution signal the endpoint
before committing its published state. Reply insertion and authorized question
retrieval signal their session before writing. The existing transaction boundary
holds notifications until outer commit and reconciles uncertain outcomes.

The dispatcher retains current authorization, session locking, ordered reply and
multipart barriers, and its atomic action claim. Provider calls remain outside
SQL transactions. An accepted receipt is distinct from spoken playback. Unknown
outcomes never authorize resending the answer or appending its remaining parts.

<a name="source-doc-idle-voice-reply-delivery--deadlines-and-disarming"></a>

#### Deadlines and disarming

- A ready ordered reply is immediate work; a bounded pass drains up to eight parts.
- A definitive rate limit retains its saved retry deadline.
- A dispatch without a durable receipt retains its existing strict 30-second
  uncertainty deadline. These actions are tracked independently of live sessions,
  so ending a call cannot strand its abandoned dispatch intent.
- Database or provider-path failures retain per-entry backoff. Scoped inventory
  failures retry their scope; healthy companies retain fair processing access.
- No ready reply, a presented question awaiting retrieval, accepted history, or an
  unknown/failed outcome leaves no recurring reply scan.

Live-call recovery already checks current authority before provider inspection.
Reply delivery remembers sessions denied by its authorization check. A successful
subsequent live-call authorization signals only those blocked sessions. This
preserves restoration after membership/task authority changes without adding
notifications to every authorization table or scanning healthy empty reply queues
on every live-call inspection. Startup reconstructs this in-memory state from
existing sessions. This dependency must remain explicit if active-call recovery
is changed later; a notification alone never bypasses reauthorization.

<a name="source-doc-idle-voice-reply-delivery--lifecycle-and-limits"></a>

#### Lifecycle and limits

The coordinator coalesces changes, serializes work, preserves dirty scopes across
failure and drain, and stops work on shutdown. Startup loads identities in pages;
processing uses fair bounded batches. Manual `pushReplies` and one-shot `reconcile`
remain available for explicit diagnostics/tests and must not become periodic lanes.

Signals cover the supported process-local database owner. Independent SQL writers
or other processes require their own notification/reconciliation contract. These
changes do not extend Cloud wake coverage, permit sleep during a live call, or
prove deployed instance/database suspension.


Both live-session recovery and reply delivery use `scoped-deadline-work.ts` for
coalescing, fair batching, scope reconstruction, retries and drain retention.
Their adapters keep domain state and provider operations in the voice owner.
The production-wiring regression covers authority returning before live recovery
observes the denial; recovery still ends calls when their authority is absent.


<a name="source-doc-idle-voice-reply-delivery--current-parent-paging-contract-acceptance-october-27"></a>

#### Current-parent paging contract acceptance, October 27

This slice normally integrates bounded voice recovery #17576 at `712f3862b5`,
including receiver `6e88ca0201` and the landed foundations. The original 30-file
reply scope adds one shared contract path, `scoped-deadline-work.ts`. No database
file changes. The existing helper could represent only a complete inventory;
using that contract for the repaired parent would erase its bounded-pass guarantee.

The real 205-call parent regression fails before the integration repair: startup
executes three inventory queries (100, 100, 5 rows) instead of one 100-row query.
The shared helper now accepts either its existing complete array or a normalized
page result. It retains page generations and seen identities, keeps existing
entries until reconstruction completes, limits dirty scopes per pass, and replays
writes received during reconstruction. It owns no SQL or voice/provider policy.
Recovery delegates to its owner refresh and resets partial owner state on worker
registration. Existing complete-array consumers keep their public calls.
Connection observations retain the parent's separate receiver/command notification
path; actual configuration wakes both voice owners.

All 445 distinct targeted cases pass: 18 complete parent recovery lifecycle
cases, 108 complete voice-store/reply integrations, 224 complete tool-gateway and
secret-proposal cases, and 95 shared dispatcher/coordinator/batching/startup/
hostname cases. The helper's single existing test also ran in the initial
19-case green group; it is counted only in the 95-case group. The 224 cases
exercise the four other production consumers of the shared helper, including
complete-array empty/expiry/recovery/projection, transaction and drain behavior.
Server production typecheck and server build pass. The voice fixtures self-migrate
separate initially empty databases. The two other database suites use separate
migrated clones. Expected injected provider/wakeup failures and listener warnings
remain in logs. Only documentation edits follow these passing production checks.

This acceptance preserves the parent's startup paging, restart, behind-cursor
insert, concurrent feature change, health-only quiet, true disablement, current
authority, failure, drain and shutdown contracts. Existing real publication,
operator resolution, uncertain send, multipart/question ordering, authority
restoration and 105-abandoned-dispatch tests remain in the 108-case suite.
Fresh exact-head reviews and all CI remain required. No full local matrix,
live provider acceptance, Cloud wake, deployed suspension or savings is claimed.


<a name="source-doc-idle-voice-reply-delivery--publication-inventory-and-paging-acceptance-october-28"></a>

#### Publication inventory and paging acceptance, October 28

The security review correctly found an endpoint-wide read per publication.
Two real publication-path regressions seed 105 unrelated active phone calls and
105 future dispatch intents on the same endpoint. Five normal publications select
1,065 inventory rows; five operator resolutions select 1,060. Both exceed the
125-row total budget. The corrected paths pass that same budget and deliver each
answer once. These measurements count selected row results from executed queries,
not physical PostgreSQL tuple visits or a deployment cost benchmark.

Normal publication completion and operator resolution now notify their actual
conversation inside the existing transaction. The voice owner handles that
normalized conversation scope. Its reader returns at most 100 total session and
action headers per refresh, with a saved phase/cursor for the next pass. Startup,
configuration changes and abandoned actions retain finite reconstruction. The
shared dispatcher retains generations and observed IDs across pages; it also
preserves the parent wildcard-failure isolation. SQL and provider decisions stay
inside the voice owner. No schema, table, provider-specific shared branch or
per-route recovery wrapper is introduced.

The abandoned-dispatch case now proves a 100-row startup cap, restart of the same
owner before its scan completes, restoration of all 105 saved deadlines, no SQL
before the deadline, and quarantine without resending. A separate owner-level
real-database case reproduces a new denied call behind an older scan cursor:
completion of the old scan must not erase the later restoration obligation.
Denial revisions fence that cleanup. The case confirms a real 403, then observes
the committed wake. The existing actual-service authority-restoration case still
verifies the complete production callback path; the new cache test is not a
replacement for that integration coverage.

Guarded mutations broaden publication hints back to endpoints, omit owner reset,
and omit the denial revision fence. All fail the corresponding row-budget,
100-versus-5 restart, or missing committed-wake assertion, with source restored.
An earlier reset probe using already-due actions did not detect the missing reset
because its own action writes rediscovered the backlog. That incomplete probe is
retained as such; future deadlines make the strengthened regression deterministic.
The first amplification fixture also used a shadowed publication function name;
that fixture failure preceded the actual 1,065/1,060-row baseline.

The final branch normally integrates voice parent `ad79c7e805`. Its original
30-file scope plus the existing shared dispatcher remains 31 files, with no DB
changes. All 449 distinct targeted cases pass: 111 complete voice-store/reply,
19 complete parent recovery, and 319 complete shared/legacy-consumer/startup cases.
Both voice fixtures self-migrate separate initially empty databases; the two
legacy DB suites use separate migrated clones. Production server typecheck and
build pass. The current policy checker and its Node tests pass. Only evidence
edits follow these checks. Older 445/786-case totals belong to their stated source
revisions and are not added here. Current exact-head reviews and all CI remain
required. No full local matrix, live provider, external wake, deployed suspension,
physical query-cost or savings result is claimed.

---

<a name="source-doc-idle-voice-session-recovery"></a>

## Voice session recovery without idle discovery

来源 `doc/idle-voice-session-recovery.md`

<a name="source-doc-idle-voice-session-recovery--voice-session-recovery-without-idle-discovery"></a>

### Voice session recovery without idle discovery

The live-session worker replaces the session-discovery portion of the recurring
voice maintenance call. It uses the existing delivery coordinator, transaction
signals and shared scheduler. It adds no tables or migrations. Reply delivery,
inbound admission cleanup, inbound history retention and call reports are separate
obligations; their existing maintenance remains until their own migrations land.

<a name="source-doc-idle-voice-session-recovery--work-and-deadlines"></a>

#### Work and deadlines

Existing `chat_voice_sessions` rows are authoritative. Startup reconstructs live
sessions in UUID pages of 100, joined to their same-company endpoint and connection.
Each background refresh reads at most one inventory page. An unfinished pass has
a one-second continuation; it does not create a permanent empty scan. Only timing
and eligibility fields are selected for discovery. The explicit foreground
reconciliation method keeps its complete inventory behavior.
Terminal history does not create a live-session recovery obligation. With no live
sessions, the worker also avoids reading experimental settings after reconstruction.

| State | Next obligation |
| --- | --- |
| No provider identity yet | Existing `expiresAt` plus two minutes of teardown grace; no provider creation replay |
| Known provider, ending or invalidated configuration | Immediate cleanup; a recorded cleanup failure waits 30 seconds |
| Connecting or active call | Earlier of session expiry and `updatedAt + 30 seconds` for current authorization and missed-hangup inspection |
| Other live state with provider identity | Saved session expiry |
| Ended, failed or expired | No live-session work; reports have a separate owner |

Provider maximum duration remains the final bound for uncertain creation. A
late provider response can bind identity while expiry is being considered. The
expiration write requires that provider identity is still absent, so a newly
known call retains exact-call cleanup rather than being marked terminal prematurely.

Each due call is reloaded before execution. The voice store checks current
company, endpoint, credentials, caller, task, guest sandbox and binding authority.
A 403/404 means authority no longer permits the call. A transient lookup error
retains a retry; it does not authorize ending an otherwise valid call. The existing
voice service owns provider inspection and termination, including single-flight
termination and ambiguous-response confirmation. Recovery never creates a call.

<a name="source-doc-idle-voice-session-recovery--producers-and-transaction-ownership"></a>

#### Producers and transaction ownership

| Owner | Changes that wake live-session recovery |
| --- | --- |
| `voice-session-store.ts` | Reservation, guest promotion, connecting-to-active transition and reply cursor writes that change the inspection timestamp |
| `voice-session-service.ts` | Creation claim, binding, known/unknown creation failure, user end, cleanup outcome and foreground inspection |
| `voice-inbound-service.ts` | Guest session creation, guest denial and signed terminal lifecycle callbacks |
| `voice-reply-push.ts` | Confirmed remote end and unknown delivery outcome that changes session state/timestamp |
| Chat configuration helper | Endpoint configuration, pause, reconnect, generation/credential changes, connection hints and company removal |
| Generic tool/access services | Voice connection API mutation, removal and credential revocation during access removal |
| Instance settings | Explicit chat-connector feature enable/disable |

Existing transactions register the awaited signal before the session/configuration
write. Standalone session updates use the small `withVoiceSessionChange` helper.
Provider requests remain outside database transactions. Nested writes retain outer
commit ownership, rollback does not dispatch work, and uncertain commit settlement
stays with the shared database protocol.

Membership changes, task reassignment, phone preferences and other authorization
inputs that do not mutate the session or connection remain checked on the existing
30-second active-call inspection deadline, as well as on use. This slice does not
promise instant cleanup for every authority mutation or add cross-cutting voice
hooks throughout those owners. Session activity that changes `updatedAt` retains
the existing inspection-time semantics. The session expiry is always an upper
bound for authorized active work.

The generic chat connection hint does not always carry a transport. It can cause
a bounded empty voice lookup after a chat configuration write. It does not create
idle polling or a recurring deadline. The shared helper contains only routing;
voice eligibility, authority and provider policy stay with the voice owner.

<a name="source-doc-idle-voice-session-recovery--bounded-configuration-refreshes"></a>

#### Bounded configuration refreshes

The voice owner remembers the endpoint/connection fields that affect its existing
deadline policy: endpoint status, runtime generation, connection enabled state,
connection identity, and the chat feature flag. A broad configuration hint first
reads a bounded page of these parent records. If those facts are unchanged, the
cached call deadlines stay in place and no call inventory is read. Metadata-only
writes do not move business deadlines. An unknown or changed parent requires
bounded reconstruction; a real disablement still settles every affected call.

Only the voice owner interprets these facts. The generic health producer now
sends a health-observation notification through the existing chat routing owner.
It preserves receiver and command signals without generating a voice-configuration
wake. An observation changes neither voice eligibility nor the saved call deadline.
Supported session producers continue to signal their exact session ID.

The worker processes at most 25 dirty scopes and 25 provider checks per pass.
Scope pagination continues without restarting on every newer hint. Failures retain
their backoff and block stale entries in the failed scope. Successful pages can
make progress while the remaining inventory is discovered. The existing
coordinator can use the actual error deadline, including an already-due healthy
backlog, rather than postponing it to an unrelated fallback retry.

<a name="source-doc-idle-voice-session-recovery--failure-and-lifecycle-behavior"></a>

#### Failure and lifecycle behavior

Refreshes coalesce by scope. Paged reconstruction keeps narrower producer hints,
including a newly committed session behind the UUID cursor. A scope generation
retains configuration changes that arrive between pages. Seen IDs protect
concurrent refresh results; absent cached entries are removed only when the
scope's inventory is complete. A new worker resets partial inventory state before
reconstructing its saved obligations. Changes arriving during refresh remain dirty. Failed refreshes block use of
stale cached entries in that scope. Per-scope and per-call failure backoff starts
at 30 seconds and caps at five minutes. New hints do not erase failure backoff.
Batches rotate across companies, process at most 25 calls, and continue an already
due backlog after one second. A failed provider does not stall independent calls.

Drain and standby retain dirty work without passive SQL. Resume processes that
work, and restart reconstructs deadlines from the rows. Shutdown joins admitted
provider work and removes the coordinator's subscriptions and timers. Retained
terminal history becomes quiet after any already committed hints settle.

Process-local signals support the existing single active database writer and its
shared clients. Independent SQL writers or another replica need an explicit wake
contract. This change neither expands Cloud alarm coverage nor relaxes sleep
eligibility. Active calls and their real deadlines remain obligations; local worker
quiet is not proof of host suspension or fleet savings.

<a name="source-doc-idle-voice-session-recovery--verification"></a>

#### Verification

The voice integration suite exercises actual service producers, guest intake,
signed callbacks, current authority, unknown creation and adjacent reply/report
behavior. The recovery-owner suite uses real PostgreSQL and controlled provider
operations for outer commit/rollback, drain, restart, scope failure, mutation during
refresh, paging, company fairness, shutdown and the late-provider-binding race.
The latter race failed before the write-time guard and passes afterward.

The dated audit records exact commands, results, initial fixture failures and
remaining acceptance work: [voice migration audit](plans/2026-10-25-voice-maintenance-sleep-audit.md).


<a name="source-doc-idle-voice-session-recovery--landed-foundation-acceptance-october-27"></a>

#### Landed-foundation acceptance, October 27

The voice repair now integrates receiver parent `6e88ca0201`, including Discord
`547fdf2139` and master `f8563d2507`. Exact-patch comparison preserves the repaired
22-file scope and master's shared task-drain and native-checkpoint queue names.
No database file is part of this slice.

All 725 distinct targeted cases pass again: 112 complete voice/shared/startup
cases, 97 complete voice-store cases, 469 complete tool-access cases, and 47
complete health/receiver cases. Server production typecheck and build pass.
Voice worker/store and health/receiver fixtures use separate initially empty
self-migrating databases. Tool access uses a separate migrated clone. One initial
tool-access invocation supplied the generic fixture variable instead of the
suite-specific variable: 23 cases passed and 446 skipped. It was not a complete
suite result or an assertion failure. The corrected invocation executes and
passes all 469. Tests are not counted twice. Expected controlled failures and
listener warnings remain in logs. Only documentation changes follow these checks.
Fresh current-head reviews, CI and parent landing remain required. No full local
matrix, provider acceptance, external wake or deployed sleep result is claimed.


<a name="source-doc-idle-voice-session-recovery--wildcard-failure-and-deterministic-generation-acceptance-october-28"></a>

#### Wildcard failure and deterministic generation acceptance, October 28

Current-head CI `40633667141` fails server shard 1 at the feature-change test's
34,050 ms result against its 25,000 ms bound; verification fails as an aggregate.
This is an actual required assertion failure, distinct from the older interrupted
build and missing policy script. The old test mixed automatically advancing fake
time with real database latency. It now disables automatic clock advancement,
drives 20 explicit scheduler turns, waits for each pass without advancing the
clock, and requires every invalidated call to close before the unrelated periodic
authority deadline. Removing generation replay still fails with missing closures.
The test no longer benchmarks host/database speed or raises its business bound.

A real committed-session regression also reproduces wildcard starvation: while
one broad reconstruction backs off, a newly ending exact call is not closed.
The worker now retains the broad retry but considers ready exact hints and cached
due calls independently. Each due call still reloads state and authorization in
its owning check before effects. Failed exact scopes retain their own fence;
the existing stale-cache failure regression still passes. Removing wildcard
isolation fails the new exact-call assertion. Broad reconstruction becomes quiet
after its successful retry, with no continuing SQL afterward.

The full-row execution lookup and lean inventory lookup now share the live-state,
scope and cursor predicate. Their projections remain intentionally different.
An initial edit script rejected the header cursor name before applying the timing
and predicate changes; the intermediate 19-case result covers only the earlier
worker repair. It is not the final repair evidence. The corrected source passes
all 19 lifecycle cases and 191 complete voice-store/shared/startup cases: 210
distinct targeted cases. Production server typecheck and build pass. Both guarded
regressions fail at their intended effect assertion and restore source afterward.
The fresh voice-store database self-migrates. Existing controlled failure logs
and signal-listener warnings remain recorded. The older 725-case acceptance
belongs to its stated revision and is not added to this count. Fresh current-head
reviews and all CI remain required before merging after receiver discovery.
