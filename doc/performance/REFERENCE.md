# Performance notes

- [Connection Permissions configuration read](#source-doc-performance-2026-11-02-connection-profile-configuration)
- [Hosted database capture construction sites](#source-doc-performance-2026-11-03-db-capture-hosted-callers)
- [Avoid self-contention during accepted-response recovery](#source-doc-performance-2026-11-03-response-presentation-contention)
- [Bound-chat authorization query compilation](#source-doc-performance-2026-11-04-bound-chat-prepared-query)
- [Prepared GitHub review-wait read](#source-doc-performance-2026-11-04-prepared-github-review-wait)
- [Native backup publication benchmark](#source-doc-performance-native-backup-publication)

<a name="source-doc-performance-2026-11-02-connection-profile-configuration"></a>

## Connection Permissions configuration read

来源 `doc/performance/2026-11-02-connection-profile-configuration.md`

<a name="source-doc-performance-2026-11-02-connection-profile-configuration--connection-permissions-configuration-read"></a>

### Connection Permissions configuration read

Baseline: `3f8ebfff8aa9febd0733c6f65b07485dcadfd0e2`, which includes #18673
and #18681. This change removes unrelated profile reads from AppDetail. The
profile service owns selection and projection. The route retains the connection
management guard and the full-list route's per-profile visibility checks. The
legacy full profile endpoint remains unchanged.

The new configuration DTO contains saved profile fields and complete ordered
entries and bindings. It has no summary or pending-review counts. Selection
matches the old UI: `app:<connectionId>` at any status, plus active
`connection_intent` profiles with exact metadata/key and a matching agent binding.
This is a presentation view, not effective access. Complete bindings preserve
save behavior and the empty-binding install fallback.

<a name="source-doc-performance-2026-11-02-connection-profile-configuration--local-experiment"></a>

#### Local experiment

Run with Node 24, pnpm 9 and installed dependencies:

```sh
node --expose-gc --import ./server/node_modules/tsx/dist/loader.mjs \
  server/scripts/benchmark-connection-profile-configuration.ts 5
```

The benchmark uses the existing real PostgreSQL profile fixture: 200 heavy
profiles, 76,000 rules, 1,900 active tools, 695 removed tools, and 12 agents. It
adds ten eligibility cases and one cross-connection rule. The selected connection
has two profiles and 1,391 rules. Each sample asserts equality of the complete
ordered selected configuration against the old full-list selection. Selected
rules are not truncated, even when they refer to another connection.

Five alternating unprofiled pairs ran in a coordinated quiet window on
macOS/arm64, Node v24.22.2, with forced GC before samples. Times below are
median [minimum, maximum] milliseconds. CPU measures Node process CPU, not
PostgreSQL CPU. The benchmark uses an identity visibility callback and excludes
HTTP, middleware, and authorization work. It separately serializes the actual
old full response and new configuration response.

| Measurement | Full list | Connection configuration |
| --- | --- | --- |
| Service wall | 200.927 [193.319, 213.390] | 6.414 [5.508, 6.973] |
| Node CPU | 262.751 [246.727, 271.573] | 27.525 [22.576, 29.308] |
| Select queries | 7 | 3 |
| Returned database rows | 78,139 | 1,397 |
| Actual response JSON bytes | 32,353,534 | 592,233 |
| JSON serialization wall | 90.714 [88.715, 99.304] | 1.644 [1.637, 1.745] |
| JSON serialization CPU | 90.644 [88.569, 96.778] | 1.654 [1.637, 1.807] |

This establishes local service work and payload reduction. It does not establish
hosted latency, foreground responsiveness under load, or live provider behavior.
Cost still grows with the selected profiles' complete configuration. Current
agent authorization can separately read selected profile entries and bindings;
those reads are excluded from this benchmark and remain in the request path.

<a name="source-doc-performance-2026-11-02-connection-profile-configuration--correctness-and-acceptance"></a>

#### Correctness and acceptance

- The PostgreSQL differential test covers exact eligibility, null/non-string
  agent metadata, inactive intent profiles, wrong key/source/bindings, sibling
  and unmanaged profiles, complete binding ordering, fresh entry changes, empty
  app bindings, denied profile selection, and company isolation.
- The assembled HTTP integration fixture exercises standard agent keys and run
  JWTs. It checks private account visibility, missing connections, and fresh
  permission revocation. A profile spanning a hidden account is omitted while
  the displayed connection stays readable.
- AppDetail's component suite covers saved access and action toggles, complete
  access restatement, install fallback, removing grants, errors, and refresh.
  The configuration key is a distinct child of the existing profiles prefix,
  so existing mutation and reconnect invalidations still refresh it.

Preserved setup failures: the offline install lacked a locked package tarball;
a frozen online install passed. The first database attempt failed on sandbox
localhost binding restrictions; the escalated real PostgreSQL run passed. The
first HTTP suite could not resolve the unbuilt plugin SDK; the owning
`ensure-build-deps` command built it and the retry passed. A missing shared
barrel export failed the first shared typecheck and was fixed. The first broad
typecheck inherited an unpinned nested pnpm executable; its stalled owned
processes were stopped and the command was restarted with a pinned pnpm wrapper.

The added foreign-company HTTP assertion first expected 403. The existing guard
returned 404 to hide the resource, as designed. The test expectation was corrected;
production authorization did not change.

---

<a name="source-doc-performance-2026-11-03-db-capture-hosted-callers"></a>

## Hosted database capture construction sites

来源 `doc/performance/2026-11-03-db-capture-hosted-callers.md`

<a name="source-doc-performance-2026-11-03-db-capture-hosted-callers--hosted-database-capture-construction-sites"></a>

### Hosted database capture construction sites

The bounded database response census could not distinguish map-free hosted
query builders. The `http.request` semantic owner suppressed stack capture;
unowned generated runtime paths failed the public caller allowlist. The control
bundles the actual capture module and real Drizzle into one file, rather than
assigning an application filename to an isolated mock function.

The change preserves exact semantic owners. Generic HTTP and unowned builders
retain one safe generated construction-site anchor. A local V8 stack boundary
removes capture wrappers before reading the stack. Deeper shared-chunk frames
are omitted. Specific semantic owners stay stack-free. The public stack parser rejects generated
anchors by default; only the trusted builder wrapper explicitly enables them. Unscoped driver and
relational paths deliberately remain unknown in map-free bundles: their first
frame can belong to the ORM. Prepared builders retain construction provenance,
not the later consumer location. Resolve each anchor against the exact serving
revision and generated bundle. No TypeScript or CPU ownership is inferred.

The fixture checks exact generated application lines for select, prepare and
execute, including repeated parameters, transactions and nested savepoints.
It checks unknown raw/relational calls and zero stack captures for disabled,
future, expired and specific-owner cases. Existing real PostgreSQL tests retain
query/error identity, prepared execution, transaction propagation, primitive
sizing and expiry behavior. Existing cap tests retain 2,048 groups, 128-entry
pages and 64 output events per second. More callers can reach these caps sooner.

<a name="source-doc-performance-2026-11-03-db-capture-hosted-callers--local-diagnostic-overhead"></a>

#### Local diagnostic overhead

Baseline: `09162fe893b464dd2ccdafd14bd3ef1611202a86`.
Five alternating rounds per mode, 1,000 serial queries per sample, after 500
warmup queries for each variant/mode. There are 40 measured samples. Both variants
use the same real bundled ORM and fake postgres-js thenable. Capture creation,
output flushing, printing and validation occur outside timing. Samples include
ORM compilation, census metadata, stack formatting and async bookkeeping. Empty
results exclude meaningful result-sizing work. Node v24.22.2 ran on a shared
18-logical-CPU host; load averages were 7.13/6.66/6.12. No other owned benchmark
ran, but the host was not idle. CPU is process CPU, including JIT/GC.

Microseconds per query, median [minimum–maximum]:

| Mode | Variant | Process CPU | Wall |
| --- | --- | --- | --- |
| disabled | current | 11.767 [7.687–25.037] | 8.543 [7.637–8.917] |
| disabled | candidate | 9.934 [8.294–31.978] | 8.260 [7.897–8.665] |
| unowned | current | 21.675 [14.754–32.634] | 15.841 [14.633–16.434] |
| unowned | candidate | 21.865 [14.563–33.807] | 15.642 [14.370–16.377] |
| http.request | current | 15.461 [9.734–17.897] | 10.528 [9.531–10.910] |
| http.request | candidate | 17.662 [15.080–20.058] | 15.169 [14.589–15.986] |
| response.presentation | current | 10.704 [9.656–11.078] | 9.870 [9.544–10.500] |
| response.presentation | candidate | 12.323 [9.884–16.804] | 10.758 [9.683–10.810] |
For both unowned and generic HTTP queries, the control yields no caller for
1,000 queries. The candidate yields two distinct exact application anchors,
covering all 1,000 queries. Both variants keep the same specific semantic owner
without caller locations. Disabled mode has no capture groups.

This is an attribution improvement with active measurement cost, not a product
speedup. Ranges overlap and are noisy. The HTTP median wall delta is about 4.6
microseconds per query in this fixture. Do not treat this as exact hosted overhead:
there is no database/network latency, Sentry/OTel stack formatting or deployed
traffic mix. Wrappers remain installed after expiry; they do not capture stacks.
Samples precede a review correction that made the standalone public parser reject
generated anchors by default. The measured private builder path still opts in
explicitly and has the same behavior. No timing is attributed to that default-only
contract correction. All original samples and the expanded proof are in
[the evidence file](fixtures/db-capture-hosted-callers-overhead.json). Only the
machine-specific executable path is redacted in that public copy.

<a name="source-doc-performance-2026-11-03-db-capture-hosted-callers--reproduce"></a>

#### Reproduce

Use Node 24 and the frozen repository dependencies. From the repository root:

```sh
pnpm exec vitest run packages/db/src/response-capture.test.ts packages/db/src/response-capture-bundle.test.ts packages/db/src/response-capture-postgres.test.ts
node packages/db/src/__tests__/response-capture-overhead.mjs 09162fe893b464dd2ccdafd14bd3ef1611202a86 1000 > capture-overhead.jsonl
```

The helper reads the pinned baseline with `git show` into an esbuild loader.
It does not retain a cloned implementation or change production files. It
removes its temporary bundles in `finally`. No source maps, network services,
SQL parameters or real company data are required. The PostgreSQL test needs
local embedded PostgreSQL support. Preserve failures if that setup is unavailable.

---

<a name="source-doc-performance-2026-11-03-response-presentation-contention"></a>

## Avoid self-contention during accepted-response recovery

来源 `doc/performance/2026-11-03-response-presentation-contention.md`

<a name="source-doc-performance-2026-11-03-response-presentation-contention--avoid-self-contention-during-accepted-response-recovery"></a>

### Avoid self-contention during accepted-response recovery

Baseline: `82c033ed127d07862e6765aa4b69a3cf339bde81`. This change prevents the response-presentation worker from recovering different tasks on a shared chat endpoint or principal at the same time. It preserves task order, current transactional authorization, company boundaries, NOWAIT locks, and retry/drain behavior. Endpoint and principal IDs are scheduling hints from a company-scoped wake-action join. Missing hints retain task order and every eligibility check.

<a name="source-doc-performance-2026-11-03-response-presentation-contention--evidence-and-limits"></a>

#### Evidence and limits

A staging log from the captured host showed `native-response-presentation could not settle` → DrizzleQueryError → PostgresError `could not obtain lock on row in relation "chat_endpoints"`. The retained hosted sample did not include SQLSTATE. Repeated presentation errors establish activity, not its CPU share. Most SQL-construction samples in the fresh profile lack application ancestors. This change makes no claim to resolve all main-loop CPU.

The real PostgreSQL regression uses four accepted historical responses for distinct tasks and principals on one actual chat endpoint. It uses the live source-authority implementation. The baseline worker produced three endpoint NOWAIT failures in one pass without external ingress. The new admission settles all four responses exactly once. An owned advisory gate holds a real comment transaction in the correctness test. An independent endpoint must publish before that gate is released.

Other controls cover external-lock failure and rollback, recovery after release, paused-endpoint refusal despite a forged hint, transitive task/endpoint groups, duplicate and missing hints, shutdown, drain/resume, and an in-flight rescope with exactly-once newcomer admission. All authorization locks remain in their owners. Ingress, direct finalization/reconciliation, and other workers can still cause legitimate retries. Provider network sends are not asserted to hold these locks. Open PR #17714 fixes a complementary publication-commit lock order. PR #18686 changes run-list JSON/index work, not this worker.

<a name="source-doc-performance-2026-11-03-response-presentation-contention--initial-endpoint-only-comparison"></a>

#### Initial endpoint-only comparison

Five alternating pairs compared the actual archived baseline worker/query with the initial endpoint-only treatment on source base `82c033ed`. This study preceded the principal-hint review fix below. It measures the earlier candidate, not final-head CPU. The final endpoint fixture has four distinct principals, so the added principal key does not change its groups; its constant extra hint processing was not CPU-measured. Each used fresh equivalent four-response fixtures and real PostgreSQL. No artificial database sleep or advisory gate was used in this comparison. Validation checked one comment per run, the exact accepted text, and one publication with the matching text/company/task/conversation/comment association. Validation ran after timing and capture counters stopped.

The actual Vitest child recorded Node **v24.22.2** and executable `/Users/dotta/.npm/_npx/387698761821791d/node_modules/node/bin/node`. This is a shared-host measurement: the coordinator reported 18 logical CPUs and about 10.5 one-minute load, with unrelated Node/VM work. Other campaign agents paused heavy jobs. No unrelated process was stopped.

CPU/wall measurement covers worker start through settlement. It excludes imports, fixture creation, and output validation. Existing capture hooks count product driver calls, returned rows, and errors before Drizzle decoding. Completion observation reads only in-memory idle state; it issues **no SQL**. CPU includes capture hooks, timer processing, and the unequal number of observer checks shown below. It is instrumented Vitest-process CPU, not pure product CPU or PostgreSQL CPU. The outlier is retained.

Retry timers and Date were advanced together. **Measured wall time excludes real retry waits** and is not a hosted latency claim. Baseline virtual elapsed time was 92–211 seconds, with two or three retry deadlines replayed. Treatment replayed none. Raw driver calls include transaction-control statements. These results demonstrate avoided local retry work; no hosted CPU percentage reduction is claimed.

| Round | Variant | CPU ms | Measured wall ms | Driver calls | Rows | Query errors | Retry deadlines | Memory checks | Virtual elapsed ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | before | 169.487 | 4263.348 | 393 | 276 | 4 | 2 | 202 | 92082 |
| 1 | after | 80.695 | 1058.891 | 293 | 200 | 0 | 0 | 45 | 1020 |
| 2 | after | 121.239 | 1066.592 | 293 | 200 | 0 | 0 | 45 | 1020 |
| 2 | before | 141.654 | 4261.701 | 443 | 314 | 6 | 3 | 205 | 211063 |
| 3 | before | 945.351 | 4321.276 | 443 | 314 | 6 | 3 | 205 | 211083 |
| 3 | after | 100.563 | 1075.898 | 293 | 200 | 0 | 0 | 44 | 1020 |
| 4 | after | 83.766 | 1076.359 | 293 | 200 | 0 | 0 | 44 | 1020 |
| 4 | before | 534.683 | 4304.004 | 443 | 314 | 6 | 3 | 205 | 211083 |
| 5 | before | 177.157 | 4377.283 | 393 | 276 | 4 | 2 | 201 | 92102 |
| 5 | after | 98.164 | 1072.052 | 293 | 200 | 0 | 0 | 40 | 1020 |

Median instrumented process CPU was 177.157 → 98.164 ms, with ranges 141.654–945.351 and 80.695–121.239 ms. Median product driver calls were 443 → 293; rows were 314 → 200; query errors were 6 → 0. Each failed endpoint attempt added exactly 25 product calls and 19 returned rows. All variants completed the same four responses. The observer performed 201–205 memory checks before and 40–45 after; its CPU contribution is included and is not subtracted.

<a name="source-doc-performance-2026-11-03-response-presentation-contention--final-shared-principal-work-count-comparison"></a>

#### Final shared-principal work-count comparison

Review identified a second shared lock: the source-authority path takes a company/principal try-advisory lock before endpoint checks. Two valid Slack bot endpoints in the same workspace can share one external-principal row. The final code also groups that principal hint from the same company-scoped wake-action join. The hint never grants authority.

A real PostgreSQL regression asserts distinct endpoints and identical source principal IDs. Before the fix, one response completed on the first pass and the other failed with `NativeChatReviewPresentationContentionError`. The advisory SQL itself returned successfully, so query-error count was zero. After the fix, both exact responses and their correctly associated publications completed on the first pass. This counts-only experiment used a short real comment-transaction hold to reproduce overlap. It measured no CPU or wall-time benefit.

| Stage | Admission | Responses | Product calls | Rows | Outer contention failures | Query errors |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| First pass | Task + endpoint | 1 | 91 | 65 | 1 | 0 |
| First pass | Task + endpoint + principal | 2 | 145 | 100 | 0 | 0 |
| Same completed work, after retry | Task + endpoint | 2 | 165 | 114 | 1 | 0 |
| Same completed work, settled | Task + endpoint + principal | 2 | 147 | 100 | 0 | 0 |

The final independent-resource control retains parallel progress when task, endpoint and principal keys differ. Existing endpoint-lock and current-authority controls remain. The original five-pair table is retained as historical evidence; no final-code CPU percentage is inferred from it.

<a name="source-doc-performance-2026-11-03-response-presentation-contention--reproduction-and-failure-accounting"></a>

#### Reproduction and failure accounting

```sh
pnpm exec vitest run --project @paperclipai/server server/src/__tests__/scoped-deadline-work.test.ts
pnpm exec vitest run --project @paperclipai/server server/src/__tests__/chat-channels.integration.test.ts -t 'shared-endpoint accepted-response|different endpoints for one principal|endpoint scheduling hint|contended accepted response'
```

The committed helper materializes the pinned baseline with `git show`; it does not ship a clone of old production code. Run it with Node 24.22.2 and pnpm 9.15.4 from a clean, isolated checkout of this PR:

```sh
git worktree add --detach /tmp/presentation-repro HEAD
cd /tmp/presentation-repro
pnpm install --frozen-lockfile
pnpm --filter @paperclipai/plugin-sdk ensure-build-deps
node server/scripts/benchmark-response-presentation.mjs /tmp/presentation-results
```

The helper checks the actual child runtime, writes each pair immediately, and restores temporary fixture/baseline files in `finally`. Its output includes the baseline/treatment revisions, exact benchmark fragment, baseline modules, child preflight, JSONL and Vitest log. Review `server/scripts/benchmark-response-presentation.mjs` for the measurement boundary. Initial study artifacts remain under `/private/tmp/paperclip-perf-batch-20261102/campaign-10h/presentation-benchmark/`; the table above makes all ten measured runs (five pairs) inspectable without that workspace.

Initial offline install lacked a cached tarball; frozen network install passed. The first test import lacked built plugin-sdk; its existing build helper resolved that. The intentionally failing same-endpoint regression is retained. A Date-only benchmark clock failed to settle. A corrected run passed but lost console metrics, so it supplies no numbers. The next retained run used inherited Node 26; it is superseded and is not the table above. The final run checked the actual Node 24 child, verified its file sink, and retained each pair immediately. An early broad check inherited global pnpm 11 and failed its version-switch signature fetch; the corrected checks use the pinned Node 24/pnpm 9 PATH. These setup failures are not reported as verification passes.

The first full typecheck found an existing direct-worker fixture that omits the endpoint hint. The hint type now explicitly permits omission, and dispatch falls back to the existing task key. A sandbox IPC restriction required rerunning the pinned typecheck with local socket access.


<a name="source-doc-performance-2026-11-03-response-presentation-contention--run-scoped-candidate-discovery"></a>

#### Run-scoped candidate discovery

A worker or completion-outbox hint with a run ID first checks the scoped run
and finalization. A live or already published run ends there. Sources that pass
use the same evidence query as issue-wide discovery and the idle-sleep snapshot.
The query checks the accepted result selected by each finalization before it
applies the 100-row page limit. The recovery transaction takes the existing
locks and rechecks authority before publishing. A successful publication also
records its receipt, so the worker can finish without a further evidence read.

---

<a name="source-doc-performance-2026-11-04-bound-chat-prepared-query"></a>

## Bound-chat authorization query compilation

来源 `doc/performance/2026-11-04-bound-chat-prepared-query.md`

<a name="source-doc-performance-2026-11-04-bound-chat-prepared-query--bound-chat-authorization-query-compilation"></a>

### Bound-chat authorization query compilation

`authorizeChatConversationForBoundRun` reads four joined tables to establish the
current endpoint, conversation, delivery and comment binding. It runs in shared
external-review wait and attention-retention paths. In the November 3 staging
sample, this SQL shape accounted for 16.2% of sampled SQL serialization CPU
(32 builds, mean 478.5 microseconds). That share describes SQL serialization,
not total server CPU or request latency.

The service now retains its Drizzle compiled query in a `WeakMap` keyed by the
exact supplied database or transaction object. It creates only the requested
read, `FOR UPDATE`, or `FOR UPDATE NOWAIT` variant. Each execution supplies fresh
company, issue, agent, provider and comment IDs. An `ANY(uuid[])` placeholder
keeps the template count at three per live handle for every comment-list size.
It retains no result or authorization decision. Transactions and nested
savepoints cannot borrow a root query session. Setup, credential, resource and
principal checks still read current state.

<a name="source-doc-performance-2026-11-04-bound-chat-prepared-query--reproduce"></a>

#### Reproduce

From the source checkout with dependencies and the plugin SDK built:

```sh
node --import ./server/node_modules/tsx/dist/loader.mjs \
  server/scripts/benchmark-bound-chat-authorization.ts \
  --baseline-ref=e54f9fbf828e06e385e0c62dc381ccb46190aa30
```

Use Node 24.22.2 to match this measurement. The command seeds an isolated real
PostgreSQL database and invokes the actual service function. It imports the
baseline module from the supplied Git revision with its relative imports
resolved against the same checkout. It uses one active Slack conversation,
one processed message, a linked member and an enabled destination. It warms
each implementation with 500 successful calls, then alternates order across
seven pairs of 500 successful calls per implementation. Each result is checked.
Query compilation counts are measured separately after all timed rounds.

<a name="source-doc-performance-2026-11-04-bound-chat-prepared-query--recorded-result"></a>

#### Recorded result

Baseline: `e54f9fbf828e06e385e0c62dc381ccb46190aa30`.
Treatment: `8386eb78d118faaf6c2fd7f7471b38c0f4b2ef54`.
Node 24.22.2, macOS arm64, source execution through tsx.

| Metric per 500 calls | Baseline median (range), ms | Treatment median (range), ms | Median change |
| --- | --- | --- | --- |
| Node process CPU | 379.033 (286.092–424.702) | 277.048 (247.341–332.123) | -26.91% |
| Wall time | 742.109 (557.337–901.323) | 648.005 (560.198–662.265) | -12.68% |

CPU improved in all seven matched pairs, by 13.54–33.52%. One wall-time pair
increased by 0.51%. Warm-call SQL compilations fell from five to four: the
joined authorization query no longer recompiles. All database reads still run.

The owning team stopped other builds and tests during this measurement.
Unrelated Rust compilation was observed on the host. Process CPU excludes those
other processes, but shared host contention can affect scheduling, caches and
wall time. This local source-mode fixture does not establish a production
latency improvement, a whole-server CPU reduction, or a deployed result. It
measures repeated calls on one live root handle. A new transaction still pays
its first compilation cost. An alternating measurement does not remove every
host-load effect.

<a name="source-doc-performance-2026-11-04-bound-chat-prepared-query--correctness-and-retained-setup-failures"></a>

#### Correctness and retained setup failures

The focused real PostgreSQL suite passed 17 tests: four new authorization tests
and 13 existing attachment-reuse tests. The new cases exercise changed binding
values and comment arities, duplicate and empty inputs, invalid UUID errors,
company/agent/provider isolation, current setup generation and credential
fingerprints, transaction and savepoint rollback, read mode during a held row
lock, blocking lock timeout and NOWAIT contention.

The first attempt failed before test collection because plugin SDK build output
was absent. Building shared and plugin SDK packages corrected that prerequisite.
Subsequent attempts failed before assertions because the installed embedded
PostgreSQL package lacked version aliases for bundled native libraries. Setting
`DYLD_LIBRARY_PATH` did not fix that child-process setup. Restoring the missing
aliases inside the isolated worktree's dependency directory corrected it; no
repository dependency, lockfile or production source workaround was added.
Those setup failures are not passing behavior evidence. The final 17-test run
passed after the local repair. The benchmark then completed with empty stderr.

---

<a name="source-doc-performance-2026-11-04-prepared-github-review-wait"></a>

## Prepared GitHub review-wait read

来源 `doc/performance/2026-11-04-prepared-github-review-wait.md`

<a name="source-doc-performance-2026-11-04-prepared-github-review-wait--prepared-github-review-wait-read"></a>

### Prepared GitHub review-wait read

Date: 2026-11-04.

`readInheritedGitHubReviewWait` builds a fixed seven-table selector on every
read. A sampled production window attributed 6.3% of SQL serialization CPU to
the matching shape (29 samples, mean 204 microseconds). This is a share of
serialization CPU, not total server CPU.

<a name="source-doc-performance-2026-11-04-prepared-github-review-wait--change-and-preserved-contract"></a>

#### Change and preserved contract

The GitHub owner prepares the existing Drizzle selector once per exact supplied
`Db` object. A `WeakMap` retains only the compiled query and decoders. Company,
issue, agent and source-comment IDs are placeholders filled on every execution.
Database transactions and nested savepoints have different object identities
and therefore own separate prepared queries and sessions. No database rows,
results, promises or authorization decisions are cached.

Provenance still runs before the selector, and publication still runs after it.
The SQL, field order, JSON `->'reviewedCommit'` projection, latest-review ordering,
company boundaries, connection/repository/agent checks and publication lookup
are unchanged. This does not change postgres.js driver preparation settings.

<a name="source-doc-performance-2026-11-04-prepared-github-review-wait--reproduction"></a>

#### Reproduction

Install the locked dependencies, then run with the repository's supported Node:

```sh
node --import ./server/node_modules/tsx/dist/loader.mjs \
  server/scripts/benchmark-prepared-github-review-wait.ts \
  --baseline-ref=e54f9fbf828e06e385e0c62dc381ccb46190aa30
```

The script imports the complete baseline service from that explicit commit,
verifies the unchanged provenance dependency, seeds disposable real PostgreSQL,
and compares the complete result and every generated query, parameter and query
count. It records main-selector compilation counts separately from timed runs.
The timed path calls the actual owning service, including provenance and
publication reads, with no replay driver or substituted authorization result.

<a name="source-doc-performance-2026-11-04-prepared-github-review-wait--accepted-measurement"></a>

#### Accepted measurement

Baseline: `e54f9fbf828e06e385e0c62dc381ccb46190aa30`.
Treatment source SHA256: `fe647e7fe2aed82609e8f1d66a0109e7a10ee28313ae2ef218ba3ab39b5cd105`.
Runtime: v24.22.2, darwin/arm64.
Database: PostgreSQL 18.1 on x86_64-apple-darwin23.6.0.
Fixture: one synthetic completed review and its full live binding/publication.

The final measurement used an exclusive build/benchmark window, 500 warmup
reads per version and nine alternating pairs of 100 sequential reads each.
CPU measures the Node process; it excludes PostgreSQL process CPU. It includes
SQL construction, driver work, row decoding and the rest of the service.

| Median per complete service read | Baseline | Treatment | Reduction |
| --- | ---: | ---: | ---: |
| Process CPU | 1.00336 ms | 0.75908 ms | 24.35% |
| Wall time | 2.87089 ms | 2.38731 ms | 16.84% |

Main-selector compilations per ten warm service reads: **10 → 0**. All service
results, generated SQL, bound parameters and query counts matched. Connection
revocation was observed by both versions after the cache was warm.

Each sample below totals 100 service reads; odd pairs run baseline first and even
pairs run treatment first. No samples were discarded.

| Pair | Baseline CPU ms | Treatment CPU ms | Baseline wall ms | Treatment wall ms |
| --- | ---: | ---: | ---: | ---: |
| 1 | 109.301 | 82.314 | 301.860 | 326.252 |
| 2 | 110.681 | 98.892 | 310.177 | 248.191 |
| 3 | 102.627 | 94.743 | 314.427 | 317.478 |
| 4 | 98.198 | 78.979 | 287.089 | 323.037 |
| 5 | 100.336 | 75.908 | 288.454 | 232.344 |
| 6 | 91.043 | 63.248 | 247.297 | 238.731 |
| 7 | 72.471 | 59.875 | 223.578 | 206.735 |
| 8 | 93.542 | 54.337 | 252.195 | 219.263 |
| 9 | 119.050 | 65.356 | 265.733 | 220.582 |

The smallest and largest CPU samples per read were
0.72471–1.19050 ms for baseline and
0.54337–0.98892 ms for treatment.
These are local synthetic service measurements. They do not predict a
production request latency percentage or measure database execution savings.

<a name="source-doc-performance-2026-11-04-prepared-github-review-wait--correctness-and-setup-record"></a>

#### Correctness and setup record

The focused real-PostgreSQL suite covers malformed JSON and strict type equality,
current connection/publication/provenance changes, company and agent boundaries,
repository/thread checks, a newer queued head after a warm completed review,
changing company/issue/agent/comment bindings on a shared handle, and independent
transaction/savepoint visibility through rollback.

An initial sandbox run could not bind loopback. The next run exposed missing
macOS library aliases in the freshly unpacked embedded-Postgres dependency.
The fixture ran after restoring aliases to existing identical library bytes in
`node_modules`; no application source or package lock changed. The first short
warmup benchmark and the next long warmup benchmark overlapped another fixture
and are diagnostic only. The accepted numbers above come from the final
exclusive-window run. Setup failures are not counted as passing tests.

The first shared-consumer integration import and direct server typecheck lacked
built workspace SDK/Runner outputs. Building `@paperclipai/plugin-sdk` (including
its shared-package prerequisite) resolved the SDK import. An overly broad run of
the full external-chat integration file was interrupted to run only its affected
consumer test. That interrupted run is not a passing suite. Full repository
validation is tracked separately from the focused tests and benchmark.

Focused verification passed: `github-review-wait.test.ts` (16 tests), plus
`external-chat-wait.integration.test.ts -t 'reads small current external review waits without saved prompts'`
(four affected consumer cases; 269 unrelated cases skipped).

---

<a name="source-doc-performance-native-backup-publication"></a>

## Native backup publication benchmark

来源 `doc/performance/native-backup-publication.md`

<a name="source-doc-performance-native-backup-publication--native-backup-publication-benchmark"></a>

### Native backup publication benchmark

Retiring a native harness backup can involve many immutable directories and
small files. Cleanup repairs directory permissions before removing the retired
tree. Publication waits for cleanup, preserves the previous backup when lease
stamping fails, and emits its completion notification after cleanup succeeds.
Cleanup uses asynchronous filesystem operations so unrelated requests can
continue while it runs. Directory preparation is serial and does not follow
symlinks into live trees.

Run the focused correctness tests from an installed checkout:

```sh
pnpm --filter @paperclipai/server exec vitest run src/services/native-runtime/native-harness-backup-cleanup.test.ts src/services/native-runtime/native-harness-backup-publication.test.ts
```

Run the performance comparison from the repository root with the Node version
used by the target server. Use a quiet machine and an explicit baseline commit:

```sh
node server/scripts/benchmark-native-backup-publication.mjs \
  --baseline-ref 774ddc72713d6aa7cb516691c71f1fc23bcfa5ff \
  --output /tmp/native-backup-publication.json
```

The script compiles the real publication service and its dependencies for both
the baseline commit and the working tree. Each run uses a separate server
process. Fixture preparation occurs before measurement. The default fixture has
100 immutable directories with 100 small files in each of the `current` and
`previous` backups: 20,000 files to remove. Both backups also have a symlink to a
read-only live directory outside the retired trees. The new pending backup has
a distinct manifest. Every completed run checks the new manifest, complete
removal of retired and pending trees, and unchanged live contents and mode.

A separate process sends requests to a small loopback HTTP endpoint every five
milliseconds. Arrivals use a fixed clock and include overdue requests. The
report includes request completion and error counts, generator lateness, p95
and maximum foreground latency, requests served during publication, publication
wall time, process CPU time, and maximum event-loop delay. Three pairs alternate
baseline and treatment order. Change the fixture with `--pairs`, `--directories`,
`--files-per-directory`, or `--interval-ms`.

The result records Node/platform, baseline SHA, treatment HEAD and uncommitted
service diff. Compiled modules and source maps stay in the printed evidence
directory. Successful fixtures are removed; failed fixtures remain for diagnosis.

This is a service benchmark. The HTTP endpoint is a responsiveness probe, not
the assembled Paperclip API. The lease-stamp callback resolves without database
work. It does not prove a hosted latency or total-CPU improvement. Process CPU
during publication includes foreground requests that the synchronous baseline
cannot serve until cleanup completes. Async cleanup can consume more CPU while
keeping the event loop responsive. Qualify the affected run/checkpoint/recovery
journey and compare matched hosted windows before claiming deployed acceptance.
