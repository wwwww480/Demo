# Operations, release and diagnostics

- [Advisory PR review notifications](#source-doc-pr-merge-review-webhook)
- [Release Checklist](#source-doc-release-checklist)
- [Untrusted PR Review In Docker](#source-doc-untrusted-pr-review)
- [Chat milestone query performance](#source-doc-chat-milestone-query-performance)
- [CI timing in Honeycomb](#source-doc-ci-profiling)
- [CI workflows](#source-doc-ci-workflows)
- [Cloud Browser Product Analytics](#source-doc-cloud-browser-analytics)
- [Cloud membership synchronization](#source-doc-cloud-membership-sync-performance)
- [Retired Cloud UI snippet settings](#source-doc-cloud-ui-snippet)
- [Automatic database backups](#source-doc-database-backups)
- [Database client internals](#source-doc-database-client-internals)
- [Native remote continuity regression](#source-doc-testing-native-remote-continuity)

<a name="source-doc-pr-merge-review-webhook"></a>

## Advisory PR review notifications

来源 `doc/PR-MERGE-REVIEW-WEBHOOK.md`

<a name="source-doc-pr-merge-review-webhook--advisory-pr-review-notifications"></a>

### Advisory PR review notifications

The optional `PR merge review notification` workflow sends a private webhook
after a current, open, non-draft PR targeting `master` passes verification.
It does not approve or merge a PR. Webhook failures do not change PR CI results.

<a name="source-doc-pr-merge-review-webhook--private-configuration"></a>

#### Private configuration

Create a GitHub Actions environment named `pr-merge-review`. Restrict its
deployment branch policy to the `master` branch only, with no tag policy.
Keep these two values in **environment secrets**, not repository variables,
repository secrets, committed files, task comments, or workflow outputs:

- `PAPERCLIP_PR_REVIEW_WEBHOOK_URL`: a Paperclip routine webhook URL.
- `PAPERCLIP_PR_REVIEW_WEBHOOK_TOKEN`: its separate bearer signing secret.

Use a webhook trigger with `signingMode: bearer`. The routine should use
`always_enqueue` concurrency so separate PRs cannot be coalesced into one task.
Define required text variables `pr_url`, `pr_number`, `head_sha`, and `base_sha`.
The notifier sends only those identifiers. The receiving agent must treat them
as untrusted data and verify the repository, PR identity, and current revision.

Give the routine instructions to run `pr-merge-review` and publish its MERGE,
HOLD, or DO NOT MERGE recommendation on the routine execution's Paperclip task.
Require a fresh check of the head, base, reviews, required checks, and task gates.
Keep GitHub approval, merge, auto-merge, and public-comment actions disabled in
the instructions for this advisory phase. Configure the routine in Paperclip;
do not put instance-specific URLs or credentials in this repository.

<a name="source-doc-pr-merge-review-webhook--delivery-and-verification"></a>

#### Delivery and verification

The notification workflow runs trusted default-branch code. It never checks out
PR code or downloads PR artifacts or caches. It reacts to the repository's PR
workflow completions, external check completions, and legacy commit statuses.
When adding another PR verification workflow, add its name to `workflow_run`.

GitHub cannot filter `check_run` or `status` triggers, so the job condition
skips events that cannot complete a green state before a runner is allocated.
Only successful, skipped, or neutral PR workflow runs and non-Actions check runs,
and successful commit statuses, schedule the job. GitHub Actions check runs are
skipped because their workflow completions already arrive through `workflow_run`.
A job-level concurrency group keyed by the PR head SHA cancels older pending or
running notifiers, because the newest event sees the most complete PR state.
The group is on the job so skipped events cannot cancel a scheduled notifier.

The separate `PR review API access` workflow checks notifier changes using
the real read-only Actions token. It has no private environment or webhook
credentials and sends no webhook. Both workflows explicitly grant
`actions`, `checks`, `contents`, `pull-requests`, and `statuses` read access.
The GraphQL status rollup needs both check and commit-status permissions.

The notifier reads the current PR's status rollup and branch rules. Both
`ci / verify` and `ci / e2e`, plus any additional required checks, must succeed.
Other checks must succeed or finish as skipped or neutral. Optional skipped or
neutral checks permit an assessment; they do not prove successful verification.
For example, a neutral scanner can mean coverage is unavailable. The advisory
routine evaluates these evidence gaps and reviews before recommending merge.
Workflow names do not exclude checks. The notifier and CI profile exporter run
on the default branch, so their own checks do not belong to the PR revision.

Check names alone are not trusted. Both core aggregates must belong to the same
GitHub Actions suite and a successful run of the repository's actual
`.github/workflows/pr.yml`. Its run metadata must reference
`pr-trusted.yml@master`. The complete PR file list must prove that the caller
`pr.yml` was not changed or renamed. A missing or truncated list stops delivery.
PRs that change this caller need a manual advisory review until their caller
change reaches the trusted branch. Other workflow changes can still be reviewed.

A final refresh rejects head or base changes during evaluation. Paperclip's
idempotency receipt deduplicates events for the same PR, head, and base. A new
base can produce a new review. The routine must refresh again before its final
recommendation. Event delivery and host check visibility can race; notifications
are best effort, with no polling or delivery guarantee.

The HTTP request uses TLS, a bearer header, no redirects, and a 15 second timeout.
Logs contain fixed delivery states only. Request and response bodies, URLs,
tokens, and raw exceptions are never logged. Missing secrets skip delivery.

Run the focused regression checks with:

```sh
node --test .github/scripts/tests/notify-pr-merge-review.test.mjs
```

For setup verification, use Paperclip's webhook `setupPending` test mode before
activation. This verifies authentication and ingress without starting a review.
After the workflow is merged to `master`, inspect a real successful workflow
delivery and its linked routine task to prove end-to-end operation. A saved
configuration or a setup test alone does not prove that journey.

To pause reviews, pause the routine in Paperclip or disable its trigger. To stop
notifications, disable this workflow or remove the two environment secrets.
Rotate the trigger signing secret in Paperclip and replace the token environment
secret together. Keep the URL secret even though it has no embedded bearer token.

---

<a name="source-doc-release-checklist"></a>

## Release Checklist

来源 `doc/RELEASE-CHECKLIST.md`

<a name="source-doc-release-checklist--release-checklist"></a>

### Release Checklist

The release captain's checklist for every lane. The mechanics live in
[`RELEASING.md`](RELEASING.md); the user-facing channel guide is
[`CHANNELS.md`](WORKFLOWS.md#source-doc-channels).

<a name="source-doc-release-checklist--canary-automatic-every-master-push"></a>

#### Canary (automatic, every `master` push)

- [ ] the push's `Release` run is green (verify + publish)
- [ ] `npm view paperclipai@canary version` matches the expected canary
- [ ] Docker `:canary` updated (the same push's `Docker` run)
- [ ] a canary publish failure is a release-infra regression — fix it before
      trusting later promotions

<a name="source-doc-release-checklist--nightly-automatic-0900-utc"></a>

#### Nightly (automatic, 09:00 UTC)

- [ ] the scheduled run selected the newest green canary, or skipped with a
      job-summary reason (no new candidate / already shipped / red smoke)
- [ ] the release smoke suite passed against the exact candidate canary
      before anything published
- [ ] `npm view paperclipai@nightly version` shows the new `-nightly.N`
- [ ] `nightly/v*` tag pushed; `:nightly` image built
- [ ] on a tag-push rejection (workflows-permission error), follow the
      recovery commands in the job summary

To force a nightly: dispatch `release.yml` with `channel: nightly`
(optional exact canary in `source_version`; `dry_run` to preview).

<a name="source-doc-release-checklist--beta-manual-promotion"></a>

#### Beta (manual promotion)

Happy path:

- [ ] pick the nightly to promote (empty `source_version` selects the newest)
- [ ] dispatch `release.yml` with `channel: beta`
- [ ] approve the `npm-beta` environment gate
- [ ] `npm view paperclipai@beta version` shows the new `-beta.N`
- [ ] `beta/v*` tag pushed; `:beta` image built
- [ ] post-publish smoke (`smoke_beta`) is green
- [ ] `draft_stable_notes` pushed `release-notes/v<beta-version>`; open the
      notes PR from the job-summary link
- [ ] during the soak: edit the notes PR into release voice and merge it
      (the stable promotion reads `releases/beta/v<beta-version>.md` from
      `master`)

Fix path (cherry-picked candidate):

- [ ] cut `candidate/beta-<target>` from the chosen nightly's source commit
- [ ] cherry-pick only the required fixes; push the branch
- [ ] dispatch `channel: beta` with `candidate_branch`
- [ ] confirm the job summary records the cherry-picked commits and that
      full verification ran on the candidate head
- [ ] after shipping: reconcile the fixes to `master`, delete the branch

<a name="source-doc-release-checklist--stable-manual-promotion"></a>

#### Stable (manual promotion)

- [ ] pick the beta to promote; its source commit is `source_ref`
- [ ] the beta has soaked ≥ 3 days with no open beta-blocker issues
- [ ] the beta's notes PR (`releases/beta/v<beta-version>.md`) is merged on
      `master` — preflight fails, before the approval gate, without it
- [ ] dispatch `release.yml` with `channel: stable` (a dry run first shows
      the resolved version and soak state without publishing)
- [ ] approve the `npm-stable` environment gate
- [ ] `npm view paperclipai version` (dist-tag `latest`) shows the stable
- [ ] `vYYYY.MDD.P` tag pushed; GitHub Release created; `:latest` and the
      versioned Docker tags built
- [ ] if the soak gate was bypassed, `skip_soak_justification` carries a
      real written reason (it lands in the job summary)
- [ ] open and merge the canonicalization PR
      (`release-notes/v<version>-canonicalize`) so the notes land at
      `releases/vYYYY.MDD.P.md`

Fix path: `candidate/release-<target>` from the beta's source commit; the
soak gate will demand a justification because the exact bits were not
soaked — write one that stands on its own. A candidate branch carries its
own `releases/vYYYY.MDD.P.md` (preflight prefers source-tree notes), so
author the notes as a commit on the candidate.

<a name="source-doc-release-checklist--after-any-incomplete-run"></a>

#### After any incomplete run

The failure playbooks in [`RELEASING.md`](RELEASING.md) cover: red canary,
skipped or failed nightly, a beta that looks bad during soak, partial
stable releases, broken `latest`, and rejected tag pushes. Every publish
job's summary names what completed and what remains.

---

<a name="source-doc-untrusted-pr-review"></a>

## Untrusted PR Review In Docker

来源 `doc/UNTRUSTED-PR-REVIEW.md`

<a name="source-doc-untrusted-pr-review--untrusted-pr-review-in-docker"></a>

### Untrusted PR Review In Docker

Use this workflow when you want Codex or Claude to inspect a pull request that you do not want touching your host machine directly.

This is intentionally separate from the normal Paperclip dev image.

<a name="source-doc-untrusted-pr-review--what-this-container-isolates"></a>

#### What this container isolates

- `codex` auth/session state in a Docker volume, not your host `~/.codex`
- `claude` auth/session state in a Docker volume, not your host `~/.claude`
- `gh` auth state in the same container-local home volume
- review clones, worktrees, dependency installs, and local databases in a writable scratch volume under `/work`

By default this workflow does **not** mount your host repo checkout, your host home directory, or your SSH agent.

<a name="source-doc-untrusted-pr-review--files"></a>

#### Files

- `docker/untrusted-review/Dockerfile`
- `docker/docker-compose.untrusted-review.yml`
- `review-checkout-pr` inside the container

<a name="source-doc-untrusted-pr-review--build-and-start-a-shell"></a>

#### Build and start a shell

```sh
docker compose -f docker/docker-compose.untrusted-review.yml build
docker compose -f docker/docker-compose.untrusted-review.yml run --rm --service-ports review
```

That opens an interactive shell in the review container with:

- Node + Corepack/pnpm
- `codex`
- `claude`
- `gh`
- `git`, `rg`, `fd`, `jq`

<a name="source-doc-untrusted-pr-review--first-time-login-inside-the-container"></a>

#### First-time login inside the container

Run these once. The resulting login state persists in the `review-home` Docker volume.

```sh
gh auth login
codex login
claude login
```

If you prefer API-key auth instead of CLI login, pass keys through Compose env:

```sh
OPENAI_API_KEY=... ANTHROPIC_API_KEY=... docker compose -f docker/docker-compose.untrusted-review.yml run --rm review
```

<a name="source-doc-untrusted-pr-review--check-out-a-pr-safely"></a>

#### Check out a PR safely

Inside the container:

```sh
review-checkout-pr paperclipai/paperclip 432
cd /work/checkouts/paperclipai-paperclip/pr-432
```

What this does:

1. Creates or reuses a repo clone under `/work/repos/...`
2. Fetches `pull/<pr>/head` from GitHub
3. Creates a detached git worktree under `/work/checkouts/...`

The checkout lives entirely inside the container volume.

<a name="source-doc-untrusted-pr-review--ask-codex-or-claude-to-review-it"></a>

#### Ask Codex or Claude to review it

Inside the PR checkout:

```sh
codex
```

Then give it a prompt like:

```text
Review this PR as hostile input. Focus on security issues, data exfiltration paths, sandbox escapes, dangerous install/runtime scripts, auth changes, and subtle behavioral regressions. Do not modify files. Produce findings ordered by severity with file references.
```

Or with Claude:

```sh
claude
```

<a name="source-doc-untrusted-pr-review--preview-the-paperclip-app-from-the-pr"></a>

#### Preview the Paperclip app from the PR

Only do this when you intentionally want to execute the PR's code inside the container.

Inside the PR checkout:

```sh
pnpm install
HOST=0.0.0.0 pnpm dev
```

Open from the host:

- `http://localhost:3100`

The Compose file also exposes Vite's default port:

- `http://localhost:5173`

Notes:

- `pnpm install` can run untrusted lifecycle scripts from the PR. That is why this happens inside the isolated container instead of on your host.
- If you only want static inspection, do not run install/dev commands.
- Paperclip's embedded PostgreSQL and local storage stay inside the container home volume via `PAPERCLIP_HOME=/home/reviewer/.paperclip-review`.

<a name="source-doc-untrusted-pr-review--reset-state"></a>

#### Reset state

Remove the review container volumes when you want a clean environment:

```sh
docker compose -f docker/docker-compose.untrusted-review.yml down -v
```

That deletes:

- Codex/Claude/GitHub login state stored in `review-home`
- cloned repos, worktrees, installs, and scratch data stored in `review-work`

<a name="source-doc-untrusted-pr-review--security-limits"></a>

#### Security limits

This is a useful isolation boundary, but it is still Docker, not a full VM.

- A reviewed PR can still access the container's network unless you disable it.
- Any secrets you pass into the container are available to code you execute inside it.
- Do not mount your host repo, host home, `.ssh`, or Docker socket unless you are intentionally weakening the boundary.
- If you need a stronger boundary than this, use a disposable VM instead of Docker.

---

<a name="source-doc-chat-milestone-query-performance"></a>

## Chat milestone query performance

来源 `doc/chat-milestone-query-performance.md`

<a name="source-doc-chat-milestone-query-performance--chat-milestone-query-performance"></a>

### Chat milestone query performance

The milestone selector first materializes runs that match an active or waiting
conversation in the same company. It then applies the existing publication
origin, continuation, status and final-answer checks. This prevents PostgreSQL
from evaluating expensive JSON lineage predicates across unrelated
run/conversation pairs.

The change preserves `boundRunIssueIdSql()` and all publication authorization,
idempotency, ordering and pagination logic. It adds no migration or index. The
one-second recovery cadence, startup reconciliation, commit signals, shutdown
and native progress selector are unchanged. The separate lifecycle scheduling
work in [PR #17606](https://github.com/paperclipai/paperclip/pull/17606) is outside
this change.

<a name="source-doc-chat-milestone-query-performance--reproduce-the-measurements"></a>

#### Reproduce the measurements

Run from the repository root with Docker available:

```sh
pnpm --filter @paperclipai/server exec tsx ../scripts/benchmark-chat-milestones.ts --baseline-ref=db70c5acd92f50fa37fb4f0dea3da0e7685089a2 --docker-postgres=17 --report=/tmp/chat-milestones-report.json
pnpm --filter @paperclipai/server exec tsx ../scripts/benchmark-chat-milestones.ts --baseline-ref=db70c5acd92f50fa37fb4f0dea3da0e7685089a2 --docker-postgres=17 --dense-chat --report=/tmp/chat-milestones-dense-report.json
pnpm --filter @paperclipai/server exec tsx ../scripts/benchmark-chat-milestones.ts --baseline-ref=db70c5acd92f50fa37fb4f0dea3da0e7685089a2 --docker-postgres=17 --cursor-window --report=/tmp/chat-milestones-large-window-report.json
```

Without `--docker-postgres=17`, the harness uses disposable embedded PostgreSQL.
Neither mode uses an existing application database. The Docker mode starts a
container on an ephemeral localhost port, applies the repository migrations and
removes the container after the run.

The harness imports the baseline service from the pinned commit and captures
the complete SQL and parameters generated by both real service implementations.
It stops before publication writes. The report includes full positional result
equality, all samples, plans, database version/settings, source hashes and the
treatment diff. A detached, uncommitted treatment is identified by its file
hashes and diff in addition to its HEAD.

<a name="source-doc-chat-milestone-query-performance--local-results"></a>

#### Local results

Measured on PostgreSQL 17.11 with 128 MB shared buffers and 4 MB work memory.
The synthetic fixture contains 2,615 runs, 55 conversation issues and contexts
containing a base64 string made from 144 KiB of pseudorandom bytes, approximately
192 KiB of text. Each query has two warmup passes and five measured passes;
baseline and treatment order alternates. These are local SQL measurements,
excluding provider delivery and application processing.

| Fixture and query | Baseline median, range | Treatment median, range | Complete ordered rows |
| --- | --- | --- | --- |
| Selective bindings: milestones | 1,496 ms, 1,483–1,716 | 131 ms, 125.59–135.85 | 60 equal |
| Selective bindings: native progress control | 17.15 ms, 16.35–18.38 | 17.43 ms, 16.77–19.78 | 41 equal |
| Dense bindings: milestones | 737 ms, 629–1,291 | 809 ms, 463–1,288 | 200 equal |
| Dense bindings: native progress control | 23.93 ms, 22.72–25.47 | 24.33 ms, 20.33–29.37 | 41 equal |

The selective fixture improved by **11.42×**. Its original merge join discarded
60,962 run/conversation pairs through a complex lineage filter. The treatment
materialized 101 matching runs first and discarded no pairs through that join
filter. Shared-hit blocks fell from 3,276,955 to 64,903. Neither plan spilled to
temporary files.

The dense control binds about 2,500 formerly unrelated history rows to active
conversations through the first-class issue column, preserving existing native
progress receipts. It materializes 1,768 runs. Its treatment median was about
10% slower, with heavily overlapping sample ranges. A subsequent standalone
EXPLAIN also varied substantially. **Dense performance is inconclusive, with
possible materialization overhead; it does not establish a speedup.** Both
native progress controls are neutral.

The gain depends on binding selectivity and the database plan. These
measurements do not establish a universal speedup, improved request latency or
deployed database cost. Compare fresh production query-statistics windows after
any separately authorized rollout.

<a name="source-doc-chat-milestone-query-performance--large-window-cursor-control"></a>

#### Large-window cursor control

The `--cursor-window` control uses the same service implementation with 12,215
runs, including 12,000 recent native runs with first-class task bindings and
approximately 8 KiB encoded contexts. It requests a limit of one; the service's
minimum candidate page size is 25. The fixture adds a second conversation for
the same task so both late nonempty pages must preserve the other conversation
on the cursor's own run.

Every statement is captured from `enqueueChatRunMilestones`, including its
actual second-page cursor. Capture advances the real keyset loop with a
non-publishable placeholder page and stops before any publication write. The
finished cursor comes from the last actual candidate on the short final page.
All statements then run against the real PostgreSQL fixture, with two warmups
and five alternating measurements.

| Service page | Baseline median, range | Treatment median, range | Complete ordered rows |
| --- | --- | --- | --- |
| First page | 762.65 ms, 678.43–807.93 | 800.63 ms, 597.38–838.01 | 25 equal |
| Cursor at 90% of history | 234.84 ms, 226.42–241.19 | 54.36 ms, 53.39–63.62 | 25 equal |
| Cursor at 99.99% of history | 352.10 ms, 321.27–377.10 | 12.88 ms, 12.13–29.92 | 7 equal |
| Cursor after the final candidate | 340.00 ms, 324.40–381.30 | 58.58 ms, 56.55–78.92 | 0 equal |

The first page is neutral/inconclusive; its sample ranges overlap. Later pages
improved by 4.32×, 27.33× and 5.80× respectively. The unchanged native progress
control was neutral at 22.79 versus 22.72 ms, with 25 equal rows.

The treatment still materializes 12,101 matching runs before its outer cursor
filter. The materialization node took 4.6–10.0 ms in these plans, and no measured
page spilled temporary data. These observations do not measure peak memory or
prove how every JSON value is stored or decompressed. They do show that this
bounded, native-heavy fixture did not reproduce the feared large-window cursor
regression. No identity-only rewrite or additional cursor predicate was needed
for this change. The dense and first-page performance limits remain disclosed.

<a name="source-doc-chat-milestone-query-performance--correctness-and-blast-radius"></a>

#### Correctness and blast radius

The safety condition is that the new prefilter repeats a predicate already
required by the existing conversation join. It uses the same company,
conversation-state and native/legacy binding expression within the same SQL
statement. All authoritative checks still run afterward.

The selective benchmark compares every returned column in exact order and
checks 15 explicit historical binding cases. These include whitespace trimming,
task-ID fallback, numeric/object/array JSON values, uppercase and malformed
identifiers, native and first-class issue precedence, cross-company values and
null/scalar/array contexts. Dense results compare the complete first 200 ordered
rows; they do not claim that all history fits on that page.

Migration 0313's insert trigger normally normalizes recognized JSON identifiers
into the first-class issue binding. The fixture disables that trigger only
while inserting historical row shapes in its disposable database and restores
it in `finally`. Runtime triggers are unchanged.

Run the dedicated regression and existing coordination suites:

```sh
pnpm --filter @paperclipai/server exec vitest run src/__tests__/chat-run-milestone-candidates.test.ts src/services/chat-publication-reconciliation.test.ts src/__tests__/app-private-hostname-gate.test.ts
```

These three suites passed **27 tests** during validation, with a disposable
PostgreSQL 17 constructor override for the database test.

The service integration checks cover bounded draining past rejected
candidates, exact continuation origins, private summaries, explicit final-answer
precedence, idempotent lifecycle updates, ownership-attention messages and native
progress reauthorization after a question, final answer or revoked reach wins.
The relevant cases live in `server/src/__tests__/chat-channels.integration.test.ts`.
These checks prove service behavior using synthetic provider runtimes; they do
not prove live provider delivery or deployed sleep/wake behavior.

The following selection passed **37 tests** with disposable PostgreSQL 17;
1,529 unrelated cases were skipped:

```sh
pnpm --filter @paperclipai/server exec vitest run src/__tests__/chat-channels.integration.test.ts \
  -t "drains bounded Slack chat-origin milestones|coalesces one Slack run's lifecycle|edits a Slack working reply|publishes a Telegram failure for an exact confirmation continuation|replaces working with one safe ownership-attention|does not let a late|keeps an internal Telegram run summary private|publishes only a resolver-selected Telegram reply|settles an interrupted native run once|preserves an interrupted run's selected final|skips a locked native progress|reauthorizes skipped native progress|coalesces closed native progress|publishes native progress with a typed issue binding|enforces the native progress cadence|does not replay stale native progress|keeps native progress behind question|reuses a pre-run FIFO notice|link-only interaction continuation|successful GitHub link-question continuation|publishes a closed-choice question, settles its Slack card"
```

---

<a name="source-doc-ci-profiling"></a>

## CI timing in Honeycomb

来源 `doc/ci-profiling.md`

<a name="source-doc-ci-profiling--ci-timing-in-honeycomb"></a>

### CI timing in Honeycomb

CI CODEOWNER PRs send their CI timing to Honeycomb in two ways:

| | Sampled (always on) | `profile-ci` label |
| --- | --- | --- |
| Which runs | One `PR` run in ten, by run number | Every run while the label is on |
| CI scope | Whatever the PR normally runs | All lanes of the main PR suite |
| Trace detail | Workflow, jobs, steps, outside checks | The same, plus test files and tests |
| Sample rate on spans | 10 | 1 |

Both are exported by the **CI profile** workflow after the `PR` run finishes,
to the `paperclip-ci` dataset. Outside contributors' PRs are never exported.

<a name="source-doc-ci-profiling--sampled-runs"></a>

#### Sampled runs

A `PR` run is sampled when its run number ends in 0. Sampling keeps or drops a
whole run: a sampled trace has every job and step. Each span carries a sample
rate of 10, so Honeycomb's counts and sums scale back to all runs, and duration
percentiles need no correction. `ci.profile_source` is `sampled`, and
`ci.pr_number` identifies the PR. Sampled runs change nothing in the PR jobs
and write no timing artifacts; job and step times come from the GitHub API.

A particular PR's run is in Honeycomb only if it was sampled. To inspect one
PR, add the label.

<a name="source-doc-ci-profiling--outside-checks-and-total-time"></a>

#### Outside checks and total time

Every trace also has one span for each check on the PR's head commit that is
not a job of the `PR` workflow:

- `ci.kind=external_check`: reviews and scans from other apps, such as
  Greptile, and commit statuses (`ci.check_app=commit-status`).
- `ci.kind=workflow_check`: other workflows the PR started, one span each.

The root span has two totals. `ci.workflow_ms` is the `PR` workflow, from run
creation to its last job. `ci.all_checks_ms` runs from the same start to the
last check of any kind, and `ci.last_to_finish` names it. `ci.slowest_check`
and `ci.slowest_check_ms` name the longest outside check.

If an outside app's check is still running when the `PR` workflow finishes,
the exporter waits up to 15 minutes for it. It does not wait for other
workflows. Checks still running at export have no span; they are counted in
`ci.pending_check_count` and listed in `ci.pending_checks`, and
`ci.all_checks_ms` excludes them. Checks that started more than a minute
before the run, such as those from a push before a later label event, are
counted in `ci.earlier_check_count` and left out. Reruns carry no outside
checks. A workflow's completion time is its last update in GitHub.

<a name="source-doc-ci-profiling--profile-the-complete-pr-suite"></a>

#### Profile the complete PR suite

Add the `profile-ci` label to a PR authored by a CI CODEOWNER. Adding the label starts a fresh `PR` workflow
run. Further pushes while the label remains also run with profiling enabled.
The run is named **CI profile · PR #number**. It runs all lanes of the main PR
suite, including middle-of-stack and release-notes-only PRs that normally skip
most lanes.

After the run finishes, open its Summary and follow **Open the Honeycomb
waterfall**. The separate **CI profile** workflow exports the trace after all
jobs finish. Its summary has the exact time range, job/span counts, and coverage
warnings. Keep the label on the PR and its head unchanged until export finishes.
Remove the label to stop profiling subsequent pushes. To profile the same
revision again, remove and re-add the label or rerun all jobs.

The PR author, original workflow actor, and rerun actor must all be individual
users in the trusted `master` branch's `.github/**` CODEOWNERS rule. GitHub user
IDs are resolved from that rule; PR edits to CODEOWNERS cannot grant access.
A label on an outside contributor's PR does not enable profiling, even when a
maintainer applies it. The PR still runs normal CI and needs no Honeycomb
access. Failed identity lookups disable profiling.

Ordinary PRs do not write timing artifacts. The exporter job is skipped for
ordinary run names unless the run is sampled. Adding another label does not run
the CI matrix.

Profiling preserves the existing trusted AWS runner routing. Eligible PR jobs
use `paperclip-public-pr-x64`. The synchronized maintainer admission roster
places the metadata gate on the reserved `paperclip-ci-routing-x64` AWS fleet.
The gate checks current CI CODEOWNERS before authorizing any PR code on AWS;
PR edits cannot grant access. A stale roster can allocate only the bounded
metadata gate. Normal base-branch advancement does not change an authorized
run's placement. See [Trusted PR Workflow](#source-doc-ci-workflows--trusted-pr-workflow)
for the admission settings and immutable merge validation.
The existing fail-closed GitHub-hosted fallback still applies if AWS routing
cannot be authorized. The separate post-run Honeycomb exporter also uses
`ubuntu-latest`; it is outside the measured PR suite.

<a name="source-doc-ci-profiling--read-the-waterfall"></a>

#### Read the waterfall

The workflow root measures elapsed time from run creation to the last job's
completion. For reruns, it starts at that attempt's `run_started_at` instead of
the original creation time. Every job is a child on the same wall clock, with
its steps and available test details beneath it. Labelled runs use a sample
rate of one. There is no sampling within the selected attempt. For a compact Gantt view,
open a job row's menu and choose **Collapse spans at this depth**. Expand an
individual job to inspect its steps and test files.

The expandable hierarchy is **workflow → job → step → test filename → tests**.
Vitest, Playwright, and Node file rows use repository-relative filenames, also
available in `test.file`. Separate files retain their own children even when
individual test names repeat across files.
Honeycomb shows only the 32,000 spans closest to the root in a very large trace.
All file rows are near the root, but the chart can omit some individual test
rows. Use **View events** to query all recorded test spans. Test names are
limited to 256 characters in the trace; file paths remain intact.

- Compare the jobs that finish last (`ci.finishes_last`) with other overlapping
  work. A long job that finishes early is not necessarily delaying CI.
- Expand setup, dependency installation, cache restore, Rust compilation, builds,
  and tests to find repeated or slow work.
- `ci.execution_ms` measures a job's execution. `ci.start_offset_ms` shows when
  it started relative to the whole run. Do not add parallel job durations to
  calculate elapsed time.
- Waiting spans cover job creation to runner start. Dependency waits can occur
  before GitHub creates a job, so they appear as gaps from the workflow start.
  GitHub does not expose a separate ready timestamp; do not interpret every gap
  as runner queue time or claim this is a computed dependency critical path.

GitHub job/step timestamps have second precision. Vitest and Playwright record
test timestamps at the runner. Node's test reporter records completion receipt
time and duration (`test.clock=reporter-receipt`); buffered IPC delivery can shift
those small test spans. Vitest file spans include its test/hook execution and
carry collection/setup durations as fields. Playwright file spans cover the
first through last test attempt in that file. Rust and standalone script checks
retain their full job/step timings; stable libtest does not expose per-test wall
timestamps. The trace is CI timing data, not application tracing.

Scope includes all main PR lanes: policy, typecheck/release registry, general and
serialized tests, Runner checks, Docker context checks, build, canary dry run,
browser E2E, and aggregate checks. Separate Storybook, image, deployment, release,
and live-provider eval workflows are outside this trace.

<a name="source-doc-ci-profiling--failure-coverage-and-reruns"></a>

#### Failure, coverage, and reruns

The exporter uses GitHub's attempt-specific job API and paginates jobs and
artifacts. It includes failed and cancelled jobs and uploads available test
timings with `always()`. A force-cancelled or failed setup job may leave no
artifact. Coverage warnings and `ci.profile_complete=false` make missing
artifacts, interrupted reporters, rejected data, and absent test details visible.
Test launchers write an expected-invocation record before starting each Vitest,
Playwright, or Node process. Each reporter must write matching start/end records,
so a missing reporter cannot hide behind another successful invocation in the
same job. Direct package scripts can start a reporter without the launcher;
their start/end pair proves collection. Compare `ci.expected_invocations` with
`ci.reported_invocations`.
Failed or cancelled workflows are conservatively incomplete because a failed
command can prevent later tests or steps from running.

Each attempt gets a different trace ID. Rerunning failed jobs alone produces an
attempt trace for those jobs; it does not replay completed jobs. Reruns are marked
`ci.partial_rerun=true` conservatively. Use a fresh label-triggered run for an
unambiguous full-suite baseline. GitHub may carry earlier successful jobs into
the new attempt's job inventory. Jobs completed before the new attempt started
are excluded and counted in `ci.carried_job_count`.

The exporter sends bounded batches with pauses and retries only events that
Honeycomb rejects temporarily. If export still fails, inspect **CI profile**
before rerunning it. A partial HTTP export may already have sent some spans;
reruns use the same IDs but the Events API does not promise deduplication. Timing artifacts
remain available for 14 days. Invalid/oversized artifacts stop export instead of
silently truncating the suite. No logs, environment dumps, error messages, stack
traces, or credentials are included in the exported field allowlist.

<a name="source-doc-ci-profiling--operator-setup-and-activation"></a>

#### Operator setup and activation

Use the existing Honeycomb `paperclip` team, `test` environment, and a separate
service dataset named `paperclip-ci`. Create GitHub environment `ci-profiling` with **Selected branches and tags**:
allow only the branch `master`, with no PR-ref or tag patterns. Store environment
secret `HONEYCOMB_CI_API_KEY` with a dedicated ingest-only key for the Honeycomb
`test` environment. Do not create a repository- or organization-level secret of
that name: the environment restriction prevents in-repository PR workflows from
requesting the key. Tests still execute the PR branch; only the separate exporter
runs from `master`. It needs event
ingest permission; dataset creation permission is needed only if the dataset
has not been created yet. Do not store the environment configuration key in CI.
Create the repository label `profile-ci` if it does not exist.

`ci-profile.yml` runs from the trusted default-branch revision. It checks out only
the exporter, installs no dependencies, and parses PR artifacts as bounded JSON
without extracting or executing their contents. The PR jobs never receive the
Honeycomb key. The exporter independently verifies CI CODEOWNER identities,
the repository, the exact tested PR revision and, for labelled runs, the
current label before reading artifacts or sending data.

The export job's condition is a first filter, evaluated before a runner starts
or the environment is entered. It requires the main `PR` workflow on a branch
of this repository, an actor and rerun actor on the `AWS_CI_ROUTING_USER_IDS`
maintainer roster that CI routing uses, and a labelled or sampled run. A fork
PR, or a run started or rerun by anyone off the roster, skips the job. The
roster only filters: the CODEOWNERS check in the exporter decides. If the
roster variable is empty, nothing is exported. Its credential is sent only in an HTTPS header to
`api.honeycomb.io`; redirects are rejected. Exported fields are allowlisted.
`CODEOWNERS` also covers `scripts/ci-profile/**`, so changes to the privileged
exporter require infrastructure-owner review.

The new trusted workflow and routing definitions must merge to master before
the label-triggered journey is active. A PR uses `pr-trusted.yml@master` and
`ci-routing.yml@master`; do not change those trust references just to test this
feature before merge.

<a name="source-doc-ci-profiling--local-qualification"></a>

#### Local qualification

```sh
node --test .github/scripts/tests/ci-profile.test.mjs .github/scripts/tests/ci-routing.test.mjs
node --test scripts/ci-profile/reporters.test.mjs
actionlint .github/workflows/{pr,pr-trusted,ci-routing,ci-profile}.yml
node scripts/ci-profile/export.mjs --run-id=RUN_ID --attempt=1 --historical --dry-run --output=/tmp/ci-trace.json
```

`--historical` is local-only and permits a deliberate export of an existing
unlabeled run. It has complete GitHub job/step timing but cannot reconstruct
test details that were never recorded. Omit `--dry-run` and supply
`HONEYCOMB_CI_API_KEY` to send the selected baseline to Honeycomb. It is labeled
as historical/incomplete test coverage; it is not proof of the label-triggered
workflow.

References: [Honeycomb trace fields](https://docs.honeycomb.io/get-started/best-practices/organizing-data/),
[Events API](https://docs.honeycomb.io/api/events/create-events),
[large trace display limit](https://docs.honeycomb.io/troubleshoot/common-issues/data-in-honeycomb/#your-very-large-trace-displays-only-32000-spans),
[GitHub workflow_run](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflow_run).

<a name="source-doc-ci-profiling--qualify-reductions-in-ci-work"></a>

#### Qualify reductions in CI work

For changes to the stable test launcher, dependency setup, or the large Git and
readiness fixtures, `profile-ci` also runs **CI work benchmark**. It uses one
GitHub-hosted runner without secrets or AWS access. It compares the unchanged
PR base and candidate sequentially. It records complete command times, test
inventories, revisions, and failure logs in the `ci-work-benchmark` artifact.
The complete general-server shard must retain the same cases. The fixture comparison retains
the database contract and splits large Git scanning from bounded staging.
These command timings exclude queue time and setup; use the full Honeycomb
waterfall to assess the complete CI critical path.

The benchmark also exercises cold dependency setup and a real materialized
cache restore after removing the installed directories. Its two qualification
entries are scoped to the PR merge ref and a separate checkout path. They cannot
populate master's caches. Normal PR lanes restore only; the exact canonical
master push in release verification is the normal cache writer.

Materialized dependency keys include every tracked package manifest, lockfile,
workspace configuration, patches, repository scripts, Node version/ABI, platform,
architecture, libc, pnpm version, store location, and physical checkout path.
There are no prefix restores. An input change takes the normal install path.
A stale lockfile uses the existing resolution fallback but cannot publish an
entry. An additional workspace install/prepare hook disables materialized reuse
until its inputs are modeled. Shared/SDK build outputs have a separate key that also includes both
packages' source/configuration and the build verifier. The existing verifier
checks source and output fingerprints and rebuilds incomplete or changed output.
Tests and their results are never cached or omitted by this mechanism.

Serialized shards share one Vitest controller with `forks`, `isolate`, one
worker, and file parallelism disabled. Each file gets a separate process and
test home/configuration. The isolation regression runs files in both orders and
checks process IDs, environment, globals, fake timers, and filesystem state.

The readiness regression uses a real one-second PostgreSQL idle timeout and
verifies that the backend connection changes while the parent write can commit.
Its configured readiness window stays long. The Git regression keeps all four
filename lanes above 32 MiB, while the staging case transfers and deletes 4,000
files whose filename list exceeds 2 MiB. It still checks every staged file,
unusual names, snapshot ownership, cleanup, and bounded command lengths.

The Linux public-install check serves metadata read from the actual packed
archives through a temporary loopback registry inside its download container.
This avoids npm's file-spec manifest extraction of every archive before the
real install. npm still verifies each archive's SHA-512 and installs the same
packed bytes into an empty consumer. Other dependency metadata redirects to
the public npm registry; public tarball URLs remain unchanged. The temporary
registry closes before the existing offline lifecycle rebuild and runtime
probes. No lifecycle, network-isolation, lock-preservation or provider checks
are skipped. Native ARM and Mac qualification keep their existing file installs.

The Linux verifier also shares `PAPERCLIP_PUBLIC_INSTALL_NPM_CACHE` with the
producer installs that prepare bundled dependencies. These run after the existing
cache warm-up and reuse its downloaded archives instead of populating a second
host cache. Each producer still installs into a separate empty directory, applies
the release patches, and packs fresh output. npm resolution and integrity checks
remain enabled; cache misses download normally. Without an explicit shared cache,
producer installs keep their normal npm cache configuration.

After the offline lifecycle finishes, Pi setup runs in its own download sandbox
while the independent Codex/Grok probes run offline. Pi admission still waits
for successful setup and an unchanged consumer lock. The setup container has a
unique verifier-owned name and is removed on early failure as well as completion.
`pi_setup_prefetch_ms` measures setup wall time; `pi_setup_wait_ms` measures only
the remaining wait after the other probes. These overlapping durations must not
be added when interpreting total verification time.

---

<a name="source-doc-ci-workflows"></a>

## CI workflows

来源 `doc/ci-workflows.md`

<a name="source-doc-ci-workflows--ci-workflows"></a>

### CI workflows

How pull-request CI is routed and trusted, who owns the lockfiles, and how the typecheck and retry lanes work.

<a name="source-doc-ci-workflows--application-runtime-and-final-merge-verification"></a>

#### Application runtime and final merge verification

`.nvmrc` pins the exact application Node patch. PR tests, release verification,
image workflows, and the application Docker base use that version. The Docker
base also pins the official multi-platform image digest. `pnpm check:node-version`
rejects a floating CI version, a Docker mismatch, and changes to the separate
Runner artifact toolchain. Metadata-only workflows can still use Node 24.
The policy runs before dependency installation. Keep runtime setup in explicit
block jobs and steps; aliases and flow-style setup steps fail the bootstrap check.
The compiled Runner producer and its packaged interpreter retain their own
reviewed pins; they are not the application runtime.

Update the application runtime through a PR that changes `.nvmrc` and the Docker
base tag and digest together. `ci-release-qualification.yml` tests changes to
this contract before they enter master. It runs the candidate runtime, routing,
task-planning, and merge-queue contract suites on GitHub-hosted runners with
read-only tokens before merge.

`merge-queue-checks.yml` delegates its `ci` job to
`paperclipai/paperclip/.github/workflows/pr-trusted.yml@master`, reporting the
required `ci / verify` and `ci / e2e` checks while preventing queued changes
from weakening the gate that judges them. Because `pr-trusted.yml@refs/heads/master`
and `ci-routing.yml@refs/heads/master` are authorized in the `paperclip-public-pr`
and `paperclip-ci-routing` AWS runner groups, validated `master` merge-group runs
execute on the 8-vCPU RunsOn fleet instead of saturating the shared GitHub-hosted
runner pool. `ci-routing.yml` validates the canonical repository, `checks_requested`
action, live `refs/heads/gh-readonly-queue/master/pr-*` ref and SHA, ancestry
from `master` (including speculative predecessors), and live workflow-run identity
before granting AWS placement, falling back to `ubuntu-latest` if any check fails.

For `merge_group` runs, `ci-routing.yml` walks first-parent `master` history
through `scripts/ci/merge-queue-health.mjs` to locate the latest commit with a
passing `Cloud source verified v1` receipt (without blocking 15 minutes on an
in-progress or deferred `Cloud readiness` run), fetches that verified `master`
anchor and `head_sha` into a bare repository, and computes the complete
cumulative multi-PR tree diff (`queueDiff`) covering every unverified commit on
`master` plus the queued batch with no 300-file API cap. If no recent `master`
ancestor has a completed receipt yet, `ci-routing.yml` falls back to an empty
task plan so 100% of suites run; if any `master` commit after the latest
verified ancestor failed `Cloud readiness`, `policy` in `pr-trusted.yml`
executes protected `origin/master` admission code (`--verify-master-anchor`)
and fails closed immediately so queue runs never skip a failing suite on
`master`. It selects affected build, test, and E2E suites with `ci-plan.mjs`,
restores `master`'s incremental TypeScript, materialized dependency, prebuilt UI,
and Runner release-crate caches read-only, and checks cross-PR migration
ordering against `origin/master` in `policy`. `scripts/ci/merge-queue-health.mjs`
likewise accepts speculative candidates stacked on unmerged predecessors
(`master -> base_sha -> head_sha`) as well as candidates whose predecessors
already merged, while rejecting any diverged `master`. `pr-trusted.yml` isolates
`merge_group` concurrency per queue ref so parallel speculative groups do not
cancel each other. `Merge queue checks` shares `PR`'s single default Vitest
contention retry (surfaced by `scripts/ci/retry-reporter.mjs`), while post-merge
`Cloud readiness` and `Release Verify` keep zero retries and full exact-source
coverage on `master` before npm canary or Docker image publication. When an AWS
Spot worker is reclaimed mid-run during `Merge queue checks` and every failed
job ended from runner loss, `ci-runner-loss-rerun.yml` automatically re-enables
squash auto-merge for the evicted PR's unchanged head commit (capped at two
automatic re-enqueues per head commit) so Spot reclamations do not require
manual re-queuing. When
`CORE_RELEASE_AWS_ENABLED=true`, `docker-merge-group.yml` skips hosted prebuilds
because `docker.yml` builds directly on the dedicated 32-vCPU AWS image builders
without waiting for queue artifacts.

`merge-queue-maintenance.yml` runs protected master code after queue workflow
events, master pushes, ref deletion, and every five minutes. It cancels only
canonical queue runs whose refs are absent or point to another SHA. It rechecks
the run attempt and ref before cancelling, preserves live speculative refs,
and leaves newly created refs two minutes to become visible. A global queue
concurrency group must not replace this cleanup: it would cancel valid parallel
candidates. Maintenance also admits deferred source verification of current
master while live queue refs exist. Failed source checks are never automatically
rerun by this admission path.

The separate `Core source verification` check reports actual source evidence.
A successful `Cloud source verified v1` receipt on the latest canonical attempt
reports success. Admission-only completion reports **neutral / deferred**;
unfinished verification stays pending, and failed verification reports failure.
API errors fail the monitor job rather than publishing a healthy status. This
check is observational and does not replace release consumers' receipt checks.

<a name="source-doc-ci-workflows--enable-and-tune-the-merge-queue"></a>

##### Enable and tune the merge queue

Workflow support alone does not require a merge queue. A repository administrator
configures the merge-queue rule on the default branch after these workflows are
on master.

1. Save the existing default-branch ruleset JSON outside the checkout. Keep its
   required checks (`ci / verify`, `ci / e2e`), PR review rules, and empty
   routine bypass list. Configure the `merge_queue` rule with `HEADGREEN`,
   `SQUASH`, minimum merge group size `1`, zero minimum-group wait, maximum
   merge group size `8` (`max_entries_to_merge: 8` so bursts of ready PRs merge
   in one combined batch), build concurrency `4` (`max_entries_to_build: 4` once
   AWS routing is active on `master`; keep `1` if `AWS_CI_ENABLED` is disabled so
   hosted runners are not saturated), and a 120-minute status-check timeout.
   These field names are defined in the
   [GitHub rules API](https://docs.github.com/en/rest/repos/rules#update-a-repository-ruleset).
2. Read the saved and proposed rulesets side by side before applying the change.
   Read the live ruleset again afterward and confirm that only the intended
   queue fields changed. Keep the saved JSON for rollback; removing only the
   queue rule restores direct PR merging without changing checks or review
   requirements. Keep strict up-to-date checks disabled.
3. Queue a reviewed PR and confirm that `Merge queue checks` routes through
   `pr-trusted.yml@master` on its `gh-readonly-queue/master/` commit and reports
   `ci / verify` and `ci / e2e`.

If a defect reaches `master` and `Core source verification` / `Cloud readiness`
turns red, release publication stops automatically while repair PRs can still
land quickly through the queue (or, if required checks themselves break, through
an explicit, audited temporary ruleset change saved outside the checkout and
restored immediately afterward).

<a name="source-doc-ci-workflows--image-visibility-after-publication"></a>

##### Image visibility after publication

The master Docker workflow pulls each freshly published platform digest before
it runs the orphan-reaping probe. GHCR can briefly return `manifest unknown`
after a successful push. That pull retries at most six times, with five seconds
between attempts. Other pull failures stop immediately. The container probe runs
once against the pulled digest with `--pull never`; a failed probe still blocks
image publication.

<a name="source-doc-ci-workflows--dependency-lockfile-policy"></a>

#### Dependency Lockfile Policy

GitHub Actions owns every managed pnpm lockfile:

- `pnpm-lock.yaml` at the repository root
- `scripts/typecheck-sandbox-providers/pnpm-lock.yaml`, for the sandbox providers
- `packages/plugins/sandbox-providers/daytona/pnpm-lock.yaml`

`LOCKFILES` in `.github/scripts/lockfile-trust.mjs` lists them.

- Do not commit any of them in pull requests. Only the lockfile refresh workflow
  and verified Dependabot commits may change them.
- Pull request CI validates dependency resolution when manifests change. A stale
  lockfile is resolved in place for that run.
- Pushes to `master` run `.github/workflows/refresh-lockfile.yml`. It regenerates
  each lockfile with `pnpm install --resolution-only --ignore-scripts --no-frozen-lockfile`
  and opens one `chore/refresh-lockfile` pull request for all of them. See
  `doc/RELEASE-AUTOMATION-SETUP.md` for when the bot merges it.
- A local `docker build` installs the Runner with a frozen lockfile. When the
  root `pnpm-lock.yaml` is behind the Runner's manifests, run that same command
  in the checkout before the build, and do not commit the result. See "Runner
  image" in `doc/DOCKER.md`.

The Pi and Kimi distribution lockfiles under `packages/paperclip-runner/scripts/`
are not on this list. They hold attested provider pins, so change them by hand
(see `rules/acpx-profile-identity.mdc`).

<a name="source-doc-ci-workflows--trusted-pr-workflow"></a>

#### Trusted PR Workflow

The PR caller uses `paperclipai/paperclip/.github/workflows/pr-trusted.yml@master`.
The AWS runner group `paperclip-public-pr` must allow
`paperclipai/paperclip/.github/workflows/pr-trusted.yml@refs/heads/master`.
New workflow versions merged into master then receive runner access without a
separate SHA allowlist update. Dependabot leaves this first-party reference on
master.

Runner selection calls `ci-routing.yml@master`. Allowlisted maintainers use the
reserved `paperclip-ci-routing-x64` AWS fleet for this bounded metadata job;
other callers use GitHub-hosted capacity. The gate never checks out or executes
PR code. The author, event sender and rerun actor must each be both
in `AWS_CI_TRUSTED_USER_IDS` and a current owner of `.github/**` in CODEOWNERS.
The resolver and CODEOWNERS are read from the same protected master revision;
PR edits cannot change the trusted owner list. Documentation-only owners,
unsupported owner rules and failed identity lookups do not authorize AWS.
Repository, head and merge validation also apply. The gate validates this run's
immutable event merge, including its PR head and a base snapshot between the
event's base and the current branch tip. Normal base advancement and regeneration
of GitHub's live merge ref do not move an authorized run to GitHub-hosted CI.
Stacked synthetic bases must contain a validated base snapshot. Rewritten base
history, changed PR heads and unverifiable ancestry still deny AWS execution.
Missing or malformed settings
and unverifiable authorization use GitHub-hosted runners. A maintainer rerunning
an outside contributor's PR does not grant it AWS access.
Both `full-ci` and `profile-ci` label events use this same authorization path.
The labels request CI scope; they do not grant AWS access or move an authorized
CODEOWNER run to GitHub-hosted capacity. Other label events do not request CI.
Authorized test jobs and the final `verify` and `e2e` aggregates use the selected
AWS fleet. A stale admission roster can allocate only the short metadata gate;
the fresh CODEOWNERS check still denies PR execution for a removed owner.

AWS runners are sometimes lost mid-job. `ci-runner-loss-rerun.yml` re-runs the
failed jobs of a PR's first CI attempt once when every failed or cancelled job
lost its runner. A spot reclaim often ends the job, and the run, as
`cancelled`. A lost runner is recognized by the check-run annotation "lost
communication with the server" or "received a shutdown signal". When a job has
the annotation "The operation was canceled." or "A task was canceled.", the job
log is checked for the same messages. This evidence counts even if the job also has other error
annotations, so a test that really failed just before a reclaim gets one
wasted re-run. A cancelled job without this evidence, such as a job a person
cancelled, counts as a real failure. The `verify` and `e2e` aggregates are not
counted. Any other failure, a failed or cancelled routing gate, or a PR whose
head has moved prevents the automatic re-run. The head check runs before any
job is classified, so a run cancelled by a newer push costs no log reads. It
runs again just before the re-run, because a re-run of an old run joins the
PR's `cancel-in-progress` concurrency group and would cancel the newer CI. The
workflow job summary lists each failed or cancelled job and its evidence. Like a maintainer's "Re-run failed jobs", the re-run reuses the
gate's successful outputs, including its AWS admission. Attempt 2's
triggering actor is `github-actions[bot]`, so `profile-ci` does not export
that attempt. Later attempts are never re-run automatically. `ci-runner-loss-rerun.yml`
also watches scheduled `Release` (`nightly`) runs on `master` (never `workflow_dispatch`,
`push`, or tagged releases) and re-runs failed jobs once on attempt 1 when every
failed or cancelled job hit runner loss or a GitHub Actions internal error, refusing
any re-run once `publish_nightly`'s `Publish nightly` step has started.

The routing workflow also selects the CI scope. Middle PRs in a stack and PRs
whose diff changes only release notes (`releases/v*.md` or
`releases/beta/v*.md`) skip the build, test, and e2e lanes. The `policy` job
and the `verify` and `e2e` aggregate checks still run. The release-notes check
reads the diff between the event's base and head commits. If that lookup
fails, or the diff is empty or may be truncated, the PR runs full CI. A
notes-only PR stacked above other PRs also runs full CI, because its own diff
does not include the lower PRs' code.

For ordinary full-scope PRs, the routing job further selects affected suites
using `turbo.json` and `.github/ci-task-matrix.json`. It downloads the planner
and its helpers and definitions from one canonical master revision, without executing PR
code. It fetches the exact tested merge commit and its parents into a temporary
bare Git repository, validates the PR head, and compares the merge tree against
its first parent. The event's base SHA can be stale. Git tree comparisons have
no GitHub compare-API 300-file cap. Renames count as deletion plus addition;
failed, empty, or malformed comparisons select the full suite. Unclassified files also select full CI. Stack verification retains the
existing scope policy and runs all suites whenever that policy requires them.
Changes to global inputs, including the task graph, package scripts, workflows,
and execution helpers, force full execution and disable result-cache restore and
save for the entire PR diff. Later pushes cannot reuse results created under
changed cache definitions.

The repository variable `CI_INCREMENTAL_MODE` accepts `enabled` (the default),
`shadow` (report selections but execute everything), or `full`. Add the `full-ci`
label to force all checks on one PR. Authorized `profile-ci` runs also execute
everything. Forced and shadow runs disable local and remote task-result cache
reads and writes. Every routing run
with a valid plan publishes affected and scheduled job counts with input reasons
in its job summary. Required aggregates reject failed, cancelled, and unexpectedly
skipped selected suites; the verify aggregate includes serialized tests and the
canary dry run.
The uncached typecheck job also runs the repository-wide CLI guidance safety
guard. It still scans UI changes when unrelated server shards are omitted.

The shared policy in `.github/scripts/ci-inputs.mjs` exempts only audited prose:
`doc/DEVELOPING.md`, `doc/DATABASE.md`, and Markdown under `doc/plans/`.
The first two still select the uncached typecheck/guidance lane; historical plans
need only the always-running policy checks. These inputs do not widen product
test selection or enter product task cache hashes. All other docs, bundled
skills, fixtures and unknown paths keep their existing conservative coverage.
A source change plus exempt prose remains graph eligible. When adding a reader
of exempt prose, update this policy as well as the task inputs.

For ordinary source PRs (including the audited prose inputs above), a separate `Select Vitest files` job refines the
general and serialized test lanes before their runners are allocated. It runs
on the gate-approved test fleet, loads the real Vitest projects, and follows
imports across workspace packages. Every project in the coarse plan is assessed,
including unchanged consumers. Projects without affected tests drop out of the
matrix; an unchanged directory alone does not prove independence. Filesystem, subprocess, network, CommonJS,
dynamic-loader, unresolved, and unapproved external-package consumers are
retained conservatively, including indirect consumers through local helpers.
Module-relative filesystem reads add explicit dependency edges when the path and
read API can be resolved without running code. This includes directory listings
and transitive helper reads. Dynamic paths, writes, escaped filesystem APIs,
mutable or shadowed bindings, generated inputs and paths outside the checkout
remain opaque. Setup-file reads invalidate the whole project when their input
changes. Object-valued constants, including URL objects, remain opaque even without
an observed mutation; inline URL construction and immutable string constants can
be resolved. Symlink reads track both the checked-in link and its physical target.
Missing inputs retain coverage.
The selector explicitly tracks setup/configuration dependencies as well as test
imports. Ordinary source names such as `session-config-metadata.test.ts` or
`setup-state.ts` remain eligible; the words `config` and `setup` alone do not
force full CI. Conventional Vite/Vitest config and setup files remain broad
inputs. Other resolved setup/config dependencies invalidate their entire project.
The small pure-dependency allowlist lives in
`scripts/ci/vitest-selection-graph.mjs`; new external packages remain opaque
until reviewed. This is deliberately broader than `vitest related` alone.
The reviewed Drizzle SQL/schema entry points have no ambient repository inputs.
Their full import closures are content-hashed in
`scripts/ci/reviewed-test-dependencies.mjs`; changed installed contents revoke the
exception. CommonJS and dynamic loaders reject a fingerprint rather than leave
unhashed children outside the closure. Database drivers and migration readers remain opaque. OS information,
in-memory streams, timers and compression do not read repository files themselves;
filesystem or process operations using their outputs retain their normal guards.
The syntax audit distinguishes data keys and erased types from runtime globals.
It examines the called member, not string arguments earlier in a chained call.
For conservative retention, explicit complete local mock factories cut the
mocked implementation's I/O edges. Partial mocks, spies, automocks, mock bypasses,
and dynamic or escaped mocking APIs do not. Edits to a mocked module still use
Vitest's unmodified related-file graph. Non-isolated projects run in full.
Literal Vite globs use Vite's expanded dependency edges, including newly added
members. Consumers of generated or untracked modules remain in the conservative
set because the import graph does not describe their build inputs.
The server's temporary-home and Supertest setup has a reviewed, content-hashed
exception. It still follows local helper imports. Any change to the reviewed
contents disables the exception until reviewed again; setup dependency changes
invalidate the whole project. Unreviewed setup I/O uses the full task plan.

Selected files are repartitioned within their existing owners using the current
per-runner budgets and server timing weights. Small selections allocate fewer
jobs; empty lanes allocate none. Serialized files remain serialized, and chat's
line shards, native Runner lanes, Rust, builds, typechecking and E2E retain their
existing selection/execution rules. The job summary reports files and jobs
selected per lane, and the `vitest-selection` artifact records the manifest and
dependency audit, including file-read edges and the first opaque dependency that
retained each test. Selected jobs execute exact Vitest test specifications, so
similarly named `.test.ts` and `.test.tsx` files cannot overlap between shards.
The wrapper consumes and validates the selection before launching Vitest, then
removes selection environment variables from the test process. Nested runner
fixtures therefore use their own checkout and test inventory.

Missing/deleted/renamed source files, non-exempt non-source inputs, unrecognized graph inputs,
setup/config changes, failed dependency installs, graph errors and timeouts use
the complete original task plan. Source mutations during dependency setup also
disable narrowing. A published manifest must match the checked-out
merge SHA and parent diff, its plan hash and the expected shard/project ownership. Missing or
invalid manifests fail selected jobs and the required aggregate; they cannot
turn reduced matrices green. Failed-job retries download the original artifact
ID saved with the plan, even when GitHub increments the run attempt. Turbo hashes the selected file assignment through
`PAPERCLIP_CI_SELECTION_HASH`, so a passing subset cannot satisfy a full run or a
different selection.

Graph discovery runs at most two isolated Node processes concurrently. Each
project retains its own Vite configuration, aliases and module graph. Any worker
error or timeout rejects the whole refinement and retains the original task plan.
The selector checkout needs only the merge commit and its two parents, not the
repository's complete history.

Server test costs are recorded in CI with tests, hooks, collection, setup and
environment preparation included. The weekly **Refresh CI test durations**
workflow opens a timing-only PR. It reads the general server weights from the
`General tests (server)` jobs of the two newest successful `PR` runs of merged
PRs, pinned to each PR's final head. Each run must have the full shard count in
`.github/ci-task-matrix.json` and cover at least 90% of the lane, so a run that
selected a few files does not count. These jobs run files three at a time, and
their contention changes relative file costs. Measured against two other PR
runs, Cloud readiness weights placed the slowest of 12 shards at 1,748-1,770 s of
summed file time, against a 1,595 s mean; PR-run weights placed it at 1,684-1,702 s. The
serialized weights still come from two successful protected-master Cloud
readiness runs. It never executes code from logs, changes test selection rules,
or grants AWS access. GitHub may require a maintainer to approve the bot PR's
workflow runs; the refresh never merges itself. An outstanding refresh PR pauses
new refreshes. Both timing manifests include source runs and measurement coverage.
The refresh requires at least 90% coverage of each current lane and uses median
measurements; missing files retain their old weights. Historical logs can bootstrap
test/hook costs until structured loading/setup measurements are available.

To reproduce a refresh from a full checkout with GitHub Actions read access:

```sh
node scripts/ci/refresh-test-durations.mjs [master-run-id ...]
node --test scripts/ci/test-selection-timing*.test.mjs
```

Set the repository variable `CI_VITEST_SELECTION=off` to disable file selection
while keeping the existing task-level optimization. Empty or `enabled` enables
it; other values disable it. `full-ci`, profiling, and task-level `full`/`shadow`
modes also bypass file selection. Qualification uses real Vitest graphs and real
Turbo cache entries, including a filesystem contract omitted by the raw graph:

```sh
node --test scripts/ci/test-selection*.test.mjs scripts/ci/cache.integration.test.mjs
```

General and serialized test suites and the standalone Rust suite use Turbo's
content-addressed cache. An execution adapter maps selected lanes to the existing
package scripts and their declared inputs. It selects tracked and non-ignored
source files, so generated build outputs do not invalidate later task results.
The test scripts keep responsibility
for their build prerequisites. GitHub Actions stores
these results in the PR's own cache scope, so a later push can reuse unchanged
tasks without giving PRs write access to master caches. Input hashes include
the relevant source trees, fixtures, scripts, manifests, resolved lockfile,
environment, toolchain, and checkout path. Unclassified tracked file contents
also enter the execution key, including changes inherited from a newer base.
Revision-stamped builds, registry smoke tests, browser suites, and Runner lanes
that perform integration checks retain their original uncached commands. The
post-merge release verification workflow continues to execute the full suite.

Inspect a proposed selection locally with `node .github/scripts/ci-plan.mjs origin/master HEAD`.
Run the planner and workflow-contract tests with
`node --test .github/scripts/tests/ci-plan.test.mjs`, and the real cache proof
with `node --test scripts/ci/cache.integration.test.mjs` after installing dependencies.
The separate Incremental CI qualification workflow exercises candidate changes
on GitHub-hosted runners before the trusted master workflows adopt them.

When a suite starts reading another package, asset, or runtime prompt, update
its inputs in `turbo.json`. This includes filesystem reads as well as imports.
Server tests inspect selected UI files, shared tests inspect UI logos, and Runner
static/Vitest lanes include server integration tests. Keep those dependencies
explicit. When changing shard layout, update `.github/ci-task-matrix.json` and
the full fallback matrices in `pr-trusted.yml`; the contract tests require them
to agree. Add new cache-affecting environment settings to `globalEnv`.

The `paperclip-ci-routing` runner group must allow
`paperclipai/paperclip/.github/workflows/ci-routing.yml@refs/heads/master`.
Keep `AWS_CI_ROUTING_USER_IDS_SOURCE` equal to the exact JSON value of
`AWS_CI_TRUSTED_USER_IDS` and `AWS_CI_ROUTING_USER_IDS` as its delimiter-wrapped
numeric IDs (for example, `|34892728|139239|`). Missing or mismatched admission
settings use GitHub-hosted capacity for the gate. Current CODEOWNERS remain
authoritative for PR execution regardless of these admission settings.
A maintainer's manual dispatch of `ci-routing.yml` on master exercises the AWS
metadata gate without launching the test matrix; its non-PR event returns the
hosted test-runner output.

GitHub starts a limited number of hosted jobs per hour for this repository, and
every hosted job waits in one first-come queue. Two settings keep community PRs
from delaying CODEOWNERS work in that queue:

- A PR run on GitHub-hosted runners queues at most four jobs per test matrix
  (`max-parallel` in `pr-trusted.yml`). It runs the same jobs; the rest wait
  inside the run instead of in the shared queue. AWS runs are not limited.
- With `AWS_CI_SHORT_JOBS_ENABLED` set to `true`, the `commitperclip PR Review`
  job and the `PR merge review notification` job for a CODEOWNER's own
  same-repository PR use the reserved `paperclip-ci-routing-x64` fleet. Both
  run only master's scripts, never PR code, and use the same admission
  variables as the gate. Check-run and commit-status notifications carry no
  verifiable author and stay GitHub-hosted, as does every community PR.
  Before setting the variable, allow
  `paperclipai/paperclip/.github/workflows/commitperclip-review.yml@refs/heads/master`
  and
  `paperclipai/paperclip/.github/workflows/pr-merge-review.yml@refs/heads/master`
  in the `paperclip-ci-routing` runner group. A job routed to a group that
  does not allow its workflow stays queued.

Keep the `.github/**` rule in `.github/CODEOWNERS` and the active master ruleset's
code-owner review requirement enabled. This covers the caller, the trusted
workflow, and CODEOWNERS itself. Existing administrator pull-request bypasses
remain governed by the repository ruleset.

When changing the workflow path or branch, authorize the new reference before
updating the caller. Retain older authorized SHA references while queued runs or
supported reruns still use them.

General server shards run at most three test files at a time in separate Vitest
forks. Each file retains its own home, config and process state, and its test
cases run serially. An explicit `PAPERCLIP_*_TEST_DATABASE_URL`, including
`PAPERCLIP_TEST_DATABASE_URL`, keeps those shards serial because the database
is shared. Native Runner suites use four isolated file workers. Their long
lease, preparation, disk-loss and checkpoint tests have separate files so real
observation windows can overlap. Issue recovery suites split by producer and
recovery behavior for the same reason. Unsharded local tests and route/authz
lanes retain their existing file concurrency. Maintenance server cases overlap
two owned server/database fixtures within their file; an explicit shared
maintenance database keeps them serial. Sharded chat jobs run
three independent partitions, each with its own embedded PostgreSQL, home and
config; an explicit shared test database retains one partition per job. The
partitions keep each source line whole and balance by the recorded time in
`scripts/chat-shard-durations.json`; entries without a record take the median.
Collected-case counts were a poor proxy because one `it.each` line can run many
cases: one of six count-balanced partitions recorded 532 s of test time against
a 377 s mean. To refresh the weights, add the `profile-ci` label to a PR, download
the `ci-profile-*` artifacts of its three chat jobs into one directory, and run
`node scripts/ci/refresh-chat-shard-durations.mjs --source=<run URL> <directory>`.
Stale weights change only the balance, never which tests run. A chat job
collects the suite once, then validates its three partitions' filters at the
same time; each partition still checks that its filters select exactly its
assigned tests.
The Runner transport lease-expiry and cold-admission regressions live in their
own file so those real-clock waits overlap other files in the existing pool.

Exact-source release verification uses the post-merge AWS fleet on the first
attempt. Reruns of its verification and chaos jobs use GitHub-hosted runners.
Exact-source cloud-migrator planning and package builds use the same policy.
This gives interrupted jobs an independent recovery path. It keeps the same
source, commands, assertions and required gates. A failed test still needs a fix;
a successful rerun does not explain an earlier failure.

The PR Runner Vitest jobs separate package tests from native server tests.
Three `--package-lane=K/3` jobs each run one duration-balanced partition of the
package inventory, and one `--native-server` job runs the complete native server
group. `run-pr-vitest-lane.mjs` asks `vitest list` for the inventory, so it
follows the `vitest.config.ts` includes. It partitions the files with the general
server partitioner, using the weights in
`packages/paperclip-runner/scripts/vitest-lane-durations.json`. Files missing
from that manifest get the median weight. The legacy `--shard=1/2` and
`--shard=2/2` commands keep their earlier PR behavior: the first runs the whole
package inventory and the second runs the native group. Other workflow names and
shard counts keep their existing coverage. Every lane still prepares debug
binaries. A separate exact-key debug cache holds
the workspace library and every Cargo binary target. Its key includes source,
protocol and fixture content, Cargo configuration, compiler flags, toolchain
and checkout path. Only the Rust lane of a verified master push saves it.
PR jobs only restore it; a missing or incomplete entry rebuilds normally.

Affected-test selection treats Vite's exact `?raw` imports as file inputs.
Changing that file selects its consumers. Generated/untracked files and unknown
query loaders retain their consumers conservatively. Other filesystem, process
and network effects keep their existing fallback.

One in ten CI CODEOWNER PR runs sends its job, step and outside-check timings to
Honeycomb. For a full wall-clock profile of all main PR CI jobs, add `profile-ci` to the PR.
See [CI profiling](#source-doc-ci-profiling) for the Honeycomb waterfall, coverage,
operator setup, and activation requirements.

<a name="source-doc-ci-workflows--ci-vitest-retry"></a>

#### CI Vitest retry

PR, merge-queue, and Cloud readiness CI retry a failing Vitest case once, so a
single contention flake does not force a re-run of the whole workflow, evict a
queued PR, or halt image publication. `scripts/ci/vitest-retry.mjs` owns the gate.
The default is one retry when `GITHUB_ACTIONS=true` and `GITHUB_WORKFLOW` is
`PR`, `Merge queue checks`, or `Cloud readiness`. Reusable workflows inherit the
caller's name, so `pr-trusted.yml` gets the retry through `pr.yml` and
`merge-queue-checks.yml`, and `cloud-readiness.yml` passes
`vitest_retry: ${{ vars.CI_VITEST_RETRY || '1' }}` to `release-verify.yml`. Tagged
`Release`, standalone `Release Verify`, and local runs keep zero retries.
`PAPERCLIP_VITEST_RETRY` overrides the default in any context. For example, set
the `CI_VITEST_RETRY` repository variable to `0` to turn the retry off, or set
`PAPERCLIP_VITEST_RETRY=1` locally to reproduce the CI behavior.

`scripts/run-vitest-stable.mjs` passes `--retry` to every `vitest run`. This
covers the general, workspace, chat, native Runner and serialized lanes and the
selected-file path. The Runner package config sets `retry` itself, because its
lane runs Vitest directly. A test that passes only on a retry is still a flake.
`scripts/ci/retry-reporter.mjs` adds a `Flaky test passed on retry` warning
annotation for each such test, and a row to the step summary with the file, test,
retry count and job. Fix a test that this reporter reports. Do not treat the
retry as the fix. Playwright retries stay at zero.

<a name="source-doc-ci-workflows--typecheck-lane-in-ci"></a>

#### Typecheck lane in CI

The required `Typecheck + Release Registry` job runs one command:

```sh
node scripts/ci-typecheck-lane.mjs [--concurrency <n>]
```

It first runs the steps that write shared outputs, one at a time:

1. Link the workspace packages and build the plugin SDK.
2. Build the server with `PAPERCLIP_TSC_EMIT_ONLY=1`, then check that the
   server runtime assets are in `dist`. The server build no longer checks types
   here: the server layers check the same files, and the `Build` job runs the
   full `pnpm build`. The full program peaked at about 13.5 GiB, which left this
   16 GiB runner swapping.
3. Install the sandbox providers for the test programs
   (`typecheck-test-programs.mjs --prepare-only`).
4. Typecheck the Runner. Its typecheck rebuilds the eval kernel, which other
   checks read, so it cannot run beside them.
5. Run the CLI guidance test. It runs here, before the parallel checks, because
   one of its cases took 17 seconds beside them against a 15 second timeout.

Then it runs the remaining checks in parallel, as many as the machine has CPUs
(default) or `--concurrency`. Each `tsc` uses one thread. The server
declaration layers start first, because the test layers and the test projects
read them. The test programs and the other build-gap workspaces run at a lower
CPU priority, so they use only the CPU that the server layers and the release
registry tests leave free.

A passing check prints its output in a collapsed log group. A failing check
prints its output in full, between `=== FAILED ...` and `=== end of ...`
lines, with an error annotation. When the server declarations fail, the test
layers and test projects are reported as skipped. The lane ends with a table
of each check's start time, duration and result. If a preparation step fails,
nothing else runs.

To add a check to the job, add it to `planLane` in the script.

PR runs take the workflow from `master` but check out the PR's merge commit. A
stacked PR, whose base is another branch, can have a merge commit without this
script. The job then runs the six earlier commands one after another instead.

---

<a name="source-doc-cloud-browser-analytics"></a>

## Cloud Browser Product Analytics

来源 `doc/cloud-browser-analytics.md`

<a name="source-doc-cloud-browser-analytics--cloud-browser-product-analytics"></a>

### Cloud Browser Product Analytics

> **Retired from Core:** Built-in Cloud browser analytics (`server/src/services/cloud-posthog-browser.ts`, `server/src/routes/posthog-proxy.ts`, `/_ph`, and `ProductAnalyticsGate`) has been retired from Paperclip Core. Hosted deployments now provide browser analytics through deployment-managed plugins mounted in the `appShellOverlay` slot and wired via the `paperclip:product-analytics-client` and `paperclip:refresh-session-replay` DOM bridges. Self-hosted installs continue to load no analytics scripts. The sections below remain as historical reference for privacy and masking invariants.

On Paperclip Cloud, the board UI can send page views, sessions, autocapture
clicks, heatmaps, Web Vitals and session replays to PostHog. Self-hosted
installs never do this: they do not download `posthog-js` and do not serve the
PostHog proxy.

<a name="source-doc-cloud-browser-analytics--who-gets-it"></a>

#### Who gets it

The server decides, in `server/src/services/cloud-posthog-browser.ts`. The
authenticated `GET /api/auth/get-session` response carries a
`browserAnalytics` object only when all of these hold:

1. The instance is cloud managed (`isCloudManagedInstance`).
2. `PAPERCLIP_POSTHOG_PROJECT_TOKEN` and `PAPERCLIP_CLOUD_STACK_ID` are set.
3. `PAPERCLIP_POSTHOG_BROWSER_ENABLED=1`.

Otherwise the field is `null`, and the browser loads nothing. When it is set,
the browser loads PostHog's browser script (`/_ph/static/array.js`, through the
proxy) only after the page settles (first paint, page reads finished, browser
idle), so cold loads do not wait for it. posthog-js is not an npm dependency
of the board and is in no bundle chunk; PostHog serves it, as it serves the
extensions posthog-js loads at run time (recorder, web vitals).

<a name="source-doc-cloud-browser-analytics--configuration"></a>

#### Configuration

| Variable | Default | Meaning |
| --- | --- | --- |
| `PAPERCLIP_POSTHOG_PROJECT_TOKEN` | — | PostHog project token. It is public by design: it can send events but cannot read data. |
| `PAPERCLIP_POSTHOG_HOST` | `https://us.i.posthog.com` | PostHog ingest host. The proxy forwards to it. |
| `PAPERCLIP_POSTHOG_ENVIRONMENT` | — | `staging` or `production`. Added to every event as `environment`. |
| `PAPERCLIP_POSTHOG_BROWSER_ENABLED` | off | `1` turns browser analytics on for this stack. Leave it unset to keep it off. |
| `PAPERCLIP_POSTHOG_REPLAY_ENABLED` | on (when browser analytics is on) | `0` turns session replay off for this stack and keeps the other browser analytics. |
| `PAPERCLIP_POSTHOG_REPLAY_WORK_CONTENT_ENABLED` | off | `1` allows task descriptions, document bodies, artifact contents, chat messages, comments and agent replies in replays for eligible companies. Browser analytics and replay must also be on. Unset, `0` and all other values keep work content masked. |
| `PAPERCLIP_POSTHOG_PROXY_MAX_IN_FLIGHT` | `1024` | Proxy requests in flight for the whole server. See [Proxy limits](#source-doc-cloud-browser-analytics--proxy-limits). |
| `PAPERCLIP_POSTHOG_PROXY_MAX_IN_FLIGHT_PER_CLIENT` | `128` | Proxy requests in flight from one public client address. See [Proxy limits](#source-doc-cloud-browser-analytics--proxy-limits). |

<a name="source-doc-cloud-browser-analytics--per-stack-opt-out"></a>

##### Per-stack opt-out

For a customer whose contract forbids recording, set
`PAPERCLIP_POSTHOG_REPLAY_ENABLED=0` on that stack. To turn off all browser
analytics for a stack, unset `PAPERCLIP_POSTHOG_BROWSER_ENABLED`. Both take
effect on the next server restart.

<a name="source-doc-cloud-browser-analytics--work-content-opt-in"></a>

##### Work content opt-in

Work content stays masked by default, even when session replay is on. Hosts
can opt in through the deployment environment:

```sh
PAPERCLIP_POSTHOG_BROWSER_ENABLED=1
PAPERCLIP_POSTHOG_REPLAY_ENABLED=1
PAPERCLIP_POSTHOG_REPLAY_WORK_CONTENT_ENABLED=1
```

The existing Cloud instance and project-token requirements still apply. The
server sends the effective setting as
`browserAnalytics.replayWorkContentEnabled` in the authenticated session.
An older server that omits this field keeps work content masked. The UI makes
no work-content source requests unless both replay and this setting are on.

The opt-in allows the company checks below to run; it does not bypass them or
secret masking. To keep replay on with work content masked, remove
`PAPERCLIP_POSTHOG_REPLAY_WORK_CONTENT_ENABLED` or set it to `0`. Restart the
server and reload open board tabs to pick up deployment changes. Previously
recorded content is not changed by this setting.

<a name="source-doc-cloud-browser-analytics--consent"></a>

#### Consent

The per-browser EU/UK/Swiss consent banner and Profile opt-out switch are
disabled during private beta. When `PAPERCLIP_POSTHOG_BROWSER_ENABLED=1` is set
for a Cloud stack, `ProductAnalyticsGate` loads posthog-js after the page
settles without prompting, and clears any earlier PostHog opt-out flag on
initialization. `browserAnalytics.consentRequired` is always returned as
`false`.

<a name="source-doc-cloud-browser-analytics--reverse-proxy"></a>

#### Reverse proxy

The browser sends to `/_ph` on its own origin, so ad blockers do not drop
events. `server/src/routes/posthog-proxy.ts` is not a generic proxy. It
forwards only the requests posthog-js makes:

| Method | Path | Upstream |
| --- | --- | --- |
| `POST` | `/e/`, `/i/v0/e/`, `/batch/` | ingest host |
| `POST` | `/s/` (session replay) | ingest host |
| `POST` | `/flags/`, `/decide/` | ingest host |
| `GET` | `/array/<token>/config`, `/array/<token>/config.js` | assets host |
| `GET` | `/static/<name>.js` | assets host |

The ingest host is `PAPERCLIP_POSTHOG_HOST`. The assets host is derived from it
(`us.i.posthog.com` → `us-assets.i.posthog.com`). Every other method or path
answers 404 without contacting PostHog. The proxy streams bodies, builds a new
header set from an allowlist plus `X-Forwarded-For`, and never forwards the
inbound Host, Cookie or Authorization headers. It drops `Set-Cookie` from
responses. It refuses bodies over 64 MiB (413) and limits the requests in
flight (429, see [Proxy limits](#source-doc-cloud-browser-analytics--proxy-limits)). It is mounted only when
browser analytics is on. It does not require a session: posthog-js sends some
events while a page unloads, and the proxy can only reach the two PostHog hosts
with the public project token, like PostHog's own ingest endpoint.

<a name="source-doc-cloud-browser-analytics--proxy-limits"></a>

##### Proxy limits

Each open tab runs posthog-js. One tab sends event batches, session replay
uploads and remote settings requests, so it can have a few requests in flight
at once, and more when PostHog is slow (the proxy waits up to 30 seconds for
an answer). The proxy has two limits. When a request is over a limit, the proxy
answers 429 with `Retry-After: 1`, and posthog-js sends it again later.

| Limit | Default | Variable |
| --- | --- | --- |
| Requests in flight for the whole server | 1024 | `PAPERCLIP_POSTHOG_PROXY_MAX_IN_FLIGHT` |
| Requests in flight from one public client address | 128 | `PAPERCLIP_POSTHOG_PROXY_MAX_IN_FLIGHT_PER_CLIENT` |

Why these values:

- 128 per address covers about 10 people behind one office network, each with
  4 tabs and 3 requests in flight per tab, with space left over.
- 1024 in total keeps memory use bounded. The proxy streams bodies, so a
  request holds two sockets and the stream buffers between them, not the full
  body. In a local test, 1024 held requests added about 96 MiB of resident
  memory with 4 KiB bodies and about 173 MiB with 256 KiB bodies. These
  numbers include the test client and the test upstream, which ran in the same
  process. Most PostHog bodies are a few KiB.

A value must be a whole number from 1 to 65536 (for example `2048`). The
server reads the values at start. If a value is not valid, the server logs a
warning, uses the default, and starts as usual.

Each request has a deadline of 60 seconds from the time the proxy accepts it,
whether or not data still moves. At the deadline, the proxy stops the request
to PostHog and closes the browser request, so a slow body or a slow answer
cannot hold a slot for longer. This deadline is not configurable. The proxy
also stops a request to PostHog that has no data for 30 seconds.

<a name="source-doc-cloud-browser-analytics--shared-platform-hop"></a>

###### Shared platform hop

The per-client limit uses `req.ip`, which comes from the server's trusted proxy
settings (`TRUST_PROXY`). It never comes from a header the client controls. If
`TRUST_PROXY` is unset behind a platform proxy, `req.ip` is the proxy's private
hop (for example `100.64.x.x` on Railway). All visitors come from that one
address, so a per-client limit would hold back all of them together.

When `req.ip` is not a public address (private, carrier-grade NAT, loopback,
link-local or another reserved range, or no address), the proxy applies only
the total limit. A separate limit for the shared hop would not protect the
visitors behind it: one client that fills it blocks all of them, the same as
with the total limit. The total limit and the request deadline bound the
memory and sockets that clients can use. It does not read `X-Forwarded-For` to find the visitor for a
limit, because a client can write that header. Set `TRUST_PROXY` to the
platform's proxy range so that `req.ip` is the visitor, and the per-client
limit applies again.

<a name="source-doc-cloud-browser-analytics--when-the-limits-are-hit"></a>

###### When the limits are hit

When the proxy refuses a request at a limit, it logs the warning
`PostHog proxy refused requests at its in-flight limit` at most once a minute.
The warning has these fields, and no addresses or other visitor data:

- `refusedAtTotalLimit` and `refusedAtPerClientLimit`: the requests refused
  at each limit since the last warning (the first warning counts only one).
- `inFlight`: the requests in flight when the warning was written.
- `maxInFlight` and `maxInFlightPerClient`: the limits in use.
- `sinceMs`: the time since the last warning, or `null` for the first one.

<a name="source-doc-cloud-browser-analytics--tuning-a-fleet"></a>

###### Tuning a fleet

Set the variables with a fleet `env_config` campaign, the same way as the
other `PAPERCLIP_POSTHOG_*` variables. Start with a canary stack. The server
reads the values at start, so a campaign that drains and restarts the stacks
applies them at once, and a campaign with `"applyOnNextDeploy": true` applies
them on the next deploy. To go back to the defaults, remove the variables.

Raise `PAPERCLIP_POSTHOG_PROXY_MAX_IN_FLIGHT` when the warning shows refusals
at the total limit and the stack has memory to spare. Raise
`PAPERCLIP_POSTHOG_PROXY_MAX_IN_FLIGHT_PER_CLIENT` when it shows refusals at
the per-client limit, for example for a customer with many people behind one
address.

<a name="source-doc-cloud-browser-analytics--visitor-location"></a>

##### Visitor location

The `X-Forwarded-For` value that the proxy sends to PostHog carries the
visitor's location. When the socket peer is private, the proxy uses the
rightmost public `X-Forwarded-For` entry, which the platform edge appended.
This value is used only for location, never for limits.

<a name="source-doc-cloud-browser-analytics--identity"></a>

#### Identity

- After sign-in: `identify(session.userId, { email, name })`. `session.userId`
  is the authenticated actor's user id verbatim (`req.actor.userId`, for
  example `paperclip-id:...`), the same id server events use as `distinct_id`. Email and name are person
  properties only, never event properties.
- `group("workspace", stackId)`.
- Every event carries `deployment_source: "cloud"` and `environment`. Without
  `PAPERCLIP_POSTHOG_ENVIRONMENT`, `environment` is `staging` on a
  `*.staging.paperclip.app` host and `production` otherwise.
- Sign-out: `reset()`, called by `useSignOut` before it leaves the page.
- API requests to our own host carry PostHog tracing headers, so server events
  link to the browser session.

<a name="source-doc-cloud-browser-analytics--feature-flags-and-ab-experiments"></a>

#### Feature flags and A/B experiments

Code-based PostHog feature flags and Experiments are available in the board UI
through `useFeatureFlag` and `useFeatureFlagPayload`
(`ui/src/lib/analytics/use-feature-flag.ts`) and imperative helpers
(`getFeatureFlag`, `getFeatureFlagPayload`) in
`ui/src/lib/analytics/product-analytics.ts`.

- On self-hosted installs (where `posthog-js` never loads), while flags are
  still loading, or when opted out, `useFeatureFlag` returns the caller's
  `fallback` (`false` for boolean flags, or the default variant string such as
  `"control"` for multivariate experiments).
- Reads are pure during render (`send_event: false`) and emit PostHog's
  `$feature_flag_called` exposure event in an effect once flags are loaded for
  the current identity.
- Because `posthog-js` loads only after the page settles on Cloud workspaces,
  use `useFeatureFlag` for experiments that tolerate updating after first paint.
  PostHog's no-code visual Web Experiments editor remains disabled
  (`disable_web_experiments: true`); code-based Experiments use `/flags/`, which
  the same-origin `/_ph` proxy already forwards.

<a name="source-doc-cloud-browser-analytics--onboarding-events"></a>

#### Onboarding events

The in-workspace onboarding wizard (`ui/src/components/OnboardingWizard.tsx`)
captures four browser events through `ui/src/lib/analytics/onboarding-analytics.ts`.
Without a browser analytics config, these events are discarded. While
posthog-js is still loading, events wait only in page memory in a bounded
queue (at most 50) and flush once posthog-js initializes, preserving event
order and original timestamps. Changing the signed-in person drops the queue.
Reloading the page loses pending events; they are never persisted in browser
storage.

| Event | When | Properties |
| --- | --- | --- |
| `onboarding_opened` | The wizard opens, once per open. Auto-open (`useAgentlessOnboardingAutoOpen`), a button, and the `/onboarding` route all count. | `step` when the wizard opens on an agent step |
| `onboarding_step_viewed` | A step is shown, once per step change. | `step` |
| `onboarding_step_completed` | The customer moves forward one step, presses Launch on the review step, or Launch finishes. | `step`; `outcome` for `connect_model` (`subscription` or `api_key`) and for `launch` (`succeeded` or `failed`) |
| `onboarding_dismissed` | The wizard closes before Launch finishes, for example when the customer leaves the onboarding page. | `step` when closed on an agent step |

`step` is one of `create_agent`, `connect_model`, `review`, or `launch`. The
organization-naming steps have no `step` value. No event carries free text.

<a name="source-doc-cloud-browser-analytics--privacy"></a>

#### Privacy

Session replay shows text by default, the way PostHog normally works. Text is
masked only inside marked customer content, and inside work content unless the
deployment opts in and the company holds no Google or Slack data. Input values
and attribute values are always masked.

- Session replay masks every input value (`maskAllInputs`).
- Replay masks text only inside these markers (`ANALYTICS_MASK_TEXT_SELECTOR`
  in `ui/src/lib/analytics/privacy.ts`, passed as rrweb `maskTextSelector`):
  - `ANALYTICS_MASK_CLASS` (`ph-mask ph-sensitive`): customer content.
  - `ANALYTICS_NO_CAPTURE_CLASS` (`ph-no-capture`): secrets. Replay blocks
    these elements entirely.
  - `contenteditable` editors (not `contenteditable="false"`).

  - `ANALYTICS_WORK_CONTENT_CLASS` (`ph-work-content`): work content, see
    below.

  rrweb masks a text node only when its parent matches the selector or has an
  ancestor that matches it. All other text, for example navigation, headings,
  buttons, task titles, agent names, project names and company names, is
  recorded as it is.
- Replay also masks attribute values (`maskReplayAttribute`): only layout
  attributes (`class`, `style`, `role`, `data-state`, SVG geometry and similar),
  rrweb metadata and stylesheet links keep their values. `title`,
  `aria-label`, `alt`, `placeholder`, `src`, `href`, `data-*` values and
  element references (`id`, `for`, `aria-labelledby`) are always masked, so
  images record as empty boxes and link targets (for example download links
  with file paths) never leave.
- Work content shows in replays only when the deployment sets
  `PAPERCLIP_POSTHOG_REPLAY_WORK_CONTENT_ENABLED=1` and the company holds no
  Google or Slack data. Work content is the task description (task page and the
  first bubble of the task chat), the task preview description, document bodies,
  attachment and artifact previews (text, tables, patches, markdown), the
  file viewer, and chat text: chat messages, comments, and the agent's
  replies, reasoning summaries, subagent results and proposed plans in chats
  and run transcripts. Task titles, artifact titles and file names were
  already recorded as they are.
  - Chat text uses `chatReplayContent` (`ui/src/lib/analytics/privacy.ts`).
    Text from an external chat channel (`sourceChannel`, for example iMessage)
    is customer content. Text that is not whole yet is customer content too:
    text that is still streaming or typing (the live tail included), and text
    cut to a length limit, because a cut can drop the label or part of a token
    that secret redaction needs.
  - The thread rows, the tail and the transcript around chat text stay masked,
    so tool calls and results, command output, run prompts, interaction cards,
    pending action previews, email cards and every connected-account surface
    stay customer content and always mask.
  - `ReplayWorkContentVisibility`
    (`ui/src/lib/analytics/replay-work-content.tsx`) sets
    `data-replay-work-content="visible"` on `<html>` only when the company's
    tool connections and chat endpoints both hold a confirmed answer and none
    of them, in any status, is Google (Gmail, Drive, Calendar, Docs and the
    other Workspace services), Slack, an aggregator (Composio, Arcade,
    Executor) or an app that reaches Google or Slack through another service
    (Zapier, Make, GSC Wizard, Windsor.ai). Aggregators and these apps are
    found by catalog slug, by server host and by name, because "Connect your
    own MCP server" saves a URL and a free name with no slug. Slack chat
    channels are found by `config.provider`, because a removed channel's
    endpoint is archived (and leaves the endpoint list) while its connection
    row stays with a custom name.
  - The connection list must be complete. `GET
    /api/companies/:companyId/tools/connections` leaves some rows out of a
    board reader's list: another person's draft connection (a Google or Slack
    connection returns to draft when its sign-in expires) and a connector
    whose plugin is unavailable. The response reports how many as
    `hiddenCount`. A hidden row can be Google or Slack, so the check counts
    only a list with `hiddenCount: 0`. An older server sends no count, which
    also keeps work content masked.
  - The flag is the selected company's answer, so it applies only to that
    company's content. The selection follows the URL in an effect after the
    page renders, and a manual switch delays it, so the check also needs the
    URL's company prefix to be the selected company's (`routeShowsCompany`).
    A task preview loads a task by id and can show another company's task:
    `IssueQuicklookCard` uses the work content marker only when the task's
    `companyId` is the selected company (`workContentClassForCompany`), and
    masks any other. Task previews convert at most 2,048 source characters to
    plain text, then limit the summary to 180 characters. When the source cap
    applies, the preview always masks: a cut source can contain incomplete
    credential text. When only the 180-character limit applies, the preview
    masks if the text before the cut holds anything the replay redaction
    masks, because a credential that crosses the cut is too short to match
    its format. Opening the full task still uses the normal work-content
    rule.
  - A surface that shows cut or rewritten work content cannot rely on the
    redaction, because a cut credential is too short to match its format and
    a rewrite can remove the separator the format needs. The document card
    preview shows the first 4,000 characters and masks when that cut changes
    what the redaction masks before it (`cutKeepsRedaction`). The text
    preview on an artifact card always masks: the server strips hyphens and
    underscores from it and cuts it at 280 characters
    (`normalizePreviewText`), and the board never sees the source.
  - A missing or disabled deployment opt-in, loading, a failed latest fetch
    (even with an older answer cached), a list that waits on a refresh, no
    company and replay off all keep work content masked. The check keeps its
    own query keys (`replayWorkContentQueryKeys`)
    and drops an answer when the company changes.
  - `LiveUpdatesProvider` resets the check on every activity in a connection
    family (`tool_connection.*`, `tool_app.*`, `tool_example.*`,
    `tool_application.*`, `connection_installs.*`, `ai_connection.*`,
    `chat_endpoint.*`, `chat_github.*`, `email_endpoint.*`) and on
    `company.imported`, so work content masks at once and stays masked until
    the lists reload. Several routes add a connection row and some build the
    action name at run time, so a new action in these families re-checks
    without a code change. A new family needs an entry in
    `SOURCE_CHANGE_FAMILIES`. Six frequent actions that cannot add a source
    are left out (`NOT_A_SOURCE_CHANGE`: health and catalog checks,
    credential reads and refreshes, incoming webhooks). The live socket
    closes while the tab is hidden, so the provider invalidates active
    queries when the tab returns or the socket reopens, and an invalidated
    list does not count until it reloads. A five-minute refetch covers a
    missed live update.
  - `maskReplayText` (the rrweb `maskTextFn`) shows work content text only
    when the nearest marker around it is the work content marker, so customer
    content, secrets and editors inside work content stay masked.
  - Shown work content still passes through `redactReplaySecrets`. It masks
    known key and token formats (OpenAI, Anthropic, GitHub, Slack, AWS,
    Google, JWTs, private key blocks), the value of a `label: value` or
    `name=value` assignment whose label says secret (`API_KEY`, `API key`,
    `password`, `DB_PASS`, a name that ends in `key`), secret command-line
    flags (`--password value`; a token that starts with `--` is the next
    flag, not a value), auth header credentials, URL passwords and
    long mixed-case random tokens. rrweb records one text node at a time, so
    the function also reads the text before the node on its line: a bold
    label, a value in inline code, a value with bold or italic text inside it
    and a value split across syntax-highlight spans are masked. A private key
    that the file viewer or a highlighter renders line by line is masked on
    every line up to its closing marker. A value runs to its closing quote or
    the end of its line inside the element it starts in, so the sentence
    after an inline `KEY=value` still shows. It is a best
    effort. Labels are matched in English. It does not catch a secret with no
    label and no known format (a short password in a sentence, a lowercase
    hex key), a value on a different line from its label, or a value in a
    table cell under a header.
  - rrweb decides masking when it records a node, so the page calls
    `refreshSessionReplay` (a new full snapshot) the first time work content
    becomes visible for a company. Text that renders while a later re-check
    runs stays masked until it renders again.
- The task chat container carries no mask of its own. Each header, row, live
  tail, notice and the composer carry `ANALYTICS_MASK_CLASS`, and the
  description row carries `ANALYTICS_WORK_CONTENT_CLASS`
  (`TaskChatThreadView` `replayMask`).
- The masking options in `posthog.init` take precedence over the PostHog
  project's "Privacy and masking" settings (posthog-js 1.450). posthog-js
  ignores the project setting and logs a warning when the two differ. Keep the
  project masking settings empty. Use deployment configuration for work
  content visibility and `privacy.ts` for the masking rules. The
  `ph-mask` class is also the posthog-js default `maskTextClass`.
- `ANALYTICS_NO_CAPTURE_CLASS` replaces secrets with a blank box in replays:
  every password-type `Input`, environment variable values, new secret
  values, and secrets shown as text: one-time sign-in and device codes,
  pairing and setup prompts, identity confirmation links, newly issued API
  keys and gateway tokens, gateway client snippets, webhook URLs and secrets,
  invite claim secrets, raw provider frames and SSH fallback commands.
- Every event and replay meta event goes through `scrubCapturedEvent`
  (`before_send`). Every URL keeps only its origin and path: query and hash
  values never leave, because they can hold credentials, file paths or search
  text. The token segment of `/board-claim/<token>` and `/invite/<token>` is
  redacted (`redactAnalyticsUrl`). Other strings only have secret
  `key=value` pairs redacted.
- Events never carry the page title (`before_send` drops `title`), because
  Paperclip page titles name the task and the organization.
- Autocapture never records element text or attribute values
  (`mask_all_text`, `mask_all_element_attributes`). It keeps the click, the
  element tree and the page.
- Connected-account content is Google user data or Slack data. No human may
  read it in a replay (privacy policy and Google API Limited Use). The
  surfaces below, and other free-form text that agents or customers write,
  carry `ANALYTICS_MASK_CLASS` on their content element (not on the chrome
  around it):
  - Rendered markdown and the rich editor, except the work content above
    (task descriptions, documents and chat text), and task and issue chat
    threads (tool calls, tool results, interaction cards), the comment
    timeline and the file viewer around that work content.
  - Link preview cards, task quicklook descriptions, external object pills and
    rows, and related-work titles.
  - Email message cards and email send intents.
  - Connection names, connected account names, aliases and email addresses
    (Browse rows and the remove dialog, Connections, app detail headers, the
    app sidebar, connection choice lists and instructions, aggregator and
    Composio account dialogs, Tailscale networks, agent tool and audit
    tables, AI connection names, pickers, selects, account details and
    controls, pool run details, subscription and quota panels, adapter
    sign-in status, connection access and repair cards), GitHub logins
    (identity rows, bot people, chat setup, run identity history) and
    repositories, Slack workspace names (list and selected value), Slack
    account pickers, chat channels, linked user labels, the external task
    banner and chat identity pages.
  - Connection and account management surfaces are masked by section, not
    label by label: the Browse connector list, the App detail body below its
    header, the Connections table, Tailscale networks, the chat connection
    detail body and its account subtitle, GitHub chat setup, the AI
    connection pool editor and the chat identity confirmation. Every dialog,
    alert dialog, select (trigger and list), popover, dropdown, sheet and
    tooltip under `pages/apps`, `features/connections` and
    `components/ai-connections` carries its own mask, because portals escape
    the page's masked container; `replay-masking.test.tsx` fails when one
    does not.
  - App action test results (parsed preview and raw response).
  - Inbox and decision rows (subject and detail line), obligation evidence,
    Needs You notes and receipts, decision cards and compact decisions,
    decision records, and interaction cards (questions, options, answers,
    tool action requests, suggested tasks) wherever they render.
  - Approval payloads, action card input and reason, recovery card headline,
    evidence and options, run ledger retry details and interrupt handoff
    previews.
  - Run transcripts (except the agent's whole replies and reasoning), run
    failure details, run events, run stdout and stderr
    excerpts (agent page and execution workspace operations), the run
    invocation command, notes, prompt, context and environment, Runner
    inspector frames, and every preformatted block that shows run output,
    tool or webhook payloads, request or response bodies, instructions,
    skills or package files.
  - Saved connection instructions for agents.
  - Document and case revision diffs.
  - Search result snippets, toasts (title and body), voice and call
    transcripts, case summaries, files and fields, attachment previews and
    artifact previews (text, tables, patches and documents).

  Component tests render these surfaces with distinctive fixture text and
  assert, through `ui/src/lib/analytics/replay-recording.test-utils.ts`, that
  the text is rendered but not recorded (or is blocked, for secrets),
  including alternate branches, dialog portals and selected values in
  closed pickers. `ui/src/lib/analytics/replay-masking.test.tsx` also pins
  the remaining surfaces at source level. A new surface that shows
  connected-account content needs the class and a test.
- Residual risk: text that the owner accepted as visible can still hold
  customer words. Task titles, agent names, project names, company names,
  routine names, artifact and document titles, and activity rows (which name
  the task or entity) are recorded as they are. Paperclip member names and
  email addresses on member, access and profile pages are recorded too. An
  agent can copy email or Slack text into a task title. Masking is opt-in per
  surface, so a new surface that renders connected-account content without
  the class is recorded until somebody marks it.
- The UI never captures an event that the server already sends
  (`PAPERCLIP_EVENTS`); `product-analytics-events.test.ts` enforces this.

---

<a name="source-doc-cloud-membership-sync-performance"></a>

## Cloud membership synchronization

来源 `doc/cloud-membership-sync-performance.md`

<a name="source-doc-cloud-membership-sync-performance--cloud-membership-synchronization"></a>

### Cloud membership synchronization

Trusted Cloud requests synchronize the user's profile, company membership and
default grants before they resolve authority. Synchronization writes are shared
only within one database client and process. Requests with different contexts
for the same user execute in order. An A, B, A sequence still applies all three
contexts. Other users can proceed independently.

Successful identical contexts retain the existing five-second write debounce.
Failed or partial synchronization invalidates the prior success, so a retry can
repair it. Membership reads, owner-elevation settings and stale administrator
removal remain fresh on each request. This cache does not store actors.

Guarded upserts preserve `updated_at` when profile fields, role and status do not
change. They still repair missing default grants. Access lists now sort these
rows by their last actual change. Profiles remain reachable beyond the first
200 memberships: lookup uses the existing company/principal index for an exact
principal ID, then at most one company-scoped alias query returning one row.
An exact ID takes precedence over another member's name, matching the UI's
stable-ID links. Name, email and normalized non-UUID ID aliases retain their
newest-membership-first ordering. A missing slug performs two queries, with no
membership paging. The fallback still scans company candidates; it does not
add an expression index or claim constant database CPU at every company size.

<a name="source-doc-cloud-membership-sync-performance--reproduce-the-local-comparison"></a>

#### Reproduce the local comparison

From the repository root, use a disposable PostgreSQL 17 container:

```sh
pnpm --filter @paperclipai/server exec tsx ../scripts/benchmark-cloud-membership-sync.ts \
  --baseline-ref=db70c5acd92f50fa37fb4f0dea3da0e7685089a2 --docker-postgres=17 \
  > /tmp/cloud-membership-sync.json
```

The harness imports the actual resolvers, applies normal migrations, seeds
synthetic data and removes its container. It does not use `DATABASE_URL`.
Two warmup pairs precede five alternating measured pairs. Each pair uses a
fresh synchronization scope and 20 simultaneous requests for one unchanged
user. Row triggers count updates, including updates that preserve values.

PostgreSQL 17.11 measured a median 51.07 ms before and 25.71 ms after. The ranges
were 47.21–63.25 ms and 24.17–29.32 ms. Membership statements fell from 20 to one,
and profile plus membership tuple updates fell from 40 to zero. All 20 complete
actor results matched on every sample. This measures local service work and
authority reads. It does not establish production request latency or remove
locks across replicas.

<a name="source-doc-cloud-membership-sync-performance--safety-checks"></a>

#### Safety checks

Run the Cloud actor, Cloud transient database retry, company provisioning,
Cloud synchronization PostgreSQL and user profile route suites. They cover
coalescing, A/B/A transitions, failed partial writes, expiry, distinct users and
databases, grant repair, real role-change invalidation, imported-membership
revocation, owner-flag changes and cross-company denial. The profile regression
first returned 404 with the former 200-row lookup. The fixture now contains
601 memberships with timestamps differing within one millisecond. It checks
raw and normalized non-UUID IDs, a missing slug's two-statement bound, tenant
isolation, exact-ID priority and fallback ordering. Real PostgreSQL requests
compare all four alias fields against the route's own JavaScript canonical
slug output, including quotes, whitespace, punctuation, Unicode and email edge
cases. An exhaustive Unicode lowercase check verifies the two non-ASCII
characters that need explicit ASCII mappings in the SQL predicate, avoiding
database-locale differences. Whole-character replacements precede an
ASCII-only `translate`, preserving UTF-8 byte sequences on legacy `SQL_ASCII`
databases. A disposable `SQL_ASCII` database applies normal migrations and
exercises all four alias fields with en/em dashes, euro signs, neighboring
multibyte characters, dotted I and Kelvin signs. It also verifies that a euro
sign cannot incorrectly match the profile alias `k`.

No schema migration, startup work or deployment is required by this change.

---

<a name="source-doc-cloud-ui-snippet"></a>

## Retired Cloud UI snippet settings

来源 `doc/cloud-ui-snippet.md`

<a name="source-doc-cloud-ui-snippet--retired-cloud-ui-snippet-settings"></a>

### Retired Cloud UI snippet settings

`PAPERCLIP_CLOUD_UI_SNIPPET` and `PAPERCLIP_CLOUD_UI_SNIPPET_B64` are no longer
read by the server. They do not inject HTML or JavaScript into static or dev
pages. This removes an operator-controlled executable HTML path from the app.
Existing ordinary branding and plugin UI contributions are unchanged.

Before upgrading an installation that uses either setting, move the integration
to a trusted plugin using the supported [plugin UI slots](plugins/REFERENCE.md#source-doc-plugins-plugin-authoring-guide).
Plugin UI runs as trusted same-origin code; a plugin is not a sandbox for
untrusted JavaScript. Remove the retired settings from the operator's desired
configuration and verify any provision/restart/wake mechanism cannot restore them.
Refresh existing browser tabs to unload previously injected code.

For rollback, retain the prior image and configuration outside source control.
An older image can still use these settings. Do not activate the old integration
and its replacement together.

---

<a name="source-doc-database-backups"></a>

## Automatic database backups

来源 `doc/database-backups.md`

<a name="source-doc-database-backups--automatic-database-backups"></a>

### Automatic database backups

How automatic logical backups run and how to restore one. Other database guidance is in [DATABASE.md](DATABASE.md).

Paperclip can run automatic logical database backups on a timer. These backups cover
non-system database schemas, including migration history and plugin-owned database
schemas. Defaults:

- enabled
- every 60 minutes
- retain 30 days
- backup dir: `~/.paperclip/instances/default/data/backups`

Automatic backups are disabled for isolated worktree instances created with
`paperclipai worktree init` or `paperclipai worktree:make`. Existing worktree
configs are migrated to the disabled setting when their server next starts. The
main/default instance keeps the normal enabled-by-default behavior.

Configure these in:

```sh
pnpm paperclipai configure --section database
```

Run a one-off backup manually:

```sh
pnpm paperclipai db:backup
# or:
pnpm db:backup
```

Environment overrides:

- `PAPERCLIP_DB_BACKUP_ENABLED=true|false`
- `PAPERCLIP_DB_BACKUP_INTERVAL_MINUTES=<minutes>`
- `PAPERCLIP_DB_BACKUP_IDLE_CHECKPOINT_ENABLED=1` enables verified final backups
  for owned idle sleep, with restart catch-up. Off by default; see
  [idle sleep safety](IDLE-WORK.md#source-doc-idle-sleep-safety) for the hosting and storage contract.
- `PAPERCLIP_DB_BACKUP_RETENTION_DAYS=<days>`
- `PAPERCLIP_DB_BACKUP_DIR=/absolute/or/~/path`
- `PAPERCLIP_DB_BACKUP_MAX_AGE_HOURS=<hours>` controls the `/api/health`
  stale-backup warning threshold
- `PAPERCLIP_DB_BACKUP_ALERT_FILE=/path/to/failure-marker` lets external cron
  wrappers surface the last failed backup in `/api/health`
- `PAPERCLIP_WORKSPACE_REAPER_COOLDOWN_DAYS=<days>` sets how long the
  terminal-workspace reaper waits after an issue tree becomes terminal before it
  archives the execution workspace and deletes the worktree. A person can reopen
  the work inside this window. The default is `1`. A value of `0` disables the
  cooldown and restores immediate reaping. A negative or non-numeric value falls
  back to the default.
- `PAPERCLIP_WORKSPACE_COMPACTION_DELAY_HOURS=<hours>` sets how long the reaper
  waits after an issue tree becomes terminal before it removes regenerable files
  from the workspace (see [Terminal workspace compaction](AGENTS-AND-RUNS-2.md#source-doc-workspace-repositories--terminal-workspace-compaction)). The default is
  `1`. A value of `0` compacts on the next sweep. A negative, empty, or
  non-numeric value falls back to the default.
- `PAPERCLIP_WORKSPACE_COMPACTION_ENABLED=false` turns compaction off. Any other
  value keeps it on.
- `PAPERCLIP_SKILL_PACKAGE_STORAGE_ENABLED=false` disables external writes and automatic
  package maintenance for a coordinated rolling upgrade. Default: enabled. Legacy
  conversion runs automatically in bounded batches, outside turn preparation.
  Existing external packages remain readable with the override. See
  [package storage and acquisition](WORKFLOWS.md#source-doc-skill-package-storage).
- `PAPERCLIP_NATIVE_HARNESS_BACKUP_EXPIRATION_DAYS=<days>` sets how long an issue
  stays closed before the failover backups of its native sessions expire (see
  `doc/recoverable-disk-cleanup.md`). The default is `7` and the minimum is `1`. A
  negative, empty, or non-numeric value falls back to the default.
  `PAPERCLIP_NATIVE_HARNESS_BACKUP_EXPIRATION_ENABLED=false` turns expiry off, and
  `PAPERCLIP_NATIVE_HARNESS_BACKUP_EXPIRATION_DRY_RUN=true` only reports candidates.
  A resumed session restores its failover backup from durable storage before the
  provider starts. Each read has a five-minute idle limit instead of a short total
  limit: a large or slow backup keeps restoring while bytes flow. A read that makes
  no progress for five minutes fails with `native_harness_storage_download_stalled`
  and publishes no partial backup. The whole restore, including local decrypt,
  digest and extraction, has a 30-minute outer limit
  (`native_harness_storage_restore_deadline_exceeded`). Stop ends the restore.
  The per-turn backup that saves provider state after an accepted turn follows the
  same rule. Its upload and its verifying read-back each have a five-minute idle
  limit instead of a fixed five-minute total, so a large backup or a slow store
  keeps saving while the store makes progress. For an upload, progress is a chunk
  the store takes or, when the store sends the file itself (S3), a request it
  answers, a part it takes or a resend that starts its wait. An upload with no
  progress for five minutes fails with `native_harness_storage_upload_stalled`, a
  stalled read-back with `native_harness_storage_download_stalled`, and neither
  publishes a backup. The whole backup, including archive capture, encryption and
  any storage-outage wait, has a 30-minute outer limit
  (`native_harness_storage_persist_deadline_exceeded`).
- `PAPERCLIP_NATIVE_RUNNER_EVIDENCE_RETENTION_DAYS=<days>` sets how long native
  session continuity-break archives and quarantined session state are kept (see
  `doc/recoverable-disk-cleanup.md`). The default is `7` and the minimum is `1`. A
  negative, empty, or non-numeric value falls back to the default. The backup
  expiration enabled and dry-run switches apply to it as well.
- `PAPERCLIP_NATIVE_WORKSPACE_SYNC_RETENTION_DAYS=<days>` sets how long a settled
  run's native workspace sync folder (descriptor, manifest and seed archives under
  `<instance>/native-workspace-sync/<run>`) is kept (see
  `doc/recoverable-disk-cleanup.md`). The default is `7` and the minimum is `1`. A
  negative, empty, or non-numeric value falls back to the default.
  `PAPERCLIP_NATIVE_WORKSPACE_SYNC_RETENTION_ENABLED=false` turns retention off, and
  `PAPERCLIP_NATIVE_WORKSPACE_SYNC_RETENTION_DRY_RUN=true` only reports candidates.
- `PAPERCLIP_GIT_RESTORE_POINTS_ENABLED=true` lets git cache expiration remove closed
  worktrees with unpushed or uncommitted work after saving an encrypted restore point
  (see `doc/recoverable-disk-cleanup.md`). It is off by default.
  `PAPERCLIP_GIT_RESTORE_POINT_TERMINAL_DELAY_DAYS=<days>` sets how long the issues that
  use the workspace (the source issue and descendants bound to it) must be closed first. The default is `3`. A negative, empty, or non-numeric value falls
  back to the default.
  `PAPERCLIP_GIT_RESTORE_POINT_IDLE_DAYS=<days>` sets how long an open issue tree's
  worktree must go untouched before it is removed the same way; runs restore it
  automatically. The default is `7`, and `0` turns this off.
- `PAPERCLIP_TASK_DIRECTORY_RETENTION_ENABLED=true` lets the terminal workspace reaper
  save and remove plain task directories under `<instance>/isolated-workspaces/` once
  their issue tree has been closed for `PAPERCLIP_GIT_RESTORE_POINT_TERMINAL_DELAY_DAYS`,
  and remove orphaned ones (see `doc/recoverable-disk-cleanup.md`). It is off by default
  and runs as a dry run until `PAPERCLIP_TASK_DIRECTORY_RETENTION_DRY_RUN=false`. Removal
  needs `PAPERCLIP_GIT_RESTORE_POINTS_ENABLED=true`, because the files are saved in an
  encrypted restore point first and restored on reopen.
  `PAPERCLIP_TASK_DIRECTORY_ORPHAN_GRACE_DAYS=<days>` sets how long an orphaned
  directory's issue tree must be closed and its contents unchanged. The default is `7`
  and the minimum is `1`. A negative, empty, or non-numeric value falls back to the
  default.
- `PAPERCLIP_GIT_RESTORE_POINT_RETENTION_DAYS=<days>` sets how long a git workspace
  restore point is kept after its issue tree closes (see
  `doc/recoverable-disk-cleanup.md`). The default is `90` and the minimum is `1`. A
  negative, empty, or non-numeric value falls back to the default.

Without `PAPERCLIP_DB_BACKUP_ALERT_FILE`, health checks look for
`db-backup-to-s3.failure` in the backup directory, beside the backup directory,
and in the default sibling `health/` directory.

DB backups are not full instance filesystem backups. For full local disaster
recovery, also back up local storage files and the local encrypted secrets key if
those providers are enabled.

---

<a name="source-doc-database-client-internals"></a>

## Database client internals

来源 `doc/database-client-internals.md`

<a name="source-doc-database-client-internals--database-client-internals"></a>

### Database client internals

Diagnostics and driver details for `packages/db`. Setup and migration rules are in [DATABASE.md](DATABASE.md).

<a name="source-doc-database-client-internals--bounded-response-diagnostics"></a>

#### Bounded response diagnostics

`PAPERCLIP_DB_RESPONSE_CAPTURE_WINDOW=<start>/<end>` enables one explicit UTC
window. Both timestamps use ISO format ending in `Z`. The window lasts at most
60 seconds and starts within 30 minutes. Unset, invalid, and expired windows
leave database construction unchanged. An expired window stays inactive after a
restart; remove the setting after the investigation.

The diagnostic measures awaited Postgres.js `unsafe` responses before Drizzle
column decoding. It issues no queries. Configuration is read when each database
client is created; setting the environment on an already-running process does
not install the capture on existing clients. Prepare the deployment artifact
before choosing the UTC window, then start the window after rollout and warm-up.

Server entry points use `withDatabaseOperation(owner, action)` to name the work
that executes queries. Owners are fixed semantic labels, never request paths,
company or run IDs, user input, or SQL. The execution owner is captured for each
query and retained through completion, including transactions and dedicated
pools. A prepared query reused by different operations keeps the owner of each
execution. The builder caller is separate from that execution owner.
Owner context is active while a valid future window is armed, up to 30 minutes
before its start, so work that crosses the start boundary keeps its owner. Query
accounting starts only at the window start. With no armed window, or after
expiry, the owner helper calls the action directly without a context scope.

The capture aggregates owner, static schema table, operation, calls, returned
rows, query errors, and total/maximum completion wall time. `totalWallMs` and
`maxWallMs` include pool, database, network, and event-loop waits; they are not
CPU measurements, and concurrent query durations overlap. Timing excludes the
capture's response sizing. Rank calls and returned rows both per second and per
completed service operation; a busy owner is not necessarily wasteful.

Response sizing samples successful results 1, 17, 33, and so on per aggregate
group (`sampleEvery: 16`). It examines at most
256 cells, 65,536 string code units, and 65,536 value bytes per sampled result;
an individual string over 16,384 code units is not measured. Parsed objects and
other complex values are not serialized. Oversized, complex, or unexamined
values leave an incomplete sample. `sampledValueBytes` is a lower bound over
sampled primitive values, not a total response-size estimate or network bytes.
Do not extrapolate it as the total bytes returned by the database. Inspect
`sampledResults`, `sampledRows`, `measuredValues`, `unmeasuredValues`, and
`incompleteSamples` alongside it. `sizingWallMs` records the diagnostic's sizing
work separately. Use a separate capture-disabled CPU profile to measure normal
processing cost.

The diagnostic emits at most 2,048 aggregate groups and a summary. Measurement
stops at the deadline. Environment-enabled
captures emit at most 64 records per second and can take another 33 seconds to
finish writing the bounded output. Wait for the summary before collecting it.
It never logs SQL, parameters, result
values, connection strings, or query errors. In-flight queries continue normally.

Semantic owners work in a bundled server without source maps. Specific owners
avoid stack capture. The generic `http.request` owner keeps its exact name but,
like an unowned query, also captures a bounded caller location during the window.
For wrapped query builders, a map-free hosted bundle retains one static generated
construction-site anchor (`dist-runtime/server.mjs`, `index.mjs`, or
`chunk-<build hash>.mjs`, with line and column). Correlate it with the exact serving
revision and bundle; it is not a TypeScript location or an execution-time CPU
owner. Capture wrapper frames are excluded before reading the stack, and deeper
frames in the same bundle are omitted.

Unscoped driver calls, including relational queries, do not accept generated
anchors: a bundled ORM helper could otherwise be mistaken for an application
caller. They can still retain existing public source/dist locations; linked
source maps and Node's `--enable-source-maps` may help resolve those locations.
Restore prior Node options after capture. Missing callers remain unknown and
still contribute to totals. Disabled, future and expired windows do not capture
stacks; wrappers installed for an armed window remain after expiry. Active census
stack capture, grouping and bounded sizing add measurement overhead. More caller
groups still share the existing group, page and output-rate caps. This diagnostic
is not a production performance improvement.

Look for `paperclip.db_response_capture.entry.v2` and
`paperclip.db_response_capture.summary.v2` in the process logs. Version 2 uses
sampled, bounded primitive-value sizing; do not interpret it as the version 1
all-result byte estimate. A log provider
can store `event` as a structured field instead of message text. Filter by that
field or read the bounded window from the exact deployment. Check the summary
and group totals, including the unattributed overflow group.

Fetch a complete capture as follows:

1. Read the summary events from the exact deployment and window. Keep each
   distinct `captureId` separately.
2. Each entry has a unique `groupIndex` within that capture and a `groupPage`.
   The summary gives `groupPageSize` (128) and `groupPages`. Fetch every page
   from zero through `groupPages - 1`, filtering on the entry event, `captureId`,
   and `groupPage`. Request at least `groupPageSize` matching records per page.
   A structured query can use
   `@event:paperclip.db_response_capture.entry.v2 AND @captureId:<id> AND @groupPage:0`.
3. If the provider's record limit is smaller than a page, fetch each
   `groupIndex` separately with the same capture ID. Each index matches one
   entry. Do not split by timestamp: entries can share a timestamp.
4. Deduplicate by `(captureId, groupIndex)`. Require every index from zero
   through `groups - 1`, with no gaps. Entry count must equal `groups`, summed
   `calls` must equal `completedQueries`, and summed `rows`, `sampledResults`,
   and `sampledValueBytes` must equal their summary totals. A missing page is an
   incomplete measurement. Keep overflow and unattributed groups visible.

Tagged raw-driver calls, streams, unawaited raw-driver
dispatch, and protocol overhead are not measured. Relational queries use a driver-level caller fallback.
Queries still in flight at the deadline are reported separately. The census does
not include every PostgreSQL statement or internal transaction command, so its
calls are not interchangeable with database-wide commit counters. It does not
measure SQL compilation, driver parsing CPU, or Drizzle row-mapping CPU. Use the
ranked owners to choose a narrow follow-up profile or synchronous-stage
measurement; do not attribute CPU by subtracting process CPU usage across an
asynchronous query. Remove the capture setting after collecting its final
summary; the absolute deadline already prevents further measurement.

<a name="source-doc-database-client-internals--postgresjs-patch"></a>

#### postgres.js patch

Source builds carry `patches/postgres@3.4.9.patch` for this behavior. It rejects
queued and later queries from a disconnected transaction or reserved connection,
and prevents a released, closed connection from returning to the open pool.
The patch covers both ESM and CommonJS. The regression suite terminates real
PostgreSQL backends and checks rejection, pool recovery, and transaction isolation.
Remove the patch when an upstream release passes these tests. Installs of the
unmodified `postgres` package outside this workspace do not include the patch.

The patch also preserves transaction connection reservation when pipelining is
disabled with `PGMAX_PIPELINE=0`. Without this fix, the driver's pipeline capacity
check skips the transaction reservation callback and `BEGIN` fails with
`UNSAFE_TRANSACTION`. Disabling pipelining makes a queued query wait for the next
available pool connection instead of sending it behind unrelated work on a busy
connection. This can help interactive requests that share a prepared-query pool
with slow background work. It does not make the SQL itself faster. The default
pipeline limit remains unchanged. Test transaction behavior before using this
setting with a driver build that does not include the patch.

The patch also releases a connection's receive buffer when the connection has
read every message in it. Without this fix, an idle connection keeps the buffer
of its last read until its next read: the socket chunk, or the whole buffer of
its largest recent message. At 340 open connections that each read a 1 MB row,
this held about 320 MB of `external` memory. The memory is outside the
JavaScript heap. `packages/db/src/postgres-receive-buffer.test.ts` checks that
the buffer is released. It also checks that results are reassembled correctly
when socket chunks end exactly at message boundaries, when they split messages
in the middle, and when the operating system chooses the chunks. Measure it with
`pnpm --filter @paperclipai/db exec node --expose-gc --import tsx scripts/benchmark-postgres-receive-buffer.ts`
(`CONNECTIONS` and `ROW_BYTES` are optional).

The patch also keeps the driver's connection queues proportional to the
connections they hold. Without this fix, the queue of idle connections keeps an
empty slot for every query it has handed out until it is completely empty. A
busy pool always has some idle connections, so that queue never empties. Each
new query then scans one slot for every query the process has already run. In a
simulation at 1,000 statements per second, dispatching a query used about 15%
of the main thread after 17 minutes, and the cost kept growing. The patched queue removes
the empty slots once there are more than 1,024 of them and more empty slots
than queued connections. It also searches only the queued connections.
`packages/db/src/postgres-queue.test.ts` checks the queue order and the work per
query, and `packages/db/src/postgres-queue-pool.test.ts` checks a real pool.
Measure it with
`pnpm --filter @paperclipai/db exec tsx scripts/benchmark-postgres-queue.ts`
(`SIMULATED_QUERIES` and `QUERIES` are optional).

<a name="source-doc-database-client-internals--relational-queries-inside-transactions"></a>

#### Relational queries inside transactions

Drizzle builds one relational query builder for every schema table when it
creates a database object, and it creates one for each transaction and each
savepoint. With the Paperclip schema that is about 100 KB per transaction.
`createDb` therefore opens transactions through a second Drizzle client on the
same postgres.js client, created without the schema, and builds `tx.query` the
first time a transaction reads it (`packages/db/src/lazy-transaction-queries.ts`).
`db.query`, `tx.query`, and `tx._` keep their contents. `BEGIN`, `SAVEPOINT`,
commit, rollback, and connection reservation remain Drizzle's and the driver's.

Measure the cost of a transaction and a savepoint with the command below. It
needs Node.js 25 or later, because Node.js 24 has no V8 allocation counter, and
it stops with that message on an older runtime:

```sh
cd packages/db
TSX_DISABLE_CACHE=1 node --expose-gc --import tsx scripts/benchmark-transaction-allocation.ts
```

<a name="source-doc-database-client-internals--published-postgresql-driver"></a>

##### Published PostgreSQL driver

`@paperclipai/db` bundles its exact reviewed `postgres` version. The normal
`scripts/prepare-bundled-package.mjs` staging step applies the tracked driver
patch before packing the package. This delivers the same connection lifecycle
and queue fixes to npm consumers that the workspace receives through pnpm.
When updating the driver, update its exact version and tracked patch together,
then verify the staged and normally installed driver payloads.

Both the DB package and the CLI bundle the matching exact Drizzle package
beside this driver. The CLI needs this pair because its build includes DB
source. Keep `postgres` and Drizzle external to the CLI JavaScript build.
The installed Drizzle PostgreSQL adapter resolves its driver from its own
package location. A hoisted ORM cannot use a driver nested in another package.
The normal staging owner therefore keeps the pair together in each tarball.
The publish-manifest generator retains the CLI bundle declaration.

---

<a name="source-doc-testing-native-remote-continuity"></a>

## Native remote continuity regression

来源 `doc/testing-native-remote-continuity.md`

<a name="source-doc-testing-native-remote-continuity--native-remote-continuity-regression"></a>

### Native remote continuity regression

The opt-in case in
`server/src/services/native-runtime/native-runner-restart-recovery.integration.test.ts`
runs the real executor, PostgreSQL, TLS ingress, Rust runner, remote file transfer,
and backup validation against a deterministic fake Codex process in Linux. It
checks the same runner process identity and one provider process across three warm
turns, provider history reuse, and verified suspension at idle close. Separate
cases kill the actual controller process and recover the next turn. They reject
a live execution lease and a replacement sandbox before reconnecting. Legacy
checkpoints and changed process configuration require verified suspension and
replacement, while preserving the conversation and starting each turn once.
Recovery can restart a provider to refresh its tool contract; process reuse is
required for ordinary healthy follow-ups.
The `stale-projection` case leaves a full local control projection from just
before the prior run's terminal while its database checkpoint is complete. It
must refresh that same-run projection before the next turn, then preserve the
same Runner and provider history through another healthy follow-up. This is a
controlled cache fault, not a reconstruction of a historical incident.
Each recovery case includes another healthy turn after the recovered turn and
asserts that it does not start another runner or provider process.
The `warm-suspended` case suspends the first turn, resumes the second turn,
then keeps that controller warm for the third turn. It must retire the first
turn's local suspension receipt so the third turn can reuse the resumed Runner
and provider history without a second process or repeated turn.
The `finalizer-wait` case gives the completed predecessor a live finalization
lease. The next run must wait without starting a provider turn or consuming an
attempt. After lease release, one durable resumption claim continues that same
run and preserves provider history through the third turn.
The same-server case also starts preparation lease renewal during recovery and
holds instruction collection open past a renewal tick after coordinator release.
The executor must acquire renewal before preparation releases its reference, then
stop renewal before releasing the coordinator. Completion must not detach the
retained runner or strand the next turn.
Buffered transport messages and close notifications can arrive synchronously on
subscription. The controller must register the connection before subscribing so
completed message processing can drain and the suspended session can retire.
It does not qualify a live model or a sandbox provider API.

The `diskless` and `diskless-per-turn` cases delete both native controller
directories after A completes, continue in a separate B process, delete those
directories after B completes, and continue in C. They use the production source
selector and snapshot rebinder for per-turn admission, followed by the real
native executor. They do not inject PRP files or edit leases to produce recovery.
Warm mode verifies compatible process reuse; per-turn mode verifies the existing
suspension and history-resume policy. These component tests preserve workspace
and remote sandbox storage, and use one source revision in three processes.
They do not qualify distinct application releases or complete webserver disk loss.

`native-controller-recovery.integration.test.ts` separately verifies encrypted
database discovery, one-source import, idempotency, live-owner waiting, corrupt
bindings and paginated inventory. `native-recovered-owner-followup.test.ts`
admits a per-turn follow-up after recovery committed an owner that never saved
a suspension receipt, and keeps unsettled or ambiguous owners held. It also
retries from that owner after an earlier follow-up failed before provider work,
and keeps any follow-up with provider or controller evidence as the source.
`native-session-resume-projection.test.ts` retains the 32-candidate and
newer-progress barrier checks. Snapshot transaction
counts and stale-generation rejection are exercised by the control-plane port
tests; incomplete-publication retention is exercised by the expiration tests.

The cold Codex transport regressions additionally retain a real provider event
after completion, hold its persistence callback and require the original source
tuple and Runner outbox to survive until acceptance. A separate case deletes the
controller cache after its staged target is durably recorded and resumes through
the same source before target attachment. Unknown semantic tails must stay held
without target tool dispatch or a fabricated response. The staged restart helper
and classifier tests cover target discovery before its first session snapshot,
exact encrypted source/header/artifact bindings and the existing compatibility
rebinder. Source accounting tests use real PostgreSQL to distinguish immutable
receipt replay, equal finalized usage and late usage posted to its owning run.
Handoff crash tests must restore the exact queued command or authenticated
receipt, reuse the verified physical Runner and preserve endpoint binding. Test
both direct callbacks and the same guest listener when that ingress is enabled;
changing an endpoint or losing physical proof must hold recovery.
These component cases do not replace the normal three-controller Daytona gate.

Per-turn plugin continuation uses a stopped checkpoint on a replacement lease.
The executor tests cover Claude and Codex, including reopening blocked work.
The lease-authority integration test uses PostgreSQL to check that checkpoint
discovery cannot launch work or bypass a termination receipt. A stale negative
availability flag requires a fresh provider status before the checkpoint can
be read for continuation. It also checks that a follow-up can resume while the
predecessor's lease release is held, using the stop receipt that the task
recorded when it settled. A receipt for another task, a second predecessor
lease without stop proof, or a release that has started and not settled still
refuses continuation. The test holds a real lease release inside the provider
call and checks that the follow-up is refused until that release settles.
Each refusal is checked by the reason that it names.

The executor can restore one quarantined journal in the same session scope.
It requires a terminal prior run, completed commands, a terminal event, and an
identity-matched suspended plugin checkpoint with no pending delivery or cleanup.
Multiple candidates, contradictory direct state, and unfinished work still fail
closed. Recovery preserves the journal and the provider's existing state owner.
Do not delete a quarantine or change database ownership to force continuation.

Use a disposable Linux container with Node.js, `sh`, `tar`, `base64`, `ps`, and
`setsid`. Build `paperclip-runnerd` and `fake-codex-app-server` from the checkout's
`packages/paperclip-runner/runner/Cargo.toml` for that container's architecture.
Keep the Linux runner binary on the host as well: the product hashes and stages
that artifact. Put the fake provider at `/opt/continuity/fake-codex-app-server`
inside the container. Do not put credentials in this container.

Start the container with `--init` and publish container port 43127 on localhost.
Read its assigned port with `docker port CONTAINER 43127`; an automatic host port
can change after a container restart. The test opens a local TLS tunnel to this
port. Create a test-only certificate and key:

```sh
openssl req -x509 -newkey rsa:2048 -nodes \
  -keyout /tmp/continuity-test.key -out /tmp/continuity-test.crt \
  -days 1 -subj '/CN=localhost' \
  -addext 'subjectAltName=IP:127.0.0.1,DNS:localhost'
```

Create an executable wrapper on the host at `/tmp/continuity-fake-codex`:

```sh
#!/bin/sh
if [ "$1" = '--version' ]; then
  echo 'codex-cli 0.999.0'
  exit 0
fi
exec /opt/continuity/fake-codex-app-server \
  --state-file-in-codex-home --durable-turn-ids --record-process-start \
  --call-log "$PWD/provider-calls.log" "$@"
```

Run the test with the container name, current host port, and Linux artifact path:

```sh
NODE_EXTRA_CA_CERTS=/tmp/continuity-test.crt \
PAPERCLIP_TEST_RUNNER_TLS_KEY=/tmp/continuity-test.key \
PAPERCLIP_TEST_RUNNER_CONTAINER=CONTAINER \
PAPERCLIP_TEST_RUNNER_PORT=HOST_PORT \
PAPERCLIP_TEST_LINUX_RUNNER_BINARY=/path/to/linux/paperclip-runnerd \
PAPERCLIP_TEST_FAKE_CODEX_WRAPPER=/tmp/continuity-fake-codex \
pnpm exec vitest run \
  server/src/services/native-runtime/native-runner-restart-recovery.integration.test.ts \
  -t 'preserves remote warm continuity' --maxWorkers=1
```

The caller owns the disposable container. Remove it after the run, including
after failure; failed cases can retain remote processes and files for inspection.
The test cleans up its database and host session directories.

<a name="source-doc-testing-native-remote-continuity--replacing-the-main-server"></a>

#### Replacing the main server

Remote native runners admitted with durable controller persistence tolerate up
to five minutes without the main server. The sandbox keeps its process, provider
turn and event outbox. Server-dependent tools wait for reconnection; work already
accepted into the queue resumes through normal admission. A single offline web
server cannot accept new HTTP requests during that interval.

Cloud operators can read `GET /api/instance/task-drain?upgradeReadiness=1`
with existing instance-control authority. The version 1 `upgradeReadiness` report
counts current remote executions with a bound current-format encrypted header and a live owner lease.
The checkpoint owner authenticates/decrypts that header and delegates version and identity
inspection to Runner; the identity must match the run, session and runner. Ordinary
sandbox runs bind their workspace identity; plugin tasks bind their active dispatched
environment lease and need no workspace-sync descriptor.
Accepted terminal results can also qualify through their existing finalization
owner. This requires the exact accepted result and contract, a remote workspace,
and its retained provider lease or successful workspace barrier. Committed work
also needs its applied decision and assessment. Unknown physical owners and
finalizer leases beyond the five-minute budget remain blockers. The observation
does not request stop proof or take a lease. Copyback still requires the old
worker's signed stop receipt and an atomic owner claim. Committed projections
use the existing accepted-result and decision receipts.
Legacy/local executions, missing identities/checkpoints, foreign/expired owners,
in-flight admission, and an incomplete census prevent a positive report. It
returns aggregate counts only. The request does not stop admission, detach a
runner, or authorize new work. Ordinary drain reads do not perform this SQL.
The explicit probe uses read-only transactions, a two-second statement timeout,
a one-second lock timeout, and at most 1,001 run rows. A census cancelled by either
budget answers 503 with code `upgrade_readiness_census_unavailable`, the budget that
ended it and its elapsed time; Cloud treats that like any other unavailable probe.
The answer also counts `consecutiveMisses` since the last completed census on that
database. The first miss is logged but not sent to crash reporting, because Cloud
probes again; a repeated miss with no completed census between them is reported.
Only a run that passes every other restartable check reads its run events. Post-result inspections share a two-second scheduling
budget; after it expires, unchecked candidates remain blocking. An in-flight
inspection retains its SQL statement timeout. Header reads are capped at 256 KiB each and 8 MiB total;
oversized, malformed, legacy-format or local evidence falls back to the ordinary drain.
This bounded header probe does not validate every journal record or prove a live sandbox. This is an observation; the existing shutdown and
startup owners still perform the actual handoff and enforce Stop and fencing.

The report also carries an additive `handoff` object, which a deployer can adopt
in place of the top-level `ready`. The top-level version 1 fields keep their
meaning: `blockingRuns` counts every execution without adoption evidence, and
`ready` is false while any exists or an admission is in flight. `handoff`
(its own `version: 1`) separates work a graceful server replacement would lose
from work that is only in flight:

| Field | Meaning |
| --- | --- |
| `recoverableRuns` | Same count as the top level: a successor adopts these running executions. |
| `restartableRuns` | Runs marked `running` that have launched no agent work. Restart recovery starts the same work again without a Retry. |
| `blockingRuns` | Executions that are neither. A swap would interrupt started agent work that no successor can adopt. |
| `pendingWakes` | Same count as the top level, reported for information. It does not affect `handoff.ready`. |
| `unsavedWakes` | The pending wakes that have not committed their wake request and queued run. They exist only in this process, so a swap can lose them. |
| `ready` | `true` when the instance is not draining, the census is complete, and `handoff.blockingRuns` and `handoff.unsavedWakes` are 0. |

A run is restartable only when all of this holds: the agent uses the
`paperclip_runner` adapter; the run has no process identity, no provider session
before or after, no checkpoint header and no dispatched runner task; no
execution-start event exists (`native.process_start_requested`,
`native.process_identity_recorded`, `adapter.invoke`, `tool.execution.started` or
any runner-sourced event); and it is either a native run in the `observed` phase
with preparation fencing and an unsettled finalization record, or a legacy run
still in the `preparing` stage under a recorded controller. Follow-up runs that
carry a previous provider session, local adapters and legacy runs with a child
process stay blocking. An execution the census could not observe also blocks.

`pendingWakes` counts wake admissions in flight inside this process, not queue
rows. An admission commits its wake request and its queued run in one
transaction; after that it only dispatches saved rows, and the next server
dispatches queued runs at startup. Before that commit, for example while it
waits on the agent row lock, nothing is saved. Shutdown waits at most 30 seconds
for in-flight admissions and then exits, so an unsaved admission can be lost.
`handoff.unsavedWakes` counts those and keeps `handoff.ready` false.
A positive report alone does not prove hosted upgrade continuity.

Retain Postgres and the instance secret encryption key across deployments. The
private `native_runner_checkpoints` journal holds encrypted authentication state,
commands, and acknowledged event cursors. These records are company/run scoped
and are not part of public run projections. The replacement reconstructs its
local controller cache and authenticates the recorded running artifact, even
when its own installed runner binary differs. It does not stage a new binary
over the running process.

The runner package owns checkpoint encoding, validation, restoration, and command
classification. Its persistence callback exposes opaque records and explicit
ownership metadata. The server owns encryption and transactional lease checks;
heartbeat discovers eligible runs through the native runtime. Tool recovery uses
the current tool authority, including receipt decoding and read policy. Transport
adapters retain ownership of protocol response envelopes.

Checkpoint v2 stores authority, command records, a small cursor, and recovery
control events. It excludes ordinary `item.delta` output. `usage.reported` updates
are coalesced: only the latest one is included when a control change triggers a
checkpoint. Priority-zero events always retain their durability barrier. The
writer receives changed records, exact removed keys, and an initial replacement
flag and applies them under the owner lock. The format remains encrypted and
company/run bound. The decoder reads v1 as well as v2 checkpoints.

There is no event batching timer. Streaming text/usage does not call the external
checkpoint writer. Authentication, commands/results, semantic inputs, lifecycle
and other control events still commit before their acknowledgement or effect is
released. A failed control commit closes the connection, leaving the unacknowledged
input in the runner outbox. Remote controller caches also skip per-chunk file
writes; local-only controllers retain their full file journal. Existing application
event/log callbacks remain; this does not remove accounting or business writes.
Unknown event kinds retain the conservative persist-before-ack behavior.

Externally persisted controllers use Postgres as their durable store. Their
local file becomes a marker that requires restoration from the external
checkpoint before restart. Ordinary control changes do not rewrite a second
local journal. The sandbox runner keeps its own journal.

Checkpoint transactions share a separate pool capped at three connections per
server database client. They queue without occupying the application pool or
the existing lease-renewal pool. This can delay a control acknowledgement during
a burst; it does not release that acknowledgement before its commit. The cost is
up to three additional active database connections per instance, not per agent.
There is no new SQL per text chunk or while idle, and the number of control
transactions is unchanged. SQL cost collection must include the checkpoint pool.

The cap follows a bounded 2 → 3 → 4 → 2 diagnostic: both cap-2 trials failed
the existing burst-drain gate; 3 was the smallest tested passing cap. Retain
those failures and the diagnostic separately. The subsequent native feature-cost
comparison uses the common current DB factory and equal cap-3 policy for both
variants, so its baseline is a controlled baseline rather than the unmodified
historical cap-2 configuration. All existing benchmark gates remain unchanged.

A sparse checkpoint is marked `checkpointEventPolicy: "control-v1"`. Its peer must
advertise `recoveryCursorVersion: 1`. During reconnection the controller echoes the
runner's durable `resume.ackedSourceSeq` as `recoveryAckedSourceSeq` in the signed
authentication challenge. The runner verifies that exact value against its state;
the controller uses it only after client proof and current-owner admission pass.
The controller can then advance over already-acknowledged streaming output absent
from Postgres. It still requires contiguous new events and validates retained
replays. Unacknowledged output and control events replay from the runner's existing
disk outbox. No second remote journal or new polling loop is introduced.

The live event window keeps the latest identity, turn, result and usage anchors,
as well as unsettled semantic inputs, through long output streams. The 4,096-event
and 500-command limits remain. This checkpoint is intentionally not a complete
transcript. With local-only logs, an abrupt crash can lose a display projection
already acknowledged by the controller. The opt-in `s3_segments` log backend
checkpoints its canonical native export cursor in S3 and replays missing records
from the existing validated `heartbeat_run_events` source on takeover. This adds
no payload writes or per-record checkpoint transactions. Generic process output
and optional raw provider sidecars have separate durability boundaries. See
[run evidence storage](AGENTS-AND-RUNS-2.md#source-doc-run-evidence-storage). The same provider turn continues;
recovery never reruns provider work to reconstruct display text. Tool outcomes
and terminal state retain their durable barriers.

Rollback must use a controller that understands sparse checkpoints and the signed
recovery cursor. A v2 decoder alone is insufficient. Runners admitted before this
release do not acquire the new protocol capability or grace period retroactively.

Completed checkpoints are pruned opportunistically at server startup using the
native harness backup enabled, dry-run, and retention-days settings (seven days
by default). This is a minimum retention age, not a deletion deadline: a record
that becomes eligible after startup remains until the next server restart.
The shared delivery coordinator drains bounded startup pages, retries failed
work, and preserves pending startup work across admission drain. It becomes
quiet after completing the pass, including when protected history remains.
The existing hourly filesystem sweep does not query database checkpoints.
The database pass also works with empty controller storage. A partial header index
keeps candidate discovery separate from event payloads and runs with no retained
checkpoint. Each page checks at
most 200 candidates and deletes at most 50 run checkpoints. It keeps checkpoints
unless every run in the session is finished and old, all related issues are old
and closed, finalization has settled, and no execution pointer, recovery owner,
live environment lease, or saved task-session pointer refers to the session.
Expiration locks finalizations and increments their controller generation before
deletion to fence late writers, including warm predecessors. Business records and
tool receipts remain. Closed sessions with saved resume pointers can therefore
outlive the retention age; age alone never authorizes deletion.

Expired-controller recovery reuses the existing orphan sweep's active-run
inventory. Checkpoint lookups occur only for native runs with an expired lease
and no tracked execution. There is no additional idle checkpoint scan; startup
recovery remains the first adoption path and the orphan cadence retries concrete
unowned active runs while ownership is unresolved.

Opportunistic checkpoint retention stops after three failed passes in a startup,
including candidate-query failures. It leaves retained rows intact, logs the
deferred work and becomes quiet. The next startup can retry; a persistent storage
or permission failure must not create an indefinite one-second database loop.

Plugin-owned workspace tasks use the same journal and recovery window. Their
task owner verifies the saved identity and running status through the task API,
then reconnects using the original active lease. It never fabricates a local PID
or submits another task during adoption. Shared recovery dispatches the task
claim; the plugin module retains task-protocol parsing and process ownership.
Local, SSH, and sandbox drivers retain their existing process identity checks.

Remote execution leases expire after 60 seconds and renew every 20 seconds.
Recovery grants that full lease from the database clock after locking the owner
row, rather than from an earlier batch observation before cleanup or other claims.
Fresh admission starts renewal immediately after its claim commits, before
accounting history, retained-session cleanup or other preparation. The startup
owner holds that same renewal through execution and drains it on preparation
failure; recovery retains its existing shared preparation/execution owner.
The local confirmed deadline starts immediately before the renewing UPDATE,
after connection and row-lock acquisition. A monotonic clock accounts for the
UPDATE/commit response delay without subtracting the earlier pool wait or
depending on synchronization with the database clock. Late responses cannot
restore a controller that has already lost local authority.
Graceful shutdown detaches and releases the lease. Startup and the existing
orphan sweep claim eligible expired owners; another container's PID is not
ownership proof. The runner reconnect window is seven minutes, providing margin
for the five-minute outage, lease expiry, and connection setup. Stop, company
scope and normal admission gates retain precedence. A completed tool receipt can
restore a lost response. Safe reads recheck current authority. An uncertain
external mutation is not executed again without outcome evidence.

Title and feedback recovery use their existing receipt owners, including their
normal input normalization and authorization. Semantic mutation recovery reads
under the same receipt lock as ordinary retries. Creation and reassignment
replay only their existing idempotent wake-up suffix after finding a matching
receipt; they cannot enter the mutation or cancellation path when a receipt is
absent. Monitor recovery uses the parsed input and preserves the saved deadline.
`tool-receipt-recovery.integration.test.ts` exercises lost responses, failed
post-commit dispatch, normalized keys, missing receipts, later title edits and
Stop, checking the independent business rows and audit effects before and after.

Instruction update/restore tools recover their existing `instruction:<callId>`
receipts through the instruction mutation owner. Recovery rechecks the current
target permission, active run and exact arguments under the normal receipt lock;
it cannot reserve or repeat a filesystem write. Missing receipts remain held,
including a receipt removed between inspection and locked replay. The real
Postgres/filesystem integration tests lose the commit acknowledgement for both
tools and verify one write, one audit effect, current-permission revocation and
Stop precedence. The optional `PAPERCLIP_TEST_DATABASE_URL` test host always uses
a new owned database, never its existing data.

The first rollout does not extend grace already configured in an old runner.
The contract starts with runners admitted by the updated server. Legacy stdio
adapters, database loss and destroyed sandboxes are outside this guarantee.

The empty-controller-cache test uses a real Rust runner and scripted provider
in separate directories, removes the controller directory, then restores solely
from Postgres. It waits for natural lease expiry and checks unchanged
runner/provider process identities and one provider turn start. It explicitly
restores the transport checkpoint, so it does not prove application startup
discovery by itself. Build the host runner and fake provider first, then run:

```sh
PAPERCLIP_TEST_CONTROLLER_OUTAGE_MS=300000 pnpm exec vitest run \
  server/src/services/native-runtime/native-runner-restart-recovery.integration.test.ts \
  -t 'adopts the same runner from Postgres' --maxWorkers=1
```

This is protocol and persistence evidence. The separate
`everyday-workflows.runner-codex.daytona.recover-controller` Product E2E cell
qualifies the actual Daytona/provider path, including completion and workspace
finalization. Neither test substitutes for the other's failure boundary.

The explicit `daytona-restart-continuity.runner-codex.daytona.recover-controller`
cell fixes the outage at 300 seconds and adds a second replacement after
completion. Its new turn executes the saved project through normal admission.
The oracle compares hashed native/provider session identities and requires a new
completed tool receipt and correct answer. An installed A/B/A artifact manifest
uses the last replacement for this retained-session continuation/rollback check.
The general everyday suite retains its 125-second default. These intervals are
fault tests, not permitted HTTP deployment downtime. Both fixtures retain the
workspace and remote sandbox; they do not prove whole-webserver disk loss.

The dedicated suite's version 6 uses the existing reusable warm environment,
with a 15-minute provider idle window and unchanged 60/300/420-second ownership,
outage and reconnect limits. Its prior per-turn/no-reuse measurement failed
retained native/provider identity and remains failed. The test retires the whole
`runtime/paperclip-runner` directory, including provider failover-backup bytes.
Per-turn application qualification after sandbox disposal and this disk loss
therefore awaits the provider-backup owner's durable storage contract; logical
native checkpoints do not replace provider history or weaken the identity oracle.

The rollback reader must support both the recovery envelope and the settled PRP
v2 idle goal suffix. Record its actual source commit and installed tree hash.
An older reader rejecting that journal is an unsupported rollback, not a pass.
A backported compatibility build is a development fixture until it is released;
do not describe it as a previously published version. Distinct source-controller
tests, compiled native-module tests, installed CLI startup and the full Product
E2E journey provide different evidence and must retain those scope labels.

<a name="source-doc-testing-native-remote-continuity--database-cost-qualification"></a>

#### Database cost qualification

`scripts/benchmark-native-controller-recovery.ts` compares a pinned source
baseline with the candidate's real PRP writer, control-plane snapshot port and
lease renewal. It uses identical fixtures with 300 controllers and 10,000 prior
tasks, in baseline/candidate/candidate/baseline order. `steady` distributes control
checkpoints; `burst` aligns them every five seconds. `pilot` checks instrumentation
with ten controllers. No provider is called.

Run on an otherwise idle disposable Linux Postgres cluster with
`pg_stat_statements` preloaded and its extension available. Give Postgres and the
Node client two CPUs and 1536 MiB each. Set these explicit inputs:

```sh
BENCH_DISPOSABLE_POSTGRES=1 \
BENCH_DATABASE_URL=postgres://postgres:fixture-password@127.0.0.1:5432/postgres \
BENCH_BASELINE_ROOT=/absolute/path/to/pinned-baseline \
BENCH_REPORT_ROOT=/absolute/path/to/new-report-directory \
BENCH_POSTGRES_CGROUP=/absolute/path/to/postgres-cgroup \
node --import ./cli/node_modules/tsx/dist/loader.mjs \
  scripts/benchmark-native-controller-recovery.ts steady
```

The baseline needs the same installed dependency versions and built workspace
packages. It supplies the baseline writer, snapshot port and PRP controller;
the request fixtures, renewal path and pool policy are common controls. When
running an exported tree without Git metadata, supply its exact
`BENCH_BASELINE_REVISION`, `BENCH_CANDIDATE_REVISION` and
`BENCH_CANDIDATE_DIFF`. Record the export source and verify its bytes separately.
Use a fresh report directory for every attempt. Only new random databases are
created; successful trial databases are dropped, and the owned template remains
for inspection until the disposable cluster is removed.

The report counts SQL across all three pools, actual snapshot/PRP transactions,
changed records/bytes, WAL, database CPU, sampled memory, pool admission,
transaction latency and database request latency. Pool admission ends at
connection assignment/BEGIN encoding; BEGIN response time is separate.
Postgres execution time includes lock waits. A 25 ms observer uses PostgreSQL's
`pg_locks.waitstart` to report duration bounds for observed lock episodes by pool.
The pilot calibrates it against an intentional 250 ms row-lock wait. Short waits
can be missed, and delayed samples widen the estimated upper bound. The nominal
40 observer queries per second contribute to measured database CPU and statement
statistics. Reports include actual sample counts, sampling gaps, CPU pressure,
quota throttling and the measurement harness hash. They do not provide exact
lock-exclusive SQL execution time or HTTP latency; this is component load
qualification.

Correctness and absolute gates must pass for acceptance.
Dropped operations invalidate paired comparisons. The report retains failures
and refuses an overall pass if p99, drain, throughput, memory, CPU or the 10%
relative regression gate fails. Do not change pool limits to conceal a failure.

<a name="source-doc-testing-native-remote-continuity--required-native-usage-acceptance"></a>

#### Required native usage acceptance

Built-in native remote Runner execution accepts structured accounting before
its PRP transport ACK. `usage.reported`, turn-start, and turn-terminal facts
produce immutable `run_usage_receipts` rows. The receipt stores only structured
usage and turn identity. It does not depend on output logs or raw trace capture.
The source UUID derives from the run and Runner identity. Provider-turn IDs and
turn-start source facts preserve aggregation when several provider turns share
one PRP envelope turn. Source event IDs and
sequences remain stable across receiver replacement. Repeated delivery checks
the saved fact and does not create another receipt for the same report.

A failed receipt transaction rejects acceptance. The remote Runner keeps its
outbox report and reconnects through its existing protocol lifecycle. A lost
commit response can replay the same immutable receipt. A replacement receiver
restores accepted per-turn aggregation from Postgres, then accepts pending
reports from the same producer. The existing source fence prevents a retired
producer from replacing the current source's usage. Missing or partial usage
keeps accounting pending; it does not produce a zero-cost charge.

The native session authority epoch supplies the current run's accounting owner
to reused warm transports. The usual controller checkpoint and generation checks
still control transport acknowledgement and attachment. Ledger settlement,
pricing, reservations, and budget enforcement retain their existing owners.
No accounting receipt directory is created for this supported remote path.

Local native execution, legacy adapters, and external Dot/Muse execution retain
their existing recorder behavior. This change does not establish disposable-web
accounting durability for those paths. Server-originated model calls keep their
existing admission and settlement records. No S3 accounting spool is introduced.
The independent run-log/trace storage change can consume its own persisted
sources; output acceptance is not accounting acceptance.

Run the focused PostgreSQL/Runner experiment with:

```sh
pnpm exec vitest run server/src/services/native-runtime/native-usage-delivery.integration.test.ts --maxWorkers=1
```

The provider fixture emits a real PRP usage report through the durable Rust
Runner. A PostgreSQL trigger fails receipt insertion. The test removes the first
receiver directory, replaces its accounting owner, reconnects the same Runner,
and independently reads the receipt and ledger. The provider is controlled;
no paid provider request is made. Additional cases cover lost commit responses,
replay conflicts, per-turn aggregation, partial usage, source replacement, and
budget holds. Optional log and trace callbacks are absent from the experiment.

The cold fixture build runs before opening PostgreSQL, with the existing native
integration build budget. PR CI routes this suite through the existing cached
native Runner lane. CI builds the release fixture; local execution uses debug.
The behavior test has its own bounded receiver/process deadline after compilation.

<a name="source-doc-testing-native-remote-continuity--codex-usage-authority-and-release-order"></a>

##### Codex usage authority and release order

The qualified Codex producer keeps its current-run baseline and latest session
totals in its existing durable provider state. It observes historical resume
snapshots, preserves that baseline across process recovery, and resets the
baseline to the latest totals when attaching the next run. Multiple request
reports therefore emit the whole run delta, rather than the provider's last
request. Regressing or incomplete live counters cannot certify completion.

Authoritative Codex reports carry `runDeltaBasis: "run"`. This requires a Runner
artifact built from the provider baseline implementation in this change. A
version string alone does not establish support; use the qualified artifact
digest. Existing unmarked Codex reports remain incomplete and unpriced in the
new accounting path. Their budget debt remains pending for reconciliation.
No deployed Runner artifact has been qualified by this source-only change.

PRP negotiates envelope versions and the admitted Runner digest. It does not
negotiate this usage payload field. The existing event envelope validators leave
usage payloads open, but an old standalone usage-schema consumer rejects this
new field. Update receivers and strict usage-schema consumers first, then
release the matching Runner artifact before claiming this durability guarantee.
Finish or explicitly reconcile older admitted Codex runs during cutover. Do not
claim that an old producer's final-request delta is a whole-run receipt.

Heartbeat completion reads the current immutable accepted receipt, including its
saved exact rate-card amount and provenance. It does not reprice with current
rates or replace that accepted estimate with an absent provider dollar amount.
The terminal UPDATE preserves the current producer-owned accounting projection
atomically. If another report arrived after completion read its checkpoint, the
newer receipt, readiness, price, and budget exposure win; unrelated session and
completion metadata can still update. A newer partial receipt stays pending.
Non-accounting attachment control events keep their existing handoff acceptance;
an old run's accounting report still cannot acquire a successor's authority.

The provider drains its bounded settled-turn usage tail before publishing the
terminal event that closes the run. An authoritative active goal keeps its
existing continuation path unless an uncorrected completion rejection closes
the run. The
same owner predicate selects both final usage drain and terminal outcome. A
completed turn remains authoritative after a
fully drained provider exit; ordinary session-exit handling still records an
unavailable process independently. This keeps a late cumulative increase on the old run before the
next run resets its baseline. Readiness and attachment retain accounting facts
in the existing provider checkpoint instead of discarding them, including facts
consumed before a later quiescence error. An increase
that arrives after authoritative completion requires explicit reconciliation:
PostgreSQL rejects changed finalized native usage or authoritative monetary evidence, so the existing Runner
outbox retains it under the old source identity without another charge. Equal
snapshots are harmless. No recurring scan or automatic adjustment is added.

If delayed usage arrives after attachment and cannot belong to the current
provider turn, the provider retains its cumulative evidence and the matching
saved prior identity, leaves the successor baseline unchanged, and emits a
failed run terminal. The existing reconciliation lifecycle blocks further work,
including after restart. Unknown older ownership stays explicit rather than
being inferred from provider-supplied run identity. Manual reconciliation or a
fresh session is required for this rare unsupported timing case.

Prior-turn increases are checked against the saved attachment baseline, even
when a successor has already reported a higher session total. Required usage
bypasses the optional diagnostic limit. An affected successor publishes an
explicit incomplete usage report before failure; this preserves known budget
exposure without settling ambiguous usage. That required report and its receipt
retain the accounting measurements and matching saved prior identity, so an
optional diagnostic acknowledgement cannot discard reconciliation evidence.

<a name="source-doc-testing-native-remote-continuity--shared-allocation-ingress-retirement"></a>

#### Shared allocation ingress retirement

The `retires the completed child listener` cases in
`native-session-executor.test.ts` use the actual executor and warm registry,
PostgreSQL ownership rows, and real local TCP listeners. The provider process
boundary is supplied by the fixture. The listeners use an ephemeral test port;
production provider ingress keeps its fixed port. A completed child's listener
must close before a distinct parent session binds in that allocation. The child's
accepted result stays unchanged.

```sh
pnpm --filter @paperclipai/server exec vitest run \
  src/services/native-runtime/native-session-executor.test.ts \
  -t 'retires the completed child listener'
```

Controls cover foreign companies, allocations and workspaces; live or unaccounted
owners; changed controllers, reassignment and competing leases; workspace-lock
and cancellation races; unconfirmed close; and controller, Stop and writer
changes inside awaited close. The latter must prevent parent backend invocation
even when the old listener has closed. These local checks do not identify
a hosted conflicting PID or prove a hosted provider Stop or recovery.
