# Connection design and verification notes

- [1Password](#source-doc-connections-1password)
- [Aggregator routing verification — 2026-09-23](#source-doc-connections-2026-09-23-aggregator-routing-verification)
- [21st Dev](#source-doc-connections-21st-dev)
- [AgentMail Daytona verification — 2026-09-11](#source-doc-connections-agentmail-daytona-verification)
- [AgentMail verification — 2026-09-11](#source-doc-connections-agentmail-verification)
- [Chat channel question coverage index](#source-doc-connections-chat-question-coverage)
- [Tool connection permission audit — 2026-09-30](#source-doc-connections-connector-permission-audit)
- [First-30 Connector Matrix](#source-doc-connections-first-30-matrix)
- [GitHub chat and review bots](#source-doc-connections-github-review-bot)
- [Connections Glossary](#source-doc-connections-glossary)
- [iMessage Photon verification](#source-doc-connections-imessage-photon-verification)
- [Railway implementation verification](#source-doc-connections-railway-review)
- [Connection review verification — 2026-09-08](#source-doc-connections-task-reviews-verification)
- [Connection reviews in task history](#source-doc-connections-task-reviews)
- [Understanding GitHub PR review bots](#source-doc-connections-understanding-github-pr-review-bots)

<a name="source-doc-connections-1password"></a>

## 1Password

来源 `doc/connections/1PASSWORD.md`

<a name="source-doc-connections-1password--1password"></a>

### 1Password

Connect from **Connectors → 1Password**, choose who can use the connection, and
fill **Paste your 1Password Service Account token**. Setup links directly to
[Create a service account](https://www.1password.dev/service-accounts/get-started#create-a-service-account).
No desktop sign-in, CLI installation, Connect server, or OAuth application is
required. Change agent access and action policies on **Permissions** after setup.

<a name="source-doc-connections-1password--provider-contract"></a>

#### Provider contract

Reviewed on 2026-10-22 against the official
[service-account guide](https://www.1password.dev/service-accounts/get-started),
[SDK documentation](https://www.1password.dev/sdks), and
[item-management guide](https://www.1password.dev/sdks/manage-items).
The implementation pins the official `@1password/sdk` to **0.5.0**. 1Password's
documentation MCP server searches documentation; it is not an authenticated vault
integration. This connector uses a provider-owned SDK bridge through the existing
`rest_api` connection path, rather than advertising an unsupported remote MCP URL.

Create a service account with access only to the vaults the selected agents need.
Grant **Read Items** and **Write Items** for reading and managing items. An existing
read-only token can connect; provider permissions still deny its writes. Vault
access and permissions are immutable: create a replacement service account and
reconnect in Paperclip to change them. Built-in Personal, Private, Employee, and
default Shared vaults cannot be selected. Creating a service account requires a
1Password subscription and the appropriate account permissions.

The method is `1password/service-account`. Its configured URL
`https://my.1password.com/` is a routing identity, not a public REST or MCP endpoint.
The SDK uses the account address in the token and handles regional API access.
Paperclip accepts only HTTPS account addresses under `1password.com`,
`1password.ca`, or `1password.eu`, without custom ports, paths, or URL credentials.
There are no OAuth metadata, registration, callback, refresh, or revocation
endpoints in this method. Reconnect replaces the token through the normal vault
credential writer; provider revocation is managed in 1Password.

<a name="source-doc-connections-1password--actions-and-governance"></a>

#### Actions and governance

| Action | Risk | Result |
| --- | --- | --- |
| `onepassword_list_vaults` | Read | Vaults authorized by the service account |
| `onepassword_list_items` | Read | Item summaries in one vault |
| `onepassword_get_item` | Read | An item including its secret fields |
| `onepassword_resolve_secret` | Read | The value of one `op://vault/item/field` reference |
| `onepassword_create_item` | Write | A new Login, Password, API Credentials, or Secure Note item |
| `onepassword_update_item` | Write | An item with specified properties updated |
| `onepassword_archive_item` | Destructive | An archived item |
| `onepassword_delete_item` | Destructive | A deleted item |

Updates preserve the SDK's item version and omitted properties. Supplied `fields`
and `tags` arrays replace their previous arrays. Supported editable field types
are Text, Concealed, Totp, Url, and Email. Vault and item operations require IDs;
secret references support the provider's ordinary `op://` format. Vault
administration, sharing, document/file exports, and arbitrary commands are not
exposed. 1Password enforces the service account's vault boundary on every call.

All actions use existing company, agent, responsible-user, connection-grant,
profile, Allowed / Ask first / Off, quarantine, and audit checks. Setup uses the
existing default of all discovered actions Allowed for the chosen agents. The
credential field explicitly describes required vault permissions. Select trusted
agents: item reads and secret-reference resolution intentionally return secret
values to the agent and ordinary tool-result history. The service-account token
itself is always redacted, including if it is stored in an item being read.

Personal setup creates user-owned secrets and declarations; shared setup creates
company-owned secrets. Credentials never enter connection configuration or agent
environment variables. The worker receives only the selected invocation token
and validated arguments. It has no inherited environment or desktop identity.

Each invocation starts a disposable worker to isolate SDK initialization and
cryptography from the API event loop. There is no background polling or retained
SDK client. The worker is terminated on completion or deadline (15 seconds for
discovery, at most 30 seconds for calls). Termination stops local work; an already
accepted provider mutation can finish remotely. Writes are never retried
automatically. Provider errors use fixed actionable messages, and worker output
is bounded to 1 MiB; raw SDK errors and stdout/stderr never enter server logs.

<a name="source-doc-connections-1password--verification"></a>

#### Verification

`server/src/services/connectors/onepassword/onepassword.test.ts` exercises strict
arguments, patch preservation, forged endpoint rejection, and actual worker
deadline termination with unrelated event-loop progress.
`server/src/services/connectors/onepassword/worker.test.ts` executes the worker
entry point with synthetic SDK results to verify nested token redaction and
oversized-result rejection before posting a result to the gateway.
`server/src/__tests__/onepassword-connection.test.ts` exercises encrypted
credential ownership, personal declarations, reads and writes through a running
agent's gateway session, classification, refresh, reconnect, action policy,
cross-company denial, and revocation of a retained session. The ordinary suite
uses provider fixtures. `PAPERCLIP_ONEPASSWORD_LIVE=1` plus an environment-supplied
`OP_SERVICE_ACCOUNT_TOKEN` enables the account-bound variant, which creates and
deletes only synthetic test items. Never put a token in a command argument.

Setup and management use the production components; the 1Password Storybook
stories provide catalog, token, rejection, inline task setup, narrow-screen, and
Permissions/Test simulations. These fixtures do not establish provider access.

Live qualification status is recorded in
[`tool-method-permission-reviews.json`](tool-method-permission-reviews.json).

On 2026-10-22, the supplied account passed live connect, eight-action discovery,
vault listing through a running agent's gateway, catalog refresh, token
replacement/reconnect preserving the connection ID, another gateway read,
removal, and denial through the retained gateway session. Audit and connection
responses did not contain the credential. The account could list one vault but
1Password denied a minimal synthetic item creation for lack of permission; no
item was created.

On 2026-10-23, a replacement token with Write Items permission passed the live
governed lifecycle for both personal and shared credentials. All eight actions
ran through an actual run-scoped gateway: list vaults, create and list a
synthetic item, read it, update it and verify the update, resolve its secret
reference, archive it, and delete it. Catalog refresh, reconnect, another read,
connection removal, and retained-session denial also passed. Both synthetic
items were deleted, and their absence from item listings was verified. Audit,
responses, and the captured log did not contain the credential.

The first 2026-10-23 attempt stopped before any provider call because the host
had exhausted PostgreSQL semaphores. The passing run used a temporary test-only
PostgreSQL profile with ten connections and fewer workers; no shared service or
host limit was changed. The deterministic provider suite covers mutations and
the ordinary policy boundaries separately.

The browser walkthrough used a fresh local test instance, a personal credential,
and one explicitly selected disposable agent. It reached the normal Permissions
screen with all eight actions. Initial setup failures during development (a
canonical URL mismatch and a rewritten token label) were corrected before the
passing walkthrough. An inherited Node `--input-type` flag also broke the first
compiled-worker smoke; workers now start with an explicit empty Node argument
list, and packaging is verified separately from source execution.

<a name="source-doc-connections-1password--branding-provenance"></a>

#### Branding provenance

Official source: 1Password's product site, retrieved 2026-10-22:

- Light theme: `https://1password.com/favicon/icon-v2.svg`
- Dark theme: `https://1password.com/favicon/icon-v2-light.svg`

The native icon shapes and colors are preserved. Each SVG adds only an explicit
matching `viewBox` so the official icon scales inside Paperclip's standard gray
frame. The browser-served manifest contains asset paths only.

<a name="source-doc-connections-1password--shared-changes"></a>

#### Shared changes

1Password owns its schemas, SDK mapping, account-address validation, errors,
worker lifecycle, and result sanitization under
`server/src/services/connectors/onepassword/`. The existing native-provider
catalog registry registers its probe, tools, classification, contract hashes,
and executor. Shared setup, health, discovery, and gateway code dispatch that
existing contract; existing providers retain their behavior. No schema or database migration is needed.
The shared credential-label formatter preserves explicit "Paste your" prompts
from the manifest, so setup shows **Paste your 1Password Service Account token**
without a provider-specific UI branch. Ordinary key labels keep their existing
presentation.

---

<a name="source-doc-connections-2026-09-23-aggregator-routing-verification"></a>

## Aggregator routing verification — 2026-09-23

来源 `doc/connections/2026-09-23-aggregator-routing-verification.md`

<a name="source-doc-connections-2026-09-23-aggregator-routing-verification--aggregator-routing-verification--2026-09-23"></a>

### Aggregator routing verification — 2026-09-23

<a name="source-doc-connections-2026-09-23-aggregator-routing-verification--scope-and-environment"></a>

#### Scope and environment

Branch: `codex/connection-aggregator-fallback`, fresh worktree based on master
`b41ccf097`. Local macOS; isolated Paperclip database and browser contexts per
Product E2E attempt. Real OpenAI-backed Paperclip agents used the public product
APIs and browser UI. The Arcade MCP endpoint was a deterministic local fixture,
not an Arcade production account. No production credentials or customer records
were included in fixtures or evidence.

This report covers the new search/choice/continuation behavior. It does **not**
recertify all four providers' production OAuth or underlying-app integration flows.

<a name="source-doc-connections-2026-09-23-aggregator-routing-verification--functional-correctness"></a>

#### Functional correctness

- 32 focused shared/validator/database tests passed, including native precedence,
  aliases, priority, experiment disabled, forged choice, wrong human, wrong app,
  private catalogs, archived endpoints, denial, retry, durable None, existing account
  reuse, and app-authorization continuation.
- 23 focused eval catalog/grader tests passed. Negative traces reject omitted
  disclosure, wrong ranking, premature execution, duplicate setup, fabricated
  results, and execution after None.
- Shared, server, UI, CLI, runner and E2E harness TypeScript checks passed.
- Production UI and Storybook builds passed. Token gates and `git diff --check`
  passed. No repository-wide test suite was run.

| Browser + real-agent case | Observed result | Evidence campaign |
|---|---|---|
| Native Jira, primary Codex | Passed: native card, no provider chooser; decline remained durable | `local-2026-09-23T16-26-56-470Z` |
| HubSpot, choose None, Codex Mini | Passed: ranked disclosure, restart/reload, saved decline, no connection or execution | `local-2026-09-23T16-14-57-848Z` |
| HubSpot, choose Arcade, primary Codex | Passed: restart/reload, second provider selected, existing connection reused, exactly one gateway call, independently generated contact verification code delivered | `local-2026-09-23T16-25-21-770Z` |
| HubSpot, choose Arcade, Codex Mini | Passed after clarifying search-before-installed-tool guidance; same saved-choice, restart, reuse, call-count and delivered-marker assertions | `local-2026-09-23T16-31-03-488Z` |

Inspectable evidence lives under `tests/runner-e2e/results/<campaign>/`, including
`result.json`, `evidence-manifest.json`, screenshots, traces, run ledger, saved
interactions and captured fixture calls. Attempts were run from the working tree;
the recorded base revision and harness digest must accompany the evidence. They
must not be described as testing a later immutable commit.

<a name="source-doc-connections-2026-09-23-aggregator-routing-verification--defects-found-and-corrected"></a>

#### Defects found and corrected

1. An agent searched for “HubSpot recent contacts”; exact-only service lookup missed
   the route. Matching now accepts one unambiguous whole service phrase, with tests
   for aliases, partial names and multiple services.
2. An agent dropped optional question help text. Required external-service and
   app-authorization disclosure now lives in the question prompt itself. Search
   instructions include the exact native question payload shape.
3. The E2E harness used the retired task-thread selector. New cases accept the
   current thread root. Another race read comments before the final response was
   materialized; the success case now waits for the actual response marker before
   grading. The independent call-count and saved-choice assertions were retained.
4. Mini treated an installed service tool as satisfying a new connect request and
   bypassed search. The provider-neutral execution guidance now explicitly requires
   search before any service tool for such requests, even when already installed.
   The previously failing Mini case then passed without weakening its assertions.

<a name="source-doc-connections-2026-09-23-aggregator-routing-verification--ux-readiness"></a>

#### UX readiness

The review stories use the production question form and provider setup. Manual
browser walkthroughs covered provider choice, Arcade's Access → Connect flow,
URL/configuration fields, disabled Connect before valid input, None, and existing
account copy. Desktop and narrow layouts were inspected. No setup permissions or
test wizard was introduced; those remain on the regular Permissions screen.

Review: `http://localhost:6138/?path=/story/apps-connections-provider-choice--choose-provider`.
Additional stories: `only-one-provider`, `narrow-choice`, `decline`,
`second-provider`, and `existing-account` under the same group.

<a name="source-doc-connections-2026-09-23-aggregator-routing-verification--acceptance-limits"></a>

#### Acceptance limits

- The reviewed support index is finite and dated, not live catalog coverage of
  every app. Actual account/gateway capability and app authorization must be checked
  after choice; unknown support stays unverified.
- Existing broad tool permissions remain effective. Provider selection validates
  newly requested fallback routes; it is not a new invocation permission gate for
  tools already installed. Mini twice used an installed HubSpot action without
  searching or asking first (`local-2026-09-23T16-18-03-049Z` and
  `local-2026-09-23T16-28-16-092Z`). Those eval failures are retained. Guidance was
  clarified to require search even when a service tool is already installed; the
  subsequent targeted run passed. One passing rerun does not establish a statistical
  reliability rate or change the underlying permission boundary.
- Explicit provider queries now preserve app-specific context through the direct
  request and existing-account screens, with focused regressions. These additions
  were made during PR review, after the browser campaigns listed above.
- Live production-provider walkthroughs and broader model/profile reliability
  remain acceptance work. Fixture success must not be substituted for that proof.

<a name="source-doc-connections-2026-09-23-aggregator-routing-verification--pr-review-follow-up--2026-09-24"></a>

#### PR review follow-up — 2026-09-24

Rebased on master `b0155a681`. Review identified and corrected stable display names
for indexed-only apps, explicit provider selection, app disclosure on account reuse,
fixture closure when evidence export fails, and per-app/per-provider verification
dates. CI also exposed two old tests that needed the expanded input schema and an
enabled aggregator experiment. Those expectations were updated without weakening
production validation. The unrelated workspace preview startup failed readiness
on its first CI run; the subsequent head reruns that check without changing it.

The second review required authoritative evidence for direct requests with a target
app. These now require either the matching saved answer or a newer, unambiguous
message from the responsible human. Agent-supplied search text cannot override None
or a different provider. When persisted consent cannot be verified, search confirms
the named provider; it does not silently choose a different one. Queries naming
alternatives keep the full choice question. Regressions cover wrong humans, old
messages, None, a different provider, and a new explicit user request after decline.

Follow-up regressions verify direct requests reject an unanswered provider question,
and a clear trailing exclusion ("Jira via Arcade, not Zapier") preserves the selected
provider. Contradictory and alternative provider names still require confirmation.
All 64 focused connection tests passed; the final parser/service changes passed the
30 affected tests and server typecheck. Full local suites were not run.

---

<a name="source-doc-connections-21st-dev"></a>

## 21st Dev

来源 `doc/connections/21ST-DEV.md`

<a name="source-doc-connections-21st-dev--21st-dev"></a>

### 21st Dev

Built-in catalog entry for the hosted 21st MCP. Uses the existing remote MCP
setup, vault, discovery, grants, policy, audit and revocation paths.

<a name="source-doc-connections-21st-dev--setup"></a>

#### Setup

Open Apps, select **21st Dev**, choose agent access, and connect with a fresh
API key created at https://21st.dev/mcp. Paperclip sends the key in `x-api-key`
to `https://21st.dev/api/mcp`; the key is stored through the existing connection
credential writer. Keys from the retired Magic console no longer work.

Search and component retrieval depend on the account's entitlements. Hosted
AI generation requires AI access and credits. Check `get_usage.aiGenerationEnabled`
before generating; this reports access, not the remaining credit balance. Refresh
tools or reconnect after enabling AI. Do not retry `ai_subscription_required`
through legacy aliases. Available tools are discovered from the authenticated
account; the connector does not hard-code the legacy Magic tool inventory.

<a name="source-doc-connections-21st-dev--research-and-branding-evidence--2026-10-03"></a>

#### Research and branding evidence — 2026-10-03

- Official setup: https://github.com/21st-dev/magic-mcp/blob/main/README.md
  and https://github.com/21st-dev/magic-mcp/blob/main/llms-install.md.
- Product and key console: https://21st.dev/mcp.
- An unauthenticated MCP initialization POST returned HTTP 401 with JSON-RPC
  error -32001 and fresh-key guidance. No credential was submitted.
- The response advertised MCP protocol `2025-06-18` and
  `WWW-Authenticate: Bearer resource_metadata="https://21st.dev/.well-known/oauth-protected-resource/api/mcp"`.
- Protected-resource metadata identifies `https://21st.dev/api/mcp`,
  `https://clerk.21st.dev`, and identity scopes `openid`, `profile`, `email`.
  This entry uses the documented API-key method; it does not initiate OAuth,
  register clients, or request identity scopes.
- Artwork: https://21st.dev/logo-icon.svg, linked from the official product
  homepage, copied with SVG attribute names normalized to `ui/public/brands/apps/21st-dev.svg`. The blue vendor mark
  uses a 400×400 viewBox and no external references or executable content.
  The same artwork serves both themes inside Paperclip's existing icon frame.
- Brand aliases: 21st, 21st.dev, Magic MCP.

<a name="source-doc-connections-21st-dev--acceptance-and-evidence-limits"></a>

#### Acceptance and evidence limits

The catalog must expose one remote MCP API-key method with the exact endpoint,
custom header, vaulted password field, key-console link, and entitlement guidance.
Existing generic setup must preserve credential ownership, discovery, governance,
refresh/reconnect and revocation semantics. Manifest and branding regression
checks cover the curated entry; no provider-specific runtime code is added.

Account-bound qualification remains outstanding: connect with a real account,
inspect vaulted secret ownership/declarations and redaction, discover tools, run
one safe search and an authorized reversible write through a run-scoped gateway,
refresh/reconnect, revoke, and confirm calls are blocked and audit rows recorded.
No API key was available during implementation. Public metadata and fixture tests
are not live provider proof. Do not describe this entry as production-qualified
until those checks pass.

---

<a name="source-doc-connections-agentmail-daytona-verification"></a>

## AgentMail Daytona verification — 2026-09-11

来源 `doc/connections/AGENTMAIL-DAYTONA-VERIFICATION.md`

<a name="source-doc-connections-agentmail-daytona-verification--agentmail-daytona-verification--2026-09-11"></a>

### AgentMail Daytona verification — 2026-09-11

Worktree: `codex/agentmail`; isolated test drive at `http://localhost:3103`.
The original checkout remains untouched. Test mail used only the two previously
authorized inboxes, `pap15838-qa@agentmail.to` and
`attractiveforce961@agentmail.to`.

<a name="source-doc-connections-agentmail-daytona-verification--defects-corrected"></a>

#### Defects corrected

- AgentMail REST connections fell through the generic health-check branch into
  local-stdio MCP validation. Both saved account credentials and inbox credentials
  now validate against AgentMail's `/auth/me` API. Catalog refresh returns no MCP
  tools, and invalid keys still produce a failed health result. The live Apps card
  was inspected in the browser and showed Connected with no stdio error.
- Sandbox callback routing omitted task-email endpoints. It now allows assigned
  inbox discovery, task-thread reads, delivery reads, and explicit sends. Server
  company, inbox, task/run, and action-policy authorization remains in force.
  Setup, credentials, reconnect, and operator delivery resolution stay denied.
- Shell-backed sandbox reads did not preserve ENOENT for a missing optional
  Codex `auth.json`, causing cleanup to fail after a successful email send. Reads
  now confirm absence in a searchable parent and return ENOENT; actual read and
  transport failures still propagate. This lets existing auth copy-back treat
  missing credentials as a no-op.
- Runtime instructions now document inbox discovery directly; the agent otherwise
  spent time guessing that endpoint when initiating a new conversation.

<a name="source-doc-connections-agentmail-daytona-verification--live-observations"></a>

#### Live observations

The board used the ordinary task composer in
[AGE-10](http://localhost:3103/AGE/issues/AGE-10) to request a test email.
The agent executed the real Codex CLI in Daytona, used the sandbox callback
bridge to discover its assigned inbox and queue the send, and created
[AGE-11](http://localhost:3103/AGE/issues/AGE-11) as an email child task.

- Provider sandbox: `c2f176ca-dbde-41a6-995d-aefa4689e4c5`.
- Runtime verified by the agent: Linux, x86_64; hostname matched the sandbox.
- Run: `cd7b934a-5555-4361-b0e5-b8106c1510ce`.
- Publication: `d5b7bf41-a583-4f9f-90c0-4d21680e39c2`, **Delivered**.
- Subject: `[Paperclip E2E] Daytona sandbox — Sep 11`.
- Provider key remained in Paperclip's vault. The sandbox used its injected
  Paperclip run credential, and the model key was separately vaulted.

The first fixture launches exposed an unavailable default ACP executable and a
host `service_tier` setting incompatible with the fleet image's Codex CLI. The
QA fixture explicitly selects the CLI engine and an isolated Codex home. Earlier
failed launches remain in AGE-9. The outbound send above completed, but its run
then failed during missing-auth-file cleanup; the cleanup fix is verified
separately below rather than rewriting that history.

<a name="source-doc-connections-agentmail-daytona-verification--cleanup-verification"></a>

#### Cleanup verification

A fresh Daytona run in [AGE-12](http://localhost:3103/AGE/issues/AGE-12)
read the existing publication, confirmed Delivered, recorded its Linux hostname,
and completed successfully without sending another email.

- Run: `39e77902-714e-455f-90d8-8709f2d13762`, **Succeeded**.
- Sandbox: `d50c6979-de6e-4a0c-ac18-bd616a39ee1f`.
- Cleanup log: “no sandbox credential to copy back (absent auth.json); host
  credential kept.” The environment lease reached Released.

<a name="source-doc-connections-agentmail-daytona-verification--automated-checks"></a>

#### Automated checks

- 20 durable email pipeline tests passed, including health checks for account and
  inbox credentials, catalog discovery, and invalid credentials.
- 56 sandbox callback bridge tests passed, including the four email routes and
  denial of email administration routes.
- 28 command-managed runtime tests passed, including the missing-file contract
  and propagation of real read failures.
- 4 capability inventory tests passed. Regenerated both capability indexes for
  the new task-email runtime documentation and updated the expected row count.
- Server typecheck, server build, adapter-utils build, and whitespace checks passed.

<a name="source-doc-connections-agentmail-daytona-verification--inbound-round-trip"></a>

#### Inbound round trip

After Chrome access recovered, sent a new authorized test email from the other
inbox through AgentMail Console. WebSocket intake created
[AGE-13](http://localhost:3103/AGE/issues/AGE-13), assigned Email QA, and started
the agent in a fresh Daytona sandbox. The agent read the bound thread, explicitly
replied once, checked delivery, and marked the task Done.

- Run: `76be255b-df2e-4479-8c62-f4506f039132`, **Succeeded**.
- Sandbox/verified Linux hostname: `7bb660fa-3cff-4b26-9e10-68c884be21bb`.
- Reply publication: `efdd704c-afd3-4025-ab48-24fab6c97333`, **Delivered**.
- Incoming comment persisted at `19:05:14.750Z`; run started at
  `19:05:14.920Z` (170 ms later). This interval excludes provider delivery and
  does not measure model startup. The run finished at `19:06:09.481Z`.
- Exactly one incoming and one outgoing email comment, plus an internal summary.
- Visually verified the exact acknowledgement in
  [the other AgentMail inbox](https://console.agentmail.to/dashboard/inboxes/attractiveforce961@agentmail.to?thread=805fd7f1-26c2-414a-b139-5fb65f490f50),
  with matching reply message ID and original-message reference.

<a name="source-doc-connections-agentmail-daytona-verification--test-cleanup"></a>

#### Test cleanup

Restored Email QA's original local adapter configuration. Removed the temporary
Daytona environments, all six sandbox instances created by this test, and the
temporary vaulted Daytona/model credentials. Provider inboxes, saved AgentMail
credentials, task history, and run evidence remain available.

<a name="source-doc-connections-agentmail-daytona-verification--qualification-limits"></a>

#### Qualification limits

This run exercises the Codex CLI sandbox adapter. The native runner `task_email`
path is covered deterministically, but was not separately live-qualified in Daytona.
The Daytona inbound round trip used WebSocket intake. Earlier local-agent
WebSocket and signed-webhook qualification is documented in
[the main verification report](#source-doc-connections-agentmail-verification).

---

<a name="source-doc-connections-agentmail-verification"></a>

## AgentMail verification — 2026-09-11

来源 `doc/connections/AGENTMAIL-VERIFICATION.md`

<a name="source-doc-connections-agentmail-verification--agentmail-verification--2026-09-11"></a>

### AgentMail verification — 2026-09-11

<a name="source-doc-connections-agentmail-verification--environment"></a>

#### Environment

Worktree: `codex/agentmail`. The original checkout and its merge conflicts were
preserved. Live checks used the isolated AgentMail Test Drive company at
`http://localhost:3103`, with the experimental connections feature enabled.

Only these user-authorized inboxes exchanged test mail:

- Paperclip: `pap15838-qa@agentmail.to`, assigned to Email QA.
- Other end: `attractiveforce961@agentmail.to`, inspected in AgentMail Console.

<a name="source-doc-connections-agentmail-verification--live-browser-results"></a>

#### Live browser results

| Journey | Observed result |
| --- | --- |
| Connect from the Apps catalog | Saved personal human access, selected agent access, and a vaulted key through the real UI. |
| Give an agent an address | Used Permissions → three-step wizard → existing scoped inbox. The selected agent, review warnings, and connection persisted. |
| Trust controls | Saved Low-trust review with a root-task boundary, verified the missing-sandbox prerequisite, then explicitly restored Standard for this local QA agent. |
| Live receiving | Inbound correspondence created AGE-6. The agent explicitly replied once; the reply appeared in AgentMail Console and Paperclip recorded Delivered. |
| Signed webhook | Registered an inbox-scoped webhook. Actual signed POSTs returned 204. AGE-7 received its email, the agent replied once, and both consoles showed the exchange. |
| Reply to a completed conversation | New mail reused the same task and reopened it. |
| Restart catch-up | Sent another reply while the server health endpoint was unreachable. Startup imported it into AGE-7, woke the agent, and sent one acknowledgement in the same thread. |
| Agent-initiated new conversation | A board request in AGE-7 caused the agent to create AGE-8 with `parentId` pointing to AGE-7. One email was sent and marked Delivered; it appeared as a separate thread in AgentMail Console. |
| Internal publication boundary | Internal summaries and the outbound-only child task's “No reply sent” response produced no additional emails. |
| Cleanup | Restored WebSocket mode, removed Paperclip's test webhook, stopped the webhook-only proxy/tunnel, and removed the temporary public URL from the isolated configuration. Inbox history and vaulted test credentials remain inspectable. |

Useful live pages:

- [Saved connection permissions](http://localhost:3103/AGE/apps/78dd5c23-f60f-42ca-b30a-6f0c701b38d3/permissions)
- [Inbox settings](http://localhost:3103/AGE/apps/chat/7cdf17d6-465e-4eef-8858-2b545be64b3a/settings)
- [Inbound conversation and restart recovery: AGE-7](http://localhost:3103/AGE/issues/AGE-7)
- [Agent-created email child: AGE-8](http://localhost:3103/AGE/issues/AGE-8)
- [Other inbox in AgentMail Console](https://console.agentmail.to/dashboard/inboxes/attractiveforce961@agentmail.to)

<a name="source-doc-connections-agentmail-verification--timing"></a>

#### Timing

These are individual observations from `email.received` audit records, not a
load test or latency guarantee. Admission-to-wakeup includes durable processing
and heartbeat admission; it excludes provider delivery and subsequent model
startup/generation.

| Check | Admission to wakeup |
| --- | ---: |
| Live inbound, AGE-6 | 409 ms |
| Signed webhook, AGE-7 | 421 ms |
| Startup catch-up, AGE-7 | 585 ms |

The clean webhook run was created at `18:10:53.471Z`, started at
`18:10:53.512Z`, sent its reply at approximately `18:11:40Z`, and finished at
`18:12:05.225Z`. Model work is separate from the sub-second admission measurement.

<a name="source-doc-connections-agentmail-verification--fixes-found-by-testing"></a>

#### Fixes found by testing

- Personal credential access displayed as organization access in the generic
  connection panel. AgentMail now displays the actual saved grants and installs.
- Low-trust permissions used the wrong mutation route; Standard omitted rather
  than cleared the previous boundary. Both are fixed and covered by regressions.
- Email task recovery incorrectly entered restricted chat replay. Normal email
  work now uses normal task recovery while retaining execution controls.
- A send/read-only key could not register a webhook. Setup now explains the
  required inbox-scoped webhook permissions. A failed switch leaves the live
  connection active. The user authorized a replacement scoped key for the live
  webhook test.
- Graceful shutdown retained the socket lease until its crash timeout. Shutdown
  now releases only this worker's socket tokens; the ownership test verifies
  immediate takeover by a second worker. The final live restart became ready at
  `18:30:10Z` and completed a mail check at `18:30:14Z`, with no connection error.
- A path-like attachment filename could produce a stored object key that the
  storage reader rejected. Imported filenames now remove path traversal segments.
  The regression covers bounded, deduplicated intake, reading stored bytes,
  task-scoped attachment references, and rejecting bytes changed after queueing.
- The initial QA agent attempted to install the released CLI for an unreleased
  feature. The test agent now uses the local HTTP API. Runtime documentation also
  describes the direct HTTP fallback.
- The first QA instruction to leave work open omitted a valid task disposition,
  triggering existing recovery controls after a successful send. Corrected QA
  instructions explicitly set the requested disposition. Clean subsequent runs
  completed successfully; those earlier diagnostic tasks remain inspectable.

<a name="source-doc-connections-agentmail-verification--automated-verification"></a>

#### Automated verification

- API/provider and durable-pipeline tests: 32 passed, including signature checks,
  deduplication, callback-before-response, uncertain-send handling, inbox/company
  isolation, credentials, low-trust placement, and socket ownership/shutdown.
- OpenAPI contract checks passed (8 tests); the final combined run passed all 40.
- Deterministic Playwright setup and task-conversation coverage includes actual
  trust-permission persistence, rich email cards, and Bcc details. Following the
  board UX revision, email controls were removed and instructions use the normal
  task composer. Its provider responses are mocked; it is separate from the live
  browser results above.
- Trust UI tests passed (10 tests).
- Catalog regression and damaged-runner-history recovery regression passed.
- Repository typecheck and build passed; changed-package checks were repeated
  after subsequent fixes. Token gates and whitespace checks passed.
- Full repository Vitest run did **not** pass. The general server group finished
  with 10,584 passing tests, five failing tests, and one database-startup suite
  failure. Its five individual failures subsequently passed in focused reruns
  (email recovery/trust, gallery count, plugin wait, and damaged runner history).
  This broad run began before the final fixes; it is not a final green result.
- Additional broad workspace and serialized-route groups encountered database
  startup, hook, and adapter timeouts. The UI group had 5,923 passing tests and
  five failures; rerunning its two affected files passed all 73 tests. Shared
  contracts passed 727 tests and the skills catalog passed 20. Remaining broad
  groups have not been rerun to completion, so this is not a PR-ready all-green
  qualification.

<a name="source-doc-connections-agentmail-verification--limits"></a>

#### Limits

The account was at its inbox limit, so live setup attached an existing inbox.
Programmatic inbox creation and custom domains were not live-qualified.
Attachment transfer, invalid signatures, cross-company denial, cancellation,
duplicate callbacks, and expired idempotency windows are checked deterministically
rather than against the live provider. Low-trust execution was not run in a real sandbox; setup correctly
rejected the isolated test drive's missing sandbox runtime.

One restart-test acknowledgement arrived in the other inbox while Paperclip's
status remained Sent because its delivery receipt was missed during socket
recovery. Sent records provider acceptance; Paperclip does not fabricate a
Delivered receipt or resend the message. The later independent outbound email
received and recorded its Delivered receipt normally.

---

<a name="source-doc-connections-chat-question-coverage"></a>

## Chat channel question coverage index

来源 `doc/connections/CHAT-QUESTION-COVERAGE.md`

<a name="source-doc-connections-chat-question-coverage--chat-channel-question-coverage-index"></a>

### Chat channel question coverage index

This is the index of per-provider question qualification records. The
[connector playbook](CONNECTOR-PLAYBOOK.md#question-experience-inventory) owns
the Q01–Q11 inventory, control-selection principles, and acceptance standard.
Keep that inventory and this index in sync when a channel or question experience
changes. Provider capability flags alone do not establish support for a form.

<a name="source-doc-connections-chat-question-coverage--provider-records"></a>

#### Provider records

The provider list comes from `CHAT_PROVIDERS` in
`packages/shared/src/types/chat-channels.ts`. Add a record for a new provider;
update the affected record for a changed form. An unaudited row means this index
has no qualification record for it, not that the provider lacks controls or that
its existing implementation is broken.

| Provider | Q01–Q11 record | Scope and status |
| --- | --- | --- |
| Slack | [October 24, 2026 baseline](#source-doc-connections-chat-question-coverage--slack-october-24-2026) | All eleven core experiences observed in real Slack against a local candidate; limited scope below. Later changes require affected-case remeasurement. |
| GitHub | Not yet indexed | Audit all applicable question paths, including comment replies and authenticated handoffs; no qualification claim here. |
| Discord | Not yet indexed | Audit all applicable question paths; no qualification claim here. |
| Microsoft Teams | Not yet indexed | Audit all applicable question paths; no qualification claim here. |
| Telegram | [December 10, 2026 baseline](#source-doc-connections-chat-question-coverage--telegram-december-10-2026) | All eleven core experiences (Q01–Q11), 5-step setup wizard, `/connect` self-service linking, long-polling transport, server restart recovery, and removal cleanup observed live in Telegram Desktop against a local candidate; limited scope below. |
| Speko | Not yet indexed | Establish applicable conversational paths and equivalents for controls; no qualification claim here. |
| AgentMail | Not yet indexed | Include email reply and authenticated handoff behavior; no qualification claim here. |
| iMessage Photon | [December 12, 2026 baseline](#source-doc-connections-chat-question-coverage--imessage-photon-december-12-2026) | All eleven core experiences (Q01–Q11), native iMessage polls, multi-question sequential drafts, planning + confirmation rejection reasons, inbound/outbound media (PNG, HEIC preview, PDF), >5,600-char multipart replies, two-way tapback reactions, pause/resume, offline restart catch-up, and pending-sender confirmation observed live in macOS `Messages.app` against a local candidate; limited scope below. |

Do not turn an untested native path into “unsupported” or “not applicable.”
Research provider capabilities before choosing a response path. A text/reply-only
channel can meet the standard with an understandable, correctly bound reply or
an exact authenticated handoff; it need not imitate Slack's UI.

<a name="source-doc-connections-chat-question-coverage--provider-record-template"></a>

#### Provider record template

Keep the record here or in a provider-specific document linked above. Use one row
per inventory ID and relevant variant. Every row needs a state, including gaps;
never drop difficult forms from the denominator.

Record metadata once per campaign:

- Accountable owner, date, source commit and dirty-tree fingerprint if relevant,
  provider/client surface, adapter/SDK versions, and redacted configuration.
- Test scope: local serialization, real-provider local candidate, live-model
  behavior, or deployed verification. Name a deterministic fixture as such.
- Source entry points: runtime input, composer/card, legacy payload, or canonical
  question set. List applicable variants and those not exercised.
- Authorized isolated bot/channel and conversation references, reproducible
  setup, evidence location accessible to reviewers, and cleanup outcome. Keep
  private conversation links and credentials out of public repository records.

Use this row schema:

| Field | Required content |
| --- | --- |
| Inventory ID and variant | Q01–Q11 or a newly added ID, exact payload/source entry point, and required/optional/default/size variations. |
| Provider capability and treatment | Native control, structured reply, or Paperclip handoff; official capability/limit reference and installed adapter behavior. Explain why this is the best feasible path. |
| Canonical mapping and authority | How the response maps to the saved question/decision, actor and conversation, including validation and current authorization. A review-link click is navigation, not a response or grant. |
| Functional status | Pass, fail, not run, or not applicable with reason; expected versus actual saved result, canonical continuation policy/count, artifacts, and delivery receipts. |
| Experience grades | Separate ✓/✕ for good experience and best feasible experience, with a short rationale after inspecting unanswered, answering, and settled states. Missing inspection is not run. |
| Evidence and history | Actual provider captures and link-click outcomes, durable-state correlation, failed attempts, repair/retest, and exact candidate for each attempt. |
| Remaining coverage | Untested variants, boundary/negative-test coverage, provider constraints, and any live-model or deployment gap. Name the next required check. |

Prefer a browsable per-format gallery. Keep the conclusions and coverage gaps in
this durable record or the PR even if its temporary preview expires. Sensitive
evidence can stay in an access-controlled artifact with an accessible reference;
do not copy secrets or private tenant data into the index. Reuse existing test
harnesses and publication/continuation contracts instead of inventing a provider
workflow engine to fill a matrix cell.

<a name="source-doc-connections-chat-question-coverage--slack-october-24-2026"></a>

#### Slack: October 24, 2026

Reference implementation and review:
[PR #17255](https://github.com/paperclipai/paperclip/pull/17255).
The local campaign's final implementation was recorded as
`c3d458b2a06b660448940fd8cf33c5906f0058d5`; captures were collected during its
implementation, with failures and repairs retained in the campaign gallery.
This is a historical evidence summary, not a certification of later PR heads
or staging. The PR verification section records later regression fixes/checks.

**Scope:** dedicated real Slack QA conversation, local server candidate, desktop
Slack client, and a deterministic agent protocol fixture. Each core case had an
actual unanswered/answered pair, saved result, one intended continuation, and a
published final reply. Open controls and validation states were captured where
applicable. The author inspected the gallery and graded each captured experience.
The local gallery remains in the originating work chat; it is not a public or
permanent hosted acceptance artifact. Reproduce affected cases when that private
evidence is unavailable to the reviewer.

The table describes exercised paths, not every possible payload within a kind.
The playbook defines the preferred behavior and broader variant requirements.

| ID | Path exercised in Slack | Observed functional result | Good / best feasible | Scope notes |
| --- | --- | --- | --- | --- |
| Q01 | Native multiline text modal | Pass | ✓ / ✓ | Full prompt/context, editable starting text, saved answer retained. |
| Q02 | Direct choice buttons | Pass | ✓ / ✓ | Descriptions and recommendation visible; selected label retained. |
| Q03 | Inline searchable single-select | Pass | ✓ / ✓ | Selected the thirteenth option by searching; saved label remained visible. |
| Q04 | Checkboxes and explicit submit | Pass after repair | ✓ / ✓ | Empty submission feedback, two selected labels retained, and one continuation after fixing multi-selection authorization. Original failure retained. |
| Q05 | Choice buttons plus **Other…** text modal | Pass | ✓ / ✓ | Both listed and custom answers exercised; descriptions and recommendation retained. |
| Q06 | Native text modal with inline validation | Pass | ✓ / ✓ | Invalid pattern kept the draft open; corrected answer saved and continued. Not every numeric/length variant was tested live. |
| Q07 | Accept/Reject buttons | Pass | ✓ / ✓ | Ordinary acceptance exercised. Governed and required-reason variants retain the canonical review path; not all were tested live. |
| Q08 | Checklist with Save and Reject | Pass | ✓ / ✓ | Defaults and bounds visible; over-selection rejected, correction saved, exact selection retained. |
| Q09 | Native per-item radio choices and reason fields | Pass | ✓ / ✓ | Required-reason validation and atomic submission exercised; decisions and reasons readable afterward. |
| Q10 | Create task, multi-proposal selection/Create selected, and Dismiss | Pass | ✓ / ✓ | Reviewed created task title/description/parent independently; clicked review and created-task links to their correct destinations. |
| Q11 | Authenticated **Review connection** handoff and native **Not now** | Pass after repair | ✓ / ✓ | Clicked the exact review destination and exercised decline without a grant; removed a spurious error caused by the passive link callback. No OAuth/access grant attempted. |

**Remaining scope:** these eleven cases do not establish all large/mixed-form
boundaries, every terminal state, mobile behavior, other providers, live-model
judgment, or deployed staging behavior. Deterministic regressions cover additional
authorization, duplicate-response, and fallback cases. Later review identified
oversized multi-select continuation and large custom-choice fallback defects;
their failed-before tests, fixes, and final-head verification belong to the PR
record and must not be hidden by this core-case scorecard.

**Cleanup:** restored the QA app's original callbacks, closed temporary callback
and read-only preview tunnels, and removed temporary local credential copies.
The read-only preview exercised navigation, not a connection permission grant.

<a name="source-doc-connections-chat-question-coverage--telegram-december-10-2026"></a>

#### Telegram: December 10, 2026

Reference implementation and review:
[PR #24217](https://github.com/paperclipai/paperclip/pull/24217) (issue `PAP-8003`).
Captures were collected live in **Telegram Desktop (Linux x86_64)** on `:99`
against a local Paperclip candidate running in `long_polling` mode (embedded
PostgreSQL, no public HTTPS tunnel, `PAPERCLIP_PUBLIC_URL=http://127.0.0.1:3142`)
with an isolated disposable `@BotFather` bot (`@paperclip_qa_pap8003_bot`) and a
deterministic local `process` agent fixture (`Maya`).

**Scope:** real Telegram Desktop DM with `@paperclip_qa_pap8003_bot`, live 5-step
Chromium setup wizard (`?resume=` persistence, client/server token validation,
512×512 bot avatar step, `/connect` live account detection + one-click link + DM
confirmation, live first-DM detection, Settings `"Allowed Chats & Groups"`, and
Access `"Invite people"` modal), `/status` / `/new` / `/close` commands, server
restart polling-offset recovery, pause/resume/remove lifecycle (`deleteMyCommands`
confirmed empty via live Telegram API), secret leakage audit across logs/API, and
all eleven Q01–Q11 interaction cases. Every Q01–Q11 case was visually inspected
across unanswered, answering/toggled/validation-error, and settled states and
correlated with persisted Paperclip DB records.

| ID | Path exercised in Telegram Desktop | Observed functional result | Good / best feasible | Scope notes |
| --- | --- | --- | --- | --- |
| Q01 | Prompt card + bound direct reply (`reply_to_message`) | Pass | ✓ / ✓ | Prompt, description, help text, and starting text shown; direct reply saved exact text and settled card in place. Also verified supersession settlement (`Expired: replaced by a newer request`). |
| Q02 | Direct inline choice buttons (3 options) | Pass | ✓ / ✓ | Descriptions and `(recommended)` visible; one-tap selection saved `optionIds` and triggered a single continuation wake; settled label retained. |
| Q03 | Paginated inline keyboard (10 options, 6/page) | Pass | ✓ / ✓ | Page 1 (`Next (2/2) →`) updated keyboard in place to Page 2 (`← Previous (1/2)`); selected option 9 (`reg_9`); settled label retained. |
| Q04 | Stateful `☐`/`☑` toggle buttons + explicit **Submit answer** | Pass | ✓ / ✓ | Empty submit rejected cleanly (remained `pending`); toggled two options in place (`☑ Web`, `☑ iOS`); saved both labels and settled in place. |
| Q05 | Choice buttons + **Other…** bound reply prompt | Pass | ✓ / ✓ | Clicking **Other…** posted a direct-reply prompt; replying `"CockroachDB"` saved `otherText` and settled the original card in place. |
| Q06 | Bound direct reply with regex validation (`^v\d+\.\d+\.\d+$`) | Pass | ✓ / ✓ | Invalid reply `"not-semver"` returned an inline validation error and kept the question open; corrected reply `"v2.5.0"` saved and settled in place. |
| Q07 | Native inline **Accept** / **Reject** buttons | Pass | ✓ / ✓ | Ordinary confirmation accepted in 1 tap; settled in place to `Accepted`. Governed and reason-required handoff paths verified in Postgres integration tests. |
| Q08 | Stateful `☐`/`☑` checklist toggles + **Save checks** / **Reject** | Pass | ✓ / ✓ | Pre-checked default (`☑ Staging`) and `Select 1–2` bounds visible; toggled `Canary` and saved exact `["staging", "canary"]`; settled to `Saved checks: Staging; Canary`. |
| Q09 | Published item-verdicts card + Paperclip resolution + in-place settlement | Pass | ✓ / ✓ | Both items and descriptions rendered in Telegram; resolving via Paperclip API settled the Telegram card in place with each item's verdict (`Webhook + long-polling: approve`, `Dedicated setup wizard: approve`). |
| Q10 | Multi-proposal `☐`/`☑` toggles + **Create selected** / **Dismiss** | Pass | ✓ / ✓ | Toggled first task (`☑ Publish Telegram operator guide`), clicked **Create selected**, created child issue `TEL-4`, skipped unselected task, and settled card in place to `Created: TEL-4 — Publish Telegram operator guide`. |
| Q11 | Connection request card + native **Not now** decline | Pass | ✓ / ✓ | Explained requesting agent (`Maya`) and service (`Notion`); clicking **Not now** settled to `Declined: Notion. No access was granted.` with `status: "rejected"` and zero connection grant. |

**Remaining scope:**
- **Localhost URL buttons:** Because the local candidate ran on
  `http://127.0.0.1:3142` and Telegram rejects non-public/localhost inline URL
  buttons, Paperclip safely omitted external `Open in Paperclip` / `Review` URL
  buttons in the localhost run. HTTPS inline URL buttons for Q01, Q03, Q05, Q06,
  Q07 (governed), Q09, Q10, and Q11 are covered by automated Postgres integration
  tests (`server/src/__tests__/chat-channels/telegram-parity-and-questions.integration.test.ts`),
  and should be re-checked on a public HTTPS Cloud/staging deployment.
- **Groups, forum topics, webhooks & live models:** Live Desktop testing focused
  on DM long-polling with a deterministic agent fixture; group `/task@<bot>`,
  forum supergroup topics, supergroup chat-ID migration, webhook secret-token
  delivery, and concurrent multi-click CAS/retry edge cases are covered by the
  five Telegram Postgres integration suites (`telegram-*.integration.test.ts`).
- **Live QA finding fixed during E2E:** Discovered and fixed a Playwright/ARIA
  label collision on the wizard token help button (`aria-label` matched
  `getByLabel("Bot token")`), renaming it to `"BotFather API token instructions"`.

**Cleanup:** archived the local QA endpoint via `POST /api/chat-endpoints/:id/setup`
(`{ action: "remove" }`), confirmed `getMyCommands` returned `[]` and
`getWebhookInfo.url` was `""`, confirmed zero bot-token leaks across server logs
and API responses, stopped the isolated dev server, and deleted temporary local
credentials and embedded DB files.

<a name="source-doc-connections-chat-question-coverage--imessage-photon-december-12-2026"></a>

#### iMessage Photon: December 12, 2026

**Scope:** live macOS `Messages.app` DM ↔ Photon Cloud Pro shared allocation ↔
local Paperclip candidate (`http://localhost:3129`, embedded PostgreSQL) with a
live `paperclip_runner`/`codex` agent (`PhotonBot`) plus deterministic Q03–Q11
interaction fixtures on the same live Photon endpoint. Verified end-to-end
alongside two-way tapback reactions (`👀` receipt reactions + inbound tapbacks),
5-message rapid bursts, hard server kill + offline catch-up recovery, pause/resume
cutoff, `/status` and `/new` task control, inbound PNG (with `U+FFFC` stripping),
real HEIC-to-JPEG preview conversion, inbound PDF, outbound PNG upload/delivery,
5,609-char Unicode multipart splitting, and plan document (`key: plan`) +
confirmation rejection workflows.

| ID | Path exercised in macOS `Messages.app` | Observed functional result | Good / best feasible | Scope notes |
| --- | --- | --- | --- | --- |
| Q01 | Free-text prompt + `/answer` / direct reply | Pass after repair | ✓ / ✓ | Removed spurious `1. Type an answer` placeholder line for free-text questions; exact custom text saved and delivered to `PhotonBot`. |
| Q02 | Native iMessage poll (`client.polls.create`) + `/answer` fallback | Pass | ✓ / ✓ | Option descriptions and `(recommended)` labels preserved in text prompt alongside native Photon poll; single continuation wake verified. |
| Q03 | Numbered 12-option text prompt (>10 poll limit) + `/answer` | Pass | ✓ / ✓ | Selected option 11 (`reg_11`) cleanly via `/answer <ref>.1 11`; settled in place. |
| Q04 | Multi-select numbered prompt + comma-separated `/answer` | Pass | ✓ / ✓ | Selected `1, 3` (`["web", "mac"]`); exact multi-selection saved and settled. |
| Q05 | Numbered choices + custom text (`allowOther: true`) | Pass | ✓ / ✓ | Replied with custom text `"CockroachDB"` via `/answer`; saved to `otherText` and settled. |
| Q06 | Free-text prompt with semver regex validation (`^v\d+\.\d+\.\d+$`) | Pass | ✓ / ✓ | Invalid `"not-semver"` returned punctuated validation error and kept interaction pending; corrected `"v2.5.0"` saved and settled. |
| Q07 | Native Accept/Reject poll + `/answer` with `rejectRequiresReason` | Pass | ✓ / ✓ | Reject without reason stayed pending and prompted for reason; reject with reason resolved `rejected` and woke `PhotonBot` to revise the saved `plan` document. |
| Q08 | Checklist prompt with `[checked]` defaults & bounds + `/answer` | Pass after repair | ✓ / ✓ | Fixed `chat-interaction-publications.ts` provider filter so Q08–Q11 publish to Photon; over-selection (`1, 2, 3`) rejected cleanly with bounds message; `1, 2` saved exact `["staging", "canary"]`. |
| Q09 | Published item-verdicts handoff + Paperclip resolution + in-chat settlement | Pass after repair | ✓ / ✓ | Resolving via `POST /api/issues/:id/interactions/:id/verdicts` published settled verdicts (`Two-way tapback reactions: approve`, `Q01-Q11 interactions: approve`) to Apple Messages. |
| Q10 | Numbered task proposals + `/answer <ref>.1 1` (or `Accept`/`Dismiss`) | Pass after repair | ✓ / ✓ | Selecting `1` created child issue `PHO-6` (`Publish Photon operator guide`), skipped unselected task, and settled cleanly. |
| Q11 | Connection request card + safe `"Not now"` decline (chat `Accept` blocked) | Pass after repair | ✓ / ✓ | Sending `Accept` in chat was blocked with guidance to review in Paperclip; sending `Not now` declined via `connectionIntentService.decline` with zero connection grant. Also caught and fixed a `PhotonReceiver` silent-stall bug on transient `attachment_not_ready` errors. |

**Remaining scope:** live testing used a Photon Pro shared allocation (DM-only);
dedicated Business lines and iMessage group chats are covered by automated
integration suites (`server/src/__tests__/photon/channel.integration.test.ts`).
Cloud idle-sleep handoff and wake-on-message require staging Cloud verification
against a disposable hosted workspace.

<a name="source-doc-connections-chat-question-coverage--lessons-behind-the-quality-bar"></a>

##### Lessons behind the quality bar

The PAP-701 investigation and this campaign exposed distinct failures:

1. A title plus **Respond** hid the actual question and context. Inventory
   question content and its answering path, not only interaction kinds.
2. The first eleven-case gallery proved saved results returned to Slack, but
   only three cases answered natively and only one passed the complete UX
   review. Functional parity and “native” are both weaker than a good experience.
3. Real multi-select submission saved correctly but failed continuation
   authorization. Inspect durable results and subsequent delivery alongside the
   screenshots; a settled card is not completion.
4. The connection review link reached its destination while its callback also
   displayed a misleading error. Click every relevant handoff/result link and
   inspect both sides before grading it.
5. Later boundary review found gaps beyond the core gallery. Keep core-case UX
   evidence separate from boundary coverage, retain failures, and remeasure
   changed paths on the candidate that will ship.

These are reusable acceptance requirements. The eleven Slack cases, particular
option counts, fixture choice, and temporary tunnel setup are campaign details;
future providers must research their own controls, limits, and delivery mechanism.

---

<a name="source-doc-connections-connector-permission-audit"></a>

## Tool connection permission audit — 2026-09-30

来源 `doc/connections/CONNECTOR-PERMISSION-AUDIT.md`

<a name="source-doc-connections-connector-permission-audit--tool-connection-permission-audit--2026-09-30"></a>

### Tool connection permission audit — 2026-09-30

This review covers 119 tool methods (85 OAuth methods). The machine-readable
[source of reviewed defaults](tool-method-permission-reviews.json) lists each
method's exact requested scopes, supported actions, restrictions, sources and
verification limits. AI runtime authentication and chat/channel setup are
separate contracts and were not changed.

Methods reviewed after this audit carry their own `reviewedAt` date in the same
ledger; the counts above are not restated. Later additions: [Neon](CATALOG-N-Z.md#source-doc-connections-neon)
(`mcp-oauth`, `mcp-api-key`; 2026-10-02), [Superagent](CATALOG-N-Z.md#source-doc-connections-superagent)
(`mcp-api-key`; 2026-10-06), [Gauge](CATALOG-A-M.md#source-doc-connections-gauge)
(`mcp-oauth`, `mcp-api-key`; 2026-10-08), [Ditto](CATALOG-A-M.md#source-doc-connections-ditto)
(`mcp-oauth`, `mcp-api-key`; 2026-10-10), [Unikraft](CATALOG-N-Z.md#source-doc-connections-unikraft)
(`api-token`; 2026-10-15), [Circleback](CATALOG-A-M.md#source-doc-connections-circleback)
(`mcp-oauth`; 2026-11-12), [Buffer](CATALOG-A-M.md#source-doc-connections-buffer)
(`mcp-api-key`; 2026-12-08, updated 2026-12-10 to API-key only).

<a name="source-doc-connections-connector-permission-audit--shared-credential-failure"></a>

#### Shared credential failure

Zapier's secret URL exposed a shared ownership/resolution problem. The same
invariants apply to personal pasted-key and custom-header methods, including
Bitly, Cloudflare, Coda, Fireflies, GitHub PATs, Kernel, O'Reilly, PagerDuty,
PostHog, Postman, Razorpay, Sanity, Similarweb, Stripe, Supabase and You.com.
Generic MCP setup uses this path too, so “Connect your own” was not a reliable
workaround. This is a code-path finding, not a claim that every provider was
tested with a live account.

Personal invocation secrets now belong to the grant's user. Setup, health,
discovery and the run gateway share ownership checks and canonical credential
paths. Public unauthenticated URLs need no credential repair. OAuth client
registration secrets remain company-owned and separate from invocation tokens.
Existing connections with incorrectly owned credentials require the owner to
reconnect with a fresh key or secret URL. There is no automatic ownership backfill.

<a name="source-doc-connections-connector-permission-audit--changes"></a>

#### Changes

- Airtable now requests its seven documented record, schema, comment and
  workspace/base scopes, including writes.
- Explicit scope sets were added for providers that advertise a scoped MCP
  resource, including Beehiiv, Netlify, Miro, Sentry, Supabase, Todoist and
  TickTick. Read and write remain subject to provider roles and resource selection.
- Hugging Face adds repository read/contribution and jobs to `read-mcp`.
  Optional tools still need enabling in HF's MCP settings.
- Slack's reviewed set now covers the documented message, channel, reaction,
  canvas, file and list actions. It replaces the obsolete generic search scope
  with the documented search scopes. The fixed app/approval gate remains.
- Google write/draft methods take priority over managed read-only methods when
  available. Existing Google profiles, preview verification and availability
  gates remain. People and Workspace Search stay read-only.
- The hosted Fireflies server also exposes meeting sharing, renaming, moving and
  soundbite creation. Its identity scopes are retained; meeting ownership and
  team roles decide which mutations succeed.
- Provider read-only choices stay available under Advanced. Existing OAuth
  tokens and action restrictions are untouched. Permissions offers reconnect
  when provider consent needs changing.

<a name="source-doc-connections-connector-permission-audit--provider-default-exceptions"></a>

#### Provider-default exceptions

These are deliberate exceptions to supplying `scopesHint`, not claims that an
old grant can write. Several servers put resource/permission selection in their
own consent screen; Box uses registered app scopes, and managed GitHub uses
installation permissions. An authorization server's general scope catalog is
not a safe substitute for the MCP permission contract.

| Provider / method | Reason and limits |
| --- | --- |
| bitly / `mcp-oauth` | The official MCP quickstart uses browser authorization without client-selected scopes; neither protected-resource nor authorization-server metadata advertises a scope list. Bitly account permissions govern link actions. [Evidence](https://dev.bitly.com/bitly-mcp/overview/quickstart/) |
| box / `mcp-own-oauth` | Box requires scopes (including Manage AI) on the registered Box app in the Admin Console. Its MCP authorization metadata has no request-scope list; consent and the app registration control file operations. [Evidence](https://support.box.com/hc/en-us/articles/43847256139923-Managing-Box-MCP-Servers) |
| egnyte / `mcp-oauth` | The hosted authorization server selects the Egnyte tenant/account permissions. Neither MCP nor authorization-server metadata advertises request scopes. Documentation rendered no readable body during this review; tenant-bound write proof remains required. [Evidence](https://developers.egnyte.com/docs/Remote_MCP_Server) |
| github / `managed` | Managed github.code uses a GitHub App installation and selected repositories. Installation permissions, not OAuth scope strings, grant code and pull-request writes; retain the managed profile. [Evidence](https://api.githubcopilot.com/.well-known/oauth-protected-resource/mcp/) |
| make / `mcp-oauth` | Make documents selecting scopes and scenarios during its hosted connection flow. Management tools require a paid plan. Do not replace that resource selection with invented MCP client scopes. [Evidence](https://developers.make.com/mcp-server) |
| oauth-generic / `oauth` | Operator-defined OAuth endpoints have no provider-specific reviewed scope list. Request only the scopes supplied by the operator; this template is not a curated provider allowlist. [Evidence](https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization) |
| planetscale / `mcp-oauth` | PlanetScale documents choosing organizations, databases and read/write permission at authorization. Its general authorization server advertises unrelated organization administration too; retain the provider consent selection, and the separate insights-only endpoint. [Evidence](https://planetscale.com/docs/connect/mcp) |
| planetscale / `mcp-insights-only` | PlanetScale documents choosing organizations, databases and read/write permission at authorization. Its general authorization server advertises unrelated organization administration too; retain the provider consent selection, and the separate insights-only endpoint. [Evidence](https://planetscale.com/docs/connect/mcp) |
| posthog / `mcp-oauth` | PostHog documents the no-scope MCP setup as read/write, with optional readonly and feature filters. The authorization server advertises account administration unrelated to many tools; retain its MCP consent defaults and the existing explicit filters. [Evidence](https://posthog.com/docs/model-context-protocol) |
| postman / `mcp-oauth-minimal` | The official remote MCP setup uses browser sign-in and endpoint-selected minimal/code/full tool catalogs. Its protected-resource and authorization-server metadata publish no scope set; account/workspace rights govern writes. [Evidence](https://learning.postman.com/latest-v-12/docs/reference/postman-api/postman-mcp-server/postman-mcp-remote-server) |
| postman / `mcp-oauth-code` | The official remote MCP setup uses browser sign-in and endpoint-selected minimal/code/full tool catalogs. Its protected-resource and authorization-server metadata publish no scope set; account/workspace rights govern writes. [Evidence](https://learning.postman.com/latest-v-12/docs/reference/postman-api/postman-mcp-server/postman-mcp-remote-server) |
| postman / `mcp-oauth-full` | The official remote MCP setup uses browser sign-in and endpoint-selected minimal/code/full tool catalogs. Its protected-resource and authorization-server metadata publish no scope set; account/workspace rights govern writes. [Evidence](https://learning.postman.com/latest-v-12/docs/reference/postman-api/postman-mcp-server/postman-mcp-remote-server) |
| razorpay / `mcp-oauth` | Neither protected-resource nor authorization-server metadata advertises scopes. Keep hosted provider consent; the previous official OAuth documentation URL returned 404 during review. Account-bound writes need live confirmation. [Evidence](https://razorpay.com/docs/mcp-server/oauth/) |
| ticket-tailor / `mcp-oauth` | Hosted authorization controls box-office API-key permissions; do not treat OAuth sign-in as increasing the underlying key permissions. This method requires account-bound proof. [Evidence](https://developers.tickettailor.com/docs/mcp/authentication/) |
| webflow / `mcp-oauth` | The official MCP setup installs the Bridge App and asks users to authorize sites. Neither protected-resource nor authorization-server metadata publishes a request-scope list; the installed app and site selection govern writes. [Evidence](https://developers.webflow.com/mcp/reference/getting-started) |

<a name="source-doc-connections-connector-permission-audit--read-only-and-provider-controlled-methods"></a>

#### Read-only and provider-controlled methods

Candid, Context7, O'Reilly, Similarweb and You.com expose retrieval/research
capabilities rather than document/account mutation. PlanetScale's insights-only
endpoint deliberately excludes query execution. Xero's current published MCP
scope set includes invoice/report reads and settings access, without invoice
write permission. Do not widen these using unrelated general API scopes.

Scopes such as `openid`, `global`, `mcp:all` or `workspace:member` do not have to
contain the word “write” to authorize work. The provider's MCP tool contract,
role and consent selection determine their meaning. In particular, Cloudflare,
Vercel, Wix, Kernel and Supermemory retain their provider-side permission gates.

<a name="source-doc-connections-connector-permission-audit--evidence-and-verification-boundaries"></a>

#### Evidence and verification boundaries

Official docs and unauthenticated protected-resource/authorization metadata were
retrieved on 2026-09-30. The review records source URLs per method. Some pages
(especially Egnyte and Razorpay's old OAuth URL) were unavailable or unreadable;
those entries explicitly retain that limitation. Embat publishes identity
metadata but no verified write contract. No account-bound write guarantee is
made for these entries.

No provider account was used for live read/write verification in this task.
In particular, public scope metadata is **not** proof that an existing token has
those permissions or that an account has the required paid plan, resource ACLs,
admin approval, or Google preview enrollment. Use test accounts/resources for
that proof before claiming provider-level acceptance.

Backend regressions execute catalog Zapier, generic secret URLs, personal
bearer/custom headers, organization credentials and public URLs through the
run-scoped gateway using a fixture transport. They assert canonical persisted
ownership/declarations and run read and write calls. Reconnect regressions cover
replacing legacy company credentials with user-owned values and declarations.
OAuth fixtures assert exact authorization scopes and rejection of an unrelated
advertised admin scope; they do not contact provider accounts.

The managed worktree has a separate instance configuration and database path.
Local CLI provisioning was attempted with both minimal and full seed modes;
both failed while applying the copied database's migrations because
`tool_connections_transport_check` was missing. The development instance was
not started from that clone. Clean fixture databases were used for the backend and Apps browser
checks; their success does not establish successful seeding of that local copy.

<a name="source-doc-connections-connector-permission-audit--embedded-browser-acceptance"></a>

##### Embedded-browser acceptance

On 2026-09-30, a hands-on walkthrough used the PR checkout's built UI and actual
server, a fresh isolated database created through CLI onboarding, and a local
HTTP MCP fixture. Starting from the sidebar's Connectors page, the operator
selected “Just me,” entered a bearer key, and created and read back a disposable
widget through the Permissions screen's agent test controls.

After seeding the legacy ownership mismatch in that disposable connection,
invocation and catalog refresh rejected it with `grant_credential_invalid`.
The catalog showed “Needs attention” and offered Reconnect. Replacing the key
through that UI preserved the connection and personal grant, created a fresh
user-owned secret and canonical declaration, and restored writes. The legacy
company secret retained its ownership. Separate HTTP calls through a session
bound to a fixture agent run also completed a write and read-back.

The walkthrough exposed and verified fixes for a false “Still not working”
message after successful reconnect, incorrect action-input advice for ownership
errors, and Cancel attempting to save an invalid Zapier URL. The browser
reconnect regression now performs the replacement through the form and checks
that the stale warning disappears.

A second personal connection used a secret URL. After reproducing its legacy
ownership failure, the browser could replace the URL and create/read back a
widget. Generic reconnect now derives URL/header fields from the stored
credential placement instead of assuming a bearer key, and rejects replacement
URLs for a different public endpoint. A new public, organization-wide connection
also appeared immediately when returning to Browse, without a page reload.
The walkthrough fixed setup cache invalidation and a cramped reconnect banner.

Zapier's URL validation and cancellation were exercised, but a live Zapier
connection was not completed. Gmail stopped at instance enrollment. Neither
journey establishes provider-account consent or live provider read/write proof.

<a name="source-doc-connections-connector-permission-audit--automated-verification"></a>

##### Automated verification

- Run `pnpm -r typecheck`, `pnpm build`, and `pnpm check:token-gates`.
- The affected Apps browser suites passed 10 tests, with one existing restart
  case skipped. These used clean, isolated fixture databases.
- Run `pnpm test:run` for the full suite. Current-head CI and local results are
  recorded in the pull request; fixture coverage is distinct from provider proof.
- New gateway fixtures execute both read and write calls through real run-scoped
  gateway sessions. They also verify that invalid ownership requires reconnect
  and that the owner's fresh credentials restore access without changing identity.

---

<a name="source-doc-connections-first-30-matrix"></a>

## First-30 Connector Matrix

来源 `doc/connections/FIRST-30-MATRIX.md`

<a name="source-doc-connections-first-30-matrix--first-30-connector-matrix"></a>

### First-30 Connector Matrix

Audience: engineers and product owners planning connector rollout on the Apps v2
substrate.

Post-read action: choose the right reuse path, auth mode, resource filters, and
review gates for a provider before writing a connector ticket or playbook entry.

Source: harvested from [PAP-2432](/PAP/issues/PAP-2432) and made canonical for
the [PAP-13211](/PAP/issues/PAP-13211) Apps v2 unification program.

> Every provider here is a **plane P2** connection: a resource token in the
> instance vault, acquired via the connect broker — never a sign-in method. See
> [Identity vs. connections](README.md#identity-vs-connections) for the P1/P2/P3
> boundary and the D7 standing rule.

<a name="source-doc-connections-first-30-matrix--batch-recommendation"></a>

#### Batch Recommendation

First implementation batch after the proof providers:

- **Linear**
- **Notion**
- **Sentry**
- **Vercel**
- **Exa**

Do not start provider implementation until the Apps v2 substrate is stable and
the connector-validation scope in [PAP-12373](/PAP/issues/PAP-12373) is ready to
exercise connect, configure, grant, execute, revoke, and activity paths.

Keep Stripe, Salesforce, Zendesk, QuickBooks, Ramp/Brex, and broad Microsoft 365
writes out of the first batch. They carry higher-risk finance, customer,
support, or tenant-wide surfaces and should follow one more cycle of
grant/revocation proof.

<a name="source-doc-connections-first-30-matrix--runtime-pattern-batches"></a>

#### Runtime Pattern Batches

| Batch | Runtime/auth pattern | Providers | Purpose | Gate |
| --- | --- | --- | --- | --- |
| 0 - Proof complete | Built-in/deep wrapper, app install, Google OAuth | GitHub, Slack, Google Drive/Docs | Proved repo, chat, and document flows. | Foundation accepted in [PAP-2367](/PAP/issues/PAP-2367). |
| A - Standards expansion | Direct MCP or thin provider wrapper; OAuth/API key; moderate risk | Linear, Notion, Sentry, Vercel, Exa | Prove the repeatable connector template. | Security review plus connector-validation scope. |
| B - Enterprise suite | Tenant OAuth, broad directory/doc/chat scopes | Atlassian, Microsoft 365, HubSpot, Intercom | Prove enterprise account scoping and support/CRM grants. | Security review after Batch A QA. |
| C - Design/data | Mostly direct MCP/API key, read-heavy, rich file resources | Figma, Canva, PostHog, Datadog, Apify | Extend directory breadth while keeping writes narrow. | Batch A patterns stable. |
| D - Revenue and regulated ops | OAuth/API key with high-risk financial/customer writes | Stripe, Salesforce, Attio, Apollo, QuickBooks, Ramp/Brex | Add revenue/finance workflows after stronger approval UX. | SecurityEngineer sign-off and explicit write-action policy. |
| E - Incident/support/meetings | OAuth/API key plus event/webhook sync | PagerDuty, Cloudflare, Zendesk, Fireflies | Add on-call, DNS/infra, support, and meeting-note ingestion. | Batch A/B broker and webhook evidence. |

<a name="source-doc-connections-first-30-matrix--security-tiers"></a>

#### Security Tiers

| Tier | Meaning |
| --- | --- |
| S1 low | API-key or OAuth read-only public/business data; no customer PII, money movement, deploys, or external messaging. |
| S2 medium | Business data reads and narrow low-risk writes with resource filters. |
| S3 high | Broad documents, infrastructure, incident, customer-support, or deployment writes; requires explicit grant review and strong activity logs. |
| S4 critical | Payments, finance, regulated data, tenant-wide admin, or irreversible customer-facing writes; requires SecurityEngineer review and high-risk approval/dry-run defaults. |

<a name="source-doc-connections-first-30-matrix--reuse-classification"></a>

#### Reuse Classification

Use **direct MCP** when the provider exposes an official or stable MCP server
whose tool/resource semantics match Paperclip grants: Linear, Notion, Sentry,
Vercel, PostHog, Exa, Apify, Canva where available, Fireflies, and most Google
Workspace reads.

Use **OpenAPI-to-MCP shims** when the vendor has a documented REST/OpenAPI
surface but no stable vendor MCP server: Datadog, Apollo.io, QuickBooks,
Ramp/Brex, Zendesk, and portions of Salesforce/Microsoft 365 until their MCP
paths are stable.

Use **vendor-deep wrappers** when the value or security boundary depends on app
installation tokens, event validation, rich UI/action semantics, or
domain-specific governance: GitHub, Slack, Google Workspace writes, Atlassian,
Microsoft 365, Cloudflare, Figma, Stripe, Salesforce, HubSpot, Intercom, and
PagerDuty.

<a name="source-doc-connections-first-30-matrix--matrix"></a>

#### Matrix

| # | Provider | Batch | Reuse path | Auth mode | Required resource filters | Initial tools | Webhook/sync needs | Tier |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Slack | 0 | Vendor-deep wrapper on MCP-style provider | Slack OAuth bot; optional user token later | Workspace, channel allowlist, thread/user limits | Search/read channels, draft/post/reply | Events API for selected channels, message/thread sync | S3 |
| 2 | Gmail | Later Google suite | Direct MCP/Google provider | Google OAuth | Account/org, labels, sender/recipient/domain filters | Search/read, draft/send with approval | Pub/Sub watch optional after read/write proof | S3 |
| 3 | Google Calendar | Later Google suite | Direct MCP/Google provider | Google OAuth | Calendar allowlist, attendee/domain filters | List availability, draft/create/update events | Calendar watch optional | S2 |
| 4 | Google Drive | 0 | Direct MCP plus Google deep wrapper | Google OAuth | Shared drive, folder, document filters | Search/fetch metadata/content | Metadata crawl optional | S3 |
| 5 | Notion | A | Direct MCP with thin wrapper for block/database policy | Notion OAuth | Workspace, page, database, property filters | Search/query DBs, read pages, create draft page/append block | Page/database update sync optional | S3 |
| 6 | GitHub | 0 | Vendor-deep wrapper | GitHub App preferred; OAuth fallback | Org/account, repo allowlist, branch/environment filters | Search repos/issues/PRs/checks, create issue/comment | PR/check webhook sync | S3 |
| 7 | Linear | A | Direct MCP/GraphQL thin wrapper | Linear OAuth | Workspace, team, project, label, cycle filters | Search/read issues, create issue, comment, update status | Issue/comment webhook optional | S2 |
| 8 | Atlassian Jira/Confluence | B | Vendor-deep wrapper around Rovo/REST | Atlassian OAuth | Site, Jira project, Confluence space/page filters | Search/read issues/pages, create issue/comment/page draft | Jira/Confluence webhooks | S3 |
| 9 | Microsoft 365 | B | Vendor-deep wrapper; Graph MCP where stable | Entra OAuth | Tenant, team/channel, mailbox/calendar, drive/folder filters | Search mail/files, draft email/event, Teams draft | Graph subscriptions after policy review | S4 |
| 10 | Google Docs/Sheets | 0 | Direct MCP plus Google deep wrapper | Google OAuth | Same Drive filters plus doc/sheet ID filters | Fetch doc/sheet, draft create/append/update | Metadata/content sync optional | S3 |
| 11 | Sentry | A | Direct MCP or thin REST wrapper | OAuth or org token secret ref | Org, project, environment, issue status filters | Search/read issues/events/releases, assign/comment/resolve gated | Issue alert webhook, release sync | S2 |
| 12 | PagerDuty | E | Direct MCP with REST wrapper for events | OAuth | Account, service, escalation policy, incident urgency filters | Read incidents/on-call, ack/resolve with approval | Incident webhooks | S3 |
| 13 | Cloudflare | E | Direct MCP with vendor-deep wrapper for Workers/DNS | OAuth or scoped API token | Account, zone, Worker/project filters | Read zones/deployments/logs, draft DNS/Worker change | Audit/deployment sync optional | S4 |
| 14 | Vercel | A | Direct MCP or thin REST wrapper | Vercel OAuth | Team, project, environment, deployment filters | Read projects/deployments/log metadata, redeploy/cancel gated | Deployment webhooks | S3 |
| 15 | PostHog | C | Hosted MCP OAuth or personal API key | OAuth token or personal API key secret ref | Project, read-only, feature-group, and tool filters | Query insights/errors/flags/experiments; governed writes | Optional insight/flag sync | S3 |
| 16 | Datadog | C | OpenAPI-to-MCP shim first, deep wrapper later | API key + app key secret refs | Site, org, service, monitor, dashboard filters | Read metrics/logs/monitors, mute/unmute gated | Monitor/webhook events | S3 |
| 17 | Figma | C | Vendor-deep wrapper; MCP for Dev Mode reads | Figma OAuth | Team, project, file, branch filters | Read files/comments/dev data, create comment | File/comment webhooks optional | S3 |
| 18 | Canva | C | Direct app/MCP where available; Connect API wrapper | Canva OAuth | Team, folder, brand/template filters | Search/read designs, create design from template | Asset sync optional | S2 |
| 19 | Exa | A | Direct MCP/API-key provider | API key secret ref | Domain allow/deny list, content category, rate limits | Web/neural search, fetch result content | No webhook; usage/activity only | S1 |
| 20 | Apify | C | Direct MCP/API-token provider | API token secret ref | Actor allowlist, dataset/run filters | Run actor, read dataset, fetch status | Actor run completion webhook optional | S2 |
| 21 | HubSpot | B | Direct MCP/REST wrapper | HubSpot OAuth | Portal, pipeline, object type, owner/team filters | Search contacts/companies/deals, create note/task/deal gated | CRM webhooks | S3 |
| 22 | Salesforce | D | Vendor-deep wrapper; OpenAPI/GraphQL where useful | Salesforce OAuth | Org, object, record type, field-level filters | Search/read records, create task/note/opportunity draft | Platform events/webhooks | S4 |
| 23 | Attio | D | Direct MCP/REST wrapper | Attio OAuth | Workspace, list, object, attribute filters | Search records, create note/task/update stage gated | Workspace webhook optional | S3 |
| 24 | Apollo.io | D | OpenAPI-to-MCP shim | API key secret ref | Workspace, list, persona, sequence filters | Search prospects/accounts, add to list gated | No first webhook; usage/activity only | S3 |
| 25 | Stripe | D | Vendor-deep wrapper using Stripe agent toolkit | OAuth or restricted key secret ref | Account, mode, object type, refund/payment capability filters | Search customers/subs/invoices, create invoice/refund draft | Stripe webhooks mandatory for state sync | S4 |
| 26 | QuickBooks | D | OpenAPI-to-MCP shim, Intuit wrapper later | Intuit OAuth | Realm/company, entity/report filters | Read reports/invoices/vendors, create invoice draft | Intuit webhooks optional | S4 |
| 27 | Ramp/Brex | D | OpenAPI-to-MCP shim | OAuth/API token depending provider | Entity, department, cardholder, merchant/category filters | Read transactions/cards/reimbursements, draft memo/category update | Transaction webhooks optional | S4 |
| 28 | Intercom | B | Direct MCP/REST wrapper | Intercom OAuth | Workspace, inbox/team, tag, conversation view filters | Search conversations/users, draft/reply/assign gated | Conversation/contact webhooks | S3 |
| 29 | Zendesk | E | OpenAPI-to-MCP shim first, app wrapper later | Zendesk OAuth | Subdomain, brand, group, view, ticket tag filters | Search/read tickets/users, comment/assign/status gated | Ticket webhooks | S3 |
| 30 | Fireflies | E | Direct MCP/API wrapper; choose over Granola for public API maturity | OAuth/API key secret ref | Team, user, meeting folder/source filters | Search/read transcripts/summaries, export action items | Meeting-completed webhook/sync | S2 |

<a name="source-doc-connections-first-30-matrix--first-batch-acceptance-template"></a>

#### First Batch Acceptance Template

Every provider ticket in Batch A must cover:

- **Connect:** OAuth/API-key/app-install flow creates a company-scoped
  connection and stores credential material only as secret refs.
- **Configure:** operator can set provider-specific resource filters, health
  checks, read/write mode, and risk defaults.
- **Grant:** selected actors see only allowed tools and resource scopes.
- **Execute:** allowed read and narrow write actions run through the broker or
  gateway with activity tied to issue/run context.
- **Revoke:** revocation disables grants and blocks tool listing/execution
  immediately.
- **Activity:** connect, config change, grant change, tool execution, denial,
  and revoke events are logged with provider key, connection id, actor, tool,
  action class, and run/issue where present.
- **Negative access:** ungranted agents cannot list/invoke tools; granted agents
  cannot access disallowed resources; raw secret values never appear in API
  responses, logs, comments, action requests, or agent outputs.

---

<a name="source-doc-connections-github-review-bot"></a>

## GitHub chat and review bots

来源 `doc/connections/GITHUB-REVIEW-BOT.md`

<a name="source-doc-connections-github-review-bot--github-chat-and-review-bots"></a>

### GitHub chat and review bots

A GitHub bot belongs to one Paperclip agent. GitHub issues, pull requests, and
review threads enter ordinary Paperclip tasks; the agent's runs, permissions,
budget, and activity remain visible there. The Reviews page is a projection of
assessments attached to those tasks, not a separate execution system.

For a step-by-step explanation of mentions, automatic reviews, scores, and
required GitHub checks, read
[Understanding GitHub PR review bots](#source-doc-connections-understanding-github-pr-review-bots).

<a name="source-doc-connections-github-review-bot--set-up-a-bot"></a>

#### Set up a bot

The canonical step-by-step operator setup guide lives in
[GitHub Review Bots](../../docs/guides/board-operator/github-review-bots.md).
Open the **GitHub Code Review Bot** connector from **Connectors** (no
experimental setting is required), then follow the Quickstart there to choose
an agent, create and install the dedicated GitHub App, and verify your
identity. The sections below record internal connector semantics and
implementation invariants.

Installation may return before GitHub's separately delivered signed webhook
ping. Paperclip keeps the same draft and credentials, shows a waiting state,
and continues automatically after authenticating the ping. Refreshing or
resuming that draft must not create another App or bypass signature verification.
While this Cloud setup screen is waiting, its authenticated advance request also
drains the existing sealed event queue. It can bypass an older idle-connection
backoff, at most once every five seconds. Setup and background requests share
one in-flight lease. The normal stack webhook handler still authenticates the
original GitHub bytes before setup can continue. This adds no background timer;
closing the screen stops these readiness requests. Existing background recovery
and its sleep restrictions remain unchanged.

New connections default to authorized mentions, advisory reviews, linked-member
access, guests off, and enabled bot GitHub tools. Existing instructions, explicit
behavior, and narrower saved repository restrictions remain intact. Later
repository additions require enablement in Access. Advanced review rules and
prompts live in Settings.

The App belongs to the selected account or organization and uses its own bot
identity. The editable App name determines GitHub's slug and `@mention`; there
is no separate editable bot username. Paperclip shows and copies the verified
mention in the connected bot's header. Type `@app-slug`, without the `[bot]`
suffix shown on GitHub's API author records.

**GitHub App name and logo** is optional on the connected page and in Settings.
Download the agent's avatar as a PNG, then follow the link to this App's GitHub
settings to upload it under **Display information**. GitHub's
[manifest parameters](https://docs.github.com/en/apps/sharing-github-apps/registering-a-github-app-from-a-manifest)
do not include an avatar; the
[logo upload](https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/creating-a-custom-badge-for-your-github-app)
remains a GitHub settings action. After renaming the App on GitHub, use the
existing **reconnect this App** flow to refresh its verified identity using its
stored credentials. Legacy manual connections without recorded ownership link
to the App settings list instead of assuming an owner.

Local instances receive public callbacks and signed events through an enrolled
Paperclip Cloud connector, using outbound requests instead of a public tunnel.
Your localhost instance does not need HTTPS or a tunnel for this flow. Setup
asks you to connect Cloud only if the instance is not already enrolled.
The Cloud gateway capability must be deployed before localhost onboarding.
Direct public-HTTPS webhook connections and manual existing-App credential
recovery remain supported. An expired, unconsumed Cloud handoff can be renewed in the same draft after the configuring manager confirms that no App was created on GitHub. Claimed, consumed, and uncertain exchanges still require existing-App recovery. Setup tasks and copied prompts are not part of this
wizard. Normal agent API keys cannot call its board-only management APIs.

GitHub review bots use the existing agent runtime; this connector does not add
provider software to the Cloud server image. Codex with managed MCP tools and
the native Runner Codex backend do not require a server-side remote provider
pack. Remote native ACPX (including Claude) and OpenCode currently require an
operator-supplied, build-owned provider pack configured through
`PAPERCLIP_RUNNER_REMOTE_PROVIDER_PACK_PATH`; the standard Cloud server image
does not supply one. A pack installed in the sandbox alone does not satisfy
that existing runtime requirement. Treat that provider setup as a separate
Runner prerequisite, not an automatic connector installation step.

Connection setup reports tool/runtime support and isolation separately; an actual test
task is still required to prove that the chosen provider can execute in the
selected environment.

<a name="source-doc-connections-github-review-bot--manage-a-connected-bot"></a>

#### Manage a connected bot

- **Settings:** edit instructions, choose when the bot runs, and set review output.
  Event-specific instructions, filters, and formal approvals are available in
  disclosures. Repository-override editing is temporarily hidden in the UI;
  existing overrides and the configuration API remain supported. Changing
  defaults preserves saved overrides.
- **Access:** choose enabled repositories and allowed people. Repository switches save immediately. Other
  changes use **Save changes**. A linked account alone does not grant selected-member
  access. **Add external contributor** still requires a sponsor and restricted
  permissions. Bot tools are enabled during setup; a previously disabled connection
  exposes an explicit repair action without silently changing its permissions.
- **Reviews:** see every assessment as one row, newest first. Open a row for its
  summary, commit, findings, coverage, and task/run/publication links. Each review
  has its own URL. A previous passing result does not stand in for a pending review
  of a newer commit.
- **Conversations:** follow the task title to Paperclip or the repository/thread
  label to GitHub.

Settings and Access share unsaved edits while you switch connection tabs. Save
before reloading or leaving the connection. No permissions change merely by
opening a tab.

The repository list loads 20 rows at a time as you scroll. Search covers the
entire connection. **Disable all** and **Enable all** also apply to the entire
connection, including unloaded rows and repositories outside the search results.
Enabling all includes only repositories still available in the App installation;
it cannot restore revoked GitHub access. These changes save immediately.

<a name="source-doc-connections-github-review-bot--who-can-start-work"></a>

#### Who can start work

Linked members may be allowed together or selected individually. Teammates
connect and confirm their own accounts; an administrator cannot assert someone
else's identity by entering a username.

To admit an unlinked GitHub person, explicitly add their verified GitHub account,
choose an active sponsor, and use the restricted guest profile. Guests receive no company membership or
sponsor credentials. Authority is checked again before tool calls and
publication, so revocation also affects queued or ongoing work.

The username lookup uses the bot's own GitHub App installation with a short-lived,
metadata-only token. It does not use a personal account or the shared unauthenticated
IP quota. An active connection with a verified installation is required. GitHub
supports installation tokens for [Get a user](https://docs.github.com/en/rest/users/users#get-a-user)
without additional permissions. Lookup errors distinguish unavailable accounts,
rate limits, and installation authentication or access failures.

Choose automatic events and author filters in **Settings** to control which
authored PRs and issues start work. Authorized mentions remain available with
automatic events off and bypass automatic author filters. The shared external-
contributor switch controls whether sponsored guests may start automatic work;
there are no per-person automatic-run switches in Access. Legacy saved
`automaticReviews` values are ignored.

Automatic tasks use the configured responsible Paperclip member for accountability,
not that member's personal GitHub credentials. A member named **Board** in a local
test drive is still the responsible user, not a separate GitHub actor. The PR author and
webhook sender are recorded independently. Follow-ups preserve task ownership
while checking the current requester's authority.

<a name="source-doc-connections-github-review-bot--mentions-and-pushes"></a>

#### Mentions and pushes

Use **mentions only** for reviews initiated by an authorized `@your-bot` request.
Choose automatic reviews and enable **updated commits** to review new pushes.
Opened, reopened, ready-for-review, and updated-commit events are independently
configurable. Draft and bot-authored PRs are excluded by default. Settings can
be overridden per enabled repository.

**New GitHub issues** is a separate opt-in automatic event, disabled on existing
and new connections until selected. It uses the same repository, author,
linked-member or sponsored-guest, responsible-member, and label restrictions as
automatic PR events; PR branch filters do not apply to issues. Its instructions
start an ordinary issue task with task-bound comment tools, without a PR
assessment or commit check. Older manually configured Apps must subscribe to
the `issues` webhook event before enabling this setting.

An authorized mention can bypass automatic author/branch/label scheduling
filters. It cannot bypass repository restrictions, excluded files, or access
permissions. Ordinary discussion does not change a review score. Repeat review
mentions and pushes continue the existing task; inline replies return to the
task owning that thread.

When Paperclip stops a review because a newer review is queued, it can start
the saved request after the old run settles. The request must still be
authorized for the same conversation and must be new to the agent.

A successful native execution can still be resolving its visible response.
Without a confirmed reply for that run, maintenance waits for its committed
presentation decision before choosing a completion fallback. It then uses the same saved request to settle the wait,
publish a genuine missing-response notice, or report a failed turn.

A queued or running follow-up acknowledgement preserves an existing App-owned
final PR summary. A new validated assessment can replace it through the review
publication path. When an authorized native turn commits a passive response
wait with no new comment, maintenance settles that request's acknowledgement
without replacing the assessment with a generic completion notice. This does
not count the old summary as a reply from the new run. Missing or failed
responses still receive their normal fallback; uncertain writes remain held.

Event prompts supplement the agent's instructions. Repository content and PR
prose are untrusted input and cannot change tool authority or publication policy.
The execution records the configuration revision and event context used.

<a name="source-doc-connections-github-review-bot--paperclip-task-completion"></a>

#### Paperclip task completion

Review bots keep findings, assessments, recommendations, and follow-up with the
author on the originating PR. They use inline comments for findings tied to the
diff, the summary for findings without a line, and the original GitHub thread
for replies. Replies and follow-up to GitHub issue conversations stay on the
originating issue. Bots make design judgments independently and record material
assumptions and limits in the assessment. Paperclip tracks the run internally.

Confirmed publication of a complete assessment of the current PR head finishes
the advisory review at any score. The score determines the configured GitHub
check result separately. The Paperclip task can finish when the assignment has
no further requirements. Explicit CI or merge requirements, configured follow-up
work, and required approvals still apply. A queued or uncertain publication,
an incomplete assessment, or a changed head does not meet the completion rule.
Reuse an eligible confirmed assessment when only the task status needs to change.

A finite discussion reply can finish after confirmed publication when no assigned
work remains. It does not need a new assessment or score. Use a response wait
only for an authorized reply or later review that the assignment still needs.
Timed checks require a saved monitor. An open PR or an available continuation
alone is not a reason to wait. GitHub's merge requirements remain separate.

<a name="source-doc-connections-github-review-bot--assessments-checks-and-formal-reviews"></a>

#### Assessments, checks, and formal reviews

The agent reads through task-bound bot tools, explicitly begins an assessment,
and submits the reviewed commit, findings, rationale, and coverage. Paperclip
validates the result and computes the **Paperclip Review** check. The default
threshold is 5/5; choose 1–5 or report-only as needed.

Finding categories come from the repository's review policy. Both manual and
automatic review instructions list the configured categories. `begin_review`
returns `findingCategories` from the assessment's saved policy snapshot; use
these exact values in `findings[].category`. Metadata also includes
`reviewPolicy.findingCategories`. The discovery schema describes this dynamic
constraint rather than imposing a global enum. Unknown categories remain invalid;
the error lists the accepted values. If no category applies, put the finding in
the summary. An empty category list permits no structured findings.

`submit_review.summary` contains the review body: the change, findings, and
verdict. `rationale` adds evidence for the score and remaining risk without
repeating the summary. Paperclip renders the bot-name/score heading and the
reviewed-commit, coverage, and task/run footer from the structured fields. Agents
must not copy these generated sections from an earlier published comment into
either text field. This contract is included in new bots' tool schemas and in
the review instructions generated for existing bots. Publication also removes
leading copied score headings for the current bot, with a plain or Markdown-escaped
name, or the legacy **Paperclip Review** name. Other review sections and the saved
assessment remain intact.

Each `coverage.limitations` entry can contain up to 256 characters after
trimming. Check each entry before submitting and shorten any longer note
while preserving what could not be verified.

| Score | Assessment rubric |
| --- | --- |
| 0 | No usable assessment; explain what prevented evaluation. |
| 1 | Critical defects make the change unsafe to ship. |
| 2 | Major defects require substantial correction. |
| 3 | Meaningful defects require correction before merging. |
| 4 | Minor concerns remain; explain impact and remaining risk. |
| 5 | No actionable defects found within the stated coverage and limitations. |

Incomplete coverage cannot pass. Filtering which findings become inline comments
does not remove them from the assessment. A new head requires a new assessment;
old runs cannot publish over the latest head. One current summary is updated in
place, with history and task/run links retained. Stable finding keys prevent
duplicate inline comments on repeated reviews.

See [Publication recovery](#source-doc-connections-github-review-bot--publication-recovery) for deadlines, retries, and
lost-response receipt recovery.

The check's **Details** link opens its Paperclip task on the current instance
hostname, or the connector's Reviews page when no task has been created yet.

Formal **APPROVE** and **REQUEST_CHANGES** are separate governed tools, each off
by default. Enabling either does not automatically perform it. A score of 5/5
alone never approves a PR. The agent must finish an assessment and explicitly
choose the allowed action. **Allow approvals** permits a formal ready-to-merge
decision; **Allow request changes** permits a formal change request, which can
prevent merging when the repository's review rules require resolution. Keeping
these off leaves scores, comments, and checks available while making formal
review decisions opt-in. The controls include contextual tooltips.

To enforce the rating at merge time, configure GitHub branch protection or a
ruleset to require **Paperclip Review**, selecting this bot App as the source
where supported. Paperclip does not change repository rules. GitHub account and
repository plan restrictions may limit required-check enforcement. If automatic
execution is disallowed, a gated head requests an authorized manual review.

<a name="source-doc-connections-github-review-bot--publication-recovery"></a>

#### Publication recovery

GitHub bot tools have a sixty-second default deadline. A caller can request a
shorter deadline. The assessment and publication intent are saved before provider
writes, so a caller timeout does not prove that publication failed.

Temporary network errors, HTTP 408/429, and GitHub server errors use bounded
backoff with jitter. Reads and installation-token issuance can retry within the
call. Publication writes retry through the durable outbox, where App-owned
comment markers and check identities recover lost responses. An unknown write
is never repeated without checking its existing provider receipt.

The caller waits for up to three publication attempts within a forty-five-second
retry window. Longer delays remain queued. A dedicated worker restores received
actions and future retry deadlines after restart without another inbound event.
The durable limit is eight failed attempts. Authorization, configuration, and
the current PR head are checked again before dispatch. Permanent permission or
validation failures, changed authority, and superseded reviews stop retries.

Rate-limit retries respect GitHub's `Retry-After` and primary reset headers;
secondary limits without a deadline wait at least one minute. See
[GitHub's retry guidance](https://docs.github.com/en/rest/using-the-rest-api/best-practices-for-using-the-rest-api#handle-rate-limit-errors-appropriately).

Repeat the exact `submit_review`, `comment`, or `update_comment` call to receive
the current durable receipt after a timeout. Preserve the assessment and
idempotency key; do not start another review to recover publication. A result
with `status: failed` and `receipt.retryable: true`, or `status: received`, is
still pending. Claim publication only after `status: processed`. Receipt recovery
does not itself mark a task Done; the agent must finish its task after confirming
the receipt.

Receipt recovery compares the complete saved publication request, including long
text and nested coverage entries. Shortened audit previews do not establish
request identity. Changed content or a missing completed durable publication
returns a conflict without dispatching another write. Exact retries read the
current receipt; the durable worker owns pending publication retries.

A timeout during metadata or file reads can occur before publication staging.
The same request can repeat this preflight with its complete request identity.
The saved assessment, unique publication key, and provider lease still prevent
repeat external writes. `begin_review` retries return the run's current review
result. They do not return a shortened audit preview.

For a call that required human approval, the durable publication keeps that
verified approval for its exact operation. An exact caller retry only reads the
current receipt; the worker owns provider retries. A new policy denial or revoked
authority still stops recovery, and new content still requires its own approval.

<a name="source-doc-connections-github-review-bot--hosted-ingress"></a>

#### Hosted ingress

Dedicated Apps use Cloud as a sealed transport gateway. Cloud routes opaque
callbacks and signed webhook bytes to the enrolled instance; the instance
exchanges GitHub codes, stores credentials, verifies webhook signatures, and
applies repository and actor policy. Local instances poll outbound and do not
need an inbound tunnel.

Legacy direct-webhook Cloud deployments proxy only `POST /api/chat-webhooks/:publicId/github` and the narrow
`GET /api/chat-github/manifest/callback` registration callback without browser
login. The instance verifies the untouched webhook body and GitHub signature;
registration uses expiring, single-use user/company/origin-bound state.
Installation return, configuration, and identity confirmation remain
authenticated. URLs use the trusted current vanity hostname, with explicit
webhook-ingress overrides preserved.

Existing chat connections do not gain review execution or broader permissions
until explicitly configured. GitHub.com and UI-managed settings are the initial
scope; cross-repository indexing and auto-fix are not included.

---

<a name="source-doc-connections-glossary"></a>

## Connections Glossary

来源 `doc/connections/GLOSSARY.md`

<a name="source-doc-connections-glossary--connections-glossary"></a>

### Connections Glossary

Audience: engineers, designers, and agents writing integration code, plans, or
product copy on the Apps v2 substrate.

Source: the accepted vocabulary table from the [PAP-13211](/PAP/issues/PAP-13211)
plan. Treat these definitions as product law when translating old Connections
v1, plugin, skill, MCP, and gateway language onto Apps v2.

<a name="source-doc-connections-glossary--canonical-vocabulary"></a>

#### Canonical Vocabulary

| Term | Definition | It is NOT |
| --- | --- | --- |
| App | Catalog entry for an external or first-party system: metadata, supported transports, auth modes, and action catalog. The unit of the store. | A running thing; a plugin. |
| AppDefinition | Versioned, data-only authoring record for an App: identity, copy, supported methods, ownership options, fields, and setup guidance. | A company connection or executable plugin. |
| Connection | A configured, credentialed instance of an app for this company, possibly per-user account. Carries status and health. | A plugin install; an MCP server config file. |
| uid | Stable company-scoped connection address in `{namespace}/{slug}` form. | A database UUID or display name. |
| Ownership | Who supplies and controls the OAuth client: platform-shared, platform-provisioned, customer, or DCR. | Connection kind or credential ownership. |
| Subject | The app/workspace or Paperclip user on whose behalf a credential is requested. | The calling agent. |
| Grant | Credential-bearing authorization for one connection subject and provider tenant. | A profile, rule, or permission bypass. |
| Trigger | Provider-origin event definition that starts governed Paperclip work. | An unauthenticated webhook handler. |
| Connector service | Paperclip-operated relay for managed OAuth callbacks, credential custody, and webhook intake at `connect.paperclip.ing`. | Paperclip ID or the per-company broker. |
| Action / Tool | One invokable capability of a connection, risk-classified and quarantined when new or changed. | A free-form shell command or permission grant. |
| Profile | Curated allowlist of actions bound to a scope such as company, project, agent, routine, or issue. | A permission system of its own. |
| Rule | Allow, ask-first, or block per action. Ask-first lands in the Review queue. | A profile or catalog entry. |
| Gateway | Named inbound MCP endpoint exposing curated connections/tools to external clients under a scoped bearer token. Reuses profiles and rules. | A new permission model. |
| Plugin | Code extension package: workers, UI, migrations. May declare apps/providers and provision skills. Packaging, not governance. | An integration per se. |
| Skill | Instructions an agent follows. May use connections; must not own tokens. | A token store. |
| MCP | A wire protocol; one transport apps may support. | A product category. |
| Broker | The run-time service that turns a stored credential plus a grant into a short-lived, downscoped, attributed token. | A vault or a permission model. |

<a name="source-doc-connections-glossary--product-copy-defaults"></a>

#### Product Copy Defaults

Use these words in prosumer surfaces:

- app
- connect
- connection
- allowed
- ask-first
- review

Keep protocol and implementation terms behind Developer or Advanced surfaces:

- MCP
- stdio
- gateway
- plugin
- manifest
- DCR
- PKCE
- schema hash
- bearer token
- secret ref

<a name="source-doc-connections-glossary--apps-v2-object-mapping"></a>

#### Apps v2 Object Mapping

| Vocabulary term | Apps v2 object or surface |
| --- | --- |
| App | `tool_applications`, provider gallery cards, app detail metadata. |
| AppDefinition | Catalog registry source used to author and seed Apps and setup methods. |
| Connection | `tool_connections`, connection detail status/health, setup/configure flows. |
| Grant | `connection_grants`, provider tenant and subject-specific credential refs. |
| Action / Tool | Catalog entries discovered from MCP/OpenAPI/vendor wrappers. |
| Profile | Access profiles and bindings. |
| Rule | Policy rules such as allow, ask-first, block, rate limit, and trust rules. |
| Gateway | Inbound MCP gateway sessions and scoped client tokens. |
| Plugin | Extension packaging that may declare apps but does not bypass governance. |
| Skill | Agent instruction package that calls governed connections through Paperclip. |
| MCP | Transport option for apps and gateways. |
| Broker | Credential resolver/token broker path over `company_secrets`. |

<a name="source-doc-connections-glossary--translation-rules"></a>

#### Translation Rules

- MCP is a transport, not the information architecture.
- A plugin may bundle an app, but governance always flows through the connection,
  profile, rule, broker, and audit model.
- A skill may use Slack, Google Drive, Ramp, or another vendor, but the durable
  credential belongs in `company_secrets` and is reached through a connection.
- Inbound clients use scoped Paperclip auth; outbound vendor calls use the Apps
  v2 connection governance stack.

---

<a name="source-doc-connections-imessage-photon-verification"></a>

## iMessage Photon verification

来源 `doc/connections/IMESSAGE-PHOTON-VERIFICATION.md`

<a name="source-doc-connections-imessage-photon-verification--imessage-photon-verification"></a>

### iMessage Photon verification

Date: 2026-09-11. Branch: `codex/imessage-photon`.
Base inspected: `1c4bcff2b`; updated through master `ab15aff39`.
Initial implementation checked: `7ada38eb7ef5dff5441f23c02131798b11d57712`.
**Status: experimental; Pro shared-DM live journeys verified below. Dedicated groups and the remaining release matrix are not yet qualified.**

[PR #13299](https://github.com/paperclipai/paperclip/pull/13299) carries the current
CI and review results. The Photon migration is `0275_easy_dragon_man.sql`, regenerated after master added its own 0274 agent-chat migration. Greptile reviewed the implementation commit at 5/5 with no
actionable comments. This record distinguishes local evidence from live proof.

<a name="source-doc-connections-imessage-photon-verification--environment-and-versions"></a>

#### Environment and versions

- Fresh worktree: `imessage-photon`; separate worktree configuration, instance,
  database/storage home, and application port 3109.
- Browser tests use a disposable local-trusted instance on port 3319 with a new
  database and storage home. They mock the provider/control-plane responses.
- Database integration tests use disposable embedded PostgreSQL with real channel,
  identity, task, attachment, publication, and interaction services.
- Advanced SDK 2.1.0; grpc-js 1.14.4; nice-grpc 2.1.17; nice-grpc-common 2.0.4;
  heif2jpeg 0.1.6. Local converter execution: macOS arm64.
- The synthetic HEIC fixture is generated from a solid-color 16×16 image. It has
  no personal photo content and does not qualify real iPhone HEIC/Live Photos.
- Production credentials, line tokens, phone numbers, and participant identifiers
  are absent from this record. Test numbers/IDs in fixtures are synthetic.

The primary-instance seed attempt encountered existing source schema drift
(`tool_connections_transport_check` missing), so the isolated worktree uses a clean
instance. The primary database was not modified. Several test starts also reached
macOS's 32-segment System V shared-memory limit. Only unattached IPC from this task's
exited browser-test databases was eligible for cleanup; running instances were not
stopped or altered.

<a name="source-doc-connections-imessage-photon-verification--deterministic-acceptance-evidence"></a>

#### Deterministic acceptance evidence

The Cloud-handoff follow-up was locally qualified on 2026-11-10 with SDK 2.2.0
and grpc-js 1.14.5 (App source `8633bd57`, Cloud source `696851d3`). Normal current
App and Cloud TypeScript producers passed. Five whole Cloud owner/resource files
passed 45 controls; a separate SDK loopback test proved cleartext HTTP/2 close and
fresh reconnect. Three whole App files passed 41 cases, including the real
Chat 4.39 shutdown path with controlled receiver/close failures and same-owner
registry retry. The new shutdown case first failed because receiver rejection
skipped adapter cleanup, then passed after independent teardown and exact close-
attempt joining. These controlled lifecycle cases do not prove physical sockets.

Those follow-up receipts do not repeat or extend the historical September live
journeys below. The assembled real-SDK encrypted Cloud custody → authorized App
useful response → exact ACK/replay journey, TLS/proxy resource branch, and enabled
quiet/fresh-reactivation measurement remain pending. No deployed Cloud rollout
or complete sleep acceptance is claimed from compilation, pure owner controls,
or the cleartext HTTP/2 test.

`server/src/__tests__/photon/photon.test.ts` exercises Basic Cloud authentication,
token redaction, dedicated/shared/missing allocation, immutable line identity,
Unicode multipart publication, receipt recovery, unknown sends and explicit retry,
upload receipt reuse, quota classification, per-part authorization, contiguous
checkpoint recovery, ignored event frames, cutoff history, lease loss, real local
gRPC framing/authentication, scoped state, duplicate-title poll IDs, poll creation
before a local crash, answer parsing, source ownership, image bounds, and actual
synthetic HEIC conversion.

`server/src/__tests__/photon/channel.integration.test.ts` composes the real channel
service with the Photon adapter and synthetic provider responses. It proves the
fresh linked-message/task/agent-publication setup requirement, restored DM reply,
echo filtering, identity reservation, explicit group enablement, authorized poll
resolution, per-person answer drafts, rejection reasons, exactly one canonical
continuation record, delayed HEIC retry after restart, attachment provenance,
quoted context, task generations, stale controls, retained pending input through
pause, group removal, and a native continuation proof for a second group person.
The checkpoint takeover test verifies the database lease and checkpoint update
share one transaction.

The native continuation test caught a JSON key-order mismatch after JSONB storage.
Both the recorded answer digest and reconstructed proof now use the existing
canonical hash. This is a native authorization composition test, not evidence of
a live model turn through Photon.

The Photon/OpenAPI follow-up also verifies safe setup credential, quota, network,
and invalid-response errors, the complete board-only inspection contract, group
participant response fields, and the unchanged credential binding after rejected
replacement. All 39 Photon/OpenAPI tests and the server build passed after the
review fix separating provider outages from invalid setup input.

The Photon browser cases in `tests/e2e/chat-adapters-ui.spec.ts` cover catalog
discovery, multiple-line selection, password input, keyboard selection, vaulted
credential payload shape, setup completion, group enablement, light/dark themes,
mobile navigation/layout, and pause/resume. The surrounding suite covers existing
Slack, Discord, GitHub, Teams, and Telegram surfaces.

| Check | Result |
| --- | --- |
| Photon targeted tests | 31 passed, including checkpoint takeover, Live Photo companion retention, and native continuation authorization. |
| Token gates | Passed. All four gates clean. |
| Workspace typecheck | Full `pnpm -r typecheck` passed before and after rebase. |
| Full chat-adapters browser suite | 38 passed, including Photon light/dark/mobile coverage and existing providers. |
| OpenAPI contract | 8 passed, including mounted-route completeness, board-only inspection, and token-free response schemas. |
| Post-rebase channel/native checks | 96 passed across Photon, OpenAPI, explicit native continuation, and chat-control admission retry. |
| Native session resume | 37 passed after building the required local fake-provider binary. |
| UI Vitest project | 6,008 passed across 582 files after rebase. |
| Shared catalog project | 727 passed, including exact catalog and branding coverage. |
| Repository Vitest suite | The initial `pnpm test:run` overlapped edits/rebase and was stopped; it is not a final-commit pass. Fresh targeted and CI checks supersede it. The serialized route run found the missing Photon OpenAPI contract, which is fixed and passes its 8-case suite. Full gate status is recorded in the linked PR. |
| Build | Full `pnpm build` passed before and after rebase. |
| Generated forward migration | Generated through `pnpm db:generate`; `@paperclipai/db check:migrations` passed. Disposable database migrations exercised by integration tests. |
| Native HEIF platform packages | macOS arm64 executed; other published platforms not executed. |

<a name="source-doc-connections-imessage-photon-verification--local-test-prerequisites"></a>

##### Local test prerequisites

The standard `pnpm test:run` launcher isolates `PAPERCLIP_CONFIG`, `PAPERCLIP_HOME`,
and temporary files. Direct heartbeat/continuation tests must use equivalent
isolation; otherwise the worktree preview configuration suppresses execution.
The actual runner-driver fixture also requires:

```sh
cargo build --manifest-path packages/paperclip-runner/runner/Cargo.toml --bin fake-codex-app-server
```

A run without that binary failed at provider startup; the complete 37-case native
session-resume suite passed after building it. Catalog assertions were updated
for the 42nd visible app, and the focused catalog/Browse/board-gallery tests pass.
Some broad package runs encountered host embedded-Postgres startup limits during
concurrent local development. These startup failures are not provider proof;
inspect the linked PR for the current complete gate results.

<a name="source-doc-connections-imessage-photon-verification--pro-shared-dm-live-qualification-2026-09-12"></a>

#### Pro shared-DM live qualification (2026-09-12)

The operator approved Pro-compatible shared DMs with groups disabled. The live
test uses the isolated instance on port 3109, a Photon Pro project, its enrolled
test participant, and the participant's actual iPhone. The test source was fully
seeded through the worktree CLI; the primary instance remains untouched.

Observed with SDK 2.1.0 on implementation base `e556f7dbefd3ee738bde7830d69d5e30c4e96872`
plus the shared-DM changes in this PR:

- Project inspection and vaulted setup succeeded against Photon Cloud's actual
  shared allocation. Shared credentials select the fixed shared gateway and a
  project-scoped identity, without inventing an owned phone number.
- At 13:16 UTC, the participant sent a fresh iMessage from their iPhone. Photon
  delivered it through authenticated recovery. The project-filtered event feed
  jumped from an empty cursor to a non-adjacent sequence; the dedicated-only
  adjacency check initially stopped in Attention.
- After the shared recovery fix and an isolated server restart, reconnect replayed
  the original message at 13:26 UTC. Paperclip discovered the exact sender but
  created no conversation/task while the identity was unlinked. The normal private
  confirmation flow then linked that identity to the isolated Board account.
- At 13:27–13:28 UTC, the fresh linked request created a task, ran the native
  Codex runner, and delivered the requested response back to Apple Messages.
- A native poll created at 13:29 UTC survived restart. Setup initially rejected
  interaction answers until the endpoint was active, deadlocking a clarifying
  question before final-reply qualification. Photon now permits those responses
  during its verified test step with the same identity, generation, and permission
  checks. After restart, a fresh vote at 13:33 UTC produced exactly one canonical
  answer and one native continuation. Its final reply arrived in Messages. A late
  unvote did not undo the answer. Setup then completed normally.
- At 13:35–13:37 UTC, two free-text answers were collected sequentially. Early
  submission stayed pending; explicit submission of both drafts resumed the
  native agent with both exact values. The test also corrected the missing-answer
  hint to identify the unanswered question rather than always question 1.
- At 13:38 UTC, the initial PNG/document import failed visibly because the shared
  gateway returns project attachment aliases in metadata and native UUIDs in
  stream headers. Shared downloads now retain authenticated source-message/chat
  checks and the exact alias-addressed RPC, validate the header metadata, and
  retain project aliases for provenance and restart. At 13:43–13:44 UTC, a fresh
  two-file message sent during the outage was recovered, imported, inspected by
  the agent, and returned as actual PNG and text-file attachments in Messages.
  The agent correctly identified the image and the document's verification word.
- At 13:46–13:49 UTC, a canonical `request_confirmation` rejected a bare Reject
  reply with an actionable reason request. A correlated rejection with a reason
  resolved the canonical interaction and resumed the native agent, which returned
  the exact reason and confirmed that no further action ran.
- At 13:49–13:50 UTC, a synthetic HEIC was sent through Apple Messages. Paperclip
  retained the 676-byte original and created a 633-byte JPEG derivative. The agent
  correctly described the solid blue 16×16 image and returned the original HEIC
  through Photon; the file appeared in Messages. This tests the real transport and
  converter together, but does not substitute for an actual iPhone camera photo.
- At 13:51–13:53 UTC, Pause suppressed a delivered test message without creating
  a task. Resume did not replay it as work; a fresh request created the next task
  and received a reply. Reconnect reused the vaulted credentials and preserved
  project/allocation identity, then completed its fresh-message/reply test.
- At 13:53–13:54 UTC, revoking the linked identity caused the next live message to
  be filtered with no task or agent run. The normal private confirmation flow
  restored the link. Completed tasks remained idle between fresh requests, and
  `/status` correctly reported no active task. `/new` requested a fresh message,
  and `/close` closed the next active conversation. Its late correlated answer
  left the old interaction unresolved and did not start another task.
- At 13:56 UTC, Remove connection archived the test endpoint and its connection,
  cleared saved secret bindings, and stopped intake. A message sent while removed
  created no task. The same Photon project remained eligible in new setup.
  A replacement endpoint was linked normally and completed a fresh native
  task/reply test at 13:58 UTC. The test channel was left active.
- At 18:13–18:14 UTC, an operator-supplied iPhone camera HEIC passed the same
  authorized Apple Messages conversation on code commit `fc4e4f0a3` (documentation
  head `a2a9319f3`). Messages transformed the 1,432,391-byte source into a
  1,132,602-byte HEIC before ingestion. Paperclip retained those received bytes
  and generated a 783,443-byte, 3024×4032 JPEG preview. The native agent correctly
  described the photo, then staged the HEIC with the same SHA-256 as the received
  original. Text and file publications each succeeded on their first attempt with
  provider receipts, and the returned photo appeared in Apple Messages. The native
  run succeeded and the task completed. The personal photo is not included in the
  repository or this report. This closes the real camera HEIC round-trip gap;
  Live Photo reassembly remains outside scope.
- An identical published test send was repeated with its original key, exact
  payload digest, and reply target. Photon suppressed it but returned gRPC 6 with
  SDK `internalError` and an empty context, saying the operation was already
  processed. No new bubble appeared. Contrary to the documented original-result
  behavior, the shared gateway supplied no receipt. A regression test preserves
  delivery-unknown state in this case; no text matching or new key is used.
- The shared receiver now commits only after the complete ordered replay barrier.
  Regression cases cover sparse events, interrupted/out-of-order replay, and cursor
  resets without advancing the saved checkpoint. Dedicated recovery remains strict.
- All 39 chat-adapters browser tests passed, including shared setup after reload
  and existing provider coverage. The 20 Photon unit cases passed. An integration
  rerun initially hit the host's embedded-Postgres startup limit; this is a test
  environment failure, not a provider result.

The expanded unit suite has 22 passing cases, including shared attachment alias
ownership, header validation, and missing duplicate receipts. After merging master
and regenerating migration 0275, all 16 integration cases passed at code commit
`fc4e4f0a32d35e41e56f6698404fca64cee3f32b`. Full workspace typecheck, build, token
gates, and migration checks passed on that commit. The isolated instance then
restarted successfully, reported startup ready on that commit, and retained the
active shared-DM endpoint and linked identity. A broad `pnpm test:run` was started and stopped
when the host's shared-memory limit prevented the live isolated PostgreSQL from
restarting. Only this task's exited test database resources were removed. This
interrupted run is not a full-suite pass; current CI must qualify the final commit.

All 30 applicable CI checks passed on `a2a9319f3`, with two skipped checks. One
unchanged Cursor sandbox command-selection case initially exceeded its 10-second
timeout. The exact case passed locally in 735 ms, and the failed CI server shard
passed on its single rerun. Greptile rated that head 5/5 with no unresolved review
threads. The 22 Photon unit cases also passed in Linux CI, including native HEIC
conversion. Subsequent changes to this record add qualification evidence only;
the linked PR shows their current check status.

Photon's CLI manages projects and users; its terminal provider simulates chat UI.
Neither substitutes for actual Cloud iMessage delivery. The local Mac initially
classified the assigned number as RCS, while the participant's iPhone sent the
observed iMessage. No RCS/SMS fallback was enabled.

<a name="source-doc-connections-imessage-photon-verification--live-qualification-still-required"></a>

#### Live qualification still required

Dedicated-line credentials were unavailable during the initial implementation.
The Pro shared-DM journeys above passed; the remaining matrix must be completed
before release readiness. Live inbound receipt alone is not full qualification.
Record the tested commit, package versions, redacted project/line/chat IDs,
participants, timestamps, and observable results when running it.

| Live case | Status |
| --- | --- |
| Linked DM creates task and receives actual agent response | Passed with Pro shared DMs and the native Codex runner. |
| Enabled group with two linked people preserves attribution | Disabled for the approved Pro scope; dedicated-line live qualification remains unrun. |
| Unlinked sender cannot start work | Passed for the live shared-DM probe; sender discovered, zero conversations/tasks created. |
| Inbound/outbound photos and real iPhone HEIC | Passed for PNG, text file, synthetic HEIC, and an operator-supplied iPhone camera HEIC. The real photo produced a full-resolution JPEG preview and a byte-identical return of the received HEIC. |
| Native poll and text answer resume correct interaction | Passed, including sequential drafts, incomplete submission, explicit submission, and one poll continuation. |
| Approval rejection reason reaches canonical interaction | Passed, including missing-reason correction and native continuation. |
| Restart preserves DM/group replies and pending questions | Shared DM recovery and pending native poll passed; dedicated groups remain unrun. |
| Pause/resume/reconnect/removal enforce authority | Passed for Pro DMs. Removal archived the endpoint and connection, cleared secret bindings, and stopped intake. |
| Completed turn stays idle until fresh input | Passed. September 12 correction: two successive real follow-ups reopened PHOTON-17, with no new task. |
| Provider ambiguous-send/idempotency behavior | Real repeated key suppressed duplicates but returned no original receipt. Unknown-send recovery remains an operator action; no induced network-timeout test. |
| HEIF conversion on Linux glibc/Windows and deployment packaging | macOS arm64 and Linux CI conversion passed. Windows execution remains unrun. Linux musl has no packaged converter. |

Keep this channel behind the existing experimental gate. Mocked tests, synthetic
gRPC, and a visible catalog card do not establish these live results.

<a name="source-doc-connections-imessage-photon-verification--september-12-persistent-conversation-and-live-task-bubbles"></a>

##### September 12: persistent conversation and live task bubbles

The operator reported three messages creating PHOTON-15, PHOTON-16, and
PHOTON-17. Task completion had incorrectly been treated as the end of an
iMessage conversation, and channel admission did not emit the comment event
used by an open task page. The fix preserves the latest task until an explicit
`/new` or `/close`, publishes comment activity after its transaction commits,
and labels inbound human bubbles in both task-chat renderers.

Tested the fix in the isolated `codex/imessage-photon` worktree on September 12,
2026 at 13:56–13:57 America/Chicago, against the operator's existing Pro DM
endpoint (`99bebf95…3884`) and PHOTON-17 (`bd6d8379…ba15`). Left the task page
open and sent two authorized messages through Apple Messages to the same Photon
conversation, waiting for completion between sends. Both appeared without a
page reload and both reopened PHOTON-17. Its bubbles showed “Sent from
iMessage”; the agent returned “PHOTON-17 live follow-up received” and
“PHOTON-17 still one conversation” through Photon. The earlier task records
were preserved as history. No live `/new` was sent to replace the operator's
current conversation; explicit reset, close, stale controls, duplicate delivery,
restart, and dedicated-group continuity are covered by integration fixtures.

The live server was then restarted on `4d7222110`. A third message asked the
agent to repeat its previous reply. It appeared live on PHOTON-17 with its
iMessage label, and the agent returned the exact previous reply through Photon.
All 304 focused tests passed on that commit, and the existing Teams completion
boundary passed its separate regression test.

Interactive Storybook coverage lives under **Connections / iMessage Photon**.
It uses the production catalog card, three-step channel wizard, access and
management pages, and task message bubbles with explicitly simulated provider
actions. Thirteen stories cover catalog discovery, agent selection, credentials,
shared setup, multiple dedicated lines, missing allocation, loading, connecting,
outage recovery, reconnect, identity access, and persistent task follow-ups.
All 26 light/dark Playwright cases passed, including the 390px mobile layout.
The credential and mobile screenshots were inspected. Run with:

```sh
pnpm build-storybook
pnpm exec playwright test --config tests/storybook-visual/imessage-photon.config.ts
```

---

<a name="source-doc-connections-railway-review"></a>

## Railway implementation verification

来源 `doc/connections/RAILWAY-REVIEW.md`

<a name="source-doc-connections-railway-review--railway-implementation-verification"></a>

### Railway implementation verification

Updated: 2026-09-16. Implementation and local verification were performed on
2026-09-13. The change is published for review on a dedicated branch.
Live qualification remains open. Full GitHub CI passed on commit `303340f19`
before the source-deployment security follow-up below.

<a name="source-doc-connections-railway-review--thinking-path"></a>

#### Thinking Path

> - Paperclip controls the access that agents receive to external resources.
> - Apps already supplies remote MCP, OAuth, vault storage, grants and policies.
> - Operators need Railway service inspection, logs, deployments and container commands.
> - The hosted Railway server alone does not supply narrow governed tools for all these operations.
> - This change adds a branded connector and fixed direct operations inside the existing gateway.
> - Dedicated grant keys enable bounded commands in deployed containers.
> - Operators keep the existing action defaults and can require approval before execution.

<a name="source-doc-connections-railway-review--linked-issues-or-issue-description"></a>

#### Linked Issues or Issue Description

**Subsystem affected**

Apps catalog, connection setup, gateway execution, shared contracts and connection documentation.

**Problem or motivation**

An operator needs to authorize a Railway account once, grant access to selected
agents, and let them inspect and operate Railway resources through Paperclip.

**Proposed solution**

Use hosted OAuth for connection setup. Expose direct status/log/deployment tools
only after an actual API credential probe. Add separate container-key setup and
a fixed OpenSSH runner behind the same grant and policy checks.

**Alternatives considered**

A manifest alone cannot execute missing operational tools. The hosted general
agent has opaque internal effects. An unrestricted CLI runtime would bypass
per-action review and could inherit ambient credentials.

<a name="source-doc-connections-railway-review--what-changed"></a>

#### What Changed

- Added Railway's generated definition, curated entry, official marks and provenance.
- Added fixed GraphQL operations for service/deployment status, bounded logs,
  and redeploy/restart/rollback. Source deployment is blocked pending atomic
  provider repository/revision binding.
- Added grant-owned SSH key setup and container commands with host verification,
  target checks, deadlines, output caps and cleanup.
- Blocked the hosted general agent and staged-change acceptance. Preserved normal
  Allowed defaults and Ask-first policies. Kept changed-schema quarantine across reconnect.
- Added setup guidance, provider fixtures, lifecycle/SSH/gateway tests and browser verification.

<a name="source-doc-connections-railway-review--verification"></a>

#### Verification

Security follow-up on 2026-09-16: removed the source-deployment schema and mutation.
The provider block applies to old active catalog entries and normalized aliases
before refresh; refresh marks them disabled. Regression tests cover direct-client
and gateway denial before any upstream request. A repository preflight is no
longer used as authorization for source deployment.
All 386 focused Railway, catalog and gateway tests passed for this follow-up.

After rebase onto master on 2026-09-14, 440 focused provider, connection, gateway,
catalog and container-panel tests passed. The AppDetail and AppsConnect suites
passed another 196 tests. The new Apps entries on master are preserved.

Passing checks observed during the original implementation:

- 284 tests across the final Railway API, SSH, lifecycle, tool-access service and shared-definition suites.
- 59 generic-MCP tests. These cover callback/state/issuer binding and OAuth error paths.
- 62 gateway tests and 3 container-panel tests.
- AppDetail and AppsConnect UI suites passed as part of a 224-test targeted run.
- The browser test `tests/e2e/railway-catalog.spec.ts` passed against a throwaway
  instance. It checks the real gallery, logo, OAuth setup entry and visible limitations.
  It does not complete Railway account consent.
- `pnpm -r typecheck`, `pnpm build`, and `pnpm check:token-gates` passed.
- Local port 3100 serves the dev checkout, health reports `ok`, bootstrap is ready,
  the Railway brand asset returns 200, and the public OAuth metadata advertises
  the loopback callback. An unauthenticated browser reaches the sign-in page.

The full `pnpm test:run` attempt was stopped after failures outside the focused
Railway coverage and repeated database-startup timeouts. One related gallery
count expectation was fixed and the complete tool-access suite subsequently
passed. Other failures included five chat integration timeouts, three company
skills cases, native session-resume fixtures, and the CLI guidance scan finding
an existing local `.claude/settings.local.json` command. Native and CLI failures
were reproduced separately; no unrelated source or private settings were changed.
The full suite is **not green**, and later runner shards did not complete.

The pinned Rust 1.97.1 toolchain was used for full typecheck/build. Browser
output and detailed logs are retained locally as ignored QA output. No provider
credentials, private configuration, or unsanitized live captures are committed.

Follow-up after the operator connected locally: loopback consent and actual
tools/list succeeded. The initial direct API probe incorrectly requested projects
without a workspace ID. Railway returned HTTP 200 with a `Not Authorized` GraphQL
error; the same token accepted a query bound to the selected workspace. The fix
discovers a workspace through the hosted read, requires a workspace ID for direct
project listing, and recognizes GraphQL authorization errors without exposing
provider details or requesting broader OAuth scopes.

The repaired local connection reports direct API access available. Its 44 hosted
actions remain active; the 12 newly discovered direct actions remain quarantined
for review. Direct project, service and environment reads succeeded; the inspected
project has no services. No deployment or container operation was attempted.
The follow-up Railway suites passed 30 tests, the shared tool-access/gateway suites
passed 293 tests, and server TypeScript checking passed.
The live evidence contains only status and resource counts; it remains local.

Agent gateway proof, disposable service/deployment targets, HTTPS/customer-client
registration, logs, deployment, SSH enrollment/host trust, refresh and provider
cleanup still require operator-assisted proof. See
[RAILWAY.md](CATALOG-N-Z.md#source-doc-connections-railway) for the exact release checklist and setup.

<a name="source-doc-connections-railway-review--risks"></a>

#### Risks

- Live provider qualification remains outstanding. Advertised DCR is not proof
  that a particular account/client/callback combination works.
- OAuth authorization can cover more resources than one service. Metadata filters
  are not local authorization allowlists.
- Container commands have broad internal authority; timeout cannot guarantee remote
  child termination. Provider-side key removal is a separate operator action.
- Source deployment is unavailable until the provider can atomically bind the
  approved repository and commit. Existing deployments can still be redeployed,
  restarted or rolled back.
- No schema migration is needed. Rollback can remove promotion and direct dispatch
  while retaining connection data and the generic MCP path.
- The full test suite must be resolved before claiming release readiness.

<a name="source-doc-connections-railway-review--model-used"></a>

#### Model Used

OpenAI Codex, based on GPT-6, with tool execution and a separate read-only security
review agent. The exact serving deployment ID and context window were not exposed
in this session. The independent reviewer found no remaining concrete blocker
for a local preview; this is not a claim of completed live qualification.

<a name="source-doc-connections-railway-review--checklist"></a>

#### Checklist

- [x] I have included a thinking path that traces from project context to this change
- [x] I have specified the model used, with available version and capability details
- [x] I have checked ROADMAP.md and confirmed this PR does not duplicate planned core work
- [x] I have searched GitHub for duplicate or related PRs and linked them above
- [x] I have described the issue using the feature-request fields
- [x] I have not referenced internal Paperclip issues
- [x] My branch name describes the change
- [ ] I have run all tests locally and they pass
- [x] I have added or updated relevant tests
- [x] I have updated the connection documentation
- [x] I have documented the risks
- [ ] All Paperclip CI gates are green
- [ ] Greptile is 5/5 with no open follow-ups
- [x] I will address all reviewer comments before requesting merge

Unchecked release checks remain pending. Related Railway PRs #311, #939 and
#7861 concern hosting Paperclip on Railway, not governing Railway through Apps.
This implementation uses the existing governed Apps path described in ROADMAP.md.

---

<a name="source-doc-connections-task-reviews-verification"></a>

## Connection review verification — 2026-09-08

来源 `doc/connections/TASK-REVIEWS-VERIFICATION.md`

<a name="source-doc-connections-task-reviews-verification--connection-review-verification--2026-09-08"></a>

### Connection review verification — 2026-09-08

Implementation workspace: `/Users/dotta/paperclipai/branches/codex/reviews-in-task`.
Branch: `codex/reviews-in-task`, rebased on `master` at `8f099c3f8`.
The original verification below predates that rebase; final checks are recorded in the PR.

<a name="source-doc-connections-task-reviews-verification--acceptance-status"></a>

#### Acceptance status

The deterministic integration paths demonstrate both synchronization directions
and scripted-agent continuation. A real native Codex approval and continuation
also passed in the local test drive, as recorded below. Live Notion and the
remaining real model-runner journeys are **untested dependencies**. The PR records
the final repository and CI check results.

<a name="source-doc-connections-task-reviews-verification--inspect-the-ui"></a>

#### Inspect the UI

Storybook is running from this worktree on port 6018:

- [Interactive task](http://localhost:6018/?path=/story/chat-comments-connection-reviews--interactive-task)
- [All card states](http://localhost:6018/?path=/story/chat-comments-connection-reviews--all-states)
- [Connections queue](http://localhost:6018/?path=/story/chat-comments-connection-reviews--connections-queue)
- [Narrow layout](http://localhost:6018/?path=/story/chat-comments-connection-reviews--narrow)

Manual browser inspection covered light/dark presentation, the split approval
menu, keyboard approval, and dismissal/reopening. The final card shows only the app
icon, request description, and decision controls. Optional labels and details were
removed. Narrow controls fit without horizontal clipping.
The fixture queue can be resolved interactively to inspect its empty state.

<a name="source-doc-connections-task-reviews-verification--deterministic-browser-journeys"></a>

#### Deterministic browser journeys

Each journey creates a company, agent, and custom MCP connection in an isolated
embedded database. Ask first is configured through the permissions UI. The provider
returns fixture page names; **these are not real Notion pages**.

| Journey | Observed provider calls | Verified outcome |
| --- | ---: | --- |
| Approve in task | 1 | Stored call executes; resumed task posts Roadmap/Meeting notes; Connections pending item clears |
| Decline in Connections | 0 | One-click decline; open task updates; resumed agent reports decline |
| Always allow | 2 | Initial approved call and a later call with changed arguments; later task has no review |
| Provider failure | 1 | Human approval remains recorded; task shows execution failure and resumed agent reports it |
| Restart while waiting | 1 | Pending request survives actual server restart; approval executes once and task returns page results |

All journeys also exercise takeover dismissal/reopening, an ordinary comment while
pending, reload, and cross-tab synchronization. Review creation performs zero
provider calls. Traces and screenshots accompany each case.

[Open the evidence gallery](http://127.0.0.1:6020/) or the
[Playwright report](http://127.0.0.1:6020/report/). The final run passed all five
journeys in 1.4 minutes and released its port after teardown.

The local evidence directory is `.paperclip-runtime/reviews-evidence/`. It contains
the Playwright report, traces/screenshots, focused/full-check logs, baseline logs,
and `final-journey-identifiers.json` with request, invocation, interaction, and run IDs
from the passing port-3226 run. The report's attachments also contain
company/task/agent IDs and provider counts for its own run.

<a name="source-doc-connections-task-reviews-verification--automated-checks"></a>

#### Automated checks

- 384 focused gateway, policy/service, native bridge, and card/queue tests pass.
- 177 additional interaction route/service and policy tests pass.
- 18 startup tests pass after updating their app mocks with recovery services.
- 19 runner-catalog tests pass; the opt-in suite defines 16 local cells.
- Added scope/repair regressions pass: another agent/project still asks, explicit
  denial and changed definitions remain effective, concurrent approval executes
  once, multiple outcomes share one durable wake, and interrupted execution is
  never replayed.
- Repository `pnpm -r typecheck` and `pnpm build` pass.
- Runner harness TypeScript, token gates, migration safety, and Storybook build pass.
- `pnpm test:run` was run, but the repository-wide result is not green. Feature
  failures found in the initial run were corrected and their suites rerun above.
  Thirteen unrelated failures were reproduced at the same unchanged master commit:
  two workspace-runtime tests, four workspace-repair/control tests, three runtime
  exposure tests, two company-skill path tests, one instance-cleanup path test,
  and one worktree-seed spawn test.
  The initial general-server lane ended with 5,968 passed, 39 failed, and 31
  skipped tests across 498 files. Twenty failures were feature changes corrected
  and verified in focused reruns; six were transient file-resource/runtime-port
  failures that passed on rerun. The thirteen remaining failures reproduce on
  master. The fail-fast runner did not reach later workspace/serialized lanes.
  A complete green repository run is still required before PR-ready handoff.

<a name="source-doc-connections-task-reviews-verification--live-provider-dependencies"></a>

#### Live provider dependencies

The normal runner command was attempted with the opt-in flag and stopped with
`Missing runner E2E credentials: OPENAI_API_KEY, ANTHROPIC_API_KEY`.

The normal `test-drive --harness codex` command was also attempted from this
worktree. It bootstrapped a fresh isolated instance and reached startup recovery on
127.0.0.1:3105, then shut down with `No credential found. Set OPENAI_API_KEY`.
No Notion OAuth connection or real Notion page read was performed. The native Codex approval journey subsequently passed using existing local
ChatGPT authentication, as recorded below. Native ACPX Claude, legacy Codex CLI,
and legacy Claude CLI journeys remain unverified. The scripted process-adapter/browser evidence must not substitute for
those 16 acceptance cells or the four-profile real Notion exercise.

Provide the normal runner/test-drive credential setup and Notion account access
to complete those journeys. Secrets should remain in the normal local environment
or credential store, not in this report or chat.

<a name="source-doc-connections-task-reviews-verification--final-simplified-ui-verification"></a>

#### Final simplified UI verification

Before the master rebase, 155 component tests and all five browser journeys passed.
The final UI checks include the split approval menu, keyboard selection of Always
allow, and one-click decline. Evidence is in `.paperclip-runtime/reviews-evidence/minimal/`.
The browser run took 2.7 minutes; its restarted server required explicit process
cleanup after the tests completed. Live provider and model-runner dependencies
remain separate from this deterministic evidence.

<a name="source-doc-connections-task-reviews-verification--native-codex-approval-and-continuation"></a>

#### Native Codex approval and continuation

A real native Paperclip Runner agent used `gpt-5.6-sol` with existing local
ChatGPT authentication. Its initial run discovered the installed MCP fixture
action, called it with `query: "10 most recent pages"`, and yielded to a pending
server-owned review. The operator approved in the browser. The server executed
the stored request and delivered its result to a new native run.

- Source run: `106278a4-5411-41ba-b2a4-c150cdf7760d`.
- Action request: `7da846da-496f-4e6a-a151-0252e10f989c`.
- Continuation run: `18e11fe1-bd6a-4034-996e-e635d6cd57a6`.
- Final task status: `done`.
- Agent response: “The most recent fixture pages are **Roadmap**, **Meeting notes**,
  and **Product research**.”

The success card keeps the raw tool result collapsed. Expanding it displays
formatted JSON. The latest five-journey browser suite passed in 1.7 minutes and
checks separate source/reply run IDs, readable output, and result expansion.
This is real Codex execution against a local fixture, not live Notion evidence.

---

<a name="source-doc-connections-task-reviews"></a>

## Connection reviews in task history

来源 `doc/connections/TASK-REVIEWS.md`

<a name="source-doc-connections-task-reviews--connection-reviews-in-task-history"></a>

### Connection reviews in task history

An agent call governed by **Ask human / Ask first** creates a server-owned
`request_confirmation.payload.toolAction` interaction linked to the existing
`tool_action_requests` record. No provider call runs while this review is pending.
The default approval lifetime remains one hour.

The task feed keeps one record for each review. **Review request** opens the
composer takeover. Dismissing the takeover only hides it; the review remains
pending, ordinary comments do not supersede it, and the agent is not resumed.
Multiple reviews retain separate records and the existing takeover navigation.
The card shows the app icon and a short request description. Destructive actions
retain destructive approval styling. Audit metadata and signed arguments remain
on the underlying review record.

**Approve & run** executes the signed, stored arguments once. **Decline** executes
nothing in one click. Both the task and Connections queue use
one decision transaction; a decision removes the pending queue item while its
history remains on the task. The human decision, resolver, remembered permission,
and execution outcome remain separate. Provider failure does not turn an approved
decision into a decline. Successful results stay collapsed behind the status chevron;
expanding it shows formatted JSON (or plain text). The resumed agent processes the
recorded result in a new turn and writes the user-facing answer. Live activity
invalidation refreshes both surfaces, with existing polling/reconnect reconciliation
retained.

<a name="source-doc-connections-task-reviews--remembered-permission"></a>

#### Remembered permission

Choose **Always allow** from the split button beside **Approve & run**. It
atomically saves approval and an action-wide trust rule for the
same agent, connection, and action, restricted to the originating project when one
exists. Future argument values may differ. The menu item exposes the scope through
its tooltip and accessible description; the receipt records the saved permission. If saving the rule
fails, the approval transaction rolls back and no provider call runs.

The rule remains bound to the reviewed catalog definition/schema. Changed
definitions require review again. Revocation, explicit denial, connection access,
and formal approval requirements remain effective. Manage/revoke rules through the
existing Connections trust-rule controls.

The accept/approve endpoints support optional `rememberAction: true`; omission
continues to approve once. Trust-rule promotion supports `argumentMode: "action"`;
its existing omitted/`"exact"` mode continues to bind exact argument values.

<a name="source-doc-connections-task-reviews--governed-waiting-and-recovery"></a>

#### Governed waiting and recovery

The gateway returns `approval_required` with the linked request/interaction IDs
and instructions to finish unrelated work, then yield `in_review` without retrying
or claiming completion. Agent task completion is rejected while a linked action
is pending, approved, or executing. Provider execution is server-owned.

`tool_action_deliveries` is a durable, content-free outbox keyed by action request.
It refers to the authoritative request, invocation, and interaction instead of
copying provider data. Once the originating runs have ended and no other task
interactions remain pending, ready outcomes are batched into one continuation
wake. The wake includes the recorded result/decline and instructions not to repeat
the operation. Native runners materialize validated server-owned interaction
outcomes; legacy runners receive the wake context and agent message. Existing
scheduler eligibility and budget gates still apply. Closed tasks retire receipts;
reassignment does not deliver the old agent's outcome to another agent.

Startup and periodic sweeps recover committed approvals, undelivered outcomes,
expiry, and incomplete feed projections. An execution left in progress for ten
minutes is marked failed with `tool_execution_outcome_unknown`. Its external
outcome is uncertain: inspect the provider before retrying. It is never
automatically replayed. This grace period exceeds the current approved-call timeout.

Migration 0249 adds the outbox and a partial unique wake-idempotency index.
The index is built transactionally; migration can briefly block wake-table writes
while PostgreSQL scans an existing large table. No external payload is added to the
outbox.

<a name="source-doc-connections-task-reviews--verification-workflows"></a>

#### Verification workflows

Run the credential-free, isolated browser suite:

```sh
PAPERCLIP_E2E_PORT=3222 pnpm exec playwright test -c tests/e2e/connection-reviews.config.ts
```

This starts a dedicated embedded database/server and local MCP fixture, configures
Ask first through the UI, and verifies approve, decline, remembered permission with
changed arguments, dismissal/reopening, ordinary comments, cross-tab queue/task
updates, provider failure, and restart while waiting. Assertions include useful
agent results and provider invocation counts. Screenshots, JSON journey identifiers,
and traces are attached to the Playwright HTML report. The deterministic agent is a
scripted process adapter; these results do not prove model-runner behavior.

Run the opt-in, local model-runner matrix with the harness's normal credentials:

```sh
PAPERCLIP_RUNNER_E2E_CONNECTION_REVIEWS=1 pnpm test:e2e:runner -- --suite connection-reviews
```

The 16 cells cover approve, decline, always allow, and restart/resume for native
Codex, native ACPX Claude, legacy Codex CLI, and legacy Claude CLI. Qualified model
settings come from the existing runner catalog. This flag does not expand the
normal hosted/Daytona matrix. The fixture MCP provider is real HTTP but is not
Notion; live Notion evidence must be reported separately.

For a real Notion test, start `paperclipai test-drive` from this checkout using
valid provider credentials, verify its process checkout/port ownership, connect
Notion normally, set an available read-only search/list action to Ask human, and
perform the same approve/decline/always-allow journeys for all four profiles.
Capture request/run IDs, screenshots, traces, and actual page results. Missing
credentials or account/provider access are untested dependencies, never a pass.

<a name="source-doc-connections-task-reviews--storybook"></a>

#### Storybook

```sh
pnpm --filter @paperclipai/ui exec storybook dev -p 6018 -c storybook/.storybook --no-open --ci
```

Open **Chat & Comments / Connection Reviews**. The production task thread/card and
Connections queue cover pending, dismissed/reopened, multiple requests, each
submitting action, recoverable errors, concurrent resolution, approved/executing,
success/failure, decline with/without a reason, expiry/cancellation, remembered
scope/receipt, approval options, narrow layout, and queue/empty states. The global
theme toolbar switches light/dark. Story actions simulate server responses; use the
browser suite for integration proof.

Provider output, execution errors, and review notes travel in the continuation's
`untrustedToolResults` field, separate from its control instructions. Both native
and legacy wake prompts render those fields as fenced JSON with an explicit
untrusted-data boundary. Embedded provider instructions cannot grant permission
or change the task's continuation policy. Wake materialization redacts secrets
and bounds each text field before rendering.

A continuation includes at most eight shortened result records and caps the
serialized wake context at 32 KB. It links to the task interaction API for all
full outcomes and instructs the agent to retrieve omitted or incomplete results
before finishing. A committed receipt cutoff preserves acknowledgement of that
referenced set across restart, without putting an unbounded ID list in the wake.
Task review queries reconcile every 20 seconds if a live event is missed.

---

<a name="source-doc-connections-understanding-github-pr-review-bots"></a>

## Understanding GitHub PR review bots

来源 `doc/connections/UNDERSTANDING-GITHUB-PR-REVIEW-BOTS.md`

<a name="source-doc-connections-understanding-github-pr-review-bots--understanding-github-pr-review-bots"></a>

### Understanding GitHub PR review bots

A bot can review your PR, leave comments, and give it a 3/5 without preventing
anyone from merging it. That can feel surprising: if the review failed, why
would GitHub still allow the merge?

The missing piece is that **making the bot a required PR check needs a separate
GitHub repository setting**. GitHub lets you get feedback from a bot without
committing to making that feedback a merge requirement.

**Installing the bot, deciding when it runs, and requiring its result before
merging are three independent choices.**

Here's how they fit together in what we built:

1. **Install the App:** give the bot access to your repository and let GitHub send it notifications.
2. **Choose its triggers:** tell Paperclip when those notifications should cause the agent to review.
3. **Require its check, if you want to:** tell GitHub whether merging must wait for a passing result.

There is also a translation between the second and third choices: the agent's
“3/5” or “5/5” has to become a check result that GitHub understands. We'll walk
through that too.

Imagine we are setting up a bot for a repository that merges PRs into `main`.
We want to understand each choice before turning all of them on. For the full
onboarding procedure, see [GitHub chat and review bots](#source-doc-connections-github-review-bot).

<a name="source-doc-connections-understanding-github-pr-review-bots--1-installing-the-github-app-gives-the-bot-access-and-event-notifications"></a>

#### 1. Installing the GitHub App gives the bot access and event notifications

First, the bot needs a way to participate in your repository. You install the
GitHub App on the repositories you choose. Its permissions let it read code,
post comments and reviews, and publish checks.

This establishes what the bot is allowed to do. It does not yet mean “review
every PR,” and it does not mean “nobody can merge without this bot.” Those are
the choices we'll make later.

The App also has a **webhook URL** pointing to Paperclip. A webhook is simply
GitHub sending an HTTP notification to that address when something happens.
This is how Paperclip learns about your PR without repeatedly asking GitHub
whether anything has changed.

Here are the notifications involved:

| What happens on GitHub | Webhook received by Paperclip |
| --- | --- |
| Someone comments on an issue or in a PR's main conversation | `issue_comment` |
| Someone comments in an inline PR review thread | `pull_request_review_comment` |
| Someone opens a PR | `pull_request`, with action `opened` |
| Someone pushes new commits to an existing PR | `pull_request`, with action `synchronize` |

For example, you write `@your-bot please review this PR`. GitHub sends the comment
to the App's webhook, and Paperclip recognizes an authorized request in its
text. There is no separate GitHub mechanism that understands what an AI review
should do; that interpretation belongs to Paperclip.

Our connector does not require a GitHub Actions workflow file in the repository.
Paperclip receives the event and runs the assigned agent in an ordinary
Paperclip task. The bot's App identity supplies its governed GitHub tools.

GitHub installation access and Paperclip's enabled repositories are separate
controls: the App needs access on GitHub, and the repository must also be enabled
for this bot in Paperclip.

See [GitHub's webhook documentation](https://docs.github.com/en/webhooks/webhook-events-and-payloads).

<a name="source-doc-connections-understanding-github-pr-review-bots--2-paperclips-configuration-decides-which-notifications-start-a-review"></a>

#### 2. Paperclip's configuration decides which notifications start a review

Now the bot can hear about repository activity. The next choice is which of
those notifications should actually start work.

That choice matters because you may want help only when you ask for it. Or you
may want every eligible PR reviewed as soon as it opens. Both setups use the
same GitHub App and webhook; Paperclip's configuration changes what happens
after the notification arrives.

You can choose:

- **Mentions only:** someone must explicitly ask the bot to review.
- **Automatic reviews:** review new PRs, updated commits, or other selected events.
- **Both:** review automatically and also accept requests to review again.

Opening a PR, reopening it, marking it ready for review, and pushing new commits
are independently configurable events. Automatic reviews also respect the
configured author, draft, branch, label, and repository restrictions.

Suppose you open our example PR with **mentions only** enabled. GitHub still
notifies Paperclip that the PR opened, but Paperclip does not start an automatic
review. When you add `@your-bot please review`, that authorized request starts
the assigned agent.

If you enable **automatic reviews on new PRs**, opening the same PR starts the
review without anyone mentioning the bot. You can separately enable reviews
for new pushes, or require a fresh mention for those later assessments.

An authorized manual request can bypass automatic scheduling filters. It cannot
bypass repository restrictions, excluded files, or the requester's permissions.

A mention in an ordinary issue starts a task conversation; a PR rating check
concerns a particular PR commit. Ordinary follow-up discussion does not change
the rating. Repeat review requests continue the PR's existing Paperclip task.

<a name="source-doc-connections-understanding-github-pr-review-bots--3-the-agents-score-becomes-a-github-check-result"></a>

#### 3. The agent's score becomes a GitHub check result

At this point the agent has done a review. Suppose it finds a problem and gives
our PR a **3/5**. What does GitHub do with that number?

On its own, nothing. **GitHub has no built-in concept of 5/5.** It does not read a
bot's comment and infer that “3/5” should prevent merging. The score belongs to
Paperclip's assessment format and rating policy.

To make the result usable by GitHub's merge rules, Paperclip translates the
assessment into a **check run** named **Paperclip Review**. This is the same
kind of GitHub object you see for a build or a test result.

The agent submits a structured assessment containing the reviewed commit,
score, findings, rationale, and coverage. Paperclip validates the result and
compares it with the configured threshold. The agent does not directly choose
an arbitrary passing check result.

With a minimum score of 5:

```text
Agent submits a complete assessment: 3/5
    → Paperclip validates it
    → Paperclip reports failure to GitHub

Agent submits a complete assessment: 5/5
    → Paperclip validates it
    → Paperclip reports success to GitHub
```

You can therefore see both a comment saying “3/5” and a red **Paperclip Review**
check on the PR. The comment explains the result to a person. The check gives
GitHub a result its rules can use. The check is attached to the exact commit
the agent reviewed.

| Review situation | What the check reports |
| --- | --- |
| Waiting for the agent | Queued |
| Agent is reviewing | In progress |
| Complete assessment meets the threshold | Success |
| Complete assessment falls below the threshold | Failure |
| Incomplete assessment or execution that cannot finish | A non-passing result requiring attention |
| Complete assessment in report-only mode | Neutral; a low score does not fail the check |

The threshold defaults to 5/5 and can be set from 1–5. An incomplete assessment
cannot pass. Report-only mode is useful for feedback without enforcing a score;
it is not a substitute for a required score threshold.

For our Storybook example, the configured review instructions ask the agent to
generate and build stories, render the pages, and look for visible `oogabooga`.
A complete run finding the word scores 5/5; a complete run finding no matching
page scores 3/5. A build failure leaves the assessment incomplete. With a 5/5
threshold, only the first outcome passes.

See [GitHub's Checks API guide](https://docs.github.com/en/rest/guides/using-the-rest-api-to-interact-with-checks).

<a name="source-doc-connections-understanding-github-pr-review-bots--4-githubs-repository-rules-decide-whether-the-check-blocks-merging"></a>

#### 4. GitHub's repository rules decide whether the check blocks merging

Our example PR now has a red **Paperclip Review** check. We still have one choice
left: should that result prevent merging?

**A bot can publish a failing check without preventing a merge.** GitHub allows
checks to provide optional feedback. The repository owner decides which checks
are important enough to require before code reaches a branch such as `main`.

That is why installing the bot or enabling automatic reviews does not create a
merge requirement. You might want to try a reviewer and inspect its feedback
before making the whole team's merges depend on it.

To make its result mandatory, a repository administrator configures a rule
that means: **“PRs into `main` need a passing Paperclip Review check.”**

A typical setup is:

1. Install and configure the bot, then let it publish its first **Paperclip Review** check.
2. Open the repository's **Settings → Rules → Rulesets**.
3. Create or edit a branch ruleset targeting the branch you merge into, such as `main`.
4. Enable **Require status checks to pass** and add **Paperclip Review**.
5. Select the bot App as the expected source where available, so a result from a different integration does not satisfy the requirement.
6. Set the ruleset's enforcement to **Active** and choose bypass permissions deliberately.

A classic branch-protection rule can also require the check. Organization rules
may already impose requirements on a repository. Paperclip does not automatically
change these GitHub rules when you install or configure a bot.

**Requiring the check does not itself start the agent.** It tells GitHub to wait
for the result. The trigger configuration in Paperclip still decides when the
agent runs.

For example, you can require the check while leaving the bot in mentions-only
mode. That is a valid setup: someone must explicitly ask for a review before
the PR can satisfy the merge rule. Turning on automatic reviews removes that
manual initiation step; it does not make the merge rule stronger.

If nobody triggers a required review, the missing result prevents merging for
users subject to the rule. If the connector receives a PR event but automatic
execution is disallowed under its configured rating policy, it can publish
**Authorized manual review required**. An authorized mention can then start the
review.

GitHub plan and repository visibility affect whether these rules are available.
Verify that the rule is active and applies to the target branch; a visible check
alone does not prove merge enforcement. Configured bypass rights still apply.

See [available rules for GitHub rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets)
and [creating a repository ruleset](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/creating-rulesets-for-a-repository).

<a name="source-doc-connections-understanding-github-pr-review-bots--the-four-useful-combinations"></a>

#### The four useful combinations

We can now put the two behavior choices next to each other. This is why
“the bot reviews PRs” does not, by itself, tell you whether it runs automatically
or whether its result is mandatory:

| Review trigger | GitHub requires Paperclip Review? | What happens |
| --- | --- | --- |
| Mentions only | No | Optional review when someone asks. Its failing check alone does not block merging. |
| Automatic | No | Automatic feedback. Its failing check alone does not block merging. |
| Mentions only | Yes | Merging waits until someone requests a review and the required check passes. |
| Automatic | Yes | Reviews run automatically. Merging waits for the required check to pass. |

Other repository rules, including formal review requirements, may independently
block a merge in any of these scenarios.

<a name="source-doc-connections-understanding-github-pr-review-bots--what-happens-when-someone-pushes-again-or-mentions-the-bot-again"></a>

#### What happens when someone pushes again or mentions the bot again?

Suppose the agent gives our PR a 3/5 and the required check fails. You fix the
problem and push another commit.

GitHub now needs an assessment of that new code. A check result belongs to the
commit it assessed: even if the previous version had passed, that result would
not establish that the new version is good.

What happens next depends on the trigger choice we made earlier:

- **Automatic push reviews enabled:** the push notification starts a new review.
- **Push reviews disabled:** you write `@your-bot please review again` to start it.

The agent reviews the new commit, submits a complete 5/5, and Paperclip publishes
a successful check. The PR has now satisfied **this** merge requirement. Other
required checks or human approvals may still be outstanding.

A repeat review mention can also request a fresh assessment of the same commit.
The conversation continues in the same Paperclip task, with review history
retained and one current summary updated. Old executions cannot overwrite the
latest head's assessment.

See [GitHub status checks](https://docs.github.com/en/pull-requests/reference/status-checks).

<a name="source-doc-connections-understanding-github-pr-review-bots--how-the-agent-replies"></a>

#### How the agent replies

The agent chooses what to send through its task-scoped GitHub tools. For
discussion, it uses `comment`. For a review, `submit_review` publishes the
assessment summary and updates the check. It should not add another comment
just to announce that the review is complete.

Paperclip keeps one main comment per bot per PR, posted only once results (or
a terminal status notice) are ready rather than creating a placeholder
“Working on this…” or “Review queued…” comment up front. Automatic PR reviews
show live progress on the GitHub check run (`in_progress` as soon as the review
is admitted, using either **Paperclip Review** or the bot’s configured check
name), while comment `@mentions` are acknowledged immediately with an `eyes`
reaction that is cleared when the bot replies. Pushes and repeat requests reuse
the main PR comment. The agent can optionally post or edit progress with
`update_comment` during longer work, and its final `comment` or review summary
replaces that comment; inline-only reviews close any existing progress comment
with a link to the finding. Coalesced PR requests share the main comment; issue
and inline threads keep per-request responses.

When a finding is eligible for an inline comment but its line and side are
outside the available GitHub diff, Paperclip includes it in the review summary
if summary publication is enabled. The inline comment toggle and minimum
severity also apply to this fallback. A retry can omit fallback findings when
the policy tightens. It only includes findings that were eligible at submission.
Findings with valid locations still appear inline. For inline-only reviews,
the reviewer must correct invalid locations for findings eligible for publication
before submitting.

The runner's final text stays inside the Paperclip task. If a run ends without
a tool reply, Paperclip updates the working comment with a safe notice and a
link to the task. A real question can link to its answer form in Paperclip.
Maintenance clears stale working states after recovery stops, and requests saved
while the task is blocked show a paused notice. A leading mention addressed to
another recipient, such as `@greptile review`, does not wake this bot unless the
message also explicitly mentions it.
A confirmed reply suppresses fallback notices. Pending or uncertain tool
delivery prevents a duplicate reply while its receipt is resolved. A check
alone does not count as a conversation reply.

<a name="source-doc-connections-understanding-github-pr-review-bots--formal-approve-and-request-changes-reviews-are-separate"></a>

#### Formal Approve and Request changes reviews are separate

GitHub also supports formal PR reviews: **Approve**, **Request changes**, and
comment-only reviews. These participate in GitHub's review policies, which are
separate from required status checks.

This is another place where the word “review” can be confusing. We have been
talking about an agent assessing code and producing a check. Clicking GitHub's
**Approve** button—or having a bot perform that action through the API—is a
separate operation.

You may want the agent's assessment to be mandatory while still reserving
approval for a human. Requiring the bot's check and separately requiring human
review lets you express both expectations.

Three things can therefore appear on the same PR:

| Item | What it means |
| --- | --- |
| A summary comment saying “5/5” | The bot's explanation of its assessment. |
| A successful **Paperclip Review** check | The validated assessment satisfied the configured rating policy for that commit. |
| A formal **Approved** review | The bot explicitly performed GitHub's approval action under separately enabled permissions. |

A 5/5 does not automatically submit a formal approval. A formal approval does
not turn a failing check green. Neither replaces other required checks or human
review requirements.

Paperclip's **APPROVE** and **REQUEST_CHANGES** permissions are individually
configurable and both off by default. Enabling an action allows the agent to
request it through a governed tool; it does not automatically perform it.

See [GitHub's protected-branch and review requirements](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches).

<a name="source-doc-connections-understanding-github-pr-review-bots--a-practical-setup-for-an-automatic-required-reviewer"></a>

#### A practical setup for an automatic required reviewer

- Install the App on the intended repositories and enable them in Paperclip.
- Enable reviews on new PRs and updated commits, plus authorized repeat mentions.
- Set the minimum score to 5/5.
- In GitHub, require **Paperclip Review** for the target branch, using the bot App as its expected source where available.
- Keep formal bot approvals off unless you specifically want that separate action.
- Configure any human approval requirements independently.

With that setup, opening a PR starts the agent, the assessment becomes a check,
and GitHub waits for that check to pass. A push starts a fresh assessment of the
new code, and a mention lets you explicitly ask for another review. Each part
has its own job, and you choose each one deliberately.
