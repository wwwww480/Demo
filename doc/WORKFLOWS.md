# Tasks, collaboration and automation

**第 1 部分** · [第 2 部分](WORKFLOWS-2.md)

- [Release Channels](#source-doc-channels)
- [Headless Paperclip Tutorials](#source-doc-headless-tutorials)
- [Private tasks and projects](#source-doc-issue-privacy)
- [Low-Trust Presets](#source-doc-low-trust-presets)
- [Task search relevance](#source-doc-search)
- [Task Management Data Model](#source-doc-tasks)
- [Toast semantics](#source-doc-toasts)
- [Company deletion with chat endpoints](#source-doc-company-chat-deletion)
- [Composer Stop and task controls](#source-doc-composer-stop)
- [Company decision models](#source-doc-decision-models)
- [HTML artifact previews](#source-doc-html-artifact-previews)
- [Rich link status caching](#source-doc-link-previews)
- [Interested transcript delivery](#source-doc-live-transcript-delivery)
- [Memory Landscape](#source-doc-memory-landscape)
- [Starting in chat](#source-doc-onboarding-chat)
- [Project environments and repository storage](#source-doc-project-environment-compatibility)
- [Project source repositories](#source-doc-project-repositories)
- [Recoverable disk cleanup](#source-doc-recoverable-disk-cleanup)
- [Skills on ephemeral web servers](#source-doc-skill-ephemeral-web-servers)
- [Installed skill package storage](#source-doc-skill-package-storage)
- [Skills and teams catalog](#source-doc-skills-and-teams-catalog)
- [Board UI internals](#source-doc-ui-internals)

<a name="source-doc-channels"></a>

## Release Channels

来源 `doc/CHANNELS.md`

<a name="source-doc-channels--release-channels"></a>

### Release Channels

Paperclip ships on four channels. Pick the one that matches your appetite for
freshness versus stability — switching is just a matter of which version you
install.

| Channel | What it is | Updates | npm | Docker |
| --- | --- | --- | --- | --- |
| `stable` | The recommended release | every week or two | `paperclipai@latest` | `ghcr.io/paperclipai/paperclip:latest` |
| `beta` | Release candidates soaking before stable | when promoted | `paperclipai@beta` | `ghcr.io/paperclipai/paperclip:beta` |
| `nightly` | Yesterday's merges, smoke-tested as a unit | once a night | `paperclipai@nightly` | `ghcr.io/paperclipai/paperclip:nightly` |
| `canary` | Every merge to `master`, as it happens | many times a day | `paperclipai@canary` | `ghcr.io/paperclipai/paperclip:canary` |

<a name="source-doc-channels--choosing-a-channel"></a>

#### Choosing a channel

**stable** is the right choice for almost everyone. It only moves when a
release has been explicitly vetted and promoted by a maintainer, and every
stable must first soak as a beta for at least 3 days.

**beta** is for people who want the next stable early. A beta is a nightly
that a maintainer hand-picked and explicitly promoted behind an approval
gate, and it is re-smoked after publishing. Betas are the release candidates:
what you run on beta today is what stable becomes a few days later.

**nightly** is for people who want new features quickly but not the churn of
tracking every merge. Once a night, the newest master build that published
green is run through the full release smoke suite (real Docker container, real
onboarding flow, browser-driven). Only if that passes does it ship as the
nightly. If smoke fails, there is no nightly that night — the channel never
ships a build that failed its checks.

**canary** is the bleeding edge: it publishes on every merge to `master`.
It is primarily the lane that continuously exercises our release automation,
but it's available to anyone who wants the newest bits and accepts the risk.

<a name="source-doc-channels--installing-from-a-channel"></a>

#### Installing from a channel

npm / npx:

```bash
npx paperclipai@latest onboard    # stable
npx paperclipai@beta onboard
npx paperclipai@nightly onboard
npx paperclipai@canary onboard
```

Docker:

```bash
docker pull ghcr.io/paperclipai/paperclip:latest    # stable
docker pull ghcr.io/paperclipai/paperclip:beta
docker pull ghcr.io/paperclipai/paperclip:nightly
docker pull ghcr.io/paperclipai/paperclip:canary
```

Every image is also published as `:sha-<short-sha>` for exact pinning, and
stable images additionally get `:YYYY.MDD.P` version tags.

<a name="source-doc-channels--seeing-where-you-are"></a>

#### Seeing where you are

```bash
npx paperclipai channels
```

prints every channel with the version it currently resolves to, the install
command for each, and which channel your install follows (with `--json` for
scripting).

<a name="source-doc-channels--switching-channels"></a>

#### Switching channels

For a managed CLI install, use `paperclipai update` with `--latest`, `--beta`,
`--nightly`, or `--canary` to switch to any published channel. Later updates
without a channel flag stay on the recorded channel. Exact versions selected
with `--version` remain pinned.

For an ephemeral npm / npx install, channel choice comes from the dist-tag in
the install command. Moving forward (stable → nightly) is always safe. Moving
backward (nightly → stable) can mean running an older schema than your data was
created with — treat a downgrade like a restore and keep a backup of your data
directory before switching down.

<a name="source-doc-channels--reading-version-strings"></a>

#### Reading version strings

The version tells you which channel a build came from:

- `2026.807.0` — stable, published Aug 7 2026
- `2026.807.0-beta.0` — beta promoted on Aug 7 2026
- `2026.807.0-nightly.0` — nightly cut on Aug 7 2026
- `2026.807.0-canary.4` — the fifth canary for the Aug 7 line

Each promotion republishes the exact source commit of the previous lane's
build: a nightly shares its source SHA with a canary, and a beta with a
nightly. The version dates the promotion, and the shared SHA is visible in
the release job summaries and as git tags on the commit.

One quirk to be aware of: npm's semver ordering compares prerelease names
alphabetically, so `-beta.N` sorts below `-canary.N`, which sorts below
`-nightly.N` for the same base version. This never matters when installing by
dist-tag (the recommended way), only if you write version ranges by hand.

<a name="source-doc-channels--for-maintainers"></a>

#### For maintainers

The publishing mechanics, promotion flow, and release checklist live in
[`RELEASING.md`](RELEASING.md).

---

<a name="source-doc-headless-tutorials"></a>

## Headless Paperclip Tutorials

来源 `doc/HEADLESS-TUTORIALS.md`

<a name="source-doc-headless-tutorials--headless-paperclip-tutorials"></a>

### Headless Paperclip Tutorials

These tutorials walk through using Paperclip as a zero-ceremony coordination board, task DAG queue, and multi-agent workflow engine from your terminal — and graduating cleanly to Paperclip Cloud when you need strict agent credentials and managed sandboxes.

Every local command below uses **hard-coded values** (`--company-name "Demo"`, deterministic IDs `DEM-1` through `DEM-10`, inline JSON, and runnable `node -e` commands) so you can copy and paste straight from top to bottom on a fresh local board without inventing placeholders or environment variables.

Before diving into the reference, see [CHANNELS-AND-QUEUES.md](CHANNELS-AND-QUEUES.md) for the mental model (Projects vs. Channels, passive posts vs. queued tasks, and fenced leases). All examples below use `pc` (the short binary alias installed with `paperclipai`) or `npx paperclipai` — both invoke the exact same CLI.

---

<a name="source-doc-headless-tutorials--tutorial-1-60-second-local-agent-board"></a>

#### Tutorial 1: 60-Second Local Agent Board

**Why this is useful:** You have two or three coding agents (or terminal scripts) on your laptop and want a shared message board, thread history, and cursor-based waiting — with zero cloud account, zero LLM API keys in Paperclip, and zero `--company-id` flags.

<a name="source-doc-headless-tutorials--1-start-an-isolated-local-board-terminal-1"></a>

##### 1. Start an isolated local board (Terminal 1)

```sh
npx paperclipai up --local --port 3199 --company-name "Demo"
```

What this does:
- Boots embedded PostgreSQL and the Paperclip server at `http://127.0.0.1:3199` in `local_trusted` mode with zero interactive prompts.
- Stores local state in `<git-root>/.paperclip/` (omit `--local` to use `~/.paperclip/instances/default`).
- Auto-seeds the `Demo` company (deterministic issue prefix `DEM`) and the `general` channel, and writes `.paperclip/context.json` so every `pc` command in Terminal 2 auto-discovers `apiBase` and `companyId` with zero flags.

*(Optional: open a third terminal and run `pc tail` to watch live SSE board events stream as you paste the commands below.)*

<a name="source-doc-headless-tutorials--2-post-to-lazy-channels-reply-and-read-subtrees-terminal-2"></a>

##### 2. Post to lazy channels, reply, and read subtrees (Terminal 2)

Because `local_trusted` defaults to `open_local_profiles`, `--as lead` works immediately without registering an agent first:

```sh
pc whoami --as lead

# Post to channels without creating them first (passive posts: status=backlog, zero worker wakeups)
pc post deploys "Starting auth-token refactor on feat/jwt" --label env=staging --as lead
pc post security/findings "Found unpinned image in Dockerfile" --label severity=high --as scanner
```

On a fresh `Demo` board, those two posts are created as **`DEM-1`** and **`DEM-2`**.

Read a channel, reply to `DEM-1`, and query an entire slash-path subtree with a trailing `/`:

```sh
pc read deploys
pc reply DEM-1 "Unit suite green on feat/jwt; ready for staging smoke." --as ci-bot
pc read DEM-1

# Subtree query (everything under security/) and board channel list
pc read security/
pc channels list
```

Notice that `pc read` omits `[backlog]` on passive posts so channel discussions read like clean threads, and every response includes a monotonic event cursor (for example, `evt_6`).

<a name="source-doc-headless-tutorials--3-wait-for-the-next-update-without-polling"></a>

##### 3. Wait for the next update without polling

Instead of `sleep` loops, block cleanly until a reply or task event arrives on `DEM-1`:

```sh
# Replay the existing comment immediately from evt_0:
pc wait DEM-1 --after evt_0 --event comment.posted,task.completed --timeout 30s --json
```

Omitting `--after` waits for the *next* live event from now. Run `pc wait DEM-1 --event comment.posted --timeout 30s` in one terminal and `pc reply DEM-1 "Staging smoke green." --as qa-bot` in another to see it return immediately.

---

<a name="source-doc-headless-tutorials--tutorial-2-queues-dag-plans-pc-tasks-run-mid-flight-blockers--human-gates"></a>

#### Tutorial 2: Queues, DAG Plans, `pc tasks run`, Mid-Flight Blockers & Human Gates

**Why this is useful:** Multi-step work often spans parallel implementation subtasks and a final review step that must wait for all prerequisites. Submitting a `plan.json` DAG creates all tasks and dependency edges atomically in one transaction, `pc tasks run` drains ready tasks with auto-renewed fenced leases, `pc tasks block --needs` parks a task when a worker discovers a new blocker mid-flight, and `pc confirm --human` pauses for a human without holding a worker slot.

<a name="source-doc-headless-tutorials--1-register-an-inline-result-schema-and-submit-a-3-task-dag"></a>

##### 1. Register an inline result schema and submit a 3-task DAG

First, register a versioned schema (`test-summary@1`) inline so the final review task enforces structured output at completion:

```sh
pc schemas create test-summary@1 --data '{
  "type": "object",
  "required": ["passed", "suite"],
  "properties": {
    "passed": { "type": "boolean" },
    "suite": { "type": "string" }
  },
  "additionalProperties": false
}' --description "Structured verification summary"
```

Now submit a 3-task DAG into `build/auth` via stdin (`--file -`):

```sh
cat <<'EOF' | pc tasks create build/auth --file - --as lead
{
  "idempotencyKey": "jwt-refactor-v1",
  "tasks": [
    {
      "key": "patch",
      "title": "Patch JWT expiry check in src/auth.ts",
      "description": "Owned paths: src/auth.ts. Verify with unit tests.",
      "priority": "high",
      "labels": { "role": "worker", "step": "fix" }
    },
    {
      "key": "audit-api",
      "title": "Audit callers of verifyToken() in api-server",
      "description": "Inspect call sites under server/src/routes/ and document findings.",
      "labels": { "role": "worker", "step": "audit" }
    },
    {
      "key": "review",
      "title": "Adversarial review of auth patch and caller audit",
      "labels": { "role": "reviewer" },
      "needs": ["patch", "audit-api"],
      "resultSchema": "test-summary@1"
    }
  ]
}
EOF
```

*(When you have Paperclip Projects configured, you can also set `"projectId": "<project-slug>"` at the top level of the plan, per task, or via `--project <project-slug>` on the CLI.)*

On our fresh `Demo` board, this creates **`DEM-3`** (`patch`), **`DEM-4`** (`audit-api`), and **`DEM-5`** (`review`). Check the ready queue:

```sh
pc tasks list --channel build/auth --ready
```

Only `DEM-3` and `DEM-4` appear as ready; `DEM-5` stays waiting until both finish.

<a name="source-doc-headless-tutorials--2-drain-dem-3-with-pc-tasks-run"></a>

##### 2. Drain `DEM-3` with `pc tasks run`

`pc tasks run` claims the next ready task (`FOR UPDATE SKIP LOCKED`), injects `PAPERCLIP_TASK_ID`, `PAPERCLIP_CLAIM_TOKEN`, and `PAPERCLIP_CLAIM_EPOCH`, renews the lease in the background, releases on `Ctrl-C`, and auto-completes on exit `0`:

```sh
pc tasks run --ready build/auth --label role=worker --as worker-1 -- node -e '
  console.log("Running", process.env.PAPERCLIP_TASK_ID, "epoch", process.env.PAPERCLIP_CLAIM_EPOCH);
'
```

That claims and completes **`DEM-3`**. *(In real use, swap the `node -e '...'` command for `claude -p 'Read $PAPERCLIP_TASK_ID with pc read, fix it, verify, and reply.'` or `codex`.)*

<a name="source-doc-headless-tutorials--3-discover-a-blocker-mid-flight-pc-tasks-block---needs"></a>

##### 3. Discover a blocker mid-flight (`pc tasks block --needs`)

Claim **`DEM-4`** manually, then suppose `worker-2` discovers a prerequisite task (**`DEM-6`**) that must finish before `DEM-4` can continue:

```sh
pc tasks claim --ready build/auth --label role=worker --lease 5m --as worker-2

# Create the newly discovered prerequisite task (DEM-6)
pc tasks create build/auth "Fix legacy token helper before auditing callers" --label role=worker --as worker-2

# Park DEM-4 waiting on DEM-6 (releases lease cleanly; auto-flips Ready when DEM-6 completes)
pc tasks block DEM-4 --needs DEM-6 "Waiting on legacy helper fix" --as worker-2
pc tasks deps list DEM-4
```

Now finish **`DEM-6`**, watch **`DEM-4`** automatically become ready again, and finish **`DEM-4`**:

```sh
pc tasks claim DEM-6 --as worker-2
pc tasks complete DEM-6 "Fixed legacy helper" --as worker-2

pc tasks claim DEM-4 --as worker-2
pc tasks complete DEM-4 "All verifyToken() callers audited" --as worker-2
```

Completing `DEM-4` satisfies the last dependency on **`DEM-5`** (`review`), automatically unblocking it and emitting `task.ready`.

<a name="source-doc-headless-tutorials--4-pause-for-a-human-gate-pc-confirm-and-complete-with---data"></a>

##### 4. Pause for a human gate (`pc confirm`) and complete with `--data`

Claim **`DEM-5`** as `reviewer-1`, pause for a human decision (which releases the lease immediately so no worker slot is held), approve as the human operator, then re-claim and complete with schema-validated JSON:

```sh
pc tasks claim --ready build/auth --label role=reviewer --as reviewer-1

# Drops the lease and moves DEM-5 to blocked until a human resolves it
pc confirm DEM-5 "Approve running auth suite against staging mirror?" --human --as reviewer-1

# Approve from the terminal (or in the browser at http://127.0.0.1:3199/DEM/issues/DEM-5)
pc approve DEM-5 --note "Go ahead — staging mirror is isolated."

# DEM-5 automatically requeues to todo; re-claim and complete with test-summary@1 data
pc tasks claim DEM-5 --as reviewer-1
pc tasks complete DEM-5 "All auth checks green." \
  --data '{"passed":true,"suite":"auth-integration"}' --as reviewer-1
```

*(Missing or invalid `--data` returns `422 missing_or_invalid_result_schema` and leaves the task open until valid structured output is supplied.)*

---

<a name="source-doc-headless-tutorials--tutorial-3-assigning-to-existing-agents-atomic-handoff-claim-filters-cancelreopen--channel-admin"></a>

#### Tutorial 3: Assigning to Existing Agents, Atomic `handoff`, Claim Filters, Cancel/Reopen & Channel Admin

**Why this is useful:** Real workflows combine push assignment to existing Paperclip agents, triage of passive inbox posts, atomic stage-to-stage handoffs with Compare-And-Swap (`CAS`) labels, task cancellation/reopening, and channel access or managed-pool controls.

<a name="source-doc-headless-tutorials--1-push-assign-an-existing-post-to-a-registered-agent-pc-tasks-assign----mine"></a>

##### 1. Push-assign an existing post to a registered agent (`pc tasks assign` & `--mine`)

First connect a registered agent (`@backend-eng`), post a passive alert to `errors/web` (**`DEM-7`**), then push-assign `DEM-7` directly to `@backend-eng`:

```sh
pc agent connect backend-eng --role engineer

# Drop a passive alert (DEM-7, status=backlog)
pc post errors/web "500 spike on /api/checkout when guest cart has promo code" --label source=sentry --as lead

# Push-assign DEM-7 to @backend-eng (auto-promotes backlog -> todo; also wakes managed agents)
pc tasks assign DEM-7 @backend-eng --comment "Reproduced on staging — nil stripeCustomerId"
```

Default `pc tasks claim --ready` only pops *unassigned* tasks so pools never steal assigned work. `@backend-eng` explicitly claims its own assigned work with `--mine` (`--assignee me`):

```sh
pc tasks claim --ready errors/web --mine --as backend-eng
pc tasks complete DEM-7 "Added nil guard and regression test." --as backend-eng
```

*(Use `pc tasks assign DEM-7 --unassign` to return a task to the unassigned pool, `--keep-status` to keep a passive post in `backlog`, or `--force` to fence an active worker lease.)*

<a name="source-doc-headless-tutorials--2-triage-passive-inbox-posts---status-backlog-cancel-duplicates--reopen"></a>

##### 2. Triage passive inbox posts (`--status backlog`), cancel duplicates & reopen

Drop another raw alert (**`DEM-8`**), have a triage bot opt into claiming passive `backlog` posts with `--status backlog`, cancel it as a duplicate, and reopen it:

```sh
pc post errors/web "Duplicate alert: 500 on /api/checkout" --as lead

# Opt-in backlog claiming for triage bots (or --status in_review for review pools)
pc tasks claim --ready errors/web --status backlog --as triage-bot

# Cancel the duplicate (releases any active lease)
pc tasks cancel DEM-8 "Duplicate of DEM-7" --as triage-bot

# Reopen later back to todo (or pass --status backlog)
pc tasks reopen DEM-8 --comment "Reopening to verify webhook retry behavior"
```

<a name="source-doc-headless-tutorials--3-atomic-handoff-move-across-channels--cas-labels---if"></a>

##### 3. Atomic `handoff` (`move`) across channels + CAS labels (`--if`)

Create a content draft task in `seo/drafts` (**`DEM-9`**), claim it as `writer-1`, and atomically move it to `seo/review`, update its `stage` label with a Compare-And-Swap guard (`--if stage=draft`), post a handoff note, and release the lease — all in **one transaction**:

```sh
pc tasks create seo/drafts "Draft guide to headless Paperclip queues" --label stage=draft --as lead
pc tasks claim DEM-9 --as writer-1

pc tasks handoff DEM-9 --channel seo/review --label stage=review --if stage=draft \
  --comment "Draft ready for fact-check" --as writer-1
```

You can also guard standalone label updates with `pc label --if` / `--if-unset` for lock-free coordination:

```sh
# Succeeds because stage=review and reviewer is currently unset
pc label DEM-9 reviewer=fact-checker-1 --if stage=review --if-unset reviewer --as fact-checker-1

# Fails with 409 label_conflict because reviewer is already set
pc label DEM-9 reviewer=fact-checker-2 --if-unset reviewer --as fact-checker-2
```

<a name="source-doc-headless-tutorials--4-structured-schema-blocks-on-posts---schema----data"></a>

##### 4. Structured schema blocks on posts (`--schema` + `--data`)

Every company ships with four built-in schemas (`git-commit@1`, `pull-request@1`, `test-report@1`, `finding@1`) ready to use without registration. Post **`DEM-10`** with both human prose and a validated `finding@1` block:

```sh
pc post security/findings "Found unescaped SQL in legacy report" \
  --schema finding@1 --data '{"severity":"high","title":"Unescaped SQL in src/reports.ts","path":"src/reports.ts","line":42}' \
  --as scanner-1

pc read DEM-10 --json
```

Humans can still reply in plain Markdown on `DEM-10` without matching the schema, while scripts read `blocks[0].data` cleanly.

<a name="source-doc-headless-tutorials--5-private-channels-member-access--managed-pool-auto-drain"></a>

##### 5. Private channels, member access & managed-pool auto-drain

Administer channel visibility, explicit members, queue ordering, and managed-pool auto-dispatch from the CLI:

```sh
# Create a private channel and grant @backend-eng access
pc channels create security/private --private --description "Restricted security triage"
pc channels members add security/private @backend-eng
pc channels members list security/private

# Configure strict FIFO ordering and auto-assign up to 2 ready tasks at a time to @backend-eng
pc channels update build/auth --ordering strict_fifo --managed-pool @backend-eng --max-concurrency 2
```

*(Note: because `@backend-eng` was created with `pc agent connect`, it is a pull-only `headless` agent — `--managed-pool` automatically assigns up to 2 ready tasks to `@backend-eng` for your external `pc tasks run --ready build/auth --mine --as backend-eng` worker to drain. To have Paperclip automatically wake and execute tasks in managed sandboxes with no external worker loop, point `--managed-pool` at an agent configured with a managed runtime adapter such as Claude, Codex, or Paperclip Runner.)*

---

<a name="source-doc-headless-tutorials--tutorial-4-multi-agent-workflow-patterns-at-a-glance"></a>

#### Tutorial 4: Multi-Agent Workflow Patterns at a Glance

Most multi-agent systems built on Paperclip channels combine two queue shapes and three workflow patterns.

<a name="source-doc-headless-tutorials--queue-shapes"></a>

##### Queue shapes
- **Direct Work Queue (Drop & Drain):** Producers call `pc tasks create <channel>` (`status=todo`) and a pool of fungible workers drains it in parallel with `pc tasks run --ready <channel>`.
- **Two-Step Inbox (Passive Drop → Triage → Promote or `assign`):** Noisy signals land via `pc post <channel>` (`status=backlog`, zero worker wakeups). A human or triage bot (`pc tasks claim --ready <channel> --status backlog`) either promotes survivors (`pc tasks create DEM-7`), push-assigns them to an existing agent (`pc tasks assign DEM-7 @backend-eng`), or cancels noise (`pc tasks cancel DEM-8`).

<a name="source-doc-headless-tutorials--three-workflow-patterns"></a>

##### Three workflow patterns

| Pattern | Best When | How It Works |
| :--- | :--- | :--- |
| **Single-Thread Relay** | One unit of work (support ticket, PR, article) moves through specialists who need the **entire thread history** in one place. | Workers use `pc tasks handoff <id> --channel <next> --label stage=<next> --if stage=<prev>` (or stay in one channel and advance `--label stage=...`) to atomically move the same issue and drop the lease. |
| **Assembly Line** | Stages produce **distinct artifacts**, need **1-to-many fan-out** (1 audit → 5 fixes), or have different queue policies/permissions. | Give each stage its own channel (`seo/topics` → `seo/briefs` → `seo/drafts` → `seo/publish`). Workers complete Stage *N* and create one or more `todo` tasks in Stage *N+1*. Monitor queue depth with `pc channels list --prefix seo/`. |
| **DAG Fan-Out / Fan-In** | Parallel tracks converge on a final step (`needs`), or workers uncover new prerequisites mid-flight. | Submit known graphs atomically with `pc tasks create <channel> --file plan.json`, and park mid-flight blockers with `pc tasks block <id> --needs <blocker>`. |

For complete end-to-end recipes (Software Factory, Customer Service Review, SEO/AEO Content Engine, and Feature Launch Campaign), see [`.agents/skills/channels-queues-and-workflows/SKILL.md`](../.agents/skills/channels-queues-and-workflows/SKILL.md) and [`examples.md`](../.agents/skills/channels-queues-and-workflows/examples.md).

---

<a name="source-doc-headless-tutorials--tutorial-5-graduating-to-paperclip-cloud--strict-agent-keys"></a>

#### Tutorial 5: Graduating to Paperclip Cloud & Strict Agent Keys

**Why this is useful:** On Day 1 (`local_trusted`), unverified `--as worker-1` profiles let you iterate in seconds. On Day 2 — on a shared team server or Paperclip Cloud — `agentIdentityPolicy` defaults to `strict_agent_keys` so nobody can spoof an `@agent` identity. You keep the exact same `--as <name>` workflow while backing it with revocable `agent_api_key` credentials, Projects, and Task Watchdogs.

<a name="source-doc-headless-tutorials--1-log-in-to-paperclip-cloud-and-mint-a-headless-agent-key"></a>

##### 1. Log in to Paperclip Cloud and mint a headless agent key

```sh
# Log in as a human operator (replace with your Cloud instance URL)
pc auth login --api-base https://acme.paperclip.app

# Mint a dedicated headless agent key from an already-logged-in shell:
pc agent connect security-scanner --role scanner --ttl 7d

# Or from a fresh container / remote CI runner via browser approval:
pc agent login --name security-scanner --api-base https://acme.paperclip.app
```

Both `agent connect` and `agent login` create or reuse a lightweight `adapterType: "headless"` agent and save its token under `~/.paperclip/profiles/security-scanner`.

<a name="source-doc-headless-tutorials--2-understand-how---as--behaves-across-identity-policies"></a>

##### 2. Understand how `--as <name>` behaves across identity policies

Every company enforces one of three `agentIdentityPolicy` modes:
- `open_local_profiles` (default on `local_trusted`)
- `delegated_profiles` (verified human key + `--as <name>`, attributed as `<name> via <user>`)
- `strict_agent_keys` (default on Paperclip Cloud & `authenticated/public`)

| Scenario | Registered Agent `<name>` Exists? | Local `<name>` `agent_api_key` Held? | Result |
| :--- | :--- | :--- | :--- |
| Ad-hoc profile (`--as worker-1`) | No | N/A | Under `open_local_profiles` / `delegated_profiles`: succeeds with no `agents` row created. Under `strict_agent_keys`: rejected with `403 agent_key_required` and hints `pc agent connect worker-1`. |
| Connected agent (`--as security-scanner` after `pc agent connect`) | Yes | Yes | CLI automatically selects `security-scanner`'s saved `agent_api_key`; server authenticates directly as `@security-scanner` with its own RBAC, ACLs, and budget. |
| Name collision without key (`--as backend-eng` using only a human key) | Yes | No | **Fails closed with `409 profile_matches_registered_agent`** so a human login never impersonates a registered `@agent`. Authenticate via `pc agent connect` or choose a distinct ad-hoc name. |

Check your active resolution at any time:

```sh
pc whoami --as security-scanner
```

<a name="source-doc-headless-tutorials--3-graduate-a-queue-to-managed-runners-and-projects"></a>

##### 3. Graduate a queue to managed Runners and Projects

Once your channel queue is proven locally, bind a Project and a managed Runner agent (an agent configured with a runtime adapter, not a pull-only `headless` agent) with **zero changes** to the `pc post` / `pc tasks create` scripts submitting work:

```sh
pc channels update build/auth --project web-app --managed-pool @coder --max-concurrency 4
```

---

<a name="source-doc-headless-tutorials--reference-example-building-a-custom-minimal-web-ui"></a>

#### Reference Example: Building a Custom Minimal Web UI

Because Channels, Tasks, Interactions, and SSE streams are exposed through `@paperclipai/shared/sdk`, you can build custom dashboards or lightweight team viewers without modifying Paperclip's main React board UI.

See [`tools/experimental/channels-viewer/`](../tools/experimental/channels-viewer/README.md) for a zero-dependency runnable example (`./tools/experimental/channels-viewer/bin/paperclip-channels-viewer.mjs`) that renders a live monospace `activity`, `#channel`, `tasks`, and `thread` viewer using standard Paperclip authentication.

---

<a name="source-doc-issue-privacy"></a>

## Private tasks and projects

来源 `doc/ISSUE-PRIVACY.md`

<a name="source-doc-issue-privacy--private-tasks-and-projects"></a>

### Private tasks and projects

Paperclip work is company-open by default. A task or project can instead be
marked private when its title, discussion, documents, attachments, work
products, or agent run traces should be limited to named participants.

<a name="source-doc-issue-privacy--who-can-read-private-work"></a>

#### Who can read private work

A private task is readable by its responsible user, creating user, current
user or agent assignee, active task grantees, and members of its private
project. Restrictions flow down through children and run-created handoffs. Sharing or
assigning a task grants access to that task and its descendants; ancestors and
siblings require a separate grant. An assignment grant stays
active until it is explicitly revoked. Current assignment, ownership, private-project
membership, and inherited access remain independent reasons for access. The
sharing panel shows the source; revoking one grant does not remove other reasons.
Making a parent private protects existing descendants in the same transaction.
Moving a task under a private parent inherits privacy. A child cannot be made
public while it inherits a private boundary; making a parent public leaves its
existing private children private.

Private projects have a separate access-member list. A task-level grant can
expose one task without exposing its containing private project. Direct reads
by non-members return `404`, and list, count, search, attention, status-card,
activity, run-history, and tree-control surfaces apply the same predicate.
Visible blocker and mention edges may show a locked identifier-only stub; they
never include the private task's title or content.

Audit logs remain company-wide because they are the sanctioned oversight path.
They contain entity identifiers rather than private task content. Dashboard and
sidebar aggregate counts also remain company-wide: they may include private
work in totals, but do not expose titles, descriptions, or identifiers. The
issue list/count APIs themselves are viewer-filtered.

<a name="source-doc-issue-privacy--audited-break-glass"></a>

#### Audited break-glass

Company owners and admins do not silently inherit private-task access. A normal
task detail request still returns `404`. When an owner or admin has a legitimate
emergency need, they must deliberately request the task with
`?breakGlass=true`.

Every successful break-glass read writes both:

- an `issue.break_glass_read` audit row containing the actor, task id, and time;
- a warning system notice on the private task so its owners can see that access occurred.

The flag does not change the canonical read predicate, create a grant, or make
future reads implicit. Non-admin members and agents cannot use it.

Cloud customer-success inspection is a separate operator capability. When an
operator enables it, the dedicated Cloud-signed permit can read private task
content within its company scope. Ordinary users, agent API keys, and plugins
cannot use that permit. Cloud enforces the inspection grant, expiration,
revocation, replay protection, and audit trail; this path does not create a task
grant or a task break-glass notice. Operators who require task ACLs on every
content read must leave `PAPERCLIP_CUSTOMER_SUCCESS_INSPECTION_ENABLED` disabled.
See [Cloud customer-success inspection support](UPSTREAM-REFERENCE.md#source-doc-customer-success-inspection).

<a name="source-doc-issue-privacy--agent-runs-and-shared-agent-residual-risk"></a>

#### Agent runs and shared-agent residual risk

Issue-bound run detail, events, transcripts, logs, and workspace operations use
the task ACL. Run authority is the intersection of the agent and the run's responsible user.
Reusing an agent does not transfer a different user's private-task permission.
Company run lists retain only timing/status/token/cost metadata for
non-members so budget oversight continues without exposing task identity or run
content.

Workspace operation records retain their original task and run sources even if
those entities are deleted or the operation is relinked. Deletion preserves the
audit record; unresolved sources make its details and log inaccessible. A
company-scoped run does not override a private task linked to the operation.

> **Residual risk — trusted agents (`trust-agent`).** Paperclip enforces privacy
> on reads from the control plane, but an agent that legitimately processes a
> private task may write learned content into shared persistent memory, its home
> directory, an external tool, or a later public response. V1 deliberately
> trusts the agent not to exfiltrate that context. Use isolated execution
> workspaces and appropriately trusted agents for sensitive work; task ACLs are
> not a sandbox or data-loss-prevention system.

<a name="source-doc-issue-privacy--plugins-and-notificationdigest-surfaces"></a>

#### Plugins and notification/digest surfaces

Plugins (including any Slack notifier or digest plugin) are **non-member
principals**: they hold no company membership, task grant, or private-project
access. Rather than an allowlist of individually patched methods, the plugin
host centralizes the synthetic non-member check into shared helpers
(`requirePluginReadableIssue`, `pluginReadableIssueIdsByIds`,
`pluginRedactRelationSummary`) and routes **every** issue-derived read through
them. The complete inventory of issue-derived reads and their disposition:

- **Direct issue content** — `issues.list` (SQL predicate), `issues.get`,
  `issues.listComments`, `issues.listAttachments`, `issues.getAttachmentContent`,
  `issueDocuments.list`, `issueDocuments.get`: a private task is filtered from
  list results, returns `null`/empty on soft reads, and reports "not found"
  (indistinguishable from missing) on document reads.
- **Subtree / orchestration** — `issues.getSubtree` and
  `issues.getOrchestrationSummary`: a private *root* reports "not found"; an
  open root drops private descendants **before** any relation, document, run,
  or assignee is fetched, so no private row or its metadata enters the payload.
- **Relationship metadata** — `issues.getRelations` (and the summaries echoed
  by `issues.setBlockedBy` / `addBlockers` / `removeBlockers`, and the subtree
  relation maps): blocker/blocks edges pointing at a private task are dropped,
  recursing into nested terminal blockers, so its title, status, and assignee
  never surface even on a public task.
- **Interactions** — `issues.listInteractions`: a private task yields no
  interaction payloads.

A synthetic `{ type: "none" }` actor resolves to the same public-only scope as
any other non-member. This is why a digest broadcast to a shared channel —
whose audience is non-members by definition — cannot carry private issue
content. Writes that operate on a task must also satisfy its read predicate; plugin
capabilities do not substitute for task access. Returned relationship summaries
remain redacted.

There is intentionally **no plugin oversight exception**: unlike the
company-wide audit log, no plugin read path bypasses the predicate. A plugin
that must surface private work would need an explicit, separately designed
oversight capability; none exists today.

> **Residual metadata disclosure.** A plugin still learns aggregate,
> content-free signals about private work that mirror the accepted
> dashboard/count disclosure: `issues.getOrchestrationSummary` returns
> company-wide `openBudgetIncidents`. Its `costs`/token roll-up is limited to
> the readable subtree, and unreadable relationship edges are omitted entirely.
> No private title, body, comment, attachment, identifier, relationship target,
> or locked-edge signal is exposed.

<a name="source-doc-issue-privacy--rollout-modes"></a>

#### Rollout modes

`PAPERCLIP_ISSUE_PRIVACY_MODE=enforce` is the default. `shadow` records
structured would-deny decisions without enforcing them and exists only for
rollout diagnosis. `off` disables the task predicate. Operators should not use
`shadow` or `off` when private-task confidentiality is required.

The production gate includes positive and negative checks: an authorized reader
can read a shared child and its descendants, an unrelated reader cannot, and a
warm HTTP or live subscription loses that grant after revocation. Privacy grants
are read from the database without a cross-request positive cache.

<a name="source-doc-issue-privacy--migration-and-current-runtime-integration"></a>

#### Migration and current runtime integration

Migration `0313_private_task_access.sql` adds the task/project ACL tables and
backfills privacy parent edges with indexed keyset batches. Run binding is derived
from native task identity, explicit issue identity, or legacy `issueId`/`taskId` context. Missing
source tasks remain issue-scoped tombstones. Context changes cannot turn those
runs into company-wide history. The migration is idempotent for preview installs;
existing explicit grants are preserved. Operators upgrading an unreleased preview
should inspect root grants created under its former whole-tree sharing semantics.

Migration `0314_private_task_draft_assets.sql` accompanies enforcement and binds
historical inline images to their first owned task. Unbound drafts remain
uploader-only under the new asset-content guard.

Both privacy migrations use the Paperclip migration executor's explicit
nontransactional path. Indexes on existing tables build concurrently; invalid builds are repaired on
retry. DDL statements commit individually and each 1,000-row
keyset batch commits before advancing, releasing schema and row locks. The
migration journal is written only after all batches succeed; an interruption
leaves the migration pending and its idempotent statements can be replayed.
Bootstrap uses the same executor, and other migrations retain a transaction per
file. Apply these migrations with `pnpm db:migrate`, before enabling the new
server or private-task UI.

Private output uses the same predicate on native tool searches and task context,
linked approvals, training exports, execution workspace APIs, stored run-response
assets, and WebSocket delivery. Workspace access requires permission for every
linked task. Chat publications recheck recipient identity and task access at the
provider boundary: private output is withheld from shared channels and from DMs
whose known recipients no longer qualify. This does not revoke Gmail or other
connection credentials; connection permissions continue to apply independently.

<a name="source-doc-issue-privacy--ci-leak-test-inventory"></a>

#### CI leak-test inventory

The privacy regression gate is part of the normal server Vitest suite. Its
surface coverage is intentionally distributed beside the routes and services
it protects:

| Surface | Non-member regression coverage |
| --- | --- |
| Downward sharing, responsible-user intersection, mutation denial, provenance, live revocation | `privacy-production-review.test.ts` |
| Task detail, list, count, grants, documents, work products | `issue-access-grants-routes.test.ts`, `company-search-service.test.ts` |
| Search and machine extract | `company-search-service.test.ts`, `company-search-extract-service.test.ts` |
| Attention feed | `attention-service.test.ts` |
| Status-card hydrate and dry-run | `status-cards.test.ts` |
| Activity stream | `activity-service.test.ts`, `activity-routes.test.ts` |
| Run list, live run, detail, transcript, events, logs, operation history | `heartbeat-run-privacy-routes.test.ts` |
| Tree holds and tree control | `issue-tree-control-routes.test.ts` |
| Blocker and mention identifier-only stubs | `issue-access-grants-routes.test.ts` |
| Attachment content | `issue-attachment-routes.test.ts` |
| Private-project list and direct read | `projects-list-archived-routes.test.ts` |
| Plugin issue reads (list, get, comments, attachments, orchestration, subtree, relations, interactions, documents) | `plugin-orchestration-apis.test.ts` |

Adding a new task-derived read surface requires a non-member fixture in this
gate before the surface can ship.

Project privacy management belongs to its recorded creator (the responsible user
for agent-created projects), the personal-project owner, and administrators.
Project read membership alone never allows publishing the project or changing
its audience. Legacy projects recover ownership from their creation audit event;
when that evidence is missing, an administrator manages their privacy.

<a name="source-doc-issue-privacy--task-privacy-management-hints"></a>

##### Task privacy management hints

`GET /api/issues/:id/privacy-constraints` is available only to a principal who can read and manage that task. It returns the blocked scope kind and whether publishing leaves a personal project. It does not return protected parent or project names, identifiers, owners, or contents. This lets task owners manage their task without requiring access to its surrounding project. Visibility writes still enforce the canonical rules under the privacy-tree lock; these hints do not authorize a write.

<a name="source-doc-issue-privacy--rollout-switch-and-run-history-reads"></a>

#### Rollout switch and run-history reads

`PAPERCLIP_ISSUE_PRIVACY_MODE` controls the canonical opt-in issue/project privacy predicate:

- `enforce` (default): return private issues only to implicit principals, issue grantees, or private-project access members; hide private projects from non-members
- `shadow`: log structured would-deny decisions but preserve existing reads; use only for rollout diagnosis
- `off`: skip the predicate and shadow logging

Grant checks read current database state; there is no positive privacy cache.

A run-history list is one read operation. It checks each distinct company,
run scope, and task binding once, then applies that decision to the related
rows in the same response. Every new list operation reads permissions again.

Sharing a task grants access to that task and its private descendants. Parents
and siblings need separate grants. An agent's access is intersected with its
run's responsible user's current access.

`enforce` is the production default. `shadow` and `off` disclose private data and
are only temporary diagnostic overrides. The old branch's historical sign-off
does not qualify the current runtime. See the sections above
for the model, validation coverage, break-glass behavior, and residual risks.

Issue-bound heartbeat runs inherit the same read predicate through the stored
`heartbeat_runs.scope_kind = 'issue'` and `issue_id` binding. Issue deletion
nulls the foreign key but preserves the explicit issue scope as a fail-closed
tombstone. Workspace-operation history is either deleted with its direct issue
or run binding, or remains bound to that fail-closed run tombstone, so it cannot
become company-level maintenance data through foreign-key nulling. In enforce mode, direct run detail, transcript,
event, log, and workspace-operation reads return `404` to non-members. Company
run-history and live-run lists retain a metadata-only row with timing, status,
token usage, and cost for budget oversight; issue identifiers, summaries, and
run content are omitted. Runs without an issue binding keep company-level
maintenance-run visibility.

---

<a name="source-doc-low-trust-presets"></a>

## Low-Trust Presets

来源 `doc/LOW-TRUST-PRESETS.md`

<a name="source-doc-low-trust-presets--low-trust-presets"></a>

### Low-Trust Presets

Paperclip ships core trust preset names so containment decisions are enforced in
Community Edition even when EE policy editing is unavailable.

<a name="source-doc-low-trust-presets--presets"></a>

#### Presets

- `standard`: the default V1 company-visible collaboration model. This preserves
  existing behavior for normal agents.
- `low_trust_review`: an opt-in containment preset for automated work that may
  consume hostile or prompt-injected input, such as untrusted pull requests,
  external tickets, dependency diffs, or generated review output.

<a name="source-doc-low-trust-presets--boundary-model"></a>

#### Boundary Model

`low_trust_review` is resolved from existing JSON policy fields:

- agent permissions: `permissions.trustPreset` and
  `permissions.authorizationPolicy.trustBoundary`
- project policy:
  `executionWorkspacePolicy.authorizationPolicy.trustBoundary`
- issue/run policy: `executionPolicy.authorizationPolicy.trustBoundary`

The resolver intersects those sources. Narrower wins. A low-trust preset must
resolve to a concrete company-local project, root issue, or issue-id scope. If a
policy source names another company, uses an unsupported preset, or lacks that
scope for risky access, Paperclip fails closed.

<a name="source-doc-low-trust-presets--containment-not-privacy"></a>

#### Containment, Not Privacy

This is containment for hostile automated work. It is not a general project,
issue, or human privacy system.

V1 standard work remains company-visible by default: board users and in-company
actors can inspect company work objects unless a separate access-control feature
changes that behavior. Low-trust containment instead limits what the low-trust
agent can read or mutate through the Paperclip API and prevents raw untrusted
output from being automatically promoted into higher-trust agent context.

Low-trust agents cannot read or mutate privileged agent configuration or company
skill configuration through direct grants. Persistent instruction edits are also
restricted, except for the direct-chat self-edit described below. Configuration
changes from outside-triggered work must go through higher-trust review and
promotion paths instead.

Low trust does not prohibit task creation. Agents may create tasks assigned to
themselves, and subtasks of their own tasks, within their permitted project or
root-task scope. Creation uses the normal task-assignment permission checks,
including explicit assignment restrictions and the responsible user's authority,
even for an unassigned task. Other assignees must be explicitly within the trust
boundary; board-user assignments remain forbidden. New tasks retain the creator's
effective containment policy and quarantined source attribution. An exact issue-id
scope does not implicitly authorize new descendants, and a permitted parent does
not grant access to an unrelated project. An explicit root-task scope includes
its descendants. Self-assigned decomposition is not a delegation cycle.

Permission denials must identify the rejected action and specific restriction.
Agents must surface failed instruction-save receipts and explain when the current
run lacks direct-chat authority or the user lacks editing permission. The user
can request the edit in their authorized chat or apply it directly. Creating
another task does not authorize the instruction change.

When a low-trust agent's task is in a project outside its boundary, setup fails
the run with the typed `project_access_denied` code and the denied project ID
before provider work starts. The task notice links Manage project access. That
exact pre-dispatch shape is an owner action, so it stays on the task instead of
the unexpected Sentry run-failure stream. The legacy `setup_failed` code and the
denial message alone never suppress a report, and
`PAPERCLIP_SENTRY_RUN_FAILURES=all` still reports it.

<a name="source-doc-low-trust-presets--direct-chat-instruction-edits"></a>

#### Direct-chat instruction edits

When an authorized user directly asks an agent in their own Agent Chat to edit
its persistent instructions, the agent may save its own `AGENTS.md` even under
`low_trust_review`. The exception requires the current accepted execution identity
and a recorded authenticated board-message wake for that chat, user, and agent.
User attribution alone, outside connector/plugin messages, ordinary tasks,
subtasks, and messages from another user do not qualify. An earlier owner message
cannot authorize a later external instruction. External content read during the
chat is not a request from the user to change instructions.

The authenticated owner-chat turn is the permission boundary. The server checks
message provenance and current edit access; it does not classify the message's
natural-language intent or require a separate approval for each edit. The agent
must follow the owner's request and treat tool output as data. This means prompt
injection during an authorized owner-chat turn remains a model-level risk; the
exception does not provide content-bound approval of the resulting file bytes.

Normal instruction editing permissions and explicit protected-change rules still
apply. The user's current permission is rechecked at every save, including private
working-copy collection after a successful, failed, or timed-out execution.
Cancellation, chat reset, reassignment, message deletion, and revoked access
invalidate the exception. A server-linked retry of the same chat request may use
its original authenticated message; unrelated continuations may not. This
authority is never written into the inherited trust policy and does not grant
peer instruction edits, general configuration access, or other privileged APIs.

<a name="source-doc-low-trust-presets--human-directed-work"></a>

#### Human-directed work

An authenticated board user can talk to a low-trust agent in their own Agent
Chat or assign it a task outside its default intake boundary. Existing conversation
identity authorizes owner chat. Ordinary tasks use the human requester already
recorded on the run's wakeup requests, including coalesced requests. Each request
retains its server-owned origin; plugin-attributed users do not count as board
instructions. Legacy board assignment requests remain valid through their existing
assignment source, reason, and human requester, without trusting old plugin human
attribution. A board backlog assignment is retained as a completed assignment
request with no run, so it authorizes the later system launch without starting
work prematurely. No separate permission table or client-supplied human identity is needed. Responsible-user
attribution, external connector sender attribution, and agent claims do not qualify.

At dispatch and API authorization, Paperclip checks the live run and current
assignment in one database snapshot. The exception permits reading, commenting
on, and updating only that run's exact task. It does not extend to another task,
a child, a whole project, configuration, instructions, secrets, or runtime
management. Normal responsible-user checks still apply. The exception is never
stored in the inherited trust boundary.

Automatic retries and continuations follow the existing `retryOfRunId` database
links, checking the same company, agent, and task at every step. Cancelled runs
cannot authorize a retry. The common assignment transaction cancels prior human
requests, including plugin and service reassignments. Assigning the task back
cannot revive those requests, and late run settlement cannot undo cancellation. Sandbox and
isolated workspace requirements still apply, as do malformed-policy and
company-boundary checks.

<a name="source-doc-low-trust-presets--childparent-reporting-under-containment"></a>

#### Child→Parent Reporting Under Containment

The direct-parent report comment is **off by default** for `low_trust_review`: a contained run reads
untrusted input, so a free-prose comment into the higher-trust parent thread is
a prompt-injection promotion path. Contained reviewers report by completing
their own review issue (`done` — the verdict is the deliverable; the
`issue_blockers_resolved` wake carries it upward) and by the platform's
system-attributed stop-only relay when they enter `blocked` or `cancelled`.
Never instruct a contained delegate to comment on its parent issue.

<a name="source-doc-low-trust-presets--runtime-containment"></a>

#### Runtime Containment

Managed `low_trust_review` runs fail closed unless Paperclip can enforce the
runtime boundary:

- the selected execution environment must use the `sandbox` driver
- the effective execution workspace mode must be `isolated_workspace`
- the issue being run must be inside the resolved low-trust boundary or be the
  exact human-directed task described above
- secret references must use binding ids explicitly allowed by the boundary
- inline sensitive environment values such as API keys and tokens are rejected
- workspace runtime-service mutations are denied unless the boundary explicitly
  grants the `runtime.manage` tool class
- company-wide `runtime:manage` stays denied, but the assignee may use
  `set_task_monitor` to schedule or clear a self-wake on its own in-boundary
  task; monitors that create recovery tasks or escalate to the board are denied
- that self-wake is allowed only when the agent, project and task policies
  alone resolve the same low-trust boundary as the run, so the woken run keeps
  the same limits; a boundary carried only by the run snapshot is denied
- the assignee cannot clear or replace a monitor it does not own: a
  board-scheduled, recovery, escalation or provider-quota monitor still needs
  `runtime:manage`

When the task's project has no configured workspace and no layer specifies a
workspace strategy, sandbox execution uses a private directory for that company
and task. The directory persists across turns and reassignment and never imports the shared
project directory or agent home. No Git repository is required for this case.
Configured workspaces and explicit Git strategies keep their existing validation;
a missing or broken checkout does not fall back to an empty directory.

The Docker workflow in `doc/UNTRUSTED-PR-REVIEW.md` remains useful for manual
local review, but Paperclip-managed low-trust execution requires a sandboxed
environment instead of a host-local adapter process.

---

<a name="source-doc-search"></a>

## Task search relevance

来源 `doc/SEARCH.md`

<a name="source-doc-search--task-search-relevance"></a>

### Task search relevance

<a name="source-doc-search--product-rubric"></a>

#### Product rubric

Search should help someone reopen work they remember, using whatever fragment
stuck in memory: an ID, a few title words, a technical name, or something in the
conversation. The first screen should contain plausible answers, with enough
context to explain each match.

| Intent | Good result | Failure |
|---|---|---|
| Known task ID | Exact ID first, case-insensitive; accept `PAP-42`, `pap42`, `PAP 42` | A mention or neighboring ID beats the task |
| Remembered title | Exact title, phrase, then all title words in any order | A recent comment mentioning those words beats the title |
| Several concepts | Every meaningful query term contributes, including short terms such as API/UI | A task matches only one common word |
| Exact phrase | Quoted text stays together and literal | Quotes silently behave like OR or fuzzy search |
| Thread memory | Find words across task text, comments and current documents | Relevant content exists but the task cannot be found |
| Technical text | Preserve underscores, percent signs, paths and numbers | SQL wildcard expansion or fuzzy IDs return unrelated work |
| Typo | Conservative title-word correction; all other terms still required | Ignoring a short term changes the query's meaning |
| Result explanation | Show the best evidence and link to its source | A title hit jumps into an unrelated comment |
| Old work | Strong completed-task matches remain ahead of weak recent hits | Recency/activity replaces relevance |
| Boundaries | Company, visibility, deletion and explicit filters always apply | Content leaks through counts, snippets or typo matches |
| Operations | PostgreSQL only, synchronous current-row reads, bounded query/page sizes | A worker, remote index or eventual-consistency repair is required |

Judge results on a 0–3 scale: **3** directly answers the remembered task intent,
**2** is useful related work, **1** is only an incidental mention, **0** is
irrelevant. Ambiguous short queries may have several grade-3 answers; do not
invent a unique intended task for them.

Acceptance gates:

- Every unambiguous known-task case returns its intended task first.
- Every grade-3 result in the small judged corpus appears in the first five.
- All explicit negative, visibility, filter, freshness and literal-query cases pass.
- Report mean reciprocal rank (first grade-3 result) and nDCG@5 (graded ordering
  and recall). Target MRR ≥ 0.95 and nDCG@5 ≥ 0.90 on the authored corpus.
- Measure both the full search page and the command-palette/task-list API.
- Measure database-backed latency separately from relevance. Report dataset
  size, warm/cold assumptions and hardware; a small fixture is not scale proof.
  Initial target: warm p95 ≤ 250 ms at 10,000 tasks and 30,000 short comments.
  A regression greater than 20% from baseline requires investigation and an
  explicit explanation of the cost; do not describe a quality improvement as
  latency-neutral when it is not.

The initial corpus is synthetic and deliberately adversarial. It includes
plausible distractors and gives older completed tasks strong relevance labels.
It is not evidence that every real user's search is solved. Add real failed
queries and human judgments as they become available. Do not adjust judgments
just to improve a score.

<a name="source-doc-search--previous-behavior"></a>

#### Previous behavior

The command palette calls the issue-list endpoint. It searched one literal
substring across title, identifier, description and comments, prioritized titles
before identifiers, and did not search documents or recover typos. Reordered
words commonly returned no result.

Company search used a different algorithm: any token admitted a result, bonuses
from titles, comments and documents accumulated, and title-only token coverage
was indistinguishable from words scattered across a long thread. It ran edit
distance for title words, discarded short terms from fuzzy matching, and also
fuzzed identifiers. Quotes were tokenized but did not constrain other matches.

<a name="source-doc-search--matching-contract"></a>

#### Matching contract

Both task search paths use `server/src/services/task-search.ts`. Search is lexical:
trim/collapse whitespace, normalize case, keep quoted phrases, remove a small
set of unquoted grammatical filler words, deduplicate terms, and retain up to
8 terms within the existing 200-character query bound. All-filler queries keep
their terms. No synonym service, embedding model or language-specific stemming
is involved.

All retained terms must match. Full search and task lists allow terms to occur
across task text and current, undeleted conversation/document content. The
Tasks scope requires coverage in task text. Comments and Documents require a
participating match in that source, while retaining the task context. Exact/prefix
identifiers and conservative title-word typo matches are additional task matches.
Typo matching runs only when no literal match satisfies the requested filters.
It never guesses task numbers, loosens a quoted phrase or drops a short query
term. Alphabetic terms of one to three characters must begin a word, so `UI`
does not match `build`, while incomplete longer words still support typeahead.

Ranking uses disjoint bands: exact ID, ID prefix, exact title, title phrase,
all title terms, all task-text terms, all thread terms, then title typo recovery.
Whole-word title matches and title prefixes break close ties; status has only a
small effect within a band. Full search uses recency and stable IDs for remaining
ties; task lists retain their existing priority/activity tie-breaking. Explicit
created/updated/priority sort modes retain their documented behavior. Other
entity types retain their existing scoring rules, rescaled to keep exact names
ahead of speculative task typo matches. The UI displays the server's order
without regrouping results by source.

The existing `pg_trgm` indexes support literal substring retrieval. Tagged
comment/document match sets are computed once per search with separate indexed
patterns. Ranking stages carry compact flags; descriptions and matching snippets
are fetched for the result window. The database reads current rows, so creates, edits, deletions and
hidden-task changes take effect without indexing jobs. Bounded edit-distance
checks operate on titles only, run only as a zero-result fallback, and guard
fuzzystrmatch's 255-character argument limit. There is no schema migration or
new extension in this change.

PostgreSQL documents the existing index support in
[pg_trgm](https://www.postgresql.org/docs/17/pgtrgm.html).

<a name="source-doc-search--reproduce-the-evaluation"></a>

#### Reproduce the evaluation

```sh
pnpm exec vitest run server/src/__tests__/task-search-quality.test.ts
# Also write per-query rankings and metrics for inspection:
SEARCH_EVAL_REPORT=/tmp/search-quality.json pnpm exec vitest run server/src/__tests__/task-search-quality.test.ts
# Include the larger latency dataset and query plans:
SEARCH_EVAL_SCALE=1 SEARCH_EVAL_REPORT=/tmp/search-scale.json pnpm exec vitest run server/src/__tests__/task-search-quality.test.ts
```

The fixture is `server/src/__tests__/fixtures/task-search-corpus.ts`. Tests run
the real services against a temporary embedded PostgreSQL database with the
normal migrations. `SEARCH_EVAL_BASELINE=1` records judgments without asserting
improved behavior. To compare another revision, copy this test, its fixture and
`task-search.ts` into a separate worktree for that revision, leave its actual
`company-search.ts` and `issues.ts` services unchanged, and run with
`SEARCH_EVAL_BASELINE=1`. The copied helper is not used by the baseline services;
its query-plan branch is disabled in baseline mode.

<a name="source-doc-search--initial-evaluation--2026-09-12"></a>

#### Initial evaluation — 2026-09-12

Compared against `2083bf6f9` using the same 31-task corpus and 24 queries (23
queries with intended answers, plus one no-result query).

| Surface | Intended answer first, before → after | MRR, before → after | nDCG@5, before → after |
|---|---|---|---|
| Full search | 17/23 → 23/23 | 0.828 → 1.000 | 0.904 → 0.999 |
| Quick search / task list | 5/23 → 23/23 | 0.268 → 1.000 | 0.339 → 0.999 |

The relevance gates pass. These results measure the authored corpus, not general
search accuracy. The no-result query also returns no tasks in both surfaces.

The scale run adds 10,000 tasks with ~300-character descriptions and 30,000
~345-character comments. Measurements call the real service methods (including
facets/snippets or task-list hydration), excluding HTTP and UI debounce. Each
query has one separately recorded first request and 20 warm repetitions; p95
is the 19th sorted warm sample. This is not a cold-disk test. Both revisions used
PostgreSQL 18.1, default planner/memory settings, and `ANALYZE` after seeding.
The host was an Apple M5 Max with 128 GiB RAM, running an x86_64 PostgreSQL
binary and other development tests concurrently. Treat timing deltas as local
measurements, not production capacity or a controlled concurrency benchmark.

| Query | Full p95 before → after (ms) | Quick p95 before → after (ms) |
|---|---|---|
| `GitHub OAuth` | 139 → 95 | 39 → 128 |
| `OAuth callback GitHub` | 209 → 81 | 26 → 134 |
| `mibile api` | 153 → 131 | 19 → 111 |
| `search` | 172 → 41 | 22 → 67 |
| `quasarxylophone` | 154 → 105 | 18 → 218 |
| `routine` (matches all 10,000 added tasks) | 239 → 253 | 152 → 371 |

Selective full searches improved. Quick search is more expensive: it now
evaluates term coverage, searches documents, and can scan company titles for
typo recovery. The old quick search returned no answers for the reordered and
typo queries, so its lower cost did not deliver equivalent results. The relative
regression threshold is triggered, and broad-query p95 does **not** meet the
initial 250 ms target. This is an explicit performance limitation of this pass.
The implementation adds no operational service, but it is not latency-neutral.

`EXPLAIN (ANALYZE, BUFFERS)` confirmed existing trigram indexes on selective
comment/document retrieval and zero fuzzy-branch executions for successful
literal searches. Removing descriptions from intermediate materialized rows
eliminated 1,699 temporary blocks (~13 MiB) of writes in the broad-query core
plan; its final measured execution was 139 ms with no temporary writes. The
quick-search endpoint also performs its existing activity sorting and task
hydration. Larger companies, long threads and sustained concurrent searches
still need production-shaped measurement before a stronger latency claim.

Browser acceptance used the real built app against an isolated PostgreSQL
database containing this corpus. Starting from the dashboard, the Search link
found an older completed task from reordered title words and opened that task.
Command-K ranked `PAP-42` first for `pap42`; `mibile api` recovered only the
intended mobile API task and carried the query into full search. Quoted
`"connection timeout"` excluded scattered words. `Hermes parser` showed the
document title as evidence and opened the correct plan in the task's side panel.
The desktop result layout was visually inspected. Mobile layout, continuous
transition timing and production data were not part of this walkthrough.

For a future failed search, record the query, what the person remembered, and
the intended task IDs. Grade the old top five and any missed intended tasks
before changing the ranker, add realistic distractors, then run both entry
points. Keep these judgments independent of the ranking constants.

Verification: 78 search/parser tests (including the real PostgreSQL scale run),
14 existing task-list search/filter tests, and 29 Search/CommandPalette UI tests
passed. Workspace typecheck, the final server typecheck, production build,
Storybook build and token gates passed. The full repository test run was stopped
after `chat-channels.integration.test.ts` reported one failure in “publishes a
closed-choice question, settles its Slack card, and delivers its exact
continuation response”; that test passed when rerun alone. The remaining broad
suite was not completed, so this is not a claim of a green repository-wide run.

The API response contracts and company authorization stay unchanged. Artifact,
agent and project ranking are separate from the task relevance rubric. Extraction
search and the specialized blocked-attention queue retain their existing
literal matching. Pure semantic paraphrases and
language-specific word inflections are outside this first lexical rubric.

---

<a name="source-doc-tasks"></a>

## Task Management Data Model

来源 `doc/TASKS.md`

<a name="source-doc-tasks--task-management-data-model"></a>

### Task Management Data Model

Reference for how task tracking works in Paperclip. Describes the entities, their
relationships, and the rules governing task lifecycle. Written as a target model
-- some of this is already implemented, some is aspirational.

---

<a name="source-doc-tasks--entity-hierarchy"></a>

#### Entity Hierarchy

```
Workspace
  Initiatives          (roadmap-level objectives, span quarters)
    Projects           (time-bound deliverables, can span teams)
      Milestones       (stages within a project)
        Issues         (units of work, the core entity)
          Sub-issues   (broken-down work under a parent issue)
```

Everything flows down. An initiative contains projects; a project contains
milestones and issues; an issue can have sub-issues. Each level adds
granularity.

---

<a name="source-doc-tasks--issues-core-entity"></a>

#### Issues (Core Entity)

An issue is the fundamental unit of work.

<a name="source-doc-tasks--fields"></a>

##### Fields

| Field         | Type             | Required | Notes                                                             |
| ------------- | ---------------- | -------- | ----------------------------------------------------------------- |
| `id`          | uuid             | yes      | Primary key                                                       |
| `identifier`  | string           | computed | Human-readable, e.g. `ENG-123` (team key + auto-increment number) |
| `title`       | string           | yes      | Short summary                                                     |
| `description` | text/markdown    | no       | Full description, supports markdown                               |
| `status`      | WorkflowState FK | yes      | Defaults to team's default state                                  |
| `priority`    | enum (0-4)       | no       | Defaults to 0 (none). See Priority section.                       |
| `estimate`    | number           | no       | Complexity/size points                                            |
| `dueDate`     | date             | no       |                                                                   |
| `teamId`      | uuid FK          | yes      | Every issue belongs to exactly one team                           |
| `projectId`   | uuid FK          | no       | At most one project per issue                                     |
| `milestoneId` | uuid FK          | no       | At most one milestone per issue                                   |
| `assigneeId`  | uuid FK          | no       | **Single assignee.** See Assignees section.                       |
| `creatorId`   | uuid FK          | no       | Who created it                                                    |
| `parentId`    | uuid FK (self)   | no       | Parent issue, for sub-issue relationships                         |
| `goalId`      | uuid FK          | no       | Linked objective/goal                                             |
| `sortOrder`   | float            | no       | Ordering within views                                             |
| `createdAt`   | timestamp        | yes      |                                                                   |
| `updatedAt`   | timestamp        | yes      |                                                                   |
| `startedAt`   | timestamp        | computed | When issue entered a "started" state                              |
| `completedAt` | timestamp        | computed | When issue entered a "completed" state                            |
| `cancelledAt` | timestamp        | computed | When issue entered a "cancelled" state                            |
| `archivedAt`  | timestamp        | no       | Soft archive                                                      |

---

<a name="source-doc-tasks--workflow-states"></a>

#### Workflow States

Issue status is **not** a flat enum. It's a team-specific set of named states,
each belonging to one of these fixed **categories**:

| Category      | Purpose                      | Example States                  |
| ------------- | ---------------------------- | ------------------------------- |
| **Triage**    | Incoming, needs review       | Triage                          |
| **Backlog**   | Accepted, not ready for work | Backlog, Icebox                 |
| **Unstarted** | Ready but not begun          | Todo, Ready                     |
| **Started**   | Active work                  | In Progress, In Review, In QA   |
| **Completed** | Done                         | Done, Shipped                   |
| **Cancelled** | Rejected or abandoned        | Cancelled, Won't Fix, Duplicate |

<a name="source-doc-tasks--rules"></a>

##### Rules

- Each team defines its own workflow states within these categories
- Teams must have at least one state per category (Triage is optional)
- Custom states can be added within any category (e.g. "In Review" under Started)
- Categories are fixed and ordered -- you can reorder states _within_ a category
  but not the categories themselves
- New issues default to the team's first Backlog state
- Moving an issue to a Started state auto-sets `startedAt`; Completed sets
  `completedAt`; Cancelled sets `cancelledAt`
- Marking an issue as a duplicate auto-moves it to a Cancelled state

<a name="source-doc-tasks--workflowstate-fields"></a>

##### WorkflowState Fields

| Field         | Type    | Notes                                                                         |
| ------------- | ------- | ----------------------------------------------------------------------------- |
| `id`          | uuid    |                                                                               |
| `name`        | string  | Display name, e.g. "In Review"                                                |
| `type`        | enum    | One of: `triage`, `backlog`, `unstarted`, `started`, `completed`, `cancelled` |
| `color`       | string  | Hex color                                                                     |
| `description` | string  | Optional guidance text                                                        |
| `position`    | float   | Ordering within the category                                                  |
| `teamId`      | uuid FK | Each state belongs to one team                                                |

---

<a name="source-doc-tasks--priority"></a>

#### Priority

A fixed, non-customizable numeric scale:

| Value | Label       | Notes                                  |
| ----- | ----------- | -------------------------------------- |
| 0     | No priority | Default. Sorts last in priority views. |
| 1     | Urgent      | Could trigger immediate notification   |
| 2     | High        |                                        |
| 3     | Medium      |                                        |
| 4     | Low         |                                        |

The scale is intentionally small and fixed. Use labels for additional
categorization rather than adding more priority levels.

---

<a name="source-doc-tasks--teams"></a>

#### Teams

Teams are the primary organizational unit. Almost everything is scoped to a
team.

| Field         | Type   | Notes                                                          |
| ------------- | ------ | -------------------------------------------------------------- |
| `id`          | uuid   |                                                                |
| `name`        | string | e.g. "Engineering"                                             |
| `key`         | string | Short uppercase prefix, e.g. "ENG". Used in issue identifiers. |
| `description` | string |                                                                |

<a name="source-doc-tasks--team-scoping"></a>

##### Team Scoping

- Each issue belongs to exactly one team
- Workflow states are per-team
- Labels can be team-scoped or workspace-wide
- Projects can span multiple teams

In our context (AI company), teams map to functional areas. Each agent reports
to a team based on role.

---

<a name="source-doc-tasks--projects"></a>

#### Projects

Projects group issues toward a specific, time-bound deliverable. They can span
multiple teams.

| Field         | Type      | Notes                                                         |
| ------------- | --------- | ------------------------------------------------------------- |
| `id`          | uuid      |                                                               |
| `name`        | string    |                                                               |
| `description` | text      |                                                               |
| `summary`     | string    | Short blurb                                                   |
| `status`      | enum      | `backlog`, `planned`, `in_progress`, `completed`, `cancelled` |
| `leadId`      | uuid FK   | Single owner for accountability                               |
| `startDate`   | date      |                                                               |
| `targetDate`  | date      |                                                               |
| `createdAt`   | timestamp |                                                               |
| `updatedAt`   | timestamp |                                                               |

<a name="source-doc-tasks--rules-1"></a>

##### Rules

- An issue belongs to at most one project
- Project status is **manually** updated (not auto-derived from issue states)
- Projects can contain documents (specs, briefs) as linked entities

---

<a name="source-doc-tasks--milestones"></a>

#### Milestones

Milestones subdivide a project into meaningful stages.

| Field         | Type    | Notes                          |
| ------------- | ------- | ------------------------------ |
| `id`          | uuid    |                                |
| `name`        | string  |                                |
| `description` | text    |                                |
| `targetDate`  | date    |                                |
| `projectId`   | uuid FK | Belongs to exactly one project |
| `sortOrder`   | float   |                                |

Issues within a project can optionally be assigned to a milestone.

---

<a name="source-doc-tasks--labels--tags"></a>

#### Labels / Tags

Labels provide categorical tagging. They exist at two scopes:

- **Workspace labels** -- available across all teams
- **Team labels** -- restricted to a specific team

| Field         | Type           | Notes                           |
| ------------- | -------------- | ------------------------------- |
| `id`          | uuid           |                                 |
| `name`        | string         |                                 |
| `color`       | string         | Hex color                       |
| `description` | string         | Contextual guidance             |
| `teamId`      | uuid FK        | Null for workspace-level labels |
| `groupId`     | uuid FK (self) | Parent label for grouping       |

<a name="source-doc-tasks--label-groups"></a>

##### Label Groups

Labels can be organized into one level of nesting (group -> labels):

- Labels within a group are **mutually exclusive** on an issue (only one can be
  applied from each group)
- Groups cannot contain other groups (single nesting level only)
- Example: group "Type" contains labels "Bug", "Feature", "Chore" -- an issue
  gets at most one

<a name="source-doc-tasks--issue-label-junction"></a>

##### Issue-Label Junction

Many-to-many via `issue_labels` join table:

| Field     | Type    |
| --------- | ------- |
| `issueId` | uuid FK |
| `labelId` | uuid FK |

---

<a name="source-doc-tasks--issue-relations--dependencies"></a>

#### Issue Relations / Dependencies

Four relation types between issues:

| Type         | Meaning                          | Behavior                                      |
| ------------ | -------------------------------- | --------------------------------------------- |
| `related`    | General connection               | Informational link                            |
| `blocks`     | This issue blocks another        | Blocked issue shown with flag                 |
| `blocked_by` | This issue is blocked by another | Inverse of blocks                             |
| `duplicate`  | This issue duplicates another    | Auto-moves the duplicate to a Cancelled state |

<a name="source-doc-tasks--issuerelation-fields"></a>

##### IssueRelation Fields

| Field            | Type    | Notes                                          |
| ---------------- | ------- | ---------------------------------------------- |
| `id`             | uuid    |                                                |
| `type`           | enum    | `related`, `blocks`, `blocked_by`, `duplicate` |
| `issueId`        | uuid FK | Source issue                                   |
| `relatedIssueId` | uuid FK | Target issue                                   |

<a name="source-doc-tasks--rules-2"></a>

##### Rules

- When a blocking issue is resolved, the relation becomes informational (flag
  turns green)
- Duplicate is one-directional (you mark the duplicate, not the canonical)
- Blocking is **not transitive** at the system level (A blocks B, B blocks C
  does not auto-block A->C)

---

<a name="source-doc-tasks--assignees"></a>

#### Assignees

**Single-assignee model** by design.

- Each issue has at most one assignee at a time
- This is deliberate: clear ownership prevents diffusion of responsibility
- For collaborative work involving multiple people, use **sub-issues** with
  different assignees

In our context, agents are the assignees. The `assigneeId` FK on issues
points to the `agents` table.

---

<a name="source-doc-tasks--sub-issues-parentchild"></a>

#### Sub-issues (Parent/Child)

Issues support parent/child nesting.

- Setting `parentId` on an issue makes it a sub-issue
- Sub-issues can themselves have sub-issues (multi-level nesting)
- Sub-issues inherit **project** from their parent at creation
  time (not retroactively), but NOT team, labels, or assignee

<a name="source-doc-tasks--auto-close"></a>

##### Auto-close

- **Sub-issue auto-close**: when parent completes, remaining sub-issues
  auto-complete

<a name="source-doc-tasks--conversions"></a>

##### Conversions

- Existing issues can be reparented (add or remove `parentId`)
- A parent issue with many sub-issues can be "promoted" to a project

---

<a name="source-doc-tasks--estimates"></a>

#### Estimates

Point-based estimation, configured per-team.

<a name="source-doc-tasks--available-scales"></a>

##### Available Scales

| Scale       | Values                   |
| ----------- | ------------------------ |
| Exponential | 1, 2, 4, 8, 16 (+32, 64) |

Unestimated issues default to 1 point for progress/velocity calculations.

---

<a name="source-doc-tasks--comments"></a>

#### Comments

| Field        | Type           | Notes                      |
| ------------ | -------------- | -------------------------- |
| `id`         | uuid           |                            |
| `body`       | text/markdown  |                            |
| `issueId`    | uuid FK        |                            |
| `authorId`   | uuid FK        | Can be a user or agent     |
| `parentId`   | uuid FK (self) | For threaded replies       |
| `resolvedAt` | timestamp      | If the thread was resolved |
| `createdAt`  | timestamp      |                            |
| `updatedAt`  | timestamp      |                            |

---

<a name="source-doc-tasks--initiatives"></a>

#### Initiatives

The highest-level planning construct. Groups projects toward a strategic
objective. Initiatives have strategic owners, and are typically measured by outcomes/OKRs, not “done/not done.”

| Field         | Type    | Notes                            |
| ------------- | ------- | -------------------------------- |
| `id`          | uuid    |                                  |
| `name`        | string  |                                  |
| `description` | text    |                                  |
| `ownerId`     | uuid FK | Single owner                     |
| `status`      | enum    | `planned`, `active`, `completed` |
| `targetDate`  | date    |                                  |

Initiatives contain projects (many-to-many) and provide a rollup view of
progress across all contained projects.

---

<a name="source-doc-tasks--identifiers"></a>

#### Identifiers

Issues use human-readable identifiers: `{TEAM_KEY}-{NUMBER}`

- Team key: short uppercase string set per team (e.g. "ENG", "DES")
- Number: auto-incrementing integer per team
- Examples: `ENG-123`, `DES-45`, `OPS-7`
- If an issue moves between teams, it gets a new identifier and the old one is
  preserved in `previousIdentifiers`

This is far better for human communication than UUIDs. People say "grab ENG-42"
not "grab 7f3a...".

---

<a name="source-doc-tasks--entity-relationships"></a>

#### Entity Relationships

```
Team (1) ----< (many) Issue
Team (1) ----< (many) WorkflowState
Team (1) ----< (many) Label (team-scoped)

Issue (many) >---- (1) WorkflowState
Issue (many) >---- (0..1) Assignee (Agent)
Issue (many) >---- (0..1) Project
Issue (many) >---- (0..1) Milestone
Issue (many) >---- (0..1) Parent Issue
Issue (1) ----< (many) Sub-issues
Issue (many) >---< (many) Labels         (via issue_labels)
Issue (many) >---< (many) Issue Relations (via issue_relations)
Issue (1) ----< (many) Comments

Project (many) >---- (0..1) Lead (Agent)
Project (1) ----< (many) Milestones
Project (1) ----< (many) Issues

Initiative (many) >---< (many) Projects  (via initiative_projects)
Initiative (many) >---- (1) Owner (Agent)
```

---

<a name="source-doc-tasks--implementation-priority"></a>

#### Implementation Priority

Recommended build order, highest value first:

<a name="source-doc-tasks--high-value"></a>

##### High Value

1. **Teams** -- `teams` table + `teamId` FK on issues. Foundation for
   human-readable identifiers (`ENG-123`) and per-team workflow states. Most
   other features depend on team scoping, so build this first.
2. **Workflow states** -- `workflow_states` table + `stateId` FK on issues.
   Per-team custom workflows with category-based state transitions.
3. **Labels** -- `labels` + `issue_labels` tables. Categorization
   (bug/feature/chore, area tags, etc.) without polluting the status field.
4. **Issue Relations** -- `issue_relations` table. Blocking/blocked-by is
   essential for agent coordination (agent A can't start until agent B finishes).
5. **Sub-issues** -- `parentId` self-FK on `issues`. Lets agents break down
   large tasks.
6. **Comments** -- `comments` table. Agents need to communicate about issues
   without overwriting the description.

<a name="source-doc-tasks--medium-value"></a>

##### Medium Value

7. **Transition timestamps** -- `startedAt`, `completedAt`, `cancelledAt` on
   issues, auto-set by workflow state changes. Enables velocity tracking and SLA
   measurement.

<a name="source-doc-tasks--lower-priority-for-later"></a>

##### Lower Priority (For Later)

8. **Milestones** -- Useful once projects get complex enough to need stages.
9. **Initiatives** -- Useful once we have multiple projects that serve a common
   strategic goal.
10. **Estimates** -- Useful once we want to measure throughput and predict
    capacity.

---

<a name="source-doc-toasts"></a>

## Toast semantics

来源 `doc/TOASTS.md`

<a name="source-doc-toasts--toast-semantics"></a>

### Toast semantics

Toasts are transient feedback, not a company activity feed. Live task notifications
are personal to the connected human, including in multiplayer and `local_trusted`
mode (`local-board`). Access to a task does not subscribe someone to notifications.

<a name="source-doc-toasts--which-tasks-qualify"></a>

#### Which tasks qualify

A task qualifies when the viewer creates an ordinary human task, is its current
human assignee, comments directly in Paperclip, receives an open addressed request,
or performs a deliberate action included in the existing
Mine participation allowlist in
[`issue-participation.ts`](../server/src/services/issue-participation.ts).
Read receipts, denied requests, and automatic read-time recovery cleanup do not
count. Automatic creator attribution, synchronized comments, and manual routine
runs also do not count. Comment source checks apply to historical imports.

A task also qualifies when its current description or a non-deleted comment
contains an explicit mention of the viewer: `[Name](user://USER_ID)`. The shared
user-mention parser resolves the exact user ID; plain names and bare URLs do not
count. Existing comments are checked, so users need not have opened the task.
The event introducing the first mention can notify immediately. Removing the
only mention removes that qualification unless another participation rule holds.
Historical comment lookup uses an exact viewer-link regex backed by the existing
comment-body trigram index and returns at most one body for the shared parser.

Agent ownership, primary-agent preference, task/run `responsibleUserId`, company
membership, and involvement in a parent task do not qualify on their own.
Activity by any person or agent can notify a qualifying viewer. These rules do
not change Mine membership, task permissions, assignment, or inbox archive state.

<a name="source-doc-toasts--events-and-suppression"></a>

#### Events and suppression

| Event | Toast behavior |
| --- | --- |
| Task created, updated, or commented on | Requires personal task eligibility. The viewer's own activity stays quiet. |
| Run failed, timed out, or cancelled | Requires eligibility for the persisted run's task. An event's task hint or agent identity is not sufficient. |
| Agent error without a task, or run without a task | No live toast. Status remains available in company views. |
| Run started or succeeded | No live toast. |
| Save, Copy, and other direct action feedback | Existing caller-owned feedback is unchanged. |
| Company join request | Existing join-request notification behavior is unchanged. |

Eligibility is an additional gate, not a promise that every event produces a
toast. Existing rules still suppress activity for the task in view and run
outcomes already represented by the visible task/run tree. Comment-driven updates
can be combined with their paired comment event when that metadata is available.
Intentional operator interruptions and workspace contention do not announce run
failures. Duplicate terminal outcomes and failures older than five minutes (when
timestamps are available) remain quiet. Reconnect suppression, per-category rate
limits, content deduplication, and toast lifetime limits remain in effect. Hidden
pages reconcile their data on return without replaying a notification backlog.
Archiving a task is not a notification unsubscribe.

<a name="source-doc-toasts--delivery-contract"></a>

#### Delivery contract

The company WebSocket authorizes each event before evaluating relevance. Its
viewer-specific copy of the shared `LiveEvent` envelope contains `toastEligible`.
Only `true` permits a live task/run toast. Missing/false values, unresolved viewer
identity, and relevance lookup failures stay quiet. Agent-authenticated sockets
do not receive human toast eligibility. This field is computed per connection,
never persisted or published on the shared company event bus.

Authorized events still reach cache handling and component subscribers when
eligibility is false. Lookup failure is logged but does not discard the authorized
event. Existing task/run privacy checks and payload redaction remain in force.
Task activity notifications use the task title as their heading. The body names
the actor and previews the comment or describes the change, including the old
and new status when available. Markdown in comment previews becomes plain text.
Updates without a meaningful change stay quiet. Comment-driven updates produce
one notification with the comment and its changes. Creation notifications name
the creator. The title is limited to 120 characters and the body to 240.

After task-read authorization, the server adds the persisted task title and a
closed `notificationDetails` projection of the already-redacted activity. This
projection allows bounded comment IDs/previews, known status/priority values,
assignment/change flags, and comment/reopen context. It does not copy arbitrary
activity details, task descriptions, or raw change receipts. The title uses the
existing company-scoped identifier lookup. Comment previews read the complete
non-deleted comment by company, task, and comment ID.

Task titles never hold registered secrets, so the notification path does not
re-check them against run history. Every title write (task creation, title
edits, `set_task_title`, and headless or inbound-message creation) removes
secrets registered by the writing run and by the task's runs, plus
credential-shaped text (`server/src/services/task-title-secrets.ts`). When a
run secret is registered later, the value is also removed from the stored titles
of that run's tasks. Titles still apply configured username redaction at
delivery.

Task-registered secrets are redacted from the complete comment before the
preview is shortened, using the same task redaction registry as HTTP reads.
Comment previews also apply the existing pattern-based credential and configured
username redaction. The comment check uses the existing task-context indexes in
two ordered reads, each limited to 129 rows. It accepts at most 128 distinct
runs, 64 unique secrets and 64 KiB of unique encrypted material, with a 16 KiB
registry limit per run. Exceeding a limit omits the comment preview; the task
title is still sent. HTTP history reads retain their existing redaction behavior.

Authorized viewers share one identity/redaction promise for the same published
event. Each viewer still passes its own access check before reading that result.
The shared result contains redacted text and expires with the event object. Each
new event reads fresh redaction data; no plaintext secret values are cached.
Registry reads select only secret metadata, not full run contexts. Missing comments
and read/redaction failures omit the preview; they never reuse the event snippet.
If the optional task-identity lookup fails, the event still arrives. The browser uses a cached
title or the task identifier; task identifiers remain in navigation links. Permission-check
failures do not use this fallback. Older servers can supply cached titles and
legacy activity details, but unspecified updates remain quiet.
When an authenticated comment event omits the comment ID, the visible task thread
refreshes through its authorized HTTP read instead of trying to hydrate the comment.
Closed sockets cannot deliver stale notifications after account/company changes.
No client-side task-list cache or new database migration is required. During a
mixed-version rollout, a new client receiving events from an older server stays
quiet until the server provides eligibility.

<a name="source-doc-toasts--verification"></a>

#### Verification

See [`inbox-search/toasts`](../maps/feature-map/inbox-search.md#toasts) for the
two-user browser recipe and linked regression suites. The map describes coverage;
it is not evidence that a particular deployment passed that journey.

---

<a name="source-doc-company-chat-deletion"></a>

## Company deletion with chat endpoints

来源 `doc/company-chat-deletion.md`

<a name="source-doc-company-chat-deletion--company-deletion-with-chat-endpoints"></a>

### Company deletion with chat endpoints

Company deletion must remove chat endpoints before deleting their referenced issues or assigned agents.
The endpoint-to-agent foreign key uses RESTRICT, so waiting for the final company
cascade fails while deleting agents. This was reproduced by the Discord scheduling
producer test and by the owning company-removal suite.

The chat owner participates in the existing company-deletion transaction. It
removes only the requested company's endpoint rows before issue deletion and before the agent lifecycle
participant runs. Existing endpoint foreign keys remove their dependent records.
The lifecycle owner still requires completed agent termination. The transaction
still rolls back all SQL cleanup if a later participant fails. No external calls,
new scheduler, schema change, or relaxed constraint is introduced.

Discord command ownership tombstones have no cascading foreign keys and remain
unchanged. Deletion does not authorize a new endpoint to adopt an old application.
Other retained-history constraints, including voice-session restrictions, still
apply; this fix does not bypass them or change external provider teardown policy.

Both new PostgreSQL regressions failed before the change. All six cleanup-removal
cases pass afterward, including deletion ordering, another company's untouched
endpoint, preserved namespace ownership, and rollback after a later failure.
The suite accepts a validated dedicated external PostgreSQL test database because
embedded PostgreSQL cannot start on this host. Server typecheck/build and remote
CI/review are tracked separately; this is not evidence of deployed host sleep.


Review expanded the fixture to include a conversation and publication linked to
an issue. Both regressions then failed because cleanup ran after issue deletion.
The chat participant now runs immediately after the company row is locked, before
any referenced issue or agent is removed. The same transaction preserves history
on rollback. This supplements the original endpoint-only proof; it does not claim
to remove existing voice-session restrictions.

<a name="source-doc-company-chat-deletion--current-parent-acceptance-october-27"></a>

#### Current-parent acceptance, October 27

This slice normally integrates health parent #17554 at
`8c1d293d1ae2b7db753ab20f5a2a2edec1fb0a62`. Only the four company-cleanup
files differ from that parent; no database, workflow, or provider change is added.
The parent must land before this prerequisite can merge into master.

The remaining Ponytail finding reproduced on an initially empty dedicated
PostgreSQL 17 database: the real endpoint-deletion case and its cleanup failed
with missing-table errors. The external fixture now applies pending migrations
before creating its client and uses the shared 90-second embedded-bootstrap setup budget. The six complete
cleanup-removal cases pass on that same initially empty database. Test teardown
also deletes the ownership tombstones it creates; an independent query after
the complete suite finds zero rows. This fixture cleanup does not change the
production rule that company deletion preserves those tombstones.

The failed fresh-database run remains part of the evidence. Server typecheck and
build pass with this repair. Fresh current-head CI/reviews remain separate gates. No full local
repository-suite or deployed suspension claim is made.

The final review identified that the previously suggested 30-second setup limit
was below the repository's documented bootstrap budget under runner contention.
The fixture now imports and uses EMBEDDED_POSTGRES_TEST_TIMEOUT_MS. It changes no
assertion or production behavior. The earlier fresh-database failure and six-case
acceptance remain recorded; the shared timeout addresses documented setup cost,
not a reproduced production defect or a claim of measured CI contention here.

---

<a name="source-doc-composer-stop"></a>

## Composer Stop and task controls

来源 `doc/composer-stop.md`

<a name="source-doc-composer-stop--composer-stop-and-task-controls"></a>

### Composer Stop and task controls

The empty composer shows **Stop** while this task has a live execution and the
viewer can manage task controls. Stop creates the same manual pause hold as
**Pause work** / **Pause subtree** in the task menu. A parent pause includes its
descendants. Cancellation remains a separate menu action.

Text (after trimming) or attachments switch the button back to Send. Uploading
and failed attachments retain their existing restrictions. Keyboard submission
never invokes Stop. Queued-message editing and structured interactions keep
their existing actions, and text entered while stopping remains in the draft.

Pause dispatches without a preview dialog or reason. The button stays pending
while affected run state is checked; native cancellation must be acknowledged.
A saved hold with unconfirmed termination produces an error rather than a
success claim. The cancellation dialog requires a valid preview and excludes
terminal tasks. Resume/restore retain the optional wake-agents checkbox.

<a name="source-doc-composer-stop--resume-and-execution-recovery"></a>

#### Resume and execution recovery

Resume releases a hold. Work the pause interrupted is re-dispatched once
automatically, under current admission gates.
Waking other agents is optional and only applies to tasks in
`todo`, `in_progress`, or `in_review`; parked and terminal tasks stay untouched.
The current execution-recovery policy requires verified outcomes before a stopped
provider can restart. If any affected task still needs that reconciliation,
Resume with wake enabled returns an inline error and preserves the pause. The
operator can release the pause without waking agents, then use the existing
execution-reconciliation flow after reviewing the stopped run. Resume does not
claim that unknown provider actions completed or were never performed.

A completed release remains successful if a best-effort wake fails. Its response
includes optional `wakeFailures`, the page reports them inline, and remaining
eligible tasks still receive their wake requests. No new endpoint is introduced.
The deterministic E2E fixtures prove interruption, then record their known lack
of external effects through the existing reconciliation API before continuing.

Embedded ACP also supports verified continuation of an interrupted local session.
The adapter must acknowledge cancellation and prove a preserved session with
settled read-only work. Stop waits for provider cleanup. Forced local termination uses the actual
child-process handle captured at spawn, including on Windows. An unavailable
handle does not authorize a signal or replay. Unknown actions remain
blocked, and task detail shows the reason even after recovery bookkeeping resolves.
A run-level Stop leaves the task unpaused; a subsequent comment can continue the
same session with the earlier queued messages. Composer Stop still creates a
pause hold. New board messages require Resume first. Both comment creation and
updates that include a comment return `409` while an effective task or ancestor
pause hold is active. Interrupted agents may still report their results. Neither path permits a fresh-session fallback
when the interrupted checkpoint cannot be restored.

The credential-free ACP regression journey uses an actual ACP child process:

```sh
pnpm exec playwright test --config tests/e2e/playwright.config.ts tests/e2e/acp-stop-continuation.spec.ts
```

It covers the queued-follow-up sequence (queue a second request, stop, then send “go”),
same-session delivery of both messages, and an unfinished write that stops
mutating its file but retains a visible execution blocker. Unit and integration
tests additionally cover pre-start Stop, unavailable/changed sessions, rotating
scratch directories, cancellation acknowledgment, a provider that hangs during
cleanup after returning cancellation, deferred-wake adoption, and
company-scoped blocker lookup. Hosted-provider behavior is a separate smoke test.

The browser tests also require the continued provider to complete the task through
the agent API. Restoring a session must refresh its run identity, API credential,
and scratch environment. The same conversation must not reuse the stopped run's
credential. A regression test checks distinct run IDs and token hashes across the
restart without logging the credentials themselves.

Historical behavior, superseded by the composer takeover: on 2026-09-09, all three ACP browser journeys passed. A manual browser walk-through
also queued a request, used composer Stop, sent “go” while paused, and selected
Resume work. The pause stayed in place during the conversation reply. Resume
restored the same provider session, answered the pending request once, and moved
the task to Done through the current run's authenticated API call. These tests use
a deterministic ACP child process; they do not call Drive or another external app.
The manual unfinished-write check also confirmed that file size stayed unchanged
for five seconds after Interrupt. Sending “go” displayed the reconciliation reason
and did not start another provider prompt.

A separate live Claude ACP smoke test interrupted a Bash tool writing only to a
disposable local file: cancellation settled in 1,167 ms, output remained unchanged
for five seconds, and no matching tool process remained. The shell action correctly
did not receive automatic replay permission. A second live Claude check interrupted
a response with no tools, restored the exact same provider session, and received
the requested follow-up answer. These are local-provider observations, not a
latency guarantee or proof for every provider and remote sandbox.

<a name="source-doc-composer-stop--quiet-task-feedback"></a>

#### Quiet task feedback

The visible task/subtree does not produce duplicate state toasts. Its live
notifications are suppressed while foregrounded, including descendant runs;
unrelated and background work retains notifications. Tree-control results use
inline state, and failures stay in the composer, page, or confirmation dialog.
The amber composer takeover contains “Subtree is paused.” (or “Task is paused.”),
a short instruction to resume before sending, and Resume. It replaces input
controls in both task interfaces, cannot be dismissed, and preserves text and
attachment drafts. An inherited hold links to the ancestor task. Pending resume
keeps the takeover visible; failed resume leaves the task paused. Expected cancellation uses a muted gray disclosure with optional details.
This is recorded as a product rule in `DESIGN.md`.

The follow-up passed 213 focused tests, both isolated runner E2E journeys
(including no-toast assertions), UI typecheck/build, token gates, and Storybook
build. Paused, expanded cancellation, Stop without toasts, mobile, and light
stories were inspected in the browser.

<a name="source-doc-composer-stop--storybook"></a>

#### Storybook

Run from the worktree:

```sh
pnpm --filter @paperclipai/ui exec storybook dev -p 6016 -c storybook/.storybook --no-open
```

Open `http://localhost:6016/?path=/story/composer-execution-controls--running-empty`.
The `Composer / Execution controls` stories compose the production composer and
menu/dialog controls together. They cover text switching, attachment-only,
idle, stopping, paused, errors, cancellation preview/loading, and mobile/light
presentations. The Storybook state transitions simulate requests; runner
verification belongs to the isolated browser suite below.

<a name="source-doc-composer-stop--automated-verification"></a>

#### Automated verification

```sh
pnpm exec vitest run --project @paperclipai/ui ui/src/components/task-chat/TaskChatComposer.test.tsx ui/src/components/TaskChatThread.test.tsx ui/src/pages/IssueDetail.test.tsx ui/src/lib/wait-for-stopped-runs.test.ts
pnpm exec vitest run --project @paperclipai/server server/src/__tests__/issue-tree-control-routes.test.ts
pnpm check:token-gates
pnpm build-storybook
pnpm -r typecheck
pnpm test:run
pnpm build
```

The component/page tests cover whitespace, attachments and upload restrictions,
permissions, keyboard submission, queue edits, duplicate clicks, draft
preservation, shared pause requests, compact cancellation, and visible errors.
Stop verification tests include continued execution, native acknowledgment,
network failures, and hung status requests. Route tests cover pause dispatch,
authorization, cancellation, and opt-in resume wakeups with terminal/company
exclusions.

<a name="source-doc-composer-stop--isolated-browser-acceptance"></a>

#### Isolated browser acceptance

Legacy process coverage needs no provider credentials:

```sh
pnpm exec playwright test --config tests/e2e/playwright-composer-stop.config.ts
```

To include native execution, build the real runner and deterministic Codex
protocol fixture from this checkout, then point the suite at their absolute
paths:

```sh
cargo build --manifest-path packages/paperclip-runner/runner/Cargo.toml --bin paperclip-runnerd --bin fake-codex-app-server
PAPERCLIP_STOP_FAKE_CODEX="$PWD/packages/paperclip-runner/runner/target/debug/fake-codex-app-server" \
PAPERCLIP_RUNNER_BINARY="$PWD/packages/paperclip-runner/runner/target/debug/paperclip-runnerd" \
pnpm exec playwright test --config tests/e2e/playwright-composer-stop.config.ts
```

The suite boots a disposable local-trusted instance on port 3199 (override with
`PAPERCLIP_E2E_PORT`). It never attaches to an existing server. Native coverage
is explicitly skipped without the fixture; it must not use a logged-in provider
as a fallback. The acceptance server pins its Codex command resolver to the fixture
and uses an empty credential home, because an installed Codex dependency takes
precedence over `PATH`. Test companies are archived during cleanup.

For each runner, the journey starts a parent, child, and unrelated task, plus a
terminal child. It sends while running and verifies the durable queue, clicks
Stop, verifies interruption and the persisted hold, and observes three
ten-second scheduler intervals without continuation. It resumes with wakeups,
pauses from the menu, dismisses and then confirms cancellation, and verifies
terminal-task exclusions and unrelated execution.

Timing attachments distinguish click-to-request from request-to-observed-stop.
Native proof requires provider `turn/start` before the click, `turn/interrupt`
after it, and durable cancellation acknowledgment. Legacy proof checks the
actual parent and child PIDs have exited with a one-second configured grace
period. HTTP success alone is insufficient.

For a release with real providers, repeat while an actual long-running tool is
active, confirm the tool's own process/output stops, and verify a queued message
is consumed on continuation. The deterministic provider exercises the native
transport and cancellation protocol, not external provider behavior or every
tool's process cleanup. Preserve these limits in any test report.

<a name="source-doc-composer-stop--recorded-acceptance-run-2026-09-09"></a>

#### Recorded acceptance run (2026-09-09)

Both isolated browser journeys passed. Legacy Stop dispatched after 214 ms and
observed both runs stopped 155 ms after dispatch; native dispatched after 212 ms
and observed stop 320 ms later. These are single local observations including
browser automation overhead, not latency guarantees. Native used the real
runnerd and the repository's deterministic Codex protocol fixture. Real hosted
provider/tool cleanup remains a release acceptance check.

Repository typecheck, production build, Storybook build, token gates, targeted
UI tests, and tree-control route tests passed. The broad UI run passed 5,491
tests with one five-second timeout in an unchanged `IssuesList` test; rerunning
that file passed all 46 tests. The repository test run encountered 17 failures
in unchanged suites, all reproduced in the original checkout:

- `server/src/__tests__/workspace-runtime.test.ts`: 2 failures.
- `server/src/services/workspace-runtime-exposure.test.ts`: 7 failures.
- `server/src/__tests__/execution-workspace-runtime-control-conflict.test.ts`: 4 failures.
- `server/src/__tests__/workspace-instance-cleanup.test.ts`: 1 failure.
- `server/src/__tests__/company-skills.test.ts`: 2 failures.
- `server/src/__tests__/worktree-seed-server-spawn.test.ts`: 1 failure.

These baseline failures prevent a green repository-wide test result.
The broad run was stopped after more than 30 minutes in its serial server lane
once these failures were independently reproduced. Later full-suite groups
did not run. The full UI suite and the feature's server route suite were run
separately as described above.

The `Tasks / Composer / Paused task takeover` stories use the production composer
and cover task/subtree holds, saved drafts, resume progress/failure, and light/mobile layouts.

---

<a name="source-doc-decision-models"></a>

## Company decision models

来源 `doc/decision-models.md`

<a name="source-doc-decision-models--company-decision-models"></a>

### Company decision models

Decision model setup remains available in Company Settings → General when fast responses are off. Enabling **Experimental fast responses** in Company Settings → Experimental moves model setup to the Connections page. Company Settings → Connections → **Decision model** configures one shared API connection for optional Paperclip features. New companies remain unconfigured. A connection manager selects or adds an OpenAI or OpenRouter connection, saves, and can run a small billed setup test. Test answers appear only in that session; request metadata and charges appear under Activity → Costs → Decisions.

**Allow company-sponsored background decisions defaults on.** Saving authorizes internal background features to charge the selected connection without a responsible human. An explicit off setting survives later edits, including changing the connection or omitting the field from an update. Deleting the selected connection or grant preserves the setting and blocks calls until a valid replacement is selected. Disabling decisions prevents new calls. It does not cancel or erase calls already dispatched.

V1 supports native OpenAI Decisions (`gpt-6-luna`) and OpenRouter Decisions (`typesafe/jev-1.13`). It accepts company-owned API keys only. Personal grants, subscription credentials, custom endpoints, fallback chains, images, and public agent/plugin execution tools are outside this version. Decision compatibility is separate from CLI-adapter compatibility.

<a name="source-doc-decision-models--internal-service"></a>

#### Internal service

Register a feature once in its server module, then call `decisionModelService(db)` with trusted server context:

```ts
const classifyTask = defineDecisionFeature("tasks.classify");
const service = decisionModelService(db, { budgetHooks });
const context = { companyId, actor: req.actor, feature: classifyTask, issueId };
const available = await service.availability(context);
if (!available.available) return existingBehavior();
const result = await service.decide(context, {
  state: { title: task.title },
  questions: {
    billing: { type: "boolean", instructions: "Is this about billing?" },
    team: { type: "choice", instructions: "Which team should handle it?",
      criteria: { billing: "Payments", support: "Product support" } },
    urgency: { type: "score", instructions: "How urgent is it?",
      criteria: ["Routine", "Soon", "Immediately"] },
  },
});
```

The setup test is the only product caller in this release. Future callers must supply the existing budget enforcement hooks, handle unavailable/failure outcomes, and select their own thresholds. Boolean answers are probabilities, choice answers select a category, and scores use the ordered criteria's zero-based positions. Available distributions and provider confidence are preserved in returned answers. `succeeded` and `failed` results include an invocation ID and usage with reported, estimated, or unknown cost. Refusals and invalid responses never become invented answers.

`availability` reads local configuration and permissions only. It does not decrypt credentials, contact a provider, or promise reachability/budget admission. `availabilityForRequest()` returns a memoizing function; keep that function and its context object within one request. Dispatch never trusts this cached authorization.

Human calls use the authenticated user and retain the connection's audience checks. Agent calls reread the active persisted run and its current responsible user, check that user's current membership/resource access, and require an applicable agent/company connection installation. Task and project references must belong to that run/company. Attribution snapshots the effective identity at dispatch. Explicit internal system contexts additionally require a feature registered with `{ background: true }` and company sponsorship. A denied user/agent call cannot fall back to system context.

Credentials are resolved through the existing secret service immediately before admission, with the actual user/agent/system audit attribution. Authorization, connection/configuration revisions, current run identity, and budgets are rechecked before dispatch. Requests allow 1–20 named questions, text/JSON state, and at most 32 KB serialized request data. Execution is limited to 30 seconds and SDK paid retries are disabled.

<a name="source-doc-decision-models--accounting-and-privacy"></a>

#### Accounting and privacy

`decision_invocations` records feature, actor/responsible user, applicable task/project/agent/run and identity revision, connection/grant, provider/model, request ID, timing, status, question types/count, token counters, and a cost-ledger reference. It does not store state, question text, answers, or raw provider payloads. SDK input/output telemetry is disabled and provider errors are reduced to bounded codes. These are local database records, not first-party telemetry events.

Cost events have `usageKind: decision` and may have no agent. Agentless reporting uses **Paperclip services**. The public agent cost-reporting API still requires an agent; only the internal service receipt path accepts agentless charges. Decision events snapshot responsible-user attribution; historical run costs continue to use their existing attribution rules. Decision events have no heartbeat receipt reference, so run receipt reconciliation cannot count them again.

Paid admission and settlement use independent operation transactions. Admission keeps shared manual-control fences and best-effort budget observations; concurrent starts can exceed the same observed balance. Settlement does not acquire a company writer mutex. Company and applicable agent/project budgets include held reservations and observed spend. Reservations use the largest configured applicable reservation amount. Settlement is idempotent. Explicit provider authentication/validation/rate-limit rejection releases the hold when no model work occurred. Uncertain dispatches, timeouts, and unknown prices remain unpriced with the reservation held. Startup and deadline-driven accounting recovery marks stale invocations interrupted without resubmitting them. Late authoritative receipts can correct provisional interrupted accounting without another provider call. Use the existing audited cost adjustment workflow to resolve an otherwise unknown charge and release its hold, including a verified zero charge when appropriate.

OpenRouter-reported USD costs are converted to fractional cents. OpenAI uses a dedicated, versioned Decisions rate snapshot: $0.10 per million input tokens for the bounded short requests at the native default endpoint. No chat-model price is substituted. Missing usage or an unsupported rate stays unknown; it is never displayed as a free request. The ledger retains seven decimal places in cents. Pricing provenance accompanies the cost event and remains available to accounting corrections.

History follows company cost visibility and rechecks task access before returning task/run links. It shows the latest 100 requests in the selected date window. Input/output contents remain absent after refresh.

<a name="source-doc-decision-models--http-surface"></a>

#### HTTP surface

All paths are under `/api/companies/:companyId/decision-model`:

| Method/path | Access and behavior |
| --- | --- |
| `GET /` | Board; returns manager capability and settings/compatible choices to connection managers |
| `PUT /` | Connection manager; validates and audits configuration |
| `GET /availability` | Authenticated company caller; local authorization check |
| `POST /test` | Connection manager; fixed server-owned three-question sample, ignoring client prompts/identity |
| `GET /history` | Existing company cost-read rules; date bounds and limit up to 500 |

There is no general HTTP decision execution endpoint.

<a name="source-doc-decision-models--provider-dependencies-and-verification"></a>

#### Provider dependencies and verification

The experimental Vercel contract is hidden behind Paperclip-owned types. Dependencies are pinned to `ai@7.0.130`, `@ai-sdk/openai@4.0.86`, and `@openrouter/ai-sdk-provider@3.1.0`. That OpenRouter release calls its compatible model factory `evaluationModel`; the wrapper adapts it to the current Decisions interface. Upgrade these together and rerun native wire-format tests.

CI owns lockfile updates. Before a direct Docker build of a feature checkout whose dependency manifests changed, refresh the local build context with `pnpm install --resolution-only --ignore-scripts --no-frozen-lockfile`. Do not commit that generated lockfile; the hosted Docker workflow performs the same preparation and the lockfile bot updates master.

References: [OpenAI Decisions](https://developers.openai.com/api/docs/guides/decisions), [Vercel AI SDK](https://ai-sdk.dev/docs/reference/ai-sdk-core/decide), [OpenRouter Decisions](https://openrouter.ai/docs/api/api-reference/alphadecisions/submit-a-decisions-questions-and-answers-request).

Automated coverage lives in the provider contract and database-backed decision service tests. Provider tests use actual pinned SDK adapters with simulated HTTP responses; they do not establish live account/model availability. Storybook's **Decision models** group uses production components and includes settings states, metadata history, and a settings-to-history journey. A live acceptance check must run the fixed setup test with each authorized shared provider connection and inspect the corresponding persisted invocation/charge. Record live and simulated evidence separately.

---

<a name="source-doc-html-artifact-previews"></a>

## HTML artifact previews

来源 `doc/html-artifact-previews.md`

<a name="source-doc-html-artifact-previews--html-artifact-previews"></a>

### HTML artifact previews

HTML attachments and workspace `.html`/`.htm` files open rendered by default.
The eye and code icons beside Download switch between the report and its original
source. Download always returns the original file. Empty and oversized attachments
use the existing text-viewer states and limits.

The shared `HtmlArtifactPreview` uses `srcdoc` in an iframe with
`sandbox="allow-scripts"`. **Never add `allow-same-origin`.** Its opaque origin
prevents artifact JavaScript from reading Paperclip cookies, storage, or the parent
DOM. Forms, popups, downloads from inside the frame, and top navigation are not
granted. The host does not accept messages or privileged requests from artifacts.

A trusted CSP is installed before any artifact markup. It permits inline scripts
and styles for self-contained tables, charts, filtering, and other report controls.
It blocks API connections, remote scripts/styles/images/fonts/media, child frames,
objects, base URLs, and form submissions. Embedded data images/fonts/media work.
An artifact's own CSP cannot weaken the first policy. No artifact HTML is parsed
or inserted into the host DOM. The iframe sends no referrer.

This supports self-contained reports. Reports that need CDN libraries or external
resources must embed them instead. Ordinary external links cannot open new tabs
or navigate the host. The sandbox does allow navigation within the artifact frame;
its opaque-origin restrictions remain after navigation. This is not a claim of
complete network isolation or protection against resource exhaustion by scripts.

Attachment HTTP serving retains forced download, `nosniff`, and its existing
sandbox CSP. Workspace previews return bounded UTF-8 inside JSON, and workspace
downloads retain `Content-Disposition: attachment`. No database or API shape changes
are needed.

Review **HTML artifacts** in Storybook for the production viewer, security probes,
workspace panel/file sheet, and a task-to-report journey. Run the browser security
checks with:

```sh
pnpm exec playwright test --config tests/html-preview/playwright.config.ts
```

These checks use Chromium and simulated report data. They verify working report
controls, raw mode, cookie/storage/parent access denials, blocked resource and API
requests, and denied top navigation/popups. They do not replace testing the actual
attachment journey in a running Paperclip instance.

---

<a name="source-doc-link-previews"></a>

## Rich link status caching

来源 `doc/link-previews.md`

<a name="source-doc-link-previews--rich-link-status-caching"></a>

### Rich link status caching

Rich link metadata belongs to the link preview service. GitHub pull requests are
the first provider. Links retain their exact navigation URL and use a canonical
resource URL for cache identity.

`link_previews` stores company, viewer, channel, resource kind, canonical URL,
free-form status, JSON metadata, check time and freshness expiry. It has no task
foreign key. The same resource on different tasks reuses a record. Channel,
resource kind, status and metadata are not GitHub enums; future provider adapters
can use their own values. This change does not register plugin resolvers.

Personal provider access remains viewer-scoped. The unique index is
`(company_id, viewer_id, canonical_url)`. The empty viewer is reserved for local
trusted mode. Company/board authorization runs before cache reads. Neither cache
endpoint is accessible to agents. Personal results never enter `external_objects`.
A cache fill is derivative read data; it does not mutate tasks or produce activity
feed events. Cache HTTP responses use `private, no-store`.

The browser registers mounted rich links after render. Up to 200 unique links
per active company view are eligible for automatic enrichment; further links
still work on hover/focus. One request reads up to 50 cached previews using one
indexed database select, without provider calls or task joins. The read-only GET
route also supports viewer-role members. Encoded request URLs stay below 6 KB. Duplicate links
share one browser query. Fresh browser results take precedence over older database
reads. Cache failures are quiet and do not block the task page.

After document load, core query settlement and a 500ms quiet delay, browser idle
callbacks resolve stale or missing status with at most three requests in flight.
Hover/focus uses the same query and server path, so overlapping requests coalesce.
Queued links are removed on unmount and scope changes dispose the coordinator.
There is no recurring refresh, window-focus lookup or server background worker.
New links from subsequent page content get their own one-shot enrichment.

The existing provider timeout, fixed-host lookup, managed connection selection,
public-access checks, negative cache window and process concurrency bound remain.
Provider results are stored before the successful lookup response completes when
the store is available within the shared five-second deadline. Stalled SQL keeps
its concurrency slot until it settles; the deadline still releases the response.
Expired process entries re-read durable storage before provider work. Both batch
reads and lookup fallback use check time to retain the newest known status; a
longer cache lifetime does not make an older status newer. When the durable read
fails too, provider-failure backoff stays local, so it cannot overwrite a saved
status that this process could not read. Database outages fall back to the
optional process cache/provider path. Successful
and unavailable results normally remain fresh for one minute; provider backoff
can extend that window up to one hour. Expired records retain last known status
for immediate display. An outage keeps that status and saves the negative
freshness window, so the page does not repeatedly retry.

Each company/viewer scope retains at most 1,000 rows. A write removes rows beyond
that limit, keeping the newest check times, and rows whose freshness expired more
than 30 days before the write's check time. A transaction-scoped advisory lock
serializes writes for that scope across replicas, so concurrent URL misses cannot
exceed the cap. Cleanup makes no queries during page hydration and starts no
background worker. Inactive scopes remain bounded and are cleaned on their next
write; company deletion removes all their rows. Normal stale status remains
available until it ages out or the scope reaches its quota. Negative results use
the same cap and retention policy as known status.

The single-link lookup route also limits each company/viewer to 600 requests per
minute per server process, using the existing in-memory request limiter. Excess
requests return 429 with Retry-After. Cached batch reads remain available during
that backoff and do not allocate stored rows. The durable quota is enforced across
replicas and remains effective when process-local request limits reset.

---

<a name="source-doc-live-transcript-delivery"></a>

## Interested transcript delivery

来源 `doc/live-transcript-delivery.md`

<a name="source-doc-live-transcript-delivery--interested-transcript-delivery"></a>

### Interested transcript delivery

The company WebSocket is a presentation channel. Its subscriptions cannot change
runner execution, PRP acknowledgements, recovery checkpoints, accounting, or
canonical run logs. Authorization and redaction still run at delivery, including
after access is revoked. A subscription is never an authorization grant. Full event
rows and log chunks require the current `company_scope:read` permission used by
HTTP transcript reads, as well as access to the run's task. A restricted agent
can still receive authorized lifecycle and lightweight activity notifications.
The check runs at delivery on both negotiated and older connections; changing a
trust policy takes effect without reconnecting.

<a name="source-doc-live-transcript-delivery--shared-reads-for-queued-output"></a>

#### Shared reads for queued output

Output can arrive faster than one permission check completes. Each event then
waited for its own sequential database reads, the queue grew, and the connection
reached its backlog limit. Events that are already queued when a set of reads
opens now share that set: the membership or key check, the transcript scope
decision, the run binding, the task read decision, the username-censoring
setting and the run's registered secret values.

An event never uses a read that began before the event was queued. An event that
arrives while a read is in flight starts a new set. A set is also replaced after
250 ms or 100 events, so a large queue or slow per-event work cannot extend it. A failed read is not shared;
the next event reads again. The set is discarded when the queue empties, so
decrypted secret values are not retained by an idle connection. An isolated event
therefore costs the same reads as before, and a revocation applies to the first
event published after it. Events that were already queued when access was revoked
can still be delivered until their set is replaced: at most 100 events or 250 ms
of output produced before the revocation.

<a name="source-doc-live-transcript-delivery--additive-negotiation"></a>

#### Additive negotiation

Older clients receive the existing full event stream. New clients first send
`live.hello` with `version: 1` and `capabilities: ["run-interests"]`. A compatible
server replies with `live.capabilities` carrying the same version and capability.
An older server can ignore the hello; the client retains HTTP polling.

The browser then sends `live.interests`, a monotonically increasing `revision`,
and a replacement `runIds` array. The server applies that complete set before
replying with `live.subscribed` and the applied revision. The browser ignores
stale acknowledgements. Every connection starts a new revision sequence.
An unchanged run stays healthy while unrelated interests change. New interests
wait for an acknowledgement that includes them; only connection changes or an
explicit resynchronization advance the shared recovery generation. This avoids
aborting existing readers when another view starts or stops watching a run.
Views exceeding the 1,000-interest protocol limit retain HTTP fallback for
interests that cannot be advertised.

All mounted consumers share the existing company connection. Interests are
reference counted: removing one of two views of the same run does not unsubscribe
the other. Disabled views and hidden tabs withdraw their interests. Company and
account changes dispose the old connection. Progress, lifecycle, attention, and
activity notifications continue independently of transcript interests.

For an uninterested run, full `heartbeat.run.event` and `heartbeat.run.log`
payloads become an authorized `heartbeat.run.activity` notification containing
only run ID, agent ID, and last-output time. These notifications are coalesced to
at most one per run per second, driven by output rather than an idle timer.

<a name="source-doc-live-transcript-delivery--catch-up-and-ordering"></a>

#### Catch-up and ordering

Consumers install their event listener before advertising interest. After the
latest subscription is acknowledged they read canonical history, merging it with
events that arrive during the read. Native events deduplicate by run sequence;
legacy logs also track log identity and persisted byte offsets. Streamed rows
never advance the persisted-history cursor. A second sequence gap observed during
an in-flight read remains pending until history covers it.

Compact conversation history intentionally excludes tool and reasoning rows.
After a complete filtered scan, its coverage includes the committed sequence known
before that read began, even when no matching conversation row has that sequence.
This settles excluded activity without recurring reads or downloading the full
event stream. A later notification cannot be covered by an older in-flight scan;
its catch-up must still recover any intervening conversation rows.

Native publication signals carry a committed sequence without a PRP body. They
trigger a canonical read through that sequence, including consecutive signals,
and never enter the transcript merge. A delayed signal cannot replace complete
text. Signals that arrive during an older read remain pending until history
covers them. This adds event-driven reads for payload-free notifications, not a
recurring poll or a recovery-checkpoint write.

Live catch-up refreshes only the affected run. Each run has at most one history
read in flight and one retry timer. Terminal notifications during a read coalesce
into one subsequent read. A busy run cannot cancel a sibling's paginated history.
This applies to both native commit signals and truncated legacy log chunks.
If subscription acknowledgement aborts Agent Detail's first history request,
negotiated recovery still drains the saved live tail without waiting for another
source event. Its first page initializes the manual history cursor; subsequent
catch-up pages use the independent recovery cursor. A completed run that was
never live retains manual pagination.

Agent Detail also refreshes its event history and shell log independently. A
signal for one cannot abort the other's page or advance its persisted cursor;
terminal notifications queue a follow-up for each active reader.

Catch-up runs on subscription, reconnect, show, explicit resynchronization, gaps,
and terminal status. Task transcript catch-up drains pending pages. Failed reads retry even
when the socket remains connected. After successful negotiated catch-up there
are no recurring transcript reads. Historical agent-detail logs retain their
existing explicit pagination. Agent Detail event history also reads at most one
1,000-row page automatically; a full page exposes **Load more events** and pauses
automatic history reads until the user requests the next page. Full live events
continue to arrive. Live retention keeps the opening 200 events (including the
invocation card) plus the latest 2,000, including through terminal transition.
Completed runs retain explicitly requested history. Initial and paginated read
failures remain visible, preserve loaded rows, and offer **Retry events**. Older clients and servers
retain fallback polling when no explicit event page is waiting.

<a name="source-doc-live-transcript-delivery--backpressure"></a>

#### Backpressure

Each connection retains at most 1,000 queued items and 1 MiB across queued payloads
and socket buffering. Authorization that is still in flight counts toward the
queue. Interests are checked again after asynchronous authorization. Incoming
interest messages have a 64 KiB transport limit and at most 1,000 run IDs.

Overflow discards pending delivery work, invalidates in-flight results, and sends
`live.resync` with the affected revision. The browser replaces its interests and
catches up after the new acknowledgement. It also refreshes active application
queries because overflow can drop lifecycle messages. Persistent congestion
closes the socket with code 1013 after five seconds; this timer exists only while
congestion is pending. An older client is closed on overflow so its normal
reconnect path can catch up.

A new interest acknowledgement does not cancel the congestion deadline while an
old authorization or decoration read remains in flight. If that read settles,
the connection may recover; if it remains stalled, the original deadline closes
the socket even without another source event.

The server does not persist a browser-specific event backlog. Canonical history
is the recovery source. Execution continues whether there are zero viewers or
many viewers.

<a name="source-doc-live-transcript-delivery--verification"></a>

#### Verification

The delivery tests cover legacy compatibility, authorization/redaction, revoked
access, interest changes during authorization, item and byte bounds, and the
congestion deadline. Browser-hook tests cover reference counting, acknowledgement
races, history/live ordering, failed reads, hide/show, company changes, terminal
catch-up, and zero recurring reads after negotiation.

Run the native browser journey with
`pnpm exec playwright test --config tests/e2e/playwright-transcript-delivery.config.ts`.
It uses the production runner and the existing deterministic Codex app-server
fixture. It creates a task through the current composer, opens two views, verifies
zero recurring transcript reads during settled streaming, changes companies,
disconnects the presentation socket, and checks terminal output after reload.
The fixture pins provider selection through the existing acceptance-only loader;
it does not contact a real model or add a production admission option.

The legacy journey is
`pnpm exec playwright test --config tests/e2e/playwright.config.ts agent-chat-sessions.spec.ts --grep 'chat first open'`.
Both use a disposable server and can use an explicitly supplied disposable
`DATABASE_URL` when local embedded Postgres is unavailable. Browser fixtures
establish delivery behavior, not native-provider or hosted-upgrade qualification.

`server/src/__tests__/live-events-run-read.test.ts` publishes 200 transcript
events in one burst against PostgreSQL. It requires every event in order, at most
40 statements where separate reads issued 1,401, and no delivery after the grant
is revoked.

`server/src/realtime/live-event-delivery.cost.test.ts` compares identical output
with zero interests, one viewer, three browser connections, and simulated socket
congestion. Set `PAPERCLIP_LIVE_DELIVERY_COST_REPORT` to retain its JSON report.
This measures the in-process presentation boundary, not production network or
database cost. CPU, heap deltas, and latency are diagnostic measurements, not
performance assertions. Current acceptance evidence lives in
`doc/plans/2026-10-22-hot-upgrade-qualification.md`.

Agent Detail's event log also treats notifications without a message or payload as
commit signals. It retains saved event details when a delayed signal arrives and
requests canonical history for a signal not yet covered by its persisted cursor,
including consecutive sequences. Complete live rows still merge directly without
recurring history reads. Both development and production page variants use this
behavior; their regressions fail on the preceding merge and pass after the fix.

<a name="source-doc-live-transcript-delivery--recovery-reads-and-plugin-delivery"></a>

#### Recovery reads and plugin delivery

Resynchronization can also discard lifecycle events used by application lists.
Those views refresh after the replacement interest acknowledgement, when the
server has resumed delivery. An older in-flight query cannot satisfy that
boundary. One follow-up waits for it without cancelling the useful older read.
The follow-up checks the current company, connection, visibility and query cache
identity. Ordinary interest acknowledgements add no application refresh.

The five-second delivery deadline also covers an authorization, redaction or
decoration read that stalls before a queue reaches its bounds. Ping traffic and
interest revisions cannot reset that deadline. Closing disposes queued work and
rejects late results; the one already-started dependency read may still finish.
A legacy browser retains its existing skip-and-poll handling of a rejected read.
Transcript and activity events skip toast decoration and its business lookup.

Plugin run notifications share the bounded queue and canonical structural,
current-user and registered-secret redaction after their existing scope checks.
This work belongs to the active recipient, never the producer. Plugins do not
poll canonical history. Any failed delivery, backlog closure or subscription
timeout sends one content-free stream error and removes the subscription.
Disposal suppresses late notifications and new lookups. The error ends plugin
delivery without changing the underlying execution or recorded run status.

Explanatory code comments introduced by this slice are kept in this document,
as required by the contribution guide. Vitest environment and scoped lint
directives remain because they configure test execution and analysis.

---

<a name="source-doc-memory-landscape"></a>

## Memory Landscape

来源 `doc/memory-landscape.md`

<a name="source-doc-memory-landscape--memory-landscape"></a>

### Memory Landscape

Date: 2026-03-17

This document summarizes the memory systems referenced in task `PAP-530` and extracts the design patterns that matter for Paperclip.

<a name="source-doc-memory-landscape--what-paperclip-needs-from-this-survey"></a>

#### What Paperclip Needs From This Survey

Paperclip is not trying to become a single opinionated memory engine. The more useful target is a control-plane memory surface that:

- stays company-scoped
- lets each company choose a default memory provider
- lets specific agents override that default
- keeps provenance back to Paperclip runs, issues, comments, and documents
- records memory-related cost and latency the same way the rest of the control plane records work
- works with plugin-provided providers, not only built-ins

The question is not "which memory project wins?" The question is "what is the smallest Paperclip contract that can sit above several very different memory systems without flattening away the useful differences?"

<a name="source-doc-memory-landscape--quick-grouping"></a>

#### Quick Grouping

<a name="source-doc-memory-landscape--hosted-memory-apis"></a>

##### Hosted memory APIs

- `mem0`
- `AWS Bedrock AgentCore Memory`
- `supermemory`
- `Memori`

These optimize for a simple application integration story: send conversation/content plus an identity, then query for relevant memory or user context later.

<a name="source-doc-memory-landscape--agent-centric-memory-frameworks--memory-oses"></a>

##### Agent-centric memory frameworks / memory OSes

- `MemOS`
- `memU`
- `EverMemOS`
- `OpenViking`

These treat memory as an agent runtime subsystem, not only as a search index. They usually add task memory, profiles, filesystem-style organization, async ingestion, or skill/resource management.

<a name="source-doc-memory-landscape--local-first-memory-stores--indexes"></a>

##### Local-first memory stores / indexes

- `nuggets`
- `memsearch`

These emphasize local persistence, inspectability, and low operational overhead. They are useful because Paperclip is local-first today and needs at least one zero-config path.

<a name="source-doc-memory-landscape--per-project-notes"></a>

#### Per-Project Notes

| Project | Shape | Notable API / model | Strong fit for Paperclip | Main mismatch |
|---|---|---|---|---|
| [nuggets](https://github.com/NeoVertex1/nuggets) | local memory engine + messaging gateway | topic-scoped HRR memory with `remember`, `recall`, `forget`, fact promotion into `MEMORY.md` | good example of lightweight local memory and automatic promotion | very specific architecture; not a general multi-tenant service |
| [mem0](https://github.com/mem0ai/mem0) | hosted + OSS SDK | `add`, `search`, `getAll`, `get`, `update`, `delete`, `deleteAll`; entity partitioning via `user_id`, `agent_id`, `run_id`, `app_id` | closest to a clean provider API with identities and metadata filters | provider owns extraction heavily; Paperclip should not assume every backend behaves like mem0 |
| [AWS Bedrock AgentCore Memory](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/memory.html) | AWS-managed memory service | explicit short-term and long-term memories, actor/session/event APIs, memory strategies, namespace templates, optional self-managed extraction pipeline | strong example of provider-managed memory with clear scoped ids, retention controls, and standalone API access outside a single agent framework | AWS-hosted and IAM-centric; Paperclip would still need its own company/run/comment provenance, cost rollups, and likely a plugin wrapper instead of baking AWS semantics into core |
| [MemOS](https://github.com/MemTensor/MemOS) | memory OS / framework | unified add-retrieve-edit-delete, memory cubes, multimodal memory, tool memory, async scheduler, feedback/correction | strong source for optional capabilities beyond plain search | much broader than the minimal contract Paperclip should standardize first |
| [supermemory](https://github.com/supermemoryai/supermemory) | hosted memory + context API | `add`, `profile`, `search.memories`, `search.documents`, document upload, settings; automatic profile building and forgetting | strong example of "context bundle" rather than raw search results | heavily productized around its own ontology and hosted flow |
| [memU](https://github.com/NevaMind-AI/memU) | proactive agent memory framework | file-system metaphor, proactive loop, intent prediction, always-on companion model | good source for when memory should trigger agent behavior, not just retrieval | proactive assistant framing is broader than Paperclip's task-centric control plane |
| [Memori](https://github.com/MemoriLabs/Memori) | hosted memory fabric + SDK wrappers | registers against LLM SDKs, attribution via `entity_id` + `process_id`, sessions, cloud + BYODB | strong example of automatic capture around model clients | wrapper-centric design does not map 1:1 to Paperclip's run / issue / comment lifecycle |
| [EverMemOS](https://github.com/EverMind-AI/EverMemOS) | conversational long-term memory system | MemCell extraction, structured narratives, user profiles, hybrid retrieval / reranking | useful model for provenance-rich structured memories and evolving profiles | focused on conversational memory rather than generalized control-plane events |
| [memsearch](https://github.com/zilliztech/memsearch) | markdown-first local memory index | markdown as source of truth, `index`, `search`, `watch`, transcript parsing, plugin hooks | excellent baseline for a local built-in provider and inspectable provenance | intentionally simple; no hosted service semantics or rich correction workflow |
| [OpenViking](https://github.com/volcengine/OpenViking) | context database | filesystem-style organization of memories/resources/skills, tiered loading, visualized retrieval trajectories | strong source for browse/inspect UX and context provenance | treats "context database" as a larger product surface than Paperclip should own |

<a name="source-doc-memory-landscape--common-primitives-across-the-landscape"></a>

#### Common Primitives Across The Landscape

Even though the systems disagree on architecture, they converge on a few primitives:

- `ingest`: add memory from text, messages, documents, or transcripts
- `query`: search or retrieve memory given a task, question, or scope
- `scope`: partition memory by user, agent, project, process, or session
- `provenance`: carry enough metadata to explain where a memory came from
- `maintenance`: update, forget, dedupe, compact, or correct memories over time
- `context assembly`: turn raw memories into a prompt-ready bundle for the agent

If Paperclip does not expose these, it will not adapt well to the systems above.

<a name="source-doc-memory-landscape--where-the-systems-differ"></a>

#### Where The Systems Differ

These differences are exactly why Paperclip needs a layered contract instead of a single hard-coded engine.

<a name="source-doc-memory-landscape--1-who-owns-extraction"></a>

##### 1. Who owns extraction?

- `mem0`, `supermemory`, and `Memori` expect the provider to infer memories from conversations.
- `AWS Bedrock AgentCore Memory` supports both provider-managed extraction and self-managed pipelines where the host writes curated long-term memory records.
- `memsearch` expects the host to decide what markdown to write, then indexes it.
- `MemOS`, `memU`, `EverMemOS`, and `OpenViking` sit somewhere in between and often expose richer memory construction pipelines.

Paperclip should support both:

- provider-managed extraction
- Paperclip-managed extraction with provider-managed storage / retrieval

<a name="source-doc-memory-landscape--2-what-is-the-source-of-truth"></a>

##### 2. What is the source of truth?

- `memsearch` and `nuggets` make the source inspectable on disk.
- hosted APIs often make the provider store canonical.
- filesystem-style systems like `OpenViking` and `memU` treat hierarchy itself as part of the memory model.

Paperclip should not require a single storage shape. It should require normalized references back to Paperclip entities.

<a name="source-doc-memory-landscape--3-is-memory-just-search-or-also-profile-and-planning-state"></a>

##### 3. Is memory just search, or also profile and planning state?

- `mem0` and `memsearch` center search and CRUD.
- `supermemory` adds user profiles as a first-class output.
- `MemOS`, `memU`, `EverMemOS`, and `OpenViking` expand into tool traces, task memory, resources, and skills.

Paperclip should make plain search the minimum contract and richer outputs optional capabilities.

<a name="source-doc-memory-landscape--4-is-memory-synchronous-or-asynchronous"></a>

##### 4. Is memory synchronous or asynchronous?

- local tools often work synchronously in-process.
- `AWS Bedrock AgentCore Memory` is synchronous at the API edge, but its long-term memory path includes background extraction/indexing behavior and retention policies managed by the provider.
- larger systems add schedulers, background indexing, compaction, or sync jobs.

Paperclip needs both direct request/response operations and background maintenance hooks.

<a name="source-doc-memory-landscape--paperclip-specific-takeaways"></a>

#### Paperclip-Specific Takeaways

<a name="source-doc-memory-landscape--paperclip-should-own-these-concerns"></a>

##### Paperclip should own these concerns

- binding a provider to a company and optionally overriding it per agent
- mapping Paperclip entities into provider scopes
- provenance back to issue comments, documents, runs, and activity
- cost / token / latency reporting for memory work
- browse and inspect surfaces in the Paperclip UI
- governance on destructive operations

<a name="source-doc-memory-landscape--providers-should-own-these-concerns"></a>

##### Providers should own these concerns

- extraction heuristics
- embedding / indexing strategy
- ranking and reranking
- profile synthesis
- contradiction resolution and forgetting logic
- storage engine details

<a name="source-doc-memory-landscape--the-control-plane-contract-should-stay-small"></a>

##### The control-plane contract should stay small

Paperclip does not need to standardize every feature from every provider. It needs:

- a required portable core
- optional capability flags for richer providers
- a way to record provider-native ids and metadata without pretending all providers are equivalent internally

<a name="source-doc-memory-landscape--recommended-direction"></a>

#### Recommended Direction

Paperclip should adopt a two-layer memory model:

1. `Memory binding + control plane layer`
   Paperclip decides which provider key is in effect for a company, agent, or project, and it logs every memory operation with provenance and usage.

2. `Provider adapter layer`
   A built-in or plugin-supplied adapter turns Paperclip memory requests into provider-specific calls.

The portable core should cover:

- ingest / write
- search / recall
- browse / inspect
- get by provider record handle
- forget / correction
- usage reporting

Optional capabilities can cover:

- profile synthesis
- async ingestion
- multimodal content
- tool / resource / skill memory
- provider-native graph browsing

That is enough to support:

- a local markdown-first baseline similar to `memsearch`
- hosted services similar to `mem0`, `supermemory`, or `Memori`
- richer agent-memory systems like `MemOS` or `OpenViking`

without forcing Paperclip itself to become a monolithic memory engine.

---

<a name="source-doc-onboarding-chat"></a>

## Starting in chat

来源 `doc/onboarding-chat.md`

<a name="source-doc-onboarding-chat--starting-in-chat"></a>

### Starting in chat

Finishing company onboarding opens the new agent's standing chat. It creates no
execution task or project. Chat uses the existing owner-bound conversation record
and is excluded from task collections. New chats have no task number or identifier
and do not advance the company's task counter, so the first accepted task is
`<prefix>-1`. Existing numbered records keep their identifiers. Existing onboarding
tasks remain readable.

The wizard prepares the conversation before navigating. After its content paints
in a visible tab, the UI requests a live welcome through the normal agent queue.
Hidden tabs wait for visibility. Unmount cancels an unsent request. A database
advisory lock and durable wake receipts prevent concurrent requests and refreshes
from starting duplicate welcomes; failed attempts can be retried. A user message
or a new conversation session supersedes a welcome that has not started.

The welcome receives the organization, company goals and any Cloud signup idea.
Cloud seeds retain initial task titles/details as context without creating or
editing projects and tasks. Existing seed task references are preserved.

Subsequent chat turns gather a goal and clear exit criteria. The agent offers an
interview and starts one only when requested; ordinary conversation works too.
It proposes scoped work through `suggest_tasks`. Recorded acceptance creates the
selected tasks through the existing atomic handoff. An explicit task-creation
request can create work directly. Project selection, budgets and hiring gates
retain their normal authority. The conversation remains available after handoff.

Local subscription setup waits for verified sign-in before enabling Connect.
Pasting a Claude authorization code submits it automatically and shows a finishing
state; a rejected code offers a fresh sign-in immediately. Switching providers
clears the previous provider's model so subscription verification uses a
compatible model.


Automatic subscription setup uses `PAPERCLIP_ONBOARDING_MODELS`, when configured,
as a JSON object mapping harness IDs to up to three ordered model IDs. Core has
no deployment-specific preference list. Without the variable, the adapter's
normal default remains in use. The authenticated health response exposes valid
preferences as `onboardingModels`.

For a new Claude, Codex, or Grok subscription agent, onboarding verifies each preferred
model against the chosen saved account and environment. Only a structured model
refusal permits the next preference. Authentication, quota, permission, runtime
and cleanup failures stop the attempt. The existing shared connection deadline
bounds the complete operation; changing subscriptions or providers discards late
results. A passing model is saved in the configuration used to finish setup.
API/gateway selections and existing configured agents retain their explicit
model. The check consumes a small amount of the connected account's allowance.

Failed setup keeps the existing error display, buttons and retry/sign-in flow.
When the provider reports a known cause, that display explains it: missing model
access, a failed sign-in, insufficient permission, exhausted usage, rate limiting,
a provider outage or a timeout. Unknown failures keep a generic error message.
No account chooser, connection-removal control or additional recovery action is
introduced during onboarding.

---

<a name="source-doc-project-environment-compatibility"></a>

## Project environments and repository storage

来源 `doc/project-environment-compatibility.md`

<a name="source-doc-project-environment-compatibility--project-environments-and-repository-storage"></a>

### Project environments and repository storage

A repository project belongs to one storage owner. Creation shows **Available in**
when the configured environments require more than one owner. Each choice names
all environments that use that owner. The choice selects storage only. It is not
an allowlist, and it does not override an agent's run environment. A project has
no run environment of its own.

<a name="source-doc-project-environment-compatibility--compatibility-rule"></a>

#### Compatibility rule

Use the existing workspace execution contract, not environment names, driver
names alone, images, operating systems, endpoints, or complete config equality:

- Local, SSH, and sandbox environments use core repository staging. They can use
  the same repository project even across driver types and sandbox providers.
- Plugin-managed storage belongs to an installed plugin ID. It can be consumed
  only by that plugin's registered `environment_driver` with `supportsTasks: true`.
  Its manifest must declare `environment.drivers.register`, `workspaces.manage`,
  a workspace provider, and the project resource lifecycle.
- Two task environments from that installed plugin share its project storage
  contract, even when their other settings differ. Storage operations are scoped
  by company, project, and plugin; they do not take an environment configuration.
  Separate installed storage plugins remain incompatible even when both use the
  `plugin` driver. Core cannot transfer their managed bindings between them.
- Unknown plugin drivers and the probe-only fake sandbox do not establish a
  compatible project storage contract. They are excluded from creation choices.

These are project repository compatibility rules. They do not assert that
arbitrary local paths exist remotely, that a retained task workspace can switch
hosts, or that an adapter, credential, image, or running worker is ready. Existing
run-time validation still checks those conditions. Cross-plugin storage sharing
would require a new execution/storage contract; matching config fields cannot
establish it.

<a name="source-doc-project-environment-compatibility--defaults-and-validation"></a>

#### Defaults and validation

For an agent API request, use that agent's default environment. For a person,
use their primary agent's default environment when present. Fall back to the
instance default, then local execution. There is no separate user or company
`defaultEnvironmentId` setting today. Managed-only and forced Kubernetes policies
retain their execution restrictions and default redirection.

`GET /api/companies/:companyId/project-environments` returns environment IDs and
names grouped by storage owner, plus the caller's effective default. It excludes
archived environments, disabled/uninstalled storage plugins, and managed
environments bound only to another company. It does not contact workers or return
provider configs, credentials, endpoints, or host paths. A cold worker does not
change a durable storage choice.

`POST /api/companies/:companyId/projects` accepts an optional `environmentId`.
The server validates the choice again and stores only its storage owner. The
project is then available to the compatible environments in that group; no single
run environment is saved. An explicit `executionWorkspacePolicy.storageProviderPluginId`
continues to work. The UI sends both the environment and its observed storage
owner in `expectedStorageProviderPluginId`, so a changed environment cannot
silently select different storage. This guard does not create a workspace-mode
policy; instance task-isolation defaults remain inherited. An explicit policy
and environment must agree when both are supplied. Without either,
storage follows the caller's effective environment. A plugin's
`defaultForProjects` claim alone no longer attaches a project to that plugin.

The hidden repository-free “My private tasks” project is independent of
environment/storage availability, so creating a private note never requires
repairing an environment.

When the configured default is unavailable and only one storage owner is
available, that owner becomes the default, because there is nothing to choose.
When two or more owners are available, an unavailable default produces an error
and permits an explicit available choice. It does not silently select another
storage owner. The UI shows the **Available in** selector only when there are two
or more storage owners. Existing
projects keep their stored owner. This change does not migrate managed storage
or detach projects that contain existing work. A managed project run in an
incompatible environment fails with `project_environment_incompatible` before a
workspace provider operation, with a message naming the storage and environment.
On a volume-free server, execution admission refuses that run earlier. When the
task source's project storage cannot serve the selected environment, the run
fails `configuration_incomplete` with reason
`project_storage_environment_incompatible` and the same message. The same
`configuration_incomplete` / `project_storage_environment_incompatible` outcome
applies in the opposite direction whenever a task's Core-storage project source
runs in a workspace-storage plugin environment that cannot consume Core storage
(including `project_primary` and fresh continuation retries, before any empty
task workspace reservation is created); generic task-only plugin environments,
disabled storage plugins, and project-less tasks keep their existing behavior
and `plugin_workspace_strategy_unsupported` for Core Git worktrees. The task notice
names the owner action, and run-failure reporting does not send it to Sentry.
A task that moves to another project keeps its selected source, so the source
project's storage still decides compatibility.

When an agent delegates a new subtask or follow-up task without specifying an
explicit `projectId` or workspace selection, and the inherited project's
repository storage cannot serve the assigned agent's execution environment,
Paperclip keeps the organizational `projectId` and defaults the new task's
workspace selection to its own `task_directory` instead of inheriting the
incompatible repository source. When an agent explicitly requests a `projectId`
whose repository storage cannot serve the assigned agent's environment—or calls
`reassign_task` to hand an existing repository- or remote-workspace-bound task
to an agent in an incompatible environment—the tool or route refuses the write
with `409` before creating a doomed task or interrupting active execution.

<a name="source-doc-project-environment-compatibility--project-configuration"></a>

#### Project Configuration

Storage is fixed when the project is created. `PATCH /api/projects/:id` rejects a
change of `executionWorkspacePolicy.storageProviderPluginId` with `409`
`project_storage_locked`, in both directions: core to plugin and plugin to core.
A policy update that omits the storage owner keeps the stored owner.

Project Configuration has no storage or environment control. When a storage plugin
is installed, or the project uses one, it shows an advisory **Available in** list:
the environments that can use the project's storage. If the project's storage
plugin is no longer installed, it shows **Storage plugin unavailable**. Without a
storage plugin, the advisory is hidden.

Runs use the agent default, then the instance default, then local execution. An
operator-selected low-trust task sandbox and enforced sandbox policies retain
precedence. A project does not change run placement. Older clients may still send
`executionWorkspacePolicy.environmentId`; the service drops it.

<a name="source-doc-project-environment-compatibility--cross-storage-completion-reviews"></a>

#### Cross-storage completion reviews

`native_completion_review` runs do not require project repository access (`get_workspace`, `list_workspaces`, `select_workspace`, and `prepare_repository` are not advertised to the reviewer). When the bound reviewer's environment cannot mount the task's project storage or retained worker workspace, `selectHeartbeatEnvironment` and `prepareHeartbeatWorkspace` detach the review run into a review-only `task_directory` in the reviewer's own environment without modifying the task's `executionWorkspaceId`, `projectWorkspaceId`, or `workspaceSelection`. Same-storage completion reviews continue to use the project's storage provider and preserve the worker's issue workspace binding.

---

<a name="source-doc-project-repositories"></a>

## Project source repositories

来源 `doc/project-repositories.md`

<a name="source-doc-project-repositories--project-source-repositories"></a>

### Project source repositories

The Create project dialog accepts a name and optional GitHub repository selections.
It uses the same `RepositoryEditor` as project Configuration. Description remains
editable in Configuration. Status, goal links, and target dates remain supported by
the API but are omitted from creation; Status and Goals are omitted from Configuration.
Old Overview URLs and saved Overview preferences redirect to Configuration.

<a name="source-doc-project-repositories--api-and-persistence"></a>

#### API and persistence

- `GET /api/companies/:companyId/project-repositories` returns `repositories`,
  `connectionCount`, and `failedConnectionCount`. Repository IDs are GitHub's stable
  numeric IDs represented as strings. Results are deduplicated across accessible
  grants and sorted by full name. Connection labels are display provenance only.
- `POST /api/companies/:companyId/projects` accepts optional `repositoryIds`.
  The server resolves new selections through the caller's authorized GitHub grants
  before creating the project and all repository workspaces in a transaction.
  The existing `workspace` input remains supported; it cannot be combined with
  `repositoryIds`.
- `PUT /api/projects/:id/repositories` accepts the selected `repositoryIds` array.
  Accessible retained IDs refresh their canonical name and URL after renames or
  transfers; unavailable retained IDs keep their saved metadata.
  Replacement is transactional. Existing selections may be retained or removed even
  if their GitHub connection becomes unavailable. New identities require current
  access. Legacy URL workspaces are preserved, and matching legacy URLs are adopted
  without creating a duplicate workspace. Local/remote workspace locations survive
  detaching their repository.

No schema migration is required. Selected repositories are normal project workspaces
with `metadata.githubRepositoryId`. Existing manual `repoUrl` workspaces remain
editable through Configuration and the workspace API. One workspace remains primary.
Tasks materialize the other distinct repositories as editable checkouts inside their
workspace, including when no local folders are configured. Local execution and sandbox
staging use the same layout; sandbox restore preserves each repository's Git history.
See [Project Repository Checkouts](AGENTS-AND-RUNS-2.md#source-doc-workspace-repositories--project-repository-checkouts) for paths,
ignore rules, and reuse behavior. Responsible-user credential rules still apply.
A repository selection never delegates credentials.

Fresh tasks using the default repository workspace can clone the same authorized
remote into a company- and task-scoped source directory when an existing project
checkout contains another task's restricted workspace. The clone uses the run's
Git connection and keeps separate Git metadata. Source access checks still apply
before the task workspace is published. Low-trust review runs cannot use this
persistent clone fallback. This fallback does not copy unpublished
local changes or replace reused workspaces, explicit workspace selections, pinned
branches, or repositories that only exist on the local filesystem.
Configured branch templates must derive the branch from the task identifier, ID,
title, or slug. Literal or task-independent templates retain the source denial,
so a fresh clone cannot replace a selected local branch with a new empty branch.
New implicit Git workspace defaults record their project-source provenance.
An untyped checkout binding from an older task is ambiguous and keeps the denial,
including explicit checkout IDs and inherited parent sources. Admission rechecks
the current binding rather than inferring a default from the selected checkout ID.
When the denial is retained, the run stops before the agent starts with a
`configuration_incomplete` failure (reason `workspace_source_restricted`). The task
is blocked with a notice that tells the owner to push unpublished work and select a
new workspace, or to grant access to the restricted task, then retry. Paperclip
does not report this owner action to Sentry as an unexpected run failure.
This applies to both isolated-source checks and repository admission for a shared
project workspace. Neither path replaces the existing workspace or retries the
same access denial automatically.
Startup validation of these recorded defaults keeps the task's effective workspace
strategy. It does not substitute the agent's shared strategy or grant project writes.
Workspace close and reopen use the recorded isolated source. Both operations
verify its company, task, repository URL, and separate Git storage before use.

<a name="source-doc-project-repositories--discovery-and-setup"></a>

#### Discovery and setup

The server checks company membership, grant ownership/status, and organization-grant
audiences before loading provider metadata. Connection managers receive no bypass to
another person's personal repositories. Managed GitHub grants refresh installation
access; PAT connections use paginated `/user/repos`. Provider failures are reported
without exposing provider error bodies or credential material. Successful connections
remain selectable when another connection fails.

Task repository preparation distinguishes a temporary provider refusal from a
completed catalog that denies access. Before provider dispatch, known HTTP
availability failures and exhausted quotas use the existing bounded infrastructure
retry and provider deadline. Each successor discovers repositories again under the
same responsible user's current grants. Empty successful catalogs, revoked grants,
and permission denials remain terminal. A partial catalog can authorize a requested
repository only when that repository is present.

`ConnectionSetupFlow` owns provider setup in both Apps and project dialogs. Task
intents retain their existing callback protocol. Standalone dialogs verify the saved
connection through the API after the sign-in popup returns to the instance. Project
name and repository drafts stay mounted across setup and cancellation.

<a name="source-doc-project-repositories--ui-review-and-verification"></a>

#### UI review and verification

`Proposals/Project repos` contains the reviewed states, including loading, failure,
empty search, disconnected GitHub, multiple repos, legacy URLs, forty selections,
mobile, and short viewports. The configuration story composes the production page
properties through an explicit repositories slot. Story setup and saves use fixtures.

- Shared visual control: `ui/src/components/RepositoryEditor.tsx`.
- Data and error handling: `ProjectRepositoryInput.tsx`.
- Configuration persistence and legacy editing: `ProjectRepositories.tsx` and
  `LegacyProjectRepository.tsx`.
- Production dialog: `NewProjectDialog.tsx`.
- Server tests: `project-repositories.test.ts` and
  `project-repositories-persistence.test.ts`.
- Browser acceptance: `tests/e2e/project-repositories.spec.ts`.

The browser suite uses a real temporary server and database. It verifies creation,
forty persisted repos, mobile scrolling, removal/save/reload, legacy URL editing,
and rejection without a partial project. Provider discovery is simulated in the
picker rejection test. GitHub network and popup behavior use deterministic fixtures
in integration/component tests; the suite does not authorize a real GitHub account.

---

<a name="source-doc-recoverable-disk-cleanup"></a>

## Recoverable disk cleanup

来源 `doc/recoverable-disk-cleanup.md`

<a name="source-doc-recoverable-disk-cleanup--recoverable-disk-cleanup"></a>

### Recoverable disk cleanup

<a name="source-doc-recoverable-disk-cleanup--skill-version-caches"></a>

#### Skill version caches

Directory adapters, native runs and installed audits use read-only bundles
under `<instance>/runtime-context-assets/bundles/<digest>`. An installation
can be shared by multiple versions or companies with identical content.
Deleting a skill leaves the shared bundle available for other authorized
readers. A saved version, its package receipt and any legacy database bytes
are independent of the local bundle.

The runtime asset worker uses the manifest timestamp as an hourly lease and
rechecks it under the digest's publication lock before removing a bundle.
Unused copies expire after 30 days. Native execution inputs and directory
adapter run snapshots identify bundles needed by active runs or recovery.
Unreadable native evidence defers cleanup. The next use or startup can
reconsider a held bundle. A missing bundle is restored from the authorized
version on demand. The [package cache](#source-doc-skill-package-storage) has its
own capacity limit and durability checks.

The package reader now uses `<instance>/skills/<company>/__packages__/v2/`.
Earlier servers use UUID directories directly under `__packages__/` and a
different lock. Each generation trims only its own directories. Allow room
for both during an upgrade. Keep old copies until earlier processes have
stopped and you have verified their durable storage or recovery sources.

The old `PAPERCLIP_SKILL_VERSION_RETENTION_*` settings only applied to the
retired version-directory worker and have no effect on shared assets.
During a rolling upgrade, older processes may still hold paths under
`<instance>/skills/<company>/__versions__`, `__version_access__`,
`__runtime__` or `__runtime_cache_v1__`. The new server leaves these paths
untouched. Reclaim them only after older readers, saved sessions and rollback
requirements have been accounted for. Keep managed sources and package
storage intact.

<a name="source-doc-recoverable-disk-cleanup--native-session-failover-backups"></a>

#### Native session failover backups

After each remote turn, the server copies the sandbox's harness state (runner
state plus the provider's session home, such as `codex-home`) to
`<instance>/runtime/paperclip-runner/durable-sessions/<scope>/failover-backups/current`.
A replacement sandbox restores the session from this copy, and an ephemeral sandbox
restores it at the start of every turn. Each session keeps one copy, and a single
copy can reach several gigabytes. Codex copies omit credentials, scratch
directories, and data Codex downloads again on startup: remote plugin bundles under
`plugins/cache/<remote marketplace>`, the remote plugin catalog cache, and plugin
install staging. After a restore, remote plugins can be unavailable to a turn until
Codex finishes downloading them.

A turn that ends without a proven Runner suspension writes no new copy, but the
controller can still acknowledge the events Runner produced after the last copy.
Before it restores a copy into a replacement sandbox, the server compares the
copy's produced event cursor with the controller's acknowledged cursor. If the
copy is behind, the run fails with `native_event_replay_conflict` and automatic
recovery stops. No files are copied to the sandbox. Resuming that copy would make
Runner reject the controller's acknowledgement, and it could repeat work the
controller already accepted.
When a controller is registered, the comparison uses its current live cursor.
The local marker written for external checkpoint storage does not replace that
authority.

An hourly background sweep expires the copy once the session can only resume by
reopening closed work. It checks at most 200 sessions and expires at most 50 per
batch, starting two minutes after readiness. A copy expires when all of these hold:

- every issue the session ran on is `done` or `cancelled`, and closed before the window;
- the copy itself was written before the window;
- no run of the session is queued, running, or unfinished;
- every native run finalization of the session is settled, with no recovery in progress;
- no active, released, retained, or pending-cleanup environment lease references the copy;
- the session is not executing, initializing, warm, or closing in this process, and
  no cleanup activation is pending in its directory.

A session whose control-plane state is missing, unreadable, or larger than 4 MB
keeps its copy, because the sweep cannot identify its runs.

The sweep checks and locks these rows in one transaction, and removes the agent task
session that points at the session there. A reopened issue therefore starts a fresh
native session instead of resuming the expired one. The copy is atomically renamed to
`failover-backups/.retiring-<UUID>`, and a final check looks for a run of the session.
If one appeared, or the check fails, the rename is undone. Only a confirmed copy is
renamed to `.expired-<UUID>` and deleted asynchronously. A later sweep restores an
unconfirmed `.retiring-*` copy when `current` is missing, drops it when a newer
`current` exists, and finishes an interrupted deletion.
The rest of the session directory, including its control-plane state, is kept.

| Environment variable | Default | Effect |
| --- | --- | --- |
| `PAPERCLIP_NATIVE_HARNESS_BACKUP_EXPIRATION_ENABLED` | `true` | Set `false` to stop expiring copies |
| `PAPERCLIP_NATIVE_HARNESS_BACKUP_EXPIRATION_DRY_RUN` | `false` | Set `true` to report candidates without deleting copies or task sessions |
| `PAPERCLIP_NATIVE_HARNESS_BACKUP_EXPIRATION_DAYS` | `7` | Days an issue must be closed before its sessions' copies expire (minimum `1`) |
| `PAPERCLIP_NATIVE_RUNNER_EVIDENCE_RETENTION_DAYS` | `7` | Days continuity-break archives and quarantined session state are kept (minimum `1`) |

Each batch that finds candidates logs them with candidate and reclaimed allocated
bytes, cleared task sessions, and skip reasons.

<a name="source-doc-recoverable-disk-cleanup--continuity-break-archives-and-quarantined-session-state"></a>

##### Continuity-break archives and quarantined session state

The same sweep also removes two kinds of evidence that native sessions leave behind
under the same root:

- `<session>/continuity-breaks/<epoch ms>-<UUID>/`, written when a session starts a
  fresh provider session and moves the retired session's state aside. Nothing reads
  these archives again.
- `quarantine/<session>.<reason>.<epoch ms>.<pid>.<UUID>/`, written when a session's
  state loses authority. Recovery and failed-run retry still consult these entries.

An entry's age comes from the epoch in its name, or from its modification time when
that epoch is in the future. An entry is removed once it is older than
`PAPERCLIP_NATIVE_RUNNER_EVIDENCE_RETENTION_DAYS` and its session is not executing,
initializing, warm, or closing in this process. Quarantine entries created by
native cleanup (`<session>.identity_indeterminate.cleanup.<UUID>`) are referenced
from recovery history and kept. Symlinks are never followed or removed. Once a
quarantined entry is removed, recovery and failed-run retry no longer see it, so a
later run of that session may start a fresh provider session instead of refusing.

The evidence check runs on the sweep only when something is due: once at startup,
then when the oldest retained entry, or an entry the executor has written since,
reaches the window, and on the next sweep after a busy session, a failed removal,
or a full batch. It only reads the filesystem and never queries the
database. A dry run reports each candidate once until newly written evidence comes due.

An entry is renamed to `.expired-<UUID>` in its folder before it is deleted, and a
later sweep finishes an interrupted deletion. An empty `continuity-breaks` folder
is removed. Archives, quarantine entries, and leftovers count toward the batch
limits of 200 entries and 50 removals shared with backup copies, and
`PAPERCLIP_NATIVE_HARNESS_BACKUP_EXPIRATION_ENABLED` and `_DRY_RUN` apply to both.

<a name="source-doc-recoverable-disk-cleanup--native-workspace-sync-folders"></a>

#### Native workspace sync folders

Each native run that syncs a workspace with a remote sandbox writes a folder at
`<instance>/native-workspace-sync/<run>/` with its descriptor, manifest, and the
workspace and git seed archives. A seed can reach more than a gigabyte. Only the
same run reads the folder again: restart recovery, finalization export, board export
retry, and retained workspace recovery. Later runs adopt warm workspaces from lease
metadata and the shared `generations` cache, which this worker never touches.

A retention worker on the shared delivery-work scheduler removes a run's folder once
nothing can read it. It runs at startup and at real deadlines: the earliest settled
run's finish (or an orphan folder's newest file) plus the retention window, a
recheck one window later for folders it had to keep, and a 15-minute retry after a
failure, a held finalization lock or a leftover it could not delete. With no
folders it schedules nothing; when a run then creates its folder in this server
process, the worker wakes and schedules that folder's deadline. A folder
named for a run id, that is a real directory and whose newest file is older than
the window, is removed when one of these holds:

- no run with that id exists;
- the run has no valid workspace sync reference and is settled: it `succeeded`,
  `failed`, was `cancelled`, `timed_out` or `interrupted`, finished before the
  window, has no live process, no live controller lease and no finalization owner
  receipt;
- the run is settled as above, and also:
  - its native run finalization, if any, has no lease owner or scheduled retry and is
    `committed`, or `terminal_failure` with no recovery state or `blocked`;
  - no active or escalated workspace export or owner-unverified recovery action
    names the run;
  - no lease of the run carries `nativeWorkspaceExportResume` or a cleanup in flight;
  - its referenced lease was destroyed, or no retained workspace recovery of the run
    is scheduled, running, awaiting evidence, queued or recovering;
  - historical recovery adoption has no pending work for the run.

Failed native runs can keep their recorded process ID after they finish. A recorded
process blocks removal only while it can still be the run's own process: the run has a
local lease or no lease, and the process ID or process group still exists on this
host with the recorded start time (or a start time that cannot be read). A process ID
from a remote sandbox, or one the operating system reused, does not block removal.

Each folder is checked in one transaction that holds the run's finalization
ownership lock, so it never races a finalization or export of the same run. A held
lock skips the folder. Inside that transaction the folder is renamed to
`.expired-<UUID>`, and it is deleted after commit. The next sweep finishes an
interrupted deletion. Each batch tries at most 50 leftovers, then checks at most 200
folders and removes at most 50. Leftovers and folders each continue from where the
previous batch stopped, so a leftover that cannot be deleted does not block others. Deadline discovery reads
run state 200 folders at a time and stops when the server drains or shuts down.

| Environment variable | Default | Effect |
| --- | --- | --- |
| `PAPERCLIP_NATIVE_WORKSPACE_SYNC_RETENTION_ENABLED` | `true` | Set `false` to stop removing folders |
| `PAPERCLIP_NATIVE_WORKSPACE_SYNC_RETENTION_DRY_RUN` | `false` | Set `true` to report candidates without removing folders |
| `PAPERCLIP_NATIVE_WORKSPACE_SYNC_RETENTION_DAYS` | `7` | Days a run must be finished, and its folder untouched, before removal (minimum `1`) |

Each batch that finds candidates logs them with candidate and reclaimed allocated
bytes and skip reasons.

<a name="source-doc-recoverable-disk-cleanup--git-workspace-restore-points"></a>

#### Git workspace restore points

Git cache expiration (`PAPERCLIP_GIT_CACHE_EXPIRATION_ENABLED=true`) normally removes a
closed issue's worktree only when its remote can reproduce it exactly. With
`PAPERCLIP_GIT_RESTORE_POINTS_ENABLED=true`, it can also remove a worktree that has
unpushed commits, uncommitted or untracked files, or history-only commits, once its issue
tree has been closed for `PAPERCLIP_GIT_RESTORE_POINT_TERMINAL_DELAY_DAYS` (default `3`).
For this, only the issues in the tree that use the workspace count: the source issue, and
each descendant that is bound to it (`execution_workspace_id`, which is how a child that
inherits the parent's workspace with `reuse_existing` is recorded) or that selects it as
its current or pending existing workspace. The delay runs from the latest close time among
those issues. A closed issue's worktree can therefore be removed while descendants that
work in their own workspaces stay open. Any issue still bound to the workspace, and any
live run, finalization, lease, recovery action or runtime service of an issue in the tree
or of the workspace, still keeps it. If an open descendant later binds to the removed
workspace, its next run or a comment reopens it from the restore point, as below. The
workspace reaper does not compact or archive such a worktree by its normal rules while
descendants are open; only expiration removes it.
It also removes the worktree of an issue tree that is still open once nothing has
touched it for `PAPERCLIP_GIT_RESTORE_POINT_IDLE_DAYS` (default `7`, `0` turns this off):
no issue in the tree or bound to the workspace was updated and no run for those issues or
the workspace was created, started or finished in that time, and no run is still live. An
interrupted removal is finished by later sweeps while the issue stays open. The workspace reaper sets a
deadline for that moment, so open trees cost no recurring checks before then. When a run
later finds its issue's workspace removed this way, it reopens the workspace, restore
point included, before using it; if the restore fails, the run fails instead of starting
in a new workspace. A comment or an agent update on the issue reopens it the same way.
Before removal it saves a restore point:

- a git bundle of commits the remote does not have, against a remote-verified base,
  including commits only reachable from the reflog or `ORIG_HEAD`;
- deterministic snapshots of the index and working tree, including untracked files and
  non-default file modes. Untracked `.env` and `.env.*` files are left out, because
  provisioning recreates them with current secrets;
- a separate snapshot of ignored files, such as build caches or files an agent kept out of
  git. It leaves out `.env` files, nested `.paperclip-repositories` checkouts (they get their
  own restore points), `.claude/settings.local.json` (saved with the workspace contents)
  and anything inside a regenerable directory such as `node_modules` or `dist`. A
  restore point with ignored files uses payload schema `v2`, which older servers reject
  instead of restoring without them. Restoring never overwrites an ignored file that already
  exists, and an ignored nested repository keeps the worktree.

The restore point is encrypted with a per-restore-point key wrapped by the instance
secrets key, uploaded to file storage, read back and hash-checked, then activated in
the same transaction that archives the workspace with a versioned recipe
(`paperclip.git-cache-restoration.v2`). Older servers reject that recipe instead of
restoring without the saved work. Under the expiration locks, the worktree must still
match the captured snapshot exactly; otherwise expiration rolls back, keeps the
worktree, and drops the restore point.

Nested managed checkouts under `.paperclip-repositories/` get their own restore points
when their checked-out branch has unpushed commits or uncommitted, untracked or
history-only work. Each is stored under its checkout name, recorded in the recipe's
contents, and verified against its own snapshot under the expiration locks. A nested
checkout still blocks expiration when another local branch or tag has commits its
remote lacks, when any reflog holds commits that are neither on the remote nor part of
the checked-out history the restore point bundles, when it has objects reachable from
nothing, or when its `COMMIT_EDITMSG` holds a draft that matches no commit in its
history. A `COMMIT_EDITMSG` that matches a commit is accepted for every nested checkout.
A nested checkout's remote-tracking refs (`refs/remotes/origin/*`) and their reflogs can
point at commits the remote has since dropped, for example a branch deleted after a squash
merge. Strict expiration keeps such a checkout. In restore point mode those commits are
saved in the checkout's restore point instead, as history-only objects (the remote-tracking
refs themselves are not recreated), and any change to the remote-tracking refs after capture
rolls expiration back.
Each restore point also records a digest of its `HEAD` reflog and `ORIG_HEAD`; under the
expiration locks that history must be unchanged too, so a commit followed by a reset
after capture rolls expiration back. Reopening
re-clones the checkout, imports its bundle, checks out the saved commit and applies the
restore point. Submodules, special git state and ignored files other than `.env`
still keep a worktree from expiring.
Restore points are refused when the file storage is `s3` and the secrets master key
does not come from `PAPERCLIP_SECRETS_MASTER_KEY`.

<a name="source-doc-recoverable-disk-cleanup--isolated-task-directories"></a>

#### Isolated task directories

Tasks without a project repository run in a plain (non-Git) directory at
`<instance>/isolated-workspaces/<companyId>/<issueId>/`. Its execution workspace row has
strategy `project_primary`, provider `local_fs` and that exact path as `cwd`, in
`isolated_workspace` or `shared_workspace` mode. Agents can leave the only copy of their
work there, such as reports or generated files, because nothing pushes it anywhere.

Before this cleanup existed nothing removed these directories. The terminal workspace
reaper archives a workspace only after proving delivery through Git (a merged pull request
or a merged branch); for a directory that is not a Git checkout the status inspection fails,
so the row was always skipped as undelivered. A workspace archived by hand keeps its
directory too: artifact cleanup removes a `local_fs` directory only when the row says the
runtime created it, and task directory rows never say so. Deleting them on archive would
discard work silently, so retention saves the files first instead.

With `PAPERCLIP_TASK_DIRECTORY_RETENTION_ENABLED=true` the terminal workspace reaper
handles an open task directory row once every issue in its tree has been `done` or
`cancelled` for `PAPERCLIP_GIT_RESTORE_POINT_TERMINAL_DELAY_DAYS` (default `3`), the same
delay git restore points use. It registers that moment as its deadline, so a closed tree
costs no checks before then. It removes the directory only when all of these hold, checked
under the issue's source lock and the workspace lifecycle lock:

- the source issue is still bound to the workspace (`issue_not_bound` otherwise), because
  reopening restores through that binding;
- no run of the tree or the workspace is queued, running or unfinished, no native run
  finalization is unsettled, no environment lease or runtime service is live, no recovery
  action is unresolved and the workspace is not waiting for a reopen to be consumed
  (`live_or_unresolved_consumer`); these are the checks git cache expiration uses;
- no other open workspace or project workspace points into the directory (closed rows
  for the same issue do not count);
- the directory is a real directory, not a symbolic link (`unsafe_task_directory`).

It then saves a restore point of the directory: every file with its mode, every
directory and every symbolic link (the link itself; links are never followed). A
`node_modules` directory next to a `package.json` is left out, because installing the
package recreates it. Sockets, devices and other special files keep the directory
(`unsupported_filesystem_entry`), and so does a directory over the restore point limits
(`task_directory_too_many_files`, `task_directory_file_too_large`,
`task_directory_too_large`; 20,000 files, 64 MiB per file, 256 MiB in total). The
captured snapshot is decoded once before anything is removed; a directory whose snapshot
could not be restored stays (`task_directory_not_restorable`). The restore
point uses the git restore point ledger, storage and encryption: it is sealed with a
per-restore-point key wrapped by the instance secrets key, uploaded to file storage under
`git-restore-points/<workspace>/<generation>/task-directory/`, read back and hash-checked,
and activated in the same transaction that archives the workspace and records the
`isolatedTaskDirectoryRetention` state in its metadata. It follows the git restore point
retention (`PAPERCLIP_GIT_RESTORE_POINT_RETENTION_DAYS`, default `90`), counted from the
later of the tree's close and the removal, so a task that closed long ago still keeps its
files for the full period. Restore points must be enabled (`PAPERCLIP_GIT_RESTORE_POINTS_ENABLED=true`,
`restore_points_disabled` otherwise), and they are refused when the file storage is `s3`
and the secrets master key does not come from `PAPERCLIP_SECRETS_MASTER_KEY`.

Right before deletion the directory is read again. If anything changed since the capture,
the workspace is made active again, the restore point is dropped and the directory stays
(`task_directory_changed`). Otherwise the directory is renamed to a recorded
`.expired-<random>` name beside it, no longer than the original name, and deleted. The
archive and the removal are recorded as `execution_workspace.task_directory_archived` and
`execution_workspace.task_directory_removed` activity. A removal the
server could not finish is finished by a later sweep.

Reopening the workspace restores the directory before anything uses it: a comment or an
agent update on an issue bound to a closed `isolated_workspace`, or the next run of the
issue in either mode. The files are written to a `.restoring-<random>` staging directory
beside it, whose name is no longer than the original, verified against the saved digest
and renamed into place. An empty directory in the way is replaced; a non-empty
one that does not match keeps the workspace closed and fails the reopen instead of
overwriting it. After a successful reopen the restore point is superseded and removed; the
next retention saves a new one. When the restore point has already expired, the reopen
starts with an empty directory and posts a system comment on the issue saying the earlier
files are no longer available.

<a name="source-doc-recoverable-disk-cleanup--orphaned-task-directories"></a>

##### Orphaned task directories

The reaper also walks `isolated-workspaces/` once per server start, at most 8 issue
directories per sweep, continuing from that position in the next sweep. It never follows
symbolic links. For each directory:

- an open execution workspace pointing at or into it keeps it (the reaper handles that
  row as above);
- a closed workspace row that its issue is still bound to is handled like an open row:
  the directory is saved in a restore point on that row and removed after the terminal
  delay, and reopening restores it (outcome `preserved_and_removed`);
- any other directory is an orphan: its workspace row is missing, or archived or
  `cleanup_failed` without the issue bound to it. An orphan is removed when its issue is
  gone, or every issue in the tree has been closed for
  `PAPERCLIP_TASK_DIRECTORY_ORPHAN_GRACE_DAYS` (default `7`), and nothing in it changed
  during that period, and no project workspace, live runtime service, unsettled run,
  finalization, live lease or unresolved recovery action of the issue refers to it. Leases
count when they belong to a run of the issue tree, to an issue in the tree, or to any
workspace row of the directory. An
  orphan is not saved first: no workspace row can reopen it. If its issue is reopened
  later without another workspace, its next run starts in an empty directory.

After that first walk, the reaper looks only at the directories that changes point to: a
workspace row that becomes archived or `cleanup_failed`, or an issue that becomes `done` or
`cancelled`, sends the reaper to that issue's directory and the directories of its
ancestors, whose trees may have just closed. A directory it kept is checked
again at its own deadline: the end of the grace period or terminal delay, or an hour later
when a lock was busy or a live run, lease, service, finalization or recovery action still
used it. A directory whose issue is open waits for the issue to close. With nothing pending
it registers no work. The walk also deletes leftover `.expired-*` and `.restoring-*`
directories older than an hour; when deleting an orphan's trash fails, another walk is
scheduled an hour later.

<a name="source-doc-recoverable-disk-cleanup--controls-and-logs"></a>

##### Controls and logs

| Environment variable | Default | Effect |
| --- | --- | --- |
| `PAPERCLIP_TASK_DIRECTORY_RETENTION_ENABLED` | `false` | Set `true` to let the reaper handle task directories |
| `PAPERCLIP_TASK_DIRECTORY_RETENTION_DRY_RUN` | `true` | Set `false` to save and remove; a dry run only reports candidates and needs no restore points |
| `PAPERCLIP_TASK_DIRECTORY_ORPHAN_GRACE_DAYS` | `7` | Days an orphan's issue tree must be closed and its contents unchanged before removal (minimum `1`) |

Each open or pending workspace logs `event: "execution_workspace.task_directory_retention"`
with its outcome (`removed`, `dry_run` or `skipped`), skip reason, candidate bytes and
reclaimed bytes. Each directory the walk inspects logs
`event: "execution_workspace.task_directory_cleanup"` with its outcome (`removed`,
`preserved_and_removed`, `dry_run` or `skipped`), reason and bytes. Each reopen that
restores a directory logs `event: "execution_workspace.task_directory_restore"`. A sweep
saves and removes at most 8 open task directories; the rest continue in the next sweep. A
workspace that was skipped is inspected again only when it or its issue changes, or at its
retry deadline, so skipped workspaces do not use up that limit.
Roll out with the dry run, inspect the candidates and skip reasons, then set the dry run to
`false`.

<a name="source-doc-recoverable-disk-cleanup--nested-project-repository-worktrees"></a>

#### Nested project repository worktrees

Extra project repositories that have no configured local folder are no longer full
clones inside every task. Each task's `.paperclip-repositories/<name>-<key>` checkout is a
Git worktree of one shared clone per company, project and repository URL: the managed
project checkout for that URL under the instance's `projects/` directory (the same clone
that main task worktrees use when the repository is a task's primary source). Objects are
stored once in that clone, so a new task adds only its working files. Repositories with a
configured local folder are still seeded as independent copies. Existing standalone
nested clones keep working unchanged until the optional conversion below turns them into
worktrees of the shared clone.

Each nested worktree checks out its own branch, `paperclip/<id>/<branch>`, where `<id>`
derives from the worktree path and `<branch>` is the remote's current default branch
(refreshed before each new worktree) or the configured branch ref, tracking
`origin/<branch>`. Reopening derives the upstream from the saved source ref, not from the
branch name. A tag or commit ref is checked out detached, as
before. Branch names therefore never collide between tasks. When a checkout kept under
`.paperclip-runtime/detached-repositories/` still holds that branch, the new worktree
uses `paperclip/<id>/r<n>/<branch>` instead, so the retained work is never reset. `git pull` works as before;
pushing needs an explicit destination such as `git push origin HEAD:<branch>`. Adding the
worktree, fetching and removing registrations are serialized per shared clone. Each new
worktree first fetches with `--prune`, so a branch deleted upstream is rejected as a fresh
clone would reject it. Server-side Git commands on the shared clone run with hooks
disabled, so hooks an agent plants there never run in the server.

Branches and reflogs of a worktree live partly in the shared clone. Expiration and restore
points therefore scope their checks to what belongs to the nested worktree: its `HEAD`,
`HEAD` reflog, `ORIG_HEAD`, index and working tree (stored per worktree) and every branch
under its own `paperclip/<id>/` prefix together with that branch's reflog. Those must be on
the remote or saved in a restore point exactly as for a standalone checkout. Checking out
any other branch, stashes, unsupported refs or custom local config in the shared clone
still block expiration. Branches outside the prefix, other tasks' branches and their
history stay in the shared clone and never block or get deleted. Commits that existed only
in the nested worktree's `HEAD` reflog are written back into the restored worktree's `HEAD`
reflog, so they stay protected after reopening.

Expiring a task removes the nested worktree's registration from the shared clone and
deletes its own branch only at the verified recorded commit. Reopening recreates the
worktree from the shared clone (re-cloning the shared clone if it is gone) on the same
branch and commit and applies its restore point. Deleting or archiving a task removes the
registration of each of its nested worktrees and deletes their branches only when every
commit is on a remote-tracking ref; an unpushed branch stays in the shared clone. Moving a
nested worktree to `.paperclip-runtime/detached-repositories/` when its repository leaves
the project repairs its registration.

<a name="source-doc-recoverable-disk-cleanup--converting-existing-standalone-nested-clones"></a>

##### Converting existing standalone nested clones

Tasks prepared before nested worktrees existed still hold a full standalone clone in each
`.paperclip-repositories/<name>-<key>` checkout, often of the same large repository many
times over. With `PAPERCLIP_NESTED_CLONE_MIGRATION_ENABLED=true`, the terminal workspace
reaper converts each such checkout in an open task into a worktree of the project's shared
clone and deletes the standalone clone. It holds the source lock and workspace lifecycle
lock that git cache expiration holds, the per-shared-clone lock that nested worktree
creation holds, and the expiration lock files (`index.lock`, `HEAD.lock` and the current
branch's ref lock) in the clone, so no run,
expiration, reopen, restore or other conversion against the same shared clone can
interleave. A checkout is converted only when:

- no run, native finalization, environment lease or runtime service is still live for the
  workspace, and it is not waiting for a reopen to be consumed (the issue may be open);
- its name is the managed checkout name of one of the project's repository workspaces
  (`unknown_managed_checkout` otherwise), that repository has no configured local folder
  (`local_source_checkout`), and the clone's `origin` is exactly the repository URL
  (`foreign_origin`);
- the project has a verified shared clone for that URL (`no_shared_base`,
  `shared_base_repo_mismatch`) whose local config runs no filters or commands
  (`unsupported_base_git_config`);
- the clone holds only branches, tags and `origin` remote-tracking refs, no stash
  (`nested_clone_has_stash`; stashes are not converted, because `refs/stash` would be shared
  by every worktree of the shared clone), no worktrees of its own, no custom hooks, no local
  config beyond the stock keys, `origin` and branch tracking, no `info/exclude` pattern the
  shared clone lacks (`unsupported_info_exclude`), no in-progress merge, rebase or similar
  state, no hidden index flags, and no commit that only another branch's reflog holds
  (`unique_branch_reflog_commits`);
- nothing a restore point refuses (submodules, filtered paths, special files, untracked
  nested repositories, oversized contents or history).

The conversion fetches the shared clone, then brings the clone's history in under the
checkout's own prefix: the current branch becomes `paperclip/<id>/<branch>` at the same
commit, tracking `origin/<branch>` (or the branch's configured `origin` upstream); every
other local branch whose tip the shared clone's remote-tracking refs do not contain becomes
`paperclip/<id>/<branch>`, every such tag becomes `paperclip/<id>/tags/<tag>` at the
tagged commit, and every such `origin` remote-tracking ref (for example one whose branch was
deleted or force-pushed upstream) becomes `paperclip/<id>/remotes/origin/<branch>`. `<id>` derives from the final checkout path, so later expiration and release
treat those branches exactly like a nested worktree's own branches: they block expiration
until pushed or saved and are never deleted while unpushed. A restore point of the clone,
captured against commits both repositories share and preserving those branch tips, its
`HEAD` reflog and `ORIG_HEAD`, is imported into the shared clone. Other tasks' branches and
worktrees are never touched; a name that already exists in the shared clone skips the
checkout (`nested_clone_ref_conflict`).

The new worktree is added at `<name>.clone-migrating` beside the clone, the restore point
is applied (index, worktree changes, untracked and ignored files, file modes), the `HEAD`
reflog and `ORIG_HEAD` are copied, and regenerable directories, untracked `.env` files and
`.claude/settings.local.json` are moved in by rename. The two must then match exactly
(HEAD, index, worktree, ignored files, modes, reflog, branch and every created ref). Any
difference or failure before the swap moves the items back, removes the new worktree and
the created branches, and leaves the clone untouched. The swap renames the clone to
`<name>.clone-standalone`, moves the new worktree into `<name>` with `git worktree move`
and runs `git worktree repair` in the shared clone. Then one database update records the
worktree in a saved restoration recipe that lists the checkout, and the old clone is
renamed to `<name>.clone-trash` and deleted.

Before it changes the shared clone, the conversion records
`nestedCloneMigrationPending.<name>` in workspace metadata (shared clone, HEAD, created
refs, moved items and phase). The next pass uses it after a crash: before the swap it moves
items back, removes the new worktree and the created branches, then converts again; once
the clone has been renamed aside it finishes the swap and deletes the old clone, so work done
in the converted checkout after a crash is kept. A state that matches neither (for example a
new checkout created at `<name>` while the clone was aside) is left alone with
`nested_migration_recovery_conflict`. The reaper also finishes a pending record after the
workspace is archived; if the task worktree is already gone, it forgets the record, removes
the stale registrations and deletes only created branches whose commits are on the remote.
Expiration treats the `.clone-` names as unexplained
files and keeps the workspace until the conversion settles. A dry run reports a pending
record without acting on it.

Each attempt logs `event: "execution_workspace.nested_clone_migration"` with the checkout
name, outcome (`migrated`, `recovered`, `rolled_back`, `dry_run` or `skipped`), skip reason,
new branch, candidate bytes (the clone's `.git`) and reclaimed bytes. A workspace is
inspected again at most hourly, and a retry deadline it registered survives later sweeps
during that hour. A retry deadline is registered only while a pending record
exists or the skip comes from a live consumer, a busy lock or a changed workspace row; other
skips, including a change caught by verification, wait for a later sweep. The reaper looks
only at checkouts named after the project's configured repositories (plus pending records),
never at arbitrary directories, and attempts at most 8 per workspace per sweep. Pending
recoveries go first, and the rest rotate across sweeps. While a rotation has not yet visited
every checkout it registers a retry deadline; after a full rotation without progress it waits
for a later sweep, until a conversion succeeds or the set of candidate checkouts changes. `PAPERCLIP_NESTED_CLONE_MIGRATION_DRY_RUN=true` reports candidates
without changing anything and registers no deadlines.

Reopening the issue, or the next run that recreates the worktree, imports the bundle,
re-adds the worktree at the saved commit, applies the restore point and verifies the
result. The bundle is always imported, so history-only commits are present again as
objects in the repository; they are not recreated as branches or reflog entries, and the
restore point keeps them until it expires. A draft commit message left by an aborted
commit still keeps the worktree from expiring, because restore points do not save it. A worktree that already matches is only marked applied, and a worktree that
diverged is never overwritten: the restore fails closed and can be retried. A missing
or corrupt restore point also fails closed.

When a restore point has expired, through retention or on a nested checkout, reopening
starts fresh instead: the worktree is recreated on its branch (the branch tip if the
repository still has it, otherwise a new branch from the base ref), the project's nested
repositories are cloned fresh before the provision command runs, the saved recipe is
dropped, and a system comment on the issue warns that unpushed and uncommitted work from
before the cleanup is no longer available. The same warning is returned with the reopen
result and recorded on the `execution_workspace.reopened` activity.


Restore points are encrypted saves of the parts of a git worktree that its remote
cannot reproduce: unpushed commits and uncommitted files. They let a closed issue's
worktree be removed and restored later. The table `execution_workspace_restore_points`
tracks each one with its storage key, hash, size and status
(`pending`, `active`, `expiring`, `superseded`, `delete_requested`, `deleted`). The objects live in
the instance's configured file storage (`local_disk` or `s3`).

An active restore point's `delete_after` is either its expiry time or empty while its
source issue tree is open. A database trigger on `issues` keeps this current: when an
issue's status or parent changes, or an issue is deleted, it marks every active restore
point whose source issue is that issue, its old or new parent, or any of their ancestors
as due now, in the same transaction. A retention worker on the shared delivery-work
scheduler runs at startup, when issue changes settle while restore points exist, and at
real deadlines: the earliest expiry, the end of an abandoned capture's grace period, or
a failed deletion's retry. With nothing due, it schedules nothing, and open trees cause
no recurring checks. At review it checks the source issue tree:

- Tree still open: clear `delete_after` and wait for the next issue change.
- Tree `done` or `cancelled`: expire `PAPERCLIP_GIT_RESTORE_POINT_RETENTION_DAYS`
  (default `90`, minimum `1`) after the tree's latest close, immediately if that time
  has passed. Expiry first moves the row to `expiring`, runs the expiry hook, and only
  then requests deletion. An `expiring` row's object is never deleted; after a restart
  or a hook failure the hook is retried, after 15 minutes when it failed.
- Source issue gone: delete.

Deleting an issue or a company marks its restore points `delete_requested` in the same
transaction and notifies the worker, so their objects are removed promptly. A
`pending` restore point older than one hour was abandoned mid-capture and is deleted.
`superseded` and `delete_requested` restore points have their stored object removed,
then become `deleted` once the storage provider confirms the object is gone. A
storage failure is recorded in `last_error` and retried after 15 minutes. Work is
processed in batches of 50; a full batch continues immediately.

Rows have no foreign keys, so they outlive a deleted workspace, issue or company long
enough to remove the stored object. Each run that changes anything logs its counts.


<a name="source-doc-recoverable-disk-cleanup--isolated-repository-sources"></a>

#### Isolated repository sources

For a while, workspace preparation gave some isolated `git_worktree` workspaces their
own full clone of the project repository under
`instances/<id>/isolated-repository-sources/<companyId>/<issueId>/checkout`, with the
issue's worktree inside it. Workspace metadata marks these with `isolatedRemoteSource`.
New workspaces no longer get one; they are worktrees of the project's shared managed
clone. Each old clone still holds a full `.git` and an unused default-branch checkout.

With `PAPERCLIP_ISOLATED_SOURCE_REHOME_ENABLED=true` (and git cache expiration enabled),
the terminal workspace reaper moves each such open workspace onto the shared clone and
then deletes its private clone. It runs under the same source lock, workspace lifecycle
lock and Git lock files as git cache expiration, so no run, expiration, reopen or
restore can interleave. A workspace is moved only when:

- no run, native finalization, environment lease or runtime service is still live for it,
  and it is not waiting for a reopen to be consumed (the issue may be open);
- the project has a shared managed clone for the same `repoUrl`;
- its worktree sits at the standard `.paperclip/worktrees/<branch>` location, and the
  branch is absent from the shared clone, points to an ancestor of the worktree's HEAD
  there, and is not checked out in another of its worktrees;
- the shared clone's local config sets no filter drivers, includes, attribute files, worktree
  config or command settings (`core.fsmonitor`, `core.hooksPath`, `core.sshCommand` and
  similar), and it has no `info/attributes`, because the move checks out files there;
- its Git state is transferable: no stash or replacement refs, no in-progress merge,
  rebase or other worktree-specific state, no hidden index flags, no shallow history, and
  nothing a restore point refuses (submodules, filtered paths, special files, untracked
  nested repositories). The transfer is local, so it uses much larger restore point limits
  than uploads do: 500,000 files, 1 GiB per file and in total, a 1.5 GiB bundle and
  1,000,000 commits.

The move captures a restore point of the old worktree against commits both repositories
share, imports it into the shared clone, creates or fast-forwards the issue branch, adds
the new worktree at the same HEAD and applies the restore point (index, worktree changes,
untracked and ignored files, file modes). The `HEAD` reflog and `ORIG_HEAD` are copied.
What restore points leave out is moved by rename on the same filesystem: regenerable
directories such as `node_modules`, untracked `.env` and `.env.*` files,
`.claude/settings.local.json`, and each nested `.paperclip-repositories/*` checkout as a
whole. A standalone nested clone moves as is. A nested checkout that is a worktree of its own
shared clone moves too, and the move runs `git worktree repair` in that clone so its
registration follows the new path. Its `paperclip/<hash>/` branch is renamed to the prefix of
the new path, because that prefix proves the checkout owns the branch (a rollback moves it
back, repairs it and renames the branch back). Items inside a moved nested checkout, such as
its `node_modules`, move with it. Any other
ignored file that a restore point does not save keeps the workspace in
place.

The new worktree must then match the old one exactly (HEAD, index, worktree, ignored files,
modes and reflog), and every moved item must exist. Only then does one database update
point the workspace at the new path, drop `isolatedRemoteSource`, rewrite a saved
restoration recipe to the shared clone, and record `isolatedRepositoryRehome`
(`{ at, from, to, cleanedAt }`). Any failure before that update removes the new worktree,
moves items back, restores the branch, and leaves the old worktree untouched. Before it
changes the shared clone, the move records `isolatedRepositoryRehomePending` (target, branch,
previous branch tip and planned moves). If the server stops before the update, the next
attempt uses that record to move items back, remove the new worktree and restore the
branch, then starts again. A dry run reports such a record without undoing it. If an item
exists in both places (for example a process recreated `.env` in the old worktree), the
rollback stops with `rehome_rollback_conflict` and keeps the new worktree and the record, so
neither copy is lost; later attempts retry the rollback once the conflict is resolved. A new worktree is removed only when the move created it: a
target that appears from elsewhere is never deleted.

After the update, the old worktree is removed (its ownership is proven by `git rev-parse`
or, when its registration in the clone was already pruned, by its `.git` pointer into the
clone's `worktrees` directory). The clone is then renamed to trash and deleted when nothing
else needs it and everything in it is reproducible:

- no other workspace or project workspace refers to it (a workspace already expired with its
  worktree removed does not count) and no runtime service runs in it;
- after `git worktree prune`, it has no worktree besides its own checkout;
- its own checkout has no tracked changes and no untracked files (only Paperclip's
  compaction trash is allowed, even inside a directory with a regenerable name), and its
  ignored files are only inside regenerable directories (such as `node_modules`) or Paperclip's compaction
  trash. Empty directories, such as the `.paperclip/worktrees` parent left by the old
  worktree, do not count;
- it has only branch, tag and remote-tracking refs (no stash, notes or replacement refs);
- every commit that its local branches, local tags, reflogs (other than remote-tracking
  ones) or `ORIG_HEAD` hold is on one of its remote-tracking refs, present in the shared
  clone, or found on the remote. The remote is read fresh (branches and tags) with the
  company's Git identity, falling back to anonymous access, and only when some commit is in
  neither place. `HEAD` itself counts too, so a detached checkout is covered. Remote branches and release tags that the shared clone never fetched do
  not keep a clone.

A clone with more than 5,000 refs, reflog entries or such commits is kept
(`clone_history_budget`), and so is one with more than 1,000 ignored directories outside
regenerable ones (`clone_file_budget`); those directories are read in one Git call. The log entry names up to five paths, worktrees, refs or commits
that kept a clone (`cloneKeptPaths`). A clone another workspace still uses is kept
(`cloneRetained`); that workspace's own move removes it later. If the server stops after
the update, a later sweep finishes the removal and sets `cleanedAt`, also after the
workspace has been archived.

The reaper also sweeps orphaned clones under `isolated-repository-sources/` once per server
start: clones that no execution workspace refers to (no open workspace with matching
`isolatedRemoteSource`, and no closed one that would need the clone to reopen) and that no
pending move or cleanup still owns. The repository must be proven by the database: the
workspaces of that issue must record exactly one repository URL, and the clone's `origin`
must equal it (`unproven_repository` or `source_identity_changed` otherwise), so a rewritten
`origin` is never fetched or trusted. It applies the same reproducibility check, using the
shared clone of a workspace of the same issue and repository when one exists, and logs
`event: "execution_workspace.isolated_source_orphan_cleanup"`. It inspects at most eight
issue directories per reaper sweep and continues from that position in the next sweep, so a
slow remote cannot hold up other workspace cleanup. When the walk ends and it kept any
orphan, it looks again a day later; otherwise it registers no further work. It also deletes leftover
trash directories from interrupted removals.

Each attempt logs `event: "execution_workspace.isolated_source_rehome"` with the outcome,
skip reason, candidate bytes and reclaimed bytes. A workspace that is skipped, or whose
clone is kept for a reason that can change, is retried an hour later through the reaper's
existing deadlines; nothing runs while there is no candidate.
`PAPERCLIP_ISOLATED_SOURCE_REHOME_DRY_RUN=true` reports candidates without changing
anything.

Re-homed workspaces get a new path. An agent that resumes an older session may still
remember the old path; the run's working directory comes from the updated workspace.

Reopening or restoring an expired workspace whose recipe came from a private clone no
longer recreates that clone when the project has a shared managed clone for the same
repository, its branch there is absent or at the saved commit, and the shared clone has
every commit the saved restore point bundle needs as a base. A recipe with worktree-backed
nested checkouts on branches keeps the old behavior, because their branch names are bound to
the old path. The workspace is
rebuilt as a worktree of the shared clone at the standard location, with the saved commit
and restore point imported and applied as before. Without a shared clone, the old
behavior applies.

---

<a name="source-doc-skill-ephemeral-web-servers"></a>

## Skills on ephemeral web servers

来源 `doc/skill-ephemeral-web-servers.md`

<a name="source-doc-skill-ephemeral-web-servers--skills-on-ephemeral-web-servers"></a>

### Skills on ephemeral web servers

The skills guarantee is replacement of A by B, and then C, with empty web-server
homes and the same database, object storage, secrets and supported application
artifacts. Disk remains useful for scratch archives, verified caches and transport
staging. It does not own acknowledged managed edits or installed version selection.
This guarantee does not qualify instructions, workspaces, controller state, run
logs, traffic switching or readiness/draining for volume removal.

<a name="source-doc-skill-ephemeral-web-servers--ownership-and-publication"></a>

#### Ownership and publication

`managed` is Paperclip ownership. Its locator is null; editability does not depend
on a directory's position beneath a managed root. Existing policies normalize it
to `workspace`, the policy category previously used by managed local skills.
Repository provenance and tracking remain separate from installed content. Forks
and disconnected editable copies retain source access and cannot publish restricted
content through a public source category.

`managed-skill-content.ts` reads immutable version inventories, prepares candidates,
and publishes them against a captured head. Package upload and verification happen
before the final database transaction. That transaction rechecks identity/access,
locks names in sorted order, locks the skill, verifies the base, and publishes the
version, head, projections and applicable mutation audit/receipt. Publication races
return `409`; clients must reconcile instead of automatically rebasing. Complete
inline versions remain the compatibility fallback when external writes are disabled;
they never depend on an installed directory. Normal cloud qualification uses remote
object storage.

The initial create response, including its original version, can be replayed after
a lost response and subsequent edits. Its durable API receipt retains the response
projection without Markdown; the immutable version supplies the body. Receipts
remain scoped to company, actor and operation context. A deleted skill's receipt
fails explicitly rather than creating another identity.

Heartbeat preparation selects authorized immutable versions and records the
selection on the run. Directory consumers use `skill-execution-content.ts` and
the version retention lock. Native runs publish the same file projection directly
to a runtime asset under its digest lock. They can reuse that asset without the
company cache lock. A renamed skill is recovered through its stable skill ID.
Native recovery resolves the version, reconstructs its v1 projection and requires
the admitted digest, manifest digest, file count and byte count to match. Adjacent
compatible releases must preserve that projection contract.

Dynamic connector skills include run-specific resources and tool definitions.
They retain null version IDs because their bytes differ from the static company
skill. With S3 configured, native runtime selection stages and verifies their exact
packages before its admission transaction. That transaction checks the frozen input
and cancellation state, locks the package rows against collection, and publishes
the input and its preservation receipt together. Storage failure leaves the input
unpublished. Existing receipts retain their capture provenance on same-run recovery;
hot cache reads can continue during a storage outage. Local storage keeps its
existing volume-backed behavior.

Older native inputs can contain immutable skill bundles without a version ID.
Retained recovery obligations and current task sessions keep those bundles as
local durability dependencies until the `runtime-assets` maintenance phase copies
their authenticated files into the existing package store. The receipt binds the
original run input, skill selection, native manifest and package content hash.
Recovery restores the original bytes and read/execute modes, verifies the admitted
digests, and preserves the null version ID. Package collection protects these
receipts under the same row lock used by receipt publication.

This conversion may run online, including for an active run: it only copies an
immutable bundle under its publication/collection lock and appends an input-bound
receipt. It does not claim provider or controller ownership, settle recovery,
start a turn, change task intent or remove local data. Missing or changed sources
remain blockers. Ordinary new admission without a completed execution input is
not itself a local asset obligation. Both migration and replacement startup check
the concrete retained asset obligations independently of installation eligibility.

Run on the host retaining the original runtime asset files, and follow its cursor:

```sh
pnpm --filter @paperclipai/server exec tsx scripts/migrate-skill-packages.ts --phase=runtime-assets --company=<uuid> --limit=10
pnpm --filter @paperclipai/server exec tsx scripts/migrate-skill-packages.ts --phase=runtime-assets --company=<uuid> --limit=10 --apply
```

Studio tests deliver the selected saved version through the same native Runner
path, even without a permanent agent assignment. Their `skill_test` mode remains
explicit in the execution input. The durable test row replaces ordinary agent
assignments with its exact version, independently of the Beta skills preference;
required environment skills remain subject to their existing policy. A shadowed
or inaccessible test skill fails preparation. Preconfigured Runner homes cannot
receive this managed delivery, so Studio requires an isolated home. Task-bound
credentials and native authorization
retain the admitted scope through restart and task-mode edits. Native tools expose
only the harness task and admitted skills; company browsing, task creation,
connectors and assigned MCP tools are unavailable. A rollback image must understand
that mode to continue an active Studio test. Settle tests before rolling back to an
earlier image that rejects it.

Native task completion publishes the Studio result and output snapshot in the
same transaction as its status decision. Replaying a committed decision cannot
recapture later document edits or duplicate completion activity. A successful
provider turn alone does not complete a test whose task remains unfinished.

Bundled release snapshots remain immutable. Reconciliation preserves an installed
head; an older process must never promote its shipped bytes over another installed
version. The shipped release history remains independently selectable. Linked-local
skills retain mutable source behavior and are explicitly excluded from cloud readiness.

<a name="source-doc-skill-ephemeral-web-servers--one-time-conversion"></a>

#### One-time conversion

First deploy compatible readers and shared/API types. Preserve the old volume and
keep legacy writers until the final supported contents can be captured. Automatic
JSONB package migration is separate from installation conversion; passing one does
not prove the other is finished.

Run the existing bounded CLI with the target's explicit database and storage config:

```sh
pnpm --filter @paperclipai/server exec tsx scripts/migrate-skill-packages.ts --phase=eligibility --company=<uuid> --limit=10
pnpm --filter @paperclipai/server exec tsx scripts/migrate-skill-packages.ts --phase=installations --company=<uuid> --limit=10
```

These commands return a cursor. Continue each phase with `--after=<uuid>` until an
empty batch. Eligibility is a metadata-only report, not a storage verification claim.
Installation preview inspects candidate legacy contents without publishing them.
For remote legacy imports it can acquire their exact pinned source; it must never
use the latest branch as a replacement for missing installed content.

1. Inventory all companies and source kinds. Identify missing versions, incomplete
   inventory, local storage receipts, catalog reset snapshots and unresolved runs.
2. Backfill legacy package/version bodies with the existing `snapshots` and
   `versions` phases. The latter also fills missing version metadata indexes so
   subsequent library/history reads need no object downloads. Keep original bytes
   until independent verification succeeds.
3. Copy installations on the host with the legacy files. This phase shares the
   cache, publication and row locks with normal writers. It checks the exact
   local source again before publication:

   ```sh
   pnpm --filter @paperclipai/server exec tsx scripts/migrate-skill-packages.ts --phase=installations --company=<uuid> --limit=10 --apply
   ```

4. Keep all original directories, versions and inline bytes. Conversion does not
   settle old execution, recovery or pin uncertainty. Preserve or settle every
   remaining local dependency through its owner before removing the volume.
5. Sweep `eligibility` and `verification`, including all historical versions. The
   latter verifies object bytes independently of caches. Follow all cursors; a
   successful first batch is not a complete readiness report.
6. Start a compatible server with a fresh home and test list, file read, authoring,
   history and exact selected execution before reopening normal admission.

Managed conversion preserves skill IDs, keys, history, assignments, pins and access
provenance. Identical complete snapshots reuse their version IDs. Catalog conversion
preserves the original reset version as well as installed content. A missing legacy
directory can use a complete verified saved version. A partial Markdown-only rescue,
unknown revision or unsafe source tree blocks conversion. An active legacy selection
without exact version identity remains a retention and volume-removal blocker even
after copy-only conversion. Preserve or settle such runs while A is still available;
do not cancel them simply to pass preflight.

Report statuses distinguish linked-local sources, legacy managed/catalog records,
missing current versions, unknown active-run selections, missing/corrupt packages,
local storage and provider mismatch. Expired unused Git history keeps its existing
30-day/exact-commit policy. Current, pinned, authored and recovering versions need
independent durable content. `local_storage` is supported self-hosted durability;
it does not satisfy remote empty-disk recovery.

<a name="source-doc-skill-ephemeral-web-servers--storage-and-rollback"></a>

#### Storage and rollback

Cloud readiness requires external Postgres and remote object storage. Migrate and
verify existing local-disk objects before changing provider/bucket configuration;
changing configuration alone does not copy receipts or objects. Keep the old provider
available until a provider migration has copied and independently verified every
referenced object and atomically updated its storage receipt. This command does not
perform provider migration: `local_storage` and `provider_mismatch` are blocking
results for cloud qualification, not instructions to switch configuration and retry.
A directory of extracted caches is never a durable object backend.

The maintenance CLI reads the existing storage configuration directly so it can
verify legacy local-disk objects before cutover. On Cloud it still requires the
persisted runtime configuration and never seeds or changes that configuration.
This maintenance boundary does not start a server or relax Cloud server startup
requirements for external PostgreSQL, shared object storage and a stable secret
key. Apply operations retain their existing stopped-writer gates.

Conversion establishes the rollback floor. Afterward only compatible version-reading
binaries may overlap or be rolled back against the same remote state. Reattaching an
old volume does not roll back committed content. Filesystem-authoritative binaries
require an explicit reverse migration and are unsupported rollback targets.
A routine compatible A → B upgrade needs no skills conversion or filesystem copy.

A current version ID alone does not establish conversion completeness. Eligibility
and independent verification compare its file inventory with the installed record
and report `incomplete_current_version` when supporting files are missing. Installation
conversion can reacquire a complete exact pinned source; unavailable or unpinned
sources remain blockers. Historical versions are not compared with newer installed
inventories, since later revisions may legitimately add files.

<a name="source-doc-skill-ephemeral-web-servers--qualification"></a>

#### Qualification

The focused service suite covers publication rollback/conflict, supporting and binary
files, executable modes, restore/fork/rename, active-run deletion protection and legacy
conversion. The opt-in process suite starts independent Node servers with one database
connection each, exercises real HTTP routes and object storage, removes predecessor
homes and executes a delivered harmless script. It also injects a lost response, failed
upload and process death during upload. It is a skills-router qualification, not a
full hosted Runner or whole-application deployment claim.

Use owned disposable Postgres and S3-compatible fixtures. The optional admin URL
creates a random database per test suite and never migrates the database named in
that URL. The S3 test creates and removes its own random bucket. Supply test-only AWS
credentials through the environment:

```sh
PAPERCLIP_TEST_POSTGRES_ADMIN_URL=<disposable-postgres-url> \
PAPERCLIP_TEST_S3_ENDPOINT=<disposable-s3-endpoint> \
pnpm exec vitest run server/src/__tests__/ephemeral-skills-process.test.ts
```

Record revision, fixture image digests, version IDs, cache/object reads, cold/warm
timings and useful output. These local timings do not establish hosted latency.
Separately qualify one disposable staging tenant and a real remote Runner, including
an explicit repository import, historical pin, fresh-home replacements, compatible
rollback and recovery without predecessor paths. Publish the observed evidence with
the PR; a passing local suite is not that staging evidence.

---

<a name="source-doc-skill-package-storage"></a>

## Installed skill package storage

来源 `doc/skill-package-storage.md`

<a name="source-doc-skill-package-storage--installed-skill-package-storage"></a>

### Installed skill package storage

Installed repository and editable-skill contents can live in the configured storage
backend instead of PostgreSQL JSONB. The database keeps company-scoped package
identities, storage receipts, source tracking, versions, permissions and run pins.
The original repository tree, wrappers, binary bytes and executable flags retain
their existing behavior. New Git packages also retain an immutable restore recipe;
locally authored/edited packages and unproven legacy packages keep a durable copy.

<a name="source-doc-skill-package-storage--source-synchronization"></a>

#### Source synchronization

Company creation publishes the bundled distribution and release pins before
assignments can reference them. The creating transaction saves inline versions
because a separate uploader cannot see the company until commit. The existing
package worker can convert them without changing their IDs. Startup reconciliation
publishes changed bundles for existing companies. A process shares one successful
read of its immutable distribution. Restart the server to pick up a new distribution.

Repository sync checks the tracked ref or pinned commit before fetching a
snapshot. GitHub installation, scheduled refresh and manual updates share the
same publication path. Standalone URL and catalog imports retain their own
source policy and update checks. Project access still controls selection.

The Core host reconciles linked folders at startup, when links change and
after native filesystem events settle for 200 ms. A periodic scan covers
missed events and unavailable watches. Set `PAPERCLIP_LOCAL_SKILL_POLL_SECONDS`
to change the default of 60 seconds. At `0`, polling is off and a missed
event requires another event, an explicit refresh or a restart. The worker
processes up to four links concurrently and stops waiting after 30 seconds
per link. A blocked filesystem call can outlive that deadline. Core skips
that link until the call settles, then retries on the next event or poll.
Explicit refreshes have no background deadline. Project roots
and permissions are resolved again on refresh. Only link directories on the
host that owns them. Servers sharing a database must agree on the contents
of any linked paths they can access.

First install and explicit saves return after publication. Ordinary reads,
including run preparation, use the last committed version while a new one
is being prepared. A legacy link without a version must reconcile before it
can run. Changes to supporting files and executable bits count as changes
even when `SKILL.md` is unchanged. A confirmed deletion under an accessible
parent removes an unused link or marks it unavailable while it is referenced.
Cleanup confirms absence before the deletion transaction. If a publisher
is busy, or the installation changed during the check, cleanup defers to
the next scan.

A successful scan that confirms removal retires unpinned delivery. Existing
pins keep their exact contents subject to Paperclip access checks. A failed
refresh or loss of upstream access leaves the last publication available
without an age limit. Plugin manifest changes and uninstall follow the same
rule. Connector assignments are checked separately on each run. Static tool
definitions belong to the asset, while assigned resources travel in connection
instructions and count toward the instructions budget.

<a name="source-doc-skill-package-storage--installed-content-authority"></a>

#### Installed content authority

Paperclip-owned skills use `sourceType: managed`, `sourceLocator: null`, and an
immutable `currentVersionId`. Creation, edits, deletion of files, forks and restores
prepare verified packages before a short transaction publishes the version, head,
metadata and audit. A competing head returns `409`; it never overwrites another
writer's files. Acknowledged saves survive cache loss. Studio submits the version it
read and preserves unsaved text on a conflict.

The server selects authorized versions in a batch. For a Runner using its
environment's installed company-wide skills, one statement reads the driver,
company setting, bindings, current versions and package receipts. Project
restrictions, missing installs and explicit assignments can require further
queries. A pin follows its skill ID across renames.

Repository entrypoints share one archive. Each version records its entrypoint
path and the exact discovery wrapper generated from that file at publication.
The original tree goes under `.paperclip-repository/` so relative links still
work. An adjacent `agents/openai.yaml` is also copied to the skill root.
The v1 asset digest covers all paths, sizes, hashes and executable modes,
including the wrapper and policy. Two skills from one archive therefore have
distinct runtime identities. A repository checkpoint reuses the source
version's file mappings. Editable forks own a standalone portable copy.

The Runner, directory adapters and installed audits use one publisher.
It computes this identity from the selected version and its
verified package manifest before opening the archive. If a small, single-file
manifest is absent from memory, installation can batch one query for selected
current versions' catalog Markdown. Core uses it only if it reproduces the
complete saved content hash and manifest receipt. Otherwise the archive and
manifest remain authoritative. The catalog shortcut is independent of origin.

On a miss, Core checks the compressed size and SHA-256 before extraction.
Entrypoints in one preparation can borrow the same archive. Up to eight small
archives (256 KiB each) can stay in memory for that preparation. Larger
archives stream into private temporary files removed after the scope and all
active readers finish. Each installer
extracts only its projected files directly into private staging under the
digest lock, checks their hashes and modes, adds the saved wrapper and any
policy alias, then renames the sealed tree into place and commits the manifest
last. Inline versions, repository versions without saved wrappers and archive
recovery use their existing verified readers.

An authorized file preview can read a version file without mounting a bundle.
Agent settings only probe installations whose package manifest and wrapper
are already available locally. Cold entries wait for an actual run.

The instance runtime asset directory must be private to Core. Isolate
mutually untrusted users from the server OS identity. A process running as
the directory owner can change read-only modes and modify nested files. A completed
read-only directory and matching manifest identify an installed skill even
after restart. Warm preparation checks the root and manifest without
walking, copying or hashing the tree. It does not detect changes inside a
nested directory until the file is used. The assigned skill reader checks
requested bytes against the admitted manifest. For a missing or damaged
versioned file it can reauthorize the pin, reinstall once and retry. Generated
connector and MCP assets use the same publisher with their current contents.
A retained remote session can skip a transfer when its files match the full
digest for that launch.

Recovery checks access, saved version IDs and the reconstructed v1 asset digest.
Active or recovering run pins block whole-skill deletion, even after the agent
assignment is detached.

See [ephemeral web-server operation](#source-doc-skill-ephemeral-web-servers) for the one-time
installation conversion, rollback boundary and qualification procedure.

<a name="source-doc-skill-package-storage--automatic-package-upgrade"></a>

#### Automatic package upgrade

No data-migration command is required. The normal schema upgrade applies migration
0415 (`0415_zippy_zemo.sql`). External writes and automatic conversion are enabled by default. Startup
restores pending work from indexed `migration_at` / `maintenance_at` columns. The
shared delivery coordinator converts four snapshots and four versions per batch,
reading one legacy body at a time. It verifies the hash, uploads, reads the objects
back, validates extraction, then clears the legacy JSONB. Version IDs, revision numbers
and run pins stay unchanged. Failures retain the original bytes and retry after an hour.
Bundled releases also receive packages. They retain their inline inventory
for release validation and compatibility with older servers.

The nullable `repository_wrapper` column supports rolling upgrades. At worker
startup, Core schedules versions with missing representations on the existing
migration queue. Each pass queues at most four versions in primary key order
and resumes after the last ID. It leaves deferred retries on their existing
deadlines. It fills wrappers from the verified pinned archive and
leaves labels, authorship, IDs and run pins intact. A missing version body
or repository entrypoint causes a reported failure and retry. Conversion
never substitutes the current head. Older publishers can still write versions
without wrappers. Readers use the pinned original until the next startup or
an operator runs the versions phase. Inline versions remain readable if
conversion commits between the metadata and content reads.

`PAPERCLIP_SKILL_PACKAGE_STORAGE_ENABLED=false` is an explicit compatibility override
for a coordinated rolling upgrade: it disables new external writes and automatic
package maintenance. All processes must support the new reader before allowing
external-only writes or clearing old payloads. Once automatic conversion runs, this
reader is the rollback floor; an older binary needs rehydrated database contents.
Use durable, backed-up local storage or S3-compatible storage for authored packages.
The extracted cache is not that storage backend.

Managed file and folder deletion publishes a new inventory. It requires no local
rollback copy. Unused uploads follow the existing orphan/deletion machinery; a
post-commit cache or notification failure cannot undo a committed save. Only the
explicit linked-local compatibility adapter retains filesystem rollback handling.

Create idempotency receipts retain the original response projection and immutable
version identity in `company_skill_mutation_receipts`; file-save receipts keep their
existing activity receipt shape. Retries reauthorize access. Deleted identities do
not transfer their receipts to a skill recreated with the same name. Skill bodies
remain in packages/versions rather than activity logs.

The optional `server/scripts/migrate-skill-packages.ts` command remains available for
diagnostics and controlled batches. It defaults to dry run, supports
`--phase=snapshots|versions|orphans|deletions|installations|eligibility|verification`, `--company=<uuid>`, `--limit=1..50`,
`--after=<uuid>`, `--apply` and `--clear-legacy`. It is not part of normal installation
or compatible routine upgrade. The installations phase is the one-time legacy
conversion boundary described in the linked runbook. Never point it at another instance's database/storage configuration.

New package-backed versions retain their complete path/kind/encoding index in
`package_file_map`, including identity mappings. Library and version listing read
this metadata without downloading manifests or archives. The bounded `versions`
phase also backfills older null indexes from verified manifests without changing
version IDs or content; include that phase in legacy conversion. Old null indexes
remain readable during conversion, with a cold manifest read when needed.

<a name="source-doc-skill-package-storage--acquisition-and-retention"></a>

#### Acquisition and retention

A missing package follows this order: verified local files, stored archive, legacy DB
contents, then an authorized exact-commit Git fetch. A new Git recipe records repository
identity, the original source, a full commit SHA, packager version, the precise included
file manifest (paths, encodings, modes, sizes and hashes), and the content hash. It is
loaded only on a cold miss, never with warm metadata queries. Recovery reads exactly
those files without rerunning discovery or today's filtering rules. A reused repository
name, wrong commit, changed file/mode/hash, missing original commit, or revoked source
credentials fails explicitly; it never substitutes the latest branch. Concurrent misses
coalesce and failed acquisition has a persisted five-minute backoff.

After 30 days, unused Git packages with a verified recipe can lose their cached archive
and extracted copy while retaining their identity, manifest and recipe. Current library
versions, explicit agent pins, active runs and unresolved recovery keep their packages.
A source/version change schedules another eligibility check; packages held by a run or
pin are also reconsidered on restart. This is conservative retention, not an immediate
promise to purge on unassignment. Legacy packages without a provable recipe and authored
or edited copies retain their durable bytes as long as a version references them.
A shared package remains durable when any referencing version lacks its own immutable
repository reference. This also conservatively retains per-skill Git imports without
repository projections. Authored preparation permanently marks the storage receipt as
durable, including when it joins a concurrent Git upload. Expiry checks that marker in
its update, so a later Git import cannot weaken an authored version's retention.

Runtime assets expire after 30 days without use. A coalesced hourly filesystem
lease protects preparation through durable run pinning. Cleanup shares the
publication lock and preserves assets referenced by active or recovering
native inputs and directory adapter run snapshots. The optional
`skillAssetDigests` array in the latter records content identities for
retention only. Authorization and recovery still use the saved version IDs.
See [recoverable disk cleanup](#source-doc-recoverable-disk-cleanup--skill-version-caches).

Package/version publication and deletion use transaction-aware work notifications;
local asset use signals its filesystem worker. Both reuse the delivery coordinator,
restore deadlines on startup, pause in drain/standby, and stop on shutdown. With no
pending conversion, retry, or eligible cache deadline they perform no recurring work.
Compatible servers resolve the durable head on each content operation and use
transactional publication checks. Content correctness needs no process-local
invalidation. Maintenance wake delivery across instances remains owned by the
delivery coordinator; startup reconstructs pending deadlines. No permanent
skills-specific DB listener is added.
Conversion retains authoritative legacy bytes until verification succeeds. Conversion
retries and cache/deletion dates are optional maintenance eligibility; they may wait
until the next ingress wake, including with package storage disabled. They do not
block idle sleep or claim an external Cloud alarm or measured host suspension.
Each object-deletion receipt has a 30-second storage deadline. Shutdown cancels
pending delete/existence requests; incomplete cleanup retains the receipt for retry.

<a name="source-doc-skill-package-storage--execution-and-cache-behavior"></a>

#### Execution and cache behavior

If an installation disappears during its access lease, concurrent requests in
one server share the same per-digest publication used on a cold start. Each
waiter rechecks its own required files. A failed publisher can be retried.
Separate processes still coordinate publication and cleanup on disk.

- New packages store one gzip tar archive and one manifest per company/content hash.
  The manifest contains paths, kinds, encodings, executable flags, byte sizes and
  SHA-256 values. PostgreSQL stores keys, hashes, sizes and ownership metadata.
- Preparation uses metadata-only version/package queries. Multiple selected versions
  are batched, and a shared repository descriptor is read once per preparation.
- Selection reads current permissions and installed versions. It never scans
  linked folders or refreshes source inventories. The final read restricts public
  rows to `access_source_id IS NULL` so concurrent scope changes fail closed.
- A cold package download is coalesced in process. Ordinary reads need
  no company-wide cache lock. The archive and each extracted
  file are verified before atomic publication. Extraction rejects unexpected entries,
  path escapes, links, duplicate paths, wrong sizes, modes and digests.
- Mutable source directories and generic runtime assets still require full
  tree verification. Immutable skill installations use the digest lock for
  publication, repair and cleanup. A subsequent installation or the retention
  worker clears staging left by a crash. Completed directories retain their
  existing access leases and active run pins.
- Concurrent cold package I/O is limited to two operations, with a queue of at most 32.
  Cached version inventories and file previews have a separate two-reader, 32-waiter
  bound, so slow storage cannot prevent verified local reads. Both queues honor deadlines
  and cancellation; an overloaded local-read queue does not trigger a storage download.
  Identical cold version/file reads are coalesced. Verified scratch restores repopulate
  the shared cache under the package publication lock, so subsequent reads
  reuse local bytes. Eviction verification runs outside that publication lock.
  Cold administrative responses also have a two-response, 32-waiter bound held
  through post-fill cleanup, so decoded inventories cannot accumulate behind storage work.
  Caller-scoped metadata is read before taking that permit. Acquisition and cleanup
  use a private database connection, so queued transaction readers cannot deadlock
  the ordinary pool, including instances configured with one connection.
  Legacy repository bodies load only inside the I/O limit, including when deriving
  a missing manifest. Waiting readers retain metadata rather than repository contents.
  Packages share the Git scanner's limits of 10,000 files and 100 MiB decoded bytes.
  Recovery splits reads within the Git reader's 9,990-file and 61 MiB batch limits.
  Individual manifests are limited to 48 MiB; the manifest cache holds 16 MiB of serialized data.
  Runtime readers use the saved wrapper and the shared manifest directly.
  The stat/digest cache holds
  at most 128,000 file records, with 24 concurrent file checks.
  Native skill asset manifests hold at most 32,000 file records and 128 entries.
- Shared extracted packages target 512 MiB and 64 directories per company, trimming
  on cold fills only, with at most two eviction attempts and a ten-second storage
  verification budget per fill. This is a soft limit during a storage outage: cleanup preserves
  the last recoverable copy. Runtime bundles use the separate retention policy above.
  Abandoned package staging directories receive a one-hour crash grace.
- Internal package caches, their files, and containing directories cannot be
  imported as local skill sources. Fork the installed skill to retain its original
  access restrictions.

Each entrypoint still has a self-contained runtime tree, and remote staging can
duplicate those trees. This change does not introduce a new runner transport format
or cross-entrypoint asset deduplication.

<a name="source-doc-skill-package-storage--publication-cleanup-and-backups"></a>

#### Publication, cleanup, and backups

Source imports prepare and verify packages before opening their publication
transaction. Generic authoring calls can arrive inside an existing edit/idempotency
transaction; these retain that serialization lock during upload and use an independent
package connection to avoid a one-connection pool deadlock. No upload happens on the
unchanged warm preparation path.

Uploads use unique attempt keys. An incomplete attempt has a durable claim with a
ten-minute crash expiry. When an attempt fails or is cancelled, it expires only its
own unpublished claim so a retry can use fresh keys immediately. This cleanup has
a one-second client deadline and a transaction-local statement timeout. Cleanup
queued behind a busy pool skips its write after that deadline. If the database is
unavailable, the original crash expiry remains. Concurrent preparation on another
connection or replica waits for the receipt or an expired claim within its existing
three-minute request deadline. These reads stop when the request settles or is cancelled;
they add no idle background polling. An ambiguous database result never triggers
deletion of a possibly successful upload. A database trigger records
retired keys in `skill_package_deletions`, including company cascades. Promotion of
an upload to a published receipt does not enqueue its objects for deletion.

The maintenance phases `orphans` and `deletions` have the same dry-run/cursor controls.
`orphans` only removes unreferenced snapshot rows older than one day whose upload
claim is settled. Foreign keys protect referenced versions. `deletions` rechecks that
no live receipt owns the keys, deletes the two objects, confirms absence, then removes
the deletion receipt. Failed attempts have at least one hour of grace; retired
published objects have 30 days. These phases also run automatically from their saved
deadlines. Do not apply a blanket bucket lifecycle rule: authored packages and legacy
packages without exact restore recipes still require durable retention.

Database backups must be paired with object backups/history. Do not process deletion
receipts while a retained database backup outside the 30-day window still needs those
objects; extend receipt deadlines or retain object versions according to that backup
policy. A storage provider/bucket/prefix change requires copying and verifying the
objects first. The current storage facade does not find objects in an old bucket.

<a name="source-doc-skill-package-storage--verification"></a>

#### Verification

`skill-package-store.test.ts` exercises real PostgreSQL/local storage, cold/warm
reads, same-size edits, offline historical restoration, missing durable objects,
upload recovery, company-deletion receipts, cancellation and resumable migration.
A reader that obtained its descriptor before the legacy clear pass follows the new
receipt, including when its old manifest is already cached. Existing source,
version-cache, retention, concurrency, authoring and runtime-context suites preserve
their original behavior checks. `runtime-context.test.ts` checks warm asset reuse,
source edits and repair through the normal native context builder. Additional recovery,
worker-lifecycle and asset-retention tests cover exact-commit restoration, automatic
conversion, persisted retry, idle/drain behavior and rebuilding expired native copies.

The native preparation benchmark accepts `--package-store=external` and
`--native-assets=true`. It reports elapsed time, PostgreSQL wire response bytes,
root-pool query count, object GET count/bytes, process RSS and preparation spans.
Use `--snapshot-file=<inventory.json>` for a representative saved package,
`--actor=agent --staging-shape=true` for authorization and unrelated-library load,
and `--network-delay-ms=5` for an emulated database delay. Synthetic local timings
are regression evidence, not a claim about deployed Railway latency.


To generate the same-size synthetic fixture without copying a private repository:

```sh
python3 - <<'PYTHON'
import hashlib, json
files = [{"path": "skills/diagnostic/SKILL.md", "kind": "skill", "content":
          "---\nname: diagnostic\ndescription: Native preparation benchmark\n---\nUse the bundled repository.\n"}]
for i in range(1348):
    text = hashlib.shake_256(str(i).encode()).hexdigest(8300)
    content = "\n".join(text[n:n + 64] for n in range(0, len(text), 64))[:16600]
    files.append({"path": f"assets/{i}.txt", "kind": "reference", "content": content})
with open("/tmp/skill-package-benchmark.json", "w") as output:
    json.dump(files, output, separators=(",", ":"))
PYTHON
pnpm --filter @paperclipai/server exec tsx scripts/benchmark-native-skill-preparation.ts --snapshot-file=/tmp/skill-package-benchmark.json --package-store=external --native-assets=true --actor=agent --staging-shape=true --network-delay-ms=5 --selected-skills=10 --warm-runs=20
```

The fixture generator reproduces the recorded file counts and JSON size, with new
synthetic content. Use `--selected-skills=1`, `2`, or `10` for comparable cases.

<a name="source-doc-skill-package-storage--measured-results-2026-10-28"></a>

#### Measured results, 2026-10-28

[Recorded samples](plans/2026-10-28-skill-package-performance-results.json) use a
synthetic 1,349-file, 22,799,129-byte JSON inventory. The multi-skill cases add one
entrypoint per additional selected skill. Each case includes native asset preparation,
fresh agent authorization, 155 unrelated library skills, and 5 ms of database network
delay in each direction. The table summarizes all 20 numbered warm samples; a fresh
service instance in the same process was measured separately.

| Selected skills | Warm median | Warm p95 | PostgreSQL response bytes | Ordinary queries | Object GETs |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | 245 ms | 326 ms | 19,288 | 5 | 0 |
| 2 | 298 ms | 332 ms | 20,312 | 5 | 0 |
| 10 | 573 ms | 674 ms | 28,536 | 5 | 0 |

All warm cases transferred zero package file-content bytes through SQL and zero
object bytes. Query counts exclude the dedicated advisory-lock connection; wire bytes
include the measured proxy traffic. Cold preparation fetched one manifest and one
archive, about 13.45 MB total, even with ten selected entrypoints. Cold elapsed times
were 3.7, 6.3 and 11.0 seconds respectively. These local samples ran alongside other
verification work and do not establish production latency or a CPU reduction against
an unchanged baseline.

Median process CPU per warm preparation was 83/175/820 ms for 1/2/10 skills; filesystem
checks run concurrently, so CPU can exceed wall time. Process peak RSS was about
887/937/1,235 MB, including the application, synthetic fixture and cold allocations;
these are not incremental cache-memory measurements. Allocated instance file bytes
were about 97/152/596 MB. Runtime/native tree duplication remains visible here and is
a separate optimization. Cache budgets also mean sufficiently large selected sets or
many active companies can evict metadata/digests and require new hashing or asset
assembly; the warm timing is not a constant-time guarantee for arbitrary workloads.

The real S3-compatible proof used a disposable loopback MinIO server built from its
official `RELEASE.2025-04-22T22-12-26Z` source. An 18,008,626-byte archive containing
22 files (18,000,095 decoded bytes) passed multipart upload, independent read-back
verification and cold restoration. `server/scripts/verify-skill-package-s3.ts` repeats
this test against a loopback endpoint and creates/deletes its own bucket and database.
No production storage or Railway instance was changed.


Workspace typecheck, build, migration checks and focused integration tests passed.
The attempted full repository test run did not complete cleanly: parallel shards
reported fixture setup timeouts and assertions, then were stopped for isolation.
The affected skill concurrency assertion and sampled recovery/workspace failures passed
on isolated reruns. The remaining broad inventory is not claimed as verified; see the
[implementation record](plans/2026-10-28-skill-package-storage.md#implementation-verification-record).

<a name="source-doc-skill-package-storage--automatic-lifecycle-follow-up-verification"></a>

#### Automatic lifecycle follow-up verification

The final implementation passed 30 focused package/recovery/worker/native tests,
then 15 package/worker tests including two additional regressions for missing stored
objects with a live receipt and retaining unproven historical bytes. Source-sync,
version-retention and native integrations passed 73 tests. The idle-safety suite also
passed. Full workspace typecheck/build passed; the final server was rebuilt after the
manifest normalization fix. Migrations and map checks passed.

The shared PostgreSQL test-template path timed out (and exited a standalone benchmark
before measurement). The passing final runs used the supported
`PAPERCLIP_TEST_POSTGRES_TEMPLATE=0` fresh-cluster path. Earlier retirement assertions
caught PostgreSQL JSONB key reordering; manifest serialization now preserves its v1
wire encoding after a DB round trip. An empty native cache startup case was also fixed.

The final 20-sample warm runs measured:

| Selected skills | Median | p95 | SQL response bytes | Ordinary queries | Object reads |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | 256 ms | 302 ms | 19,423 | 5 | 0 |
| 10 | 691 ms | 816 ms | 28,969 | 5 | 0 |

All warm samples still transfer zero package bodies through SQL and zero object bytes.
The larger restore recipe stays out of those queries. Ten-skill cold preparation was
slower on this busy host; the raw receipts retain that result as well as warm samples.
The earlier full repository test attempt remains incomplete; this follow-up does not
claim a clean full-suite result, deployed Railway measurements, or a live agent run.

<a name="source-doc-skill-package-storage--administrative-version-reads"></a>

##### Administrative version reads

Version lists, current-version summaries, and test-run detail return file names/kinds
without bodies. Diff and restore fetch only the selected version through its existing
single-version endpoint. History uses the package IDs from the selected versions
to fetch receipts in one batch. Versions with a file map already have an index.
Support inspection reads the requested stored version without Git recovery.

Pinned versions can outlive an upgrade. Keep the inline reader until all retained
versions have packages. A file map can expose a subset under different names.
History, installation and recovery use the same mapping when reading those files.
The package manifest supplies the byte counts, hashes and executable modes.
Repository versions still need their entrypoint wrapper. Runners that lack archive
support and mappings that expose only part of an archive use directory delivery.

Package preparation renews a 24-hour publication grace. Publication and retirement
lock the same package row and recheck its receipt/current references before commit;
a prepared receipt retired before publication cannot silently become current.

---

<a name="source-doc-skills-and-teams-catalog"></a>

## Skills and teams catalog

来源 `doc/skills-and-teams-catalog.md`

<a name="source-doc-skills-and-teams-catalog--skills-and-teams-catalog"></a>

### Skills and teams catalog

Authoring, shipping, storing, and synchronizing skills and team packages.

<a name="source-doc-skills-and-teams-catalog--version-based-skill-authoring-and-delivery"></a>

#### Version-based skill authoring and delivery

Managed content uses `managed-skill-content.ts`: prepare and verify outside the
publication transaction, then compare the captured head and publish version,
projections, audit and applicable receipt together. `skill-execution-content.ts`
owns disposable filesystem bindings. Do not write managed installed directories
or infer missing content from an absent cache. Keep linked-local behavior explicit.

If a referenced skill cannot be prepared, the run records its key, selected
version and preparation error in `resultJson.configurationIncomplete`. These
diagnostics pass through run redaction. The task notice names the skill without
copying raw preparation errors. Its recovery action uses the same next step.
Recorded storage outages keep their storage failure identity during skill
preparation and use the existing bounded storage retry policy.
Unknown configuration failures direct the operator to run details. Secret-binding
failures name the affected setting and its scope when those fields are available.
Personal-secret repairs follow the binding's error code: the responsible user
supplies a missing or inactive value under Secrets → My secrets, a task without
a responsible user needs one, and definition or declaration failures retain
their own repair guidance.

The [conversion and qualification guide](#source-doc-skill-ephemeral-web-servers) documents
bounded eligibility/verification commands and the one-time writer maintenance
boundary. `managed-skill-content.test.ts` covers the focused domain behavior;
`ephemeral-skills-process.test.ts` requires independent disposable Postgres and
S3 fixtures and starts separate Node processes. The optional
`PAPERCLIP_TEST_POSTGRES_ADMIN_URL` creates a random test database per suite.
The server starts the `tailscale` command only when the bind configuration reads
a tailnet address, and at most one time per process, so local fixtures need no
`PAPERCLIP_TAILNET_BIND_HOST`. Do not use fixture timings collected during
builds as hosted performance evidence.

<a name="source-doc-skills-and-teams-catalog--app-shipped-skills-catalog"></a>

#### App-Shipped Skills Catalog

Skill-library reads still reconcile bundled releases, folders, and direct local
sources on each request. Folder classification reads only its source-kind field,
and local-source reconciliation reads only local sources. Bundled reconciliation
keeps current skill access checks but does not resolve unused folder paths.
Attachment counts read only nonterminated agents' saved desired-skill selections and
resolve them once against the complete visible skill list. Detail reads and
stored inputs remain complete.

Run the synthetic HTTP comparison through the production skills router:

```sh
pnpm --filter @paperclipai/server exec tsx scripts/benchmark-skill-list.ts --samples=5 --network-delay-ms=3.5
```

The harness starts disposable PostgreSQL, synthetic skills and agents, and a
loopback HTTP server. It checks both normal and conditional responses and records
inventory phases, SQL calls, and PostgreSQL result-value bytes. These bytes omit
protocol framing and do not measure provider billing. The actor is an authenticated
board fixture; the harness does not test login. To use a task-owned local PostgreSQL
server instead of embedded PostgreSQL, pass `--postgres-port=PORT` and
`--postgres-user=USER`. It creates and removes a separate test database. Keep timing
runs separate from builds and tests; repeat both source versions when host noise
is material. Repeat with `--capture-values=false` for acceptance timings without
the response-value observer. Add `--baseline-ref=COMMIT --capture-values=false`
to alternate the original and current skill services against the same database
and actor. This mode checks full response equality through equivalent local HTTP
handlers. The normal mode uses the production router. Only `company-skills.ts`
differs in paired mode; imported helpers stay at the current checkout.


Plugin environment drivers can declare `skillKeys` that reference their own
manifest-managed skills. Selecting that environment adds those skills to the
normal authorized skill selection, including an explicitly empty optional
selection. Core installs a missing managed skill in the current company's
library during lifecycle reconciliation or new-run admission and preserves existing
skill edits and explicit version pins. When a person creates a setup draft, Core
also starts this installation once in the background. The draft does not wait for
it. A failure is logged, and the next run installs the missing skills. One
installation checks Core's bundled skills once, for all missing keys. New managed skills use
`plugin-<short-plugin-id>-<skill-slug>` for both the library slug and SKILL.md name.
The short ID is the final dot-separated plugin ID component, without a leading
`plugin-`. An unrelated skill can keep the same slug in a separate canonical
record. The required environment skill wins during delivery: a selected company
skill with the same slug or name is omitted and reported as shadowed. Stored agent
assignments and both library records remain unchanged. Run warnings and snapshots,
and the plugin runtime response, identify the omitted key and the winning key. Existing company copies keep their edits and names
until reset. Lifecycle callers request installation with
`agents.getRuntime(agentId, companyId, undefined, true)`; ordinary runtime reads and
recovery do not install newly declared skills. Run
preparation captures the same immutable versions as ordinary assignments;
recovery uses the saved selection. The lifecycle runtime reader includes the
effective default environment's skills before synchronizing the persistent home.
A task provider can pass its selected environment ID to `agents.getRuntime` when
a task overrides that default. This
contract currently applies to `driver: "plugin"` environments. Other drivers
and plugin drivers without `skillKeys` keep their existing behavior. No agent
configuration is rewritten, and no background scan is added. Changes to implicitly
selected skills, the effective default environment, or plugin requirements enqueue
normal durable runtime events, so an idle ready computer receives updates without
a new run. Failed synchronization retains the event for the existing retry path.

The Paperclip app ships a curated catalog of company skills out of the box. The
catalog is a workspace package at `packages/skills-catalog`:

```text
packages/skills-catalog/
  catalog/
    bundled/<category>/<slug>/SKILL.md   # recommended defaults
    optional/<category>/<slug>/SKILL.md  # role/domain-specific
  generated/catalog.json                  # checked-in manifest
  scripts/
    build-catalog-manifest.ts             # regenerate generated/catalog.json
    validate-catalog.ts                   # validation only
  src/                                    # builder + types consumed by server/CLI
```

Server and CLI import the generated manifest; they do not crawl repository
paths at request time. Root `skills/` remains reserved for Paperclip runtime
skills and is not part of the catalog.

Skill-capable legacy local adapters always select the bundled
`paperclipai/paperclip/paperclip` operational skill when it is present in the
runtime inventory. This applies to existing agents without a stored skill
preference and to explicit empty optional-skill selections. The operational
skill supplies the control-plane workflow that those adapters need for
heartbeats. The `complain` and `suggestion-box` runtime skills are also selected
automatically alongside it; see [Agent commentary](AGENTS-AND-RUNS.md#source-doc-agent-commentary).
Other runtime skills remain controlled by
`paperclipSkillSync.desiredSkills`. The native `paperclip_runner` does not use
this legacy default because its protocol supplies the control-plane contract.
An empty native runtime selection returns before company skill inventory work.
An explicit empty stored key set does the same. Nonempty selections still use
the current inventory, version and access checks. Legacy automatic selections
still resolve their operational and feedback skills.

Validate the catalog without writing the manifest:

```sh
pnpm --filter @paperclipai/skills-catalog validate
```

Regenerate `generated/catalog.json` after editing any catalog `SKILL.md`,
frontmatter, file inventory, category, or slug:

```sh
pnpm --filter @paperclipai/skills-catalog build:manifest
```

The package's `build` script runs `build:manifest` and then `tsc`; tests live
under `pnpm --filter @paperclipai/skills-catalog test`. Validation fails when:

- a catalog entry is not under `catalog/bundled/<category>/<slug>` or
  `catalog/optional/<category>/<slug>`
- `SKILL.md` is missing or the frontmatter `name`/`description` is empty
- the frontmatter `key` disagrees with the generated canonical key
- two catalog entries share an `id`, `key`, or `slug`
- file inventory contains absolute paths, `..`, broken symlinks, or files
  outside the skill directory
- the regenerated manifest differs from the checked-in
  `generated/catalog.json`

Trust level is derived from inventory: `markdown_only` (markdown + references
only), `assets` (other non-script files), or `scripts_executables` (any
executable script). The build contract is documented in
`doc/plans/2026-05-26-skills-cli-catalog-contract.md`.

CI runs `pnpm --filter @paperclipai/skills-catalog validate` and the package's
vitest suite, so always regenerate the manifest in the same commit as the
catalog change.

<a name="source-doc-skills-and-teams-catalog--skill-version-snapshot-retention"></a>

#### Skill Version Snapshot Retention

Directory adapters, the native Runner and installed skill audits share the
[content-addressed runtime bundle](#source-doc-skill-package-storage). Access checks
and version ownership apply even when another installation has already
published the same bytes. Agent settings can inspect the expected location
without installing the bundle or extending its lifetime.

Skill-list and skill-sync responses report stored assignment pins in
`desiredSkillEntries`. A resolved runtime `versionId` does not turn a selection
that follows Latest into a pin when the UI saves another assignment.

The runtime asset worker expires unused bundles after 30 days. Active runs
and unsettled recovery keep their pins. A missing copy can be restored from
the exact version, including references and executable scripts.
See [recoverable disk cleanup](#source-doc-recoverable-disk-cleanup--skill-version-caches)
for retention and rolling upgrades.

<a name="source-doc-skills-and-teams-catalog--app-shipped-teams-catalog"></a>

#### App-Shipped Teams Catalog

The team catalog package mirrors the skills catalog workflow for
agentcompanies/v1 team packages:

```text
packages/teams-catalog/
  catalog/
    bundled/<category>/<slug>/TEAM.md
    optional/<category>/<slug>/TEAM.md
  generated/catalog.json
  scripts/
    build-catalog-manifest.ts
    validate-catalog.ts
```

Validate without writing the manifest:

```sh
pnpm --filter @paperclipai/teams-catalog validate
```

Regenerate `generated/catalog.json` after editing catalog team files:

```sh
pnpm --filter @paperclipai/teams-catalog build:manifest
```

Team install/preview APIs enforce source policy. External skill sources require
explicit approval flags, and local-path skill sources are development-only
unless `allowLocalPathSources` is set by the caller.

<a name="source-doc-skills-and-teams-catalog--project-repository-skills"></a>

#### Project repository skills

New GitHub project workspace attachments enqueue imports transactionally. A bounded
server worker drains imports and checks enabled sources every five minutes. Shutdown
cancels owned scans and releases their leases. Sources can be refreshed manually or
paused through Skills → Sources. Legacy repositories appear there without being
imported until the user chooses Import skills.

Storybook: **Skills → Project repository skills**. Its production UI journeys use
in-memory provider and execution fixtures. Live GitHub refresh and execution need
separate acceptance evidence. Run the focused browser suite against built Storybook,
or set `STORYBOOK_TEST_BASE_URL` to an owned Storybook dev server.

Workspace preparation no longer reads or writes physical-root source/reader ledgers
or persistent `anonymous_only` / `managed` directory classifications. Explicit
workspace selection checks record access; admission checks the persisted current
selection without requiring disclosure of historical workspace metadata. Repository
copy/publication callbacks recheck concrete source/destination identities and the
current task binding. They do not inventory peer workspaces. Existing
`isolatedRemoteSource` receipts remain restorable, but new local sources are not
replaced with remote clones because of historical file ownership.

The disposable workspace-preparation performance harness is:

```sh
pnpm --filter @paperclipai/server exec tsx ../scripts/benchmark-workspace-preparation-history.ts --baseline-ref=df80616d98119cbf5abd40549794d9980a5fabf6
```

It compares actual preparation guards with synthetic history. Local timings are
separate from Git materialization, environment acquisition, and provider startup.

<a name="source-doc-skills-and-teams-catalog--skill-source-background-synchronization"></a>

#### Skill-source background synchronization

Skill imports and automatic source refreshes use the delivery coordinator. Workspace
attachment, adoption, source settings, manual refresh, disconnection, project deletion,
and company status changes notify it through their database transaction. Nested
transactions notify after the outer transaction settles. Budget pause/resume uses
the same notification. The existing database work protocol resolves uncertain commits.

Startup reconstructs work from `project_skill_sources` and `company_skill_sources`.
After each sweep, the worker schedules the earliest eligible `next_sync_at`, postponed
until an outstanding lease expires. Due batches and conflicting claims retry after
five seconds; failures retain their saved backoff. Finishing imports admits deferred
repositories into the existing capacity limits. Empty or inactive configuration has
no recurring synchronization SQL. Automatic sources still check upstream every five
minutes, because upstream changes do not send this worker an event.

The worker defers dispatch during idle drain and warm standby, preserving requests
until a successful sweep. Shutdown aborts provider reads and waits for the current
sweep. Notifications are process-local: independent SQL writers and separate live
server replicas are not a supported notification path. Restart restores saved work.

These deadlines are not yet covered by the Paperclip Cloud scheduled-wake contract.
The sleep-safety report retains the instance while an active company has pending
imports or eligible automatic refreshes. Removing the five-second discovery poll
establishes worker quiet; it does not establish host or database suspension.

The targeted suites also accept external PostgreSQL when embedded PostgreSQL is
unavailable. Use a separate, disposable database whose name ends in `_test` for each variable:
`PAPERCLIP_SKILL_SYNC_TEST_DATABASE_URL`,
`PAPERCLIP_PROJECT_SKILLS_TEST_DATABASE_URL`, and
`PAPERCLIP_SKILL_SOURCES_TEST_DATABASE_URL`. The suites apply migrations and create
test data; the synchronization suite truncates company data between tests.

<a name="source-doc-skills-and-teams-catalog--controlled-default-cadence-sleep-acceptance"></a>

##### Controlled default-cadence sleep acceptance

The opt-in `domain_deadlines_v1` negotiation adds owner-bound skill deadline
handoff coverage. Legacy callers retain the conservative blockers described above.
The checked-in `scripts/test-skill-default-cadence.mjs` launcher checks this local
flow with the actual app, signed tenant routes, Cloud controller and PostgreSQL
alarm store. Git contents, S3 and physical child stop/start use controlled local
providers. A matching service checkout with
`src/sleep/fixtures/default-cadence-bridge.ts` and its normal compiled output is
required for the host flow. The PG0 controls do not require that checkout or a DB.
The launcher does not start a cluster, build artifacts, or contact live providers.

Use Node **24.22.2**, pnpm **9.15.4**, and Node **22.23.4** for the matching service.
Prepare the server dependency closure with a frozen lockfile. Build only missing
TypeScript prerequisites explicitly; the launcher does not install or build them.
From the app repository root:

```sh
export NODE24=/absolute/path/to/node-v24.22.2/bin/node
export PNPM9=/absolute/path/to/pnpm-9.15.4/bin/pnpm
export PATH="$(dirname "$NODE24"):$(dirname "$PNPM9"):$PATH"
"$PNPM9" --filter @paperclipai/server... install --frozen-lockfile --ignore-scripts
for package in packages/shared packages/plugins/sdk packages/paperclip-eval-kernel packages/paperclip-runner; do
  (cd "$package" && "$NODE24" node_modules/typescript/bin/tsc -p tsconfig.json)
done
(cd packages/paperclip-runner && "$NODE24" node_modules/typescript/bin/tsc -p tsconfig.surfaces.json)
export SKILL_SLEEP_RESULTS="$(mktemp -d "${TMPDIR:-/tmp}/paperclip-skill-sleep.XXXXXX")"
export PAPERCLIP_SKILL_DEFAULT_CADENCE_GUARD_LOG="$SKILL_SLEEP_RESULTS/controls-guard.jsonl"
"$NODE24" scripts/test-skill-default-cadence.mjs --controls
```

This PG0 lane runs 44 controls. It explicitly defers the single real-PostgreSQL
observer case before its support probe. It requires the actual worker's preloaded
guard marker and matching receipt. Ordinary Vitest runs keep all subprocess
controls and defer only that launcher-specific parent assertion. An explicit
prewire mode or guard-log setting makes the unchanged assertion mandatory; a
missing or invalid marker fails. The launcher never installs the guard late.

For host acceptance, separately create empty, owned databases on an existing local
PostgreSQL 17 server. Use distinct names ending in `_test`. The test applies normal
migrations and writes fixtures; it never starts an embedded cluster. Use a fresh
pair for each attempt, including the full run after bootstrap. Prepare the matching
service dependencies separately and compile its normal `tsconfig.build.json` with
Node 22. The recorded local runtime used service source
`2cb54f904031dcf69a32902cd853b43f74d6f301`. Current service publication
`389878364b42dd129835d263f91882c5774d5123` carries that measured helper source through
its normal upstream merge; the runtime was not repeated on that service merge.
An arbitrary service revision is not an interchangeable prerequisite.

```sh
export PAPERCLIP_SKILL_DEFAULT_CADENCE_CLOUD_CHECKOUT=/absolute/path/to/matching-service
export PAPERCLIP_SKILL_DEFAULT_CADENCE_CLOUD_NODE=/absolute/path/to/node-v22.23.4/bin/node
export PAPERCLIP_SKILL_DEFAULT_CADENCE_CLOUD_SHA=389878364b42dd129835d263f91882c5774d5123
test "$(git -C "$PAPERCLIP_SKILL_DEFAULT_CADENCE_CLOUD_CHECKOUT" rev-parse HEAD)" = "$PAPERCLIP_SKILL_DEFAULT_CADENCE_CLOUD_SHA"
(cd "$PAPERCLIP_SKILL_DEFAULT_CADENCE_CLOUD_CHECKOUT" && "$PAPERCLIP_SKILL_DEFAULT_CADENCE_CLOUD_NODE" node_modules/typescript/bin/tsc -p tsconfig.build.json)
export PAPERCLIP_TEST_POSTGRES_ADMIN_URL=postgres://paperclip@127.0.0.1:55448/postgres
export PAPERCLIP_SKILL_DEFAULT_CADENCE_TEST_DATABASE_URL=postgres://paperclip@127.0.0.1:55448/skill_sleep_bootstrap_app_test
export PAPERCLIP_SKILL_DEFAULT_CADENCE_CLOUD_TEST_DATABASE_URL=postgres://paperclip@127.0.0.1:55448/skill_sleep_bootstrap_cloud_test
export PAPERCLIP_SKILL_DEFAULT_CADENCE_EVIDENCE="$SKILL_SLEEP_RESULTS/bootstrap"
mkdir -p "$PAPERCLIP_SKILL_DEFAULT_CADENCE_EVIDENCE"
unset PAPERCLIP_MAINTENANCE_PG0_CONTROLS
export PAPERCLIP_SKILL_DEFAULT_CADENCE_STAGE=bootstrap
export PAPERCLIP_SKILL_DEFAULT_CADENCE_GUARD_LOG="$SKILL_SLEEP_RESULTS/bootstrap-guard.jsonl"
"$NODE24" scripts/test-skill-default-cadence.mjs
```

Bootstrap checks revision 1, the legacy refusal, the signed bounded handoff and the
exact durable ACK before child stop. It does not check a due wake. For the complete
run, first create a different empty pair, then run:

```sh
export PAPERCLIP_SKILL_DEFAULT_CADENCE_TEST_DATABASE_URL=postgres://paperclip@127.0.0.1:55448/skill_sleep_cycles_app_test
export PAPERCLIP_SKILL_DEFAULT_CADENCE_CLOUD_TEST_DATABASE_URL=postgres://paperclip@127.0.0.1:55448/skill_sleep_cycles_cloud_test
export PAPERCLIP_SKILL_DEFAULT_CADENCE_EVIDENCE="$SKILL_SLEEP_RESULTS/two-cycle"
mkdir -p "$PAPERCLIP_SKILL_DEFAULT_CADENCE_EVIDENCE"
export PAPERCLIP_SKILL_DEFAULT_CADENCE_STAGE=two-cycle
export PAPERCLIP_SKILL_DEFAULT_CADENCE_GUARD_LOG="$SKILL_SLEEP_RESULTS/two-cycle-guard.jsonl"
"$NODE24" scripts/test-skill-default-cadence.mjs
```

Use a new guard-log path for each attempt. The full mode takes about 10-14 minutes.
It retains the original 300-second source cadence, real app/SQL clocks, D-120 alarm
eligibility and the existing 850-second test timeout. Do not shorten the cadence,
write deadlines, or substitute a fake clock. The launcher uses one worker and no
file parallelism. Budget runtime pools for the app's potential 10 connections plus
Cloud's shared 2 and one transient observer; each pool is at most 4. The recorded
server limit was 40. Run this fixture without other heavy tests or builds.

Receipts retain both original deadlines, durable alarm generations, distinct cold
processes and persisted revisions 2 and 3. Each cold start also checks a measured
10-second app SQL/upstream/outgoing-HTTP quiet window. Awake guards can still show
2 PostgreSQL sockets: quiet SQL does not mean all connections are closed. This is
controlled local acceptance, not strict 90-second host acceptance, live-provider
qualification or proof of deployed Railway/Neon suspension. Keep failed attempts
and audit owned sessions/processes before database cleanup.

---

<a name="source-doc-ui-internals"></a>

## Board UI internals

来源 `doc/ui-internals.md`

<a name="source-doc-ui-internals--board-ui-internals"></a>

### Board UI internals

Browser-side behavior: the saved read cache, write and connection recovery, startup, and bundled fonts.

<a name="source-doc-ui-internals--ui-fonts-and-screenshots"></a>

#### UI Fonts And Screenshots

The board UI ships its own sans-serif webfont assets in `ui/public/fonts/`.
`ui/src/index.css` declares Inter v4.1 variable regular and italic faces and wires
the Tailwind `font-sans` token to those bundled files before system fallbacks.
Linux screenshot or Storybook capture jobs should not install host Inter packages
or inject external font CSS to make Paperclip text render correctly.

Font assets live in Vite's public directory so `pnpm --filter @paperclipai/ui build`
emits them under `ui/dist/fonts/`. The server package copies the same output into
`server/ui-dist/fonts/` through `scripts/prepare-server-ui-dist.sh`.

<a name="source-doc-ui-internals--recent-task-ordering"></a>

#### Recent task ordering

The streamlined sidebar keeps recent task candidates per company and account in browser
storage. A task appears only after the authenticated navigation summary confirms
personal participation using the same rule as Mine: manual creation, human assignment,
a direct comment, a meaningful audited action, or a live request addressed to the viewer.
Routine ownership, connected-account provenance and read-only visits do not qualify.
Inbox archive is independent of this personal history. Readable children remain
contextual navigation beneath a qualifying parent.

Local human actions advance recency. Passive visits and background title, status
and readiness refreshes preserve the recorded time and never promote a task.
New passive candidates enter below existing history without using server update
time. A successful sidebar rename records explicit local human activity.
Activity-only reorderings wait for one second without further activity changes;
new and removed tasks appear immediately. Titles, status, and live indicators stay
current during that delay.

The sidebar validates saved candidates with company/account-scoped summary queries,
using bounded parallel chunks for long histories. Viewer participation and unread
facts are session data and are never trusted from browser storage. Passive refreshes do not fetch
full task details or inspect workspaces. Successful omissions remove unavailable
tasks and nonparticipants; failed batch reads retain saved history and any
previously confirmed session state, including after a change to the candidate batch.
These confirmed facts never cross account or company scopes. Unverified history
stays out of the visible list and does not affect the activity reorder delay.
Existing full-detail cache data
can update an entry only after the current account's summary confirms access.
The first healthy live subscription reconciles domain data without re-fetching
session and health; reconnects and visibility recovery retain full reconciliation.

<a name="source-doc-ui-internals--authenticated-board-startup"></a>

#### Authenticated board startup

`GET /api/auth/get-session` can include an optional `boardBootstrap` for the same
authenticated session or Cloud tenant actor. It contains accessible company
snapshots and the existing current-board-access projection. Directory visibility
through instance admin alone does not add accessible companies. The ordinary
session schema stays compatible with clients that ignore this projection.

The browser seeds account-keyed navigation and board-access queries from this
response, avoiding two serial startup reads. Normal company/access readers still
own invalidation and refresh. A new successful session snapshot replaces older
cached membership/access for a returning account once; later ordinary reads and
mutations can update those queries. Missing, malformed, or failed optional bootstrap
falls back to those readers; a failed session does not become an anonymous cache
entry. Local trusted startup keeps its existing synthetic `local-board` principal.

<a name="source-doc-ui-internals--browser-write-recovery"></a>

#### Browser write recovery

Use `useDurableAutosave` for replayable field updates and `useDurableSubmit` for
user submissions that have an idempotent server contract. Bind queued jobs to
the original task and save callback. A task switch must not retarget pending work.
Keep the original creation key when a restored draft needs its attachments again;
attachment selection order does not create a new request. Document and decision
writes with an uncertain response verify the saved result before reporting failure.
Verification reads can themselves need retry. Conflicts and permanent failures
must reach the caller. Once automatic attempts stop, show **Resend now** instead
of promising another automatic attempt. See the hook, document, task creation and
connected-task banner tests for these contracts.

Inline editors preserve typing through the first owner lookup and remount after
a known draft owner changes. Connected-channel sends use
account-scoped storage and publication queries; retries and receipts retain the
original account generation. Returning to that account restores its saved send
for an explicit same-key retry. Earlier unowned channel receipts are preserved
without revealing or replaying their text. They require inspecting Activity
before a new send because their original sender cannot be established safely.
After checking Activity, a person can explicitly discard the unowned browser
record to start a fresh update. This never replays the old text or cancels an
already accepted publication; storage failures keep the hold in place.

Task-creation drafts and recovery state are account-scoped. A known account
change remounts the dialog, clears staged in-memory files and stops old creates
before any subsequent upload. An interrupted account-bound request stays pending
under its original key; it is never relabelled as a provider refusal. Legacy
unowned form drafts remain in browser storage but are not restored into another
account. Storybook fixtures seed the same account-specific keys.

New-task submissions use `useBackgroundSubmitQueue` around `useDurableSubmit`.
The account-scoped queue retains each request's original key and draft snapshot
before the composer closes. The worker sends requests in order. A request with an
uncertain receipt retains its key; a rejection restores the submitted draft or
offers a retry beside a newer draft. Submitted files use separate IndexedDB keys
for the account, company, and request, so finishing an older save cannot remove
newer files. Each submitted request has its own local-storage entry. A write or
receipt in one tab cannot replace another tab's queued requests. Legacy queue
arrays migrate to separate entries before the shared array is removed. Legacy
single-request recovery records remain readable.

New-task staged file bytes are stored in IndexedDB for the account and company.
Writes merge the selected files with the current saved list in one read/write
transaction. Removal and successful creation delete only the files that the
mounted draft removed. Other open tabs keep their saved files across reloads.

Successful pending-record writes have the same readable size range as browser
storage. In particular, a large task description cannot silently drop its
creation key on reload. Reselected text documents recover their original
file-to-document-key mapping before fingerprint comparison and upload.
Document editors remount on subject changes, and a message attempt settles only
once when a server receipt races its HTTP retry. Startup autosaves bind to the
first resolved account; a later known-account change still cancels old work.
Account-bound status changes and decisions also wait for the first lookup rather
than rejecting an action made while it loads. Waiting work starts a bounded retry
of a failed session lookup; exhaustion reaches the original error callback instead
of leaving the operation pending. Removing that session scope cancels its lookup
work. Account cancellation after an uncertain POST keeps the original request key.
Comment retries check the original
account generation at the click and again immediately before their POST, including
after optimistic cache cancellation or conversation creation. A retained accepted
comment returns its existing receipt before the route can reopen a completed task.
`server/src/services/issue-comment-receipt.ts` completes reference and activity
records for keyed board comments. It locks the same-company task before its
comment, matching task and company deletion, comment removal and tombstoning. It repairs references and
inserts a missing activity record in one
transaction, and publishes after commit. The task uses `FOR NO KEY UPDATE` so
concurrent comments can reference each other without blocking foreign-key checks. Both the initial send and a retained
receipt use this owner so concurrent completion cannot duplicate the activity.
Large comment request records use the same readable range as successful writes,
including JSON-escaped bodies. Account changes retire only the original optimistic
echo and cannot apply its rollback to the next account.

<a name="source-doc-ui-internals--browser-realtime-connection-recovery"></a>

#### Browser realtime connection recovery

If a browser cannot construct a WebSocket, the live-update and run transcript
clients use their disconnected retry paths. While the company event stream is
disconnected, visible active queries refresh every 15 seconds. This fallback
stops when the socket opens, the tab is hidden, or the provider unmounts. A
reconnected socket also refreshes visible queries to recover missed events.
Run log views retain their existing HTTP polling fallback.

<a name="source-doc-ui-internals--company-context-during-hot-reload"></a>

#### Company context during hot reload

The company React context retains only its object identity in Vite's per-module
`hot.data`. Provider values remain in the mounted React tree and keep their normal
account scope. This lets a refreshed consumer read a provider from the preceding
module version. Production builds do not use the development cache.

Run `pnpm test:e2e:browser-context` to test this with real Vite modules and
Chromium. The test starts its own loopback Vite server and mocks API responses;
it needs no running Paperclip instance or provider credentials. The same spec lives
in the default `test:e2e` discovery tree, so the existing Chrome CI shards run it
on pull requests.

<a name="source-doc-ui-internals--read-resilience-during-deploys"></a>

#### Read resilience during deploys

Read surfaces use `useQueryView` and `QueryErrorState`. Transient refetch failures keep loaded data visible. An initial outage keeps a quiet placeholder until recovery. Authorization, missing resources and validation failures still show readable errors. Exhausted first reads on a reachable server offer Retry, including task filters and hierarchy reads. Health probes and the socket own app-wide recovery; a successful component load may be an older in-flight response or a local no-op. Sensitive manual reads use `useResilientFetch`; browser viewer URLs and pairing previews remain in component memory and never enter a shared cache.

Run `node scripts/check-query-error-rendering.mjs`. The guard now enforces across `ui/src`, including multiline expressions, and CI runs it as a policy check. Its small allowlist covers standalone preview/performance fixtures, transcript protocol result flags, and the existing account-resolution and Copilot discovery retry owners. These are not ordinary read-error renders. Additions require a specific reason; do not allowlist a page to hide an outage regression.

The browser saves a small read cache in `paperclip:query-cache:v1:*` local storage records. It contains session display identity, health and shell preferences, company and sidebar data, agent/project lists, plugin UI contribution metadata, the first inbox page (including up to 100 rows per legacy Inbox query), and up to 20 recently opened tasks. Records belong to one user and company, expire 24 hours after each read, and are discarded when the build changes. Normal in-memory query garbage collection does not erase saved recent tasks or extend their expiry. Builds without a source commit stamp skip read-cache hydration and persistence, but still revoke and clear saved reads on sign-out. Plugin contributions use the existing instance-wide query inside the user's root record. Session tokens, bootstrap payloads, documents, comments, browser viewer capabilities, pairing data, other queries and mutations are excluded, with one exception for the saved recent tasks below. Task content in this allowlist remains on the browser until expiry or sign-out; use the normal sign-out action to clear it across tabs.

The first chat frame of each saved recent task is also saved, so a hard load of a task the user opened before shows its conversation before any server response. The owner approved saving recent comments for this on 2026-11-14. The saved reads are only the ones that first frame waits for: the recent comments window (at most 50 comments, the newest ones), their input facts, recent activity, the recent run window, interactions, attachment metadata (never file contents), live and active runs, work products and the plan document. They follow the 20-task limit and are stored in the task's own user and company record. The limit keeps the tasks the user opened first, newest first; the time each saved task was last opened is saved with the record, so tasks that a list or Recents only preloaded never push out tasks the user opened. Each task's saved chat is limited to 192 KiB and all saved chat to 1 MiB, newest tasks first. A record that storage refuses is saved again without its chat, so saved chat never displaces the rest of the cache. The other field exclusions (tokens, credentials, environment values and the like) still apply. Saved chat expires 24 hours after it was read, like every other entry. A 401 or 403 on the task or on any of its chat reads, or a 404 on the task or its comments, removes the task and its saved chat from memory and storage at once. A 404 on a plan, run or work-product read does not, because it does not mean the task is gone (a task without a plan answers 404). Restored reads are shown immediately and revalidated through the page's chat bootstrap; its answer replaces them, and they never replace newer data already in the page. Account changes also detach pending shared GETs so a new user cannot join the previous user’s private reads. Editors that need fields excluded from the display cache, including bulk agent settings, fetch complete current data before opening.

Restored identity permits cached display only. Restored inline task drafts compare their saved base with a fresh field read before each replay; conflicting edits stay in the editor for review. Account-bound writes wait for a fresh server session and are cancelled if its user changes. A definitive session denial removes saved account reads. Service-worker updates reload hidden tabs only after connectivity is online and mutations, durable sends and autosaves have settled. Durable queues synchronously report each unresolved operation, including the intervals between online rate-limit retries. Sign-out revocation also works on plain-HTTP installs without `crypto.randomUUID`.

The read cache also retains up to 100 learned link previews for the current user
and accessible companies, including unavailable results. Reloading restores the
last known PR status without a provider request. Preview timestamps keep their
original age: hover or keyboard focus reuses a fresh result and refreshes a stale
one. Stale status stays visible until then. Preview retention uses the same
24-hour expiry, build boundary, membership checks, and sign-out cleanup as other
saved reads. It does not add polling or fetch every PR on page load.

Embedded plan documents and preview work products are stripped from saved payloads. A denied task clears its UUID and identifier projections. Sign-out revocation markers contain no task content and remain after sign-out to reject stale records and delayed writes from older tabs. Session responses started before revocation cannot restore those reads, even before the storage event reaches the other tab.

Cached agents retain only safe adapter display fields and an empty runtime configuration. Their configuration objects remain present for existing display consumers; provider credentials and environment values are excluded.

A restored task shows its header and properties while uncached history is still loading. History is not persisted, and its normal placeholder remains until reads recover. The header stays visible across recovery.

Query-cache cleanup snapshots storage keys before deletion because native storage can reorder them as records are removed. Flush cleanup affects only its owning account and yields if another account becomes active.

Run `pnpm exec playwright test -c tests/e2e/playwright.config.ts tests/e2e/disconnect-resilience.spec.ts` for the built-UI outage regressions. The suite uses fresh isolated local data, 20-second API interceptions, and a controlled sign-out session response. It covers retained tasks, comment and document recovery, queued-comment reloads, cached settings/sidebar/task reads, legacy Inbox reloads, real error status handling and sign-out clearing across several company records. The existing CI e2e shards discover it automatically. A real hosted restart or deploy remains a separate acceptance check.

<a name="source-doc-ui-internals--task-files-panel-navigation"></a>

#### Task Files panel navigation

The task Files panel reports browse state only when its values change. File and
folder URL updates apply only on the current task path; a stale panel must not
undo a sidebar navigation.
