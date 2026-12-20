# Connection catalog A–M · 2

[第 1 部分](CATALOG-A-M.md) · **第 2 部分**

- [iMessage Photon](#source-doc-connections-imessage-photon)
- [LinkedIn Connection](#source-doc-connections-linkedin)
- [MCP Apps: interactive views in the task chat](#source-doc-connections-mcp-apps)
- [Machine sign-in (MCP OAuth client credentials)](#source-doc-connections-mcp-client-credentials)
- [MCP elicitation: an app's question, answered in the task chat](#source-doc-connections-mcp-elicitation)
- [Progress for long MCP tool calls](#source-doc-connections-mcp-progress)
- [MCP Protocol Versions in Paperclip's MCP Client](#source-doc-connections-mcp-protocol-versions)
- [MCP Skills: skills that connected apps publish](#source-doc-connections-mcp-skills)
- [MCP Tasks: long provider calls that survive timeouts, restarts, and deploys](#source-doc-connections-mcp-tasks)
- [Hosted MCP qualification — 2026-10-09](#source-doc-connections-easy-mcp-batch-2-2026-10-09)
- [GitHub Copilot runtime connection](#source-doc-connections-github-copilot)

<a name="source-doc-connections-imessage-photon"></a>

## iMessage Photon

来源 `doc/connections/IMESSAGE-PHOTON.md`

<a name="source-doc-connections-imessage-photon--imessage-photon"></a>

### iMessage Photon

**Status: experimental. Live end-to-end staging qualification is pending before graduating out of `enableChatConnectors`.**

This channel connects one agent to Photon Cloud. Pro shared allocation supports
DMs; dedicated lines also support explicitly enabled groups. A linked
Paperclip person can send a DM, exchange files, answer questions, and respond to
ordinary confirmations. Each conversation remains attached to a Paperclip task.
The connection is a channel with `chat_sdk` transport, not an MCP tool connection.

<a name="source-doc-connections-imessage-photon--prerequisites-and-setup"></a>

#### Prerequisites and setup

1. Enable the existing experimental chat-connectors setting. Open **Plugins →
   iMessage Photon**, or the agent's **Channels** panel.
2. In the [Photon dashboard](https://app.photon.codes/), obtain a project ID
   and project secret. Paperclip checks the project's actual allocation. Pro
   shared allocation is eligible for DMs only. Enroll each sender in the Photon
   project's **Users** page and find their assigned number in **Get started**.
   This enrollment does not authorize them in Paperclip. See Photon's
   [line model](https://photon.codes/docs/spectrum-ts/providers/imessage/connection-and-routing).
3. Choose one invokable agent. Enter the project ID and secret, inspect the
   allocation. Connect shared DMs, or select a dedicated line. A single eligible dedicated line is selected
   automatically. A number already reserved by any non-archived endpoint in
   this instance cannot be selected, including a paused or revoked endpoint.
   Shared projects have the same exclusive reservation by project ID. Their
   assigned numbers may differ by sender and are not represented as owned numbers.
4. Send a fresh message to the displayed dedicated number, or to the sender's
   assigned number from Photon for shared DMs. Link the discovered Messages
   identity through Paperclip's identity confirmation flow. Send another fresh
   message from that linked person. Setup completes only after a task is created
   and an actual agent response is published successfully.
5. With a dedicated line, to use a group, add the number in Apple Messages and send a message to discover
   it. Enable the group in Paperclip's Settings page, then send a fresh request.
   Discovery does not enable a group or replay the discovery message as work.

The server needs outbound HTTPS to `spectrum.photon.codes` and TLS gRPC to the
selected `<line-id>.imsg.photon.codes:443` endpoint, or
`imessage.spectrum.photon.codes:443` for a shared project. No public webhook, Mac Messages
permissions, Spectrum application runtime, or additional agent loop is needed.

Project secrets are write-only and vaulted. Inspection is restricted to connection
managers and returns project identity, line IDs, phone numbers, and eligibility;
it does not return credentials or line tokens. Agents never receive the project
secret. The server holds short-lived line tokens in memory, renews before expiry,
and checks that the project, line, and number have not changed. Every operation
uses that selected line. Replacing credentials must preserve the same identity;
connect a different identity with a new endpoint.

Setup and inspection distinguish credential/allocation errors (HTTP 422), quota
limits (429), temporary provider outages (503), and invalid upstream responses
(502). An outage does not mean valid credentials need replacement. A failed
reconnect leaves the existing credential binding intact.

<a name="source-doc-connections-imessage-photon--conversation-and-access-rules"></a>

#### Conversation and access rules

DMs are enabled by default. Dedicated groups start disabled; shared channels
reject groups at admission, publication, and settings changes. Unlinked people cannot
start work unless an operator explicitly enables that setting. Identity links
use the provider-authenticated sender address and service. A phone number and an
Apple-account email are separate identities; names and group membership do not
grant Paperclip authority. Revoked links and inactive/viewer memberships cannot
answer interactions. Guest work retains the shared channel restrictions.

Enabling a group makes the agent's responses visible to everyone in that group.
It does not authorize every participant to start work. Every authorized message
in an enabled group can start or continue work without a mention. Group names
and participants are displayed in Settings. If the agent's number leaves the
group, that destination becomes unavailable and publication is blocked.

DMs and groups are linear conversations. An authorized request starts a task;
follow-ups append to the current generation through the ordered delivery queue.
Completing a task ends the current turn. The next message reopens that same task,
including after a server restart. Incoming messages appear live on the open task
as user bubbles labeled “Sent from iMessage.” `/status` shows the current task,
`/close` closes the conversation,
and `/new` closes the current generation so the next request starts a new task.
Quoted message GUIDs and multipart references are retained as task context.
Quotes do not create separate tasks. A quoted control from an older generation
cannot close a newer task. Outgoing echoes, read receipts, typing, and nonhuman
system messages do not start agent work. Paperclip acknowledges inbound messages
with tapback reactions (`👀`), and inbound iMessage tapbacks from linked senders
are recorded as auditable social signals on the linked message without starting
agent work or acting as approvals.

Messages, tasks, assets, publications, identities, and state remain company-scoped.
Number and shared-project reservations are deliberately instance-wide. Task assignment, budget
limits, pauses, approvals, and native/legacy execution continue through the
existing Paperclip services.

<a name="source-doc-connections-imessage-photon--questions-and-confirmations"></a>

#### Questions and confirmations

Ordinary `ask_user_questions` uses native polls for closed single-choice questions
with 2–10 options. Prompts include a text alternative. Correlation uses the returned
poll message GUID and option IDs; duplicate titles and option labels are not lookup
keys. Responses from other devices, added options, missing actors, expired prompts,
and later vote changes cannot undo a completed decision.

Reply to the exact prompt, or use `/answer <reference>[.<question>] <value>`.
Numbered choices, comma-separated multiple choices, custom text, and optional
`skip` answers are supported. Questions appear sequentially. Multiple-question
sets save a separate draft for each person and require `/submit <reference>`.
Paperclip's canonical validators check required answers and selection/numerical
rules before resolution. Different people cannot contribute to the same draft.

Ordinary `request_confirmation` offers explicit Accept/Reject. A required rejection
reason is collected through a correlated text response. Target revision, audience,
current identity, task generation, endpoint status, and permissions are rechecked
at submission. Responses resolve through the canonical interaction service and
its durable continuation delivery. A terminal acknowledgement is published once.
Arbitrary “yes” messages and tapbacks never constitute approval.

Credential proposals, connection authorization, governed tool actions, and review
kinds that need the full review surface remain in Paperclip. The channel supplies
a task link and instructions. No individual-iMessage web permalinks are fabricated.

<a name="source-doc-connections-imessage-photon--photos-and-files"></a>

#### Photos and files

Text, JPEG/PNG/WebP/GIF, allowed documents, audio, and video use Paperclip's existing
attachment policy and byte limits. Provider upload allowances do not raise those
limits. Attachments are source-bound to the selected line, chat, message, and
attachment GUID before downloading. The server verifies that ownership again on
recovery, bounds metadata, streamed bytes, time, and decoded image dimensions,
and reports rejected/unavailable files in the task. A not-yet-ready attachment
retries before waking the agent, without creating another comment.

HEIC/HEIF are included in the default attachment policy; operator overrides still
win. The original remains downloadable and a JPEG derivative supplies browser
preview and image input to the agent. The derivative records its source attachment
and hashes. Conversion runs in a separate process with input/output/pixel limits
and a deadline. `heif2jpeg@0.1.6` publishes macOS, Windows, and Linux glibc packages
for x64/arm64; it does not publish Linux musl binaries. A missing or failed converter
retains the original and reports preview unavailability. Only macOS arm64 has been
executed locally for this change; other platform binaries still require qualification.

Live Photo stills and policy-allowed companion videos are retained as attachments
on the same message. Native Live Photo reconstruction is not implemented. Outbound
files require the existing task/company/agent/originating-run authorization. The
server uploads actual bytes; it never sends private storage URLs to Photon.

<a name="source-doc-connections-imessage-photon--publication-and-recovery"></a>

#### Publication and recovery

Only output classified for external publication is sent. Internal commentary,
reasoning, raw tool output, and credentials stay internal. Final responses use
normal bubbles and the channel refreshes typing while work runs. Text is split at
paragraph boundaries with a 4,000-Unicode-code-point target and preserved order.
Source-message reply references are used when the originating run identifies one.
Every text part, attachment message, poll, and explicitly staged correction has a
stable `clientMessageId` and immutable payload. Upload completion is recorded before
the attachment message is sent. Native edits have a bounded window; ordinary final
responses and acknowledgements are separate messages, never token-by-token edits.

A timeout after transmission is **delivery unknown**. Inspect the activity record
and known Photon receipts, then use Paperclip's operator resolution/retry controls.
Do not retry by creating another publication or changing its key. Explicit retries
reuse the original key and payload. Similar text is not evidence of delivery. An
ambiguous upload without a recorded receipt also needs operator review.

On a managed instance whose Cloud supports the encrypted Photon receiver,
normal channel configuration can hand intake to Cloud while keeping the channel
enabled. The handoff retains the exact company, endpoint, credential generation,
intake cutoff, and checkpoint. Cloud stores encrypted deliveries and wakes the
App; the App still checks the current sender, destination, task, and permissions
before importing work. It acknowledges only the durably accepted ordered prefix.
An instance without that capability retains its normal local receiver.

One elected receiver holds the endpoint lease. Live streams notify a serial
catch-up reader. The reader advances its checkpoint only after preceding events
are durably admitted or classified, including irrelevant events. It deduplicates
provider sequence and message identity independently and reconstructs chats,
attachments, and poll mappings from persisted state after restart.

Dedicated recovery requires adjacent sequence numbers. The shared gateway's
project-filtered feed has increasing, non-adjacent sequences. Shared recovery
commits its checkpoint only after the complete replay barrier and every preceding
admission succeed. Interrupted or out-of-order replay retains the previous cursor.
Shared channels do not subscribe to the unsupported group stream.

The pinned SDK's public catch-up iterator discards sequence-only/unknown-variant
frames. Paperclip's small authenticated gRPC recovery transport retains their
sequence while delegating known event decoding to the SDK. This prevents false
history gaps without silently skipping a frame. A missing/reset cursor or an
actual history gap stops in Attention. Initial historical messages establish a
checkpoint but do not create old tasks automatically.

Pause stops execution and external publication while retaining already accepted
pending work. Another authorized operator can resume an existing handoff without
replacing its original ownership. Connection-management permissions are checked
for each configuration change. If the original Cloud owner is still retiring,
Resume first reconciles that same retirement and keeps the connection paused
until it settles. A later Resume retries the retained duty; credentials and
bindings remain intact, and current management authority is checked again after
the wait. Resume establishes a new intake cutoff, so messages deliberately
suppressed during pause do not become work. Outage recovery catches up eligible
missed messages. Disconnect archives the endpoint, stops streams, invalidates
interaction authority, and removes owned secret bindings. It does not delete the
Photon project, number, subscription, or Messages history. Hiding experimental
UI alone does not disconnect existing channels. A Cloud handoff or retirement
cannot report completion from an expired lease or a missing local runtime alone:
it retains unconfirmed resource-close, delivery, and acknowledgement work.
Shutdown joins the same owned receiver and adapter resources; a failed close
remains retryable on that owner. Normal authorized Retry preserves the original
handoff and publication identities rather than replacing uncertain work with a
new send. An unknown retirement keeps its credential-cleanup responsibility
until normal acceptance and resource closure are confirmed.

If the final handoff write succeeds but its response is lost, normal recovery
releases the same confirmed-closed receiver before admitting useful Cloud work.
It revalidates the current resource and lease; uncertain ownership continues to
block sleep.

Reconnect first settles the original receiver. On the same verified project and
line, it carries the exact durable checkpoint across credential and configuration
generation changes. Each authority update commits with the normal credential or
configuration transaction, so a failed final write can be retried without
replaying the accepted prefix. Missing or foreign checkpoint authority still
requires operator recovery; reconnect does not bless unverified history.

After process replacement, a current authorized receiver lease may recover useful
intake from the exact tagged durable checkpoint even while an old local resource
is physically unconfirmed. This restores business delivery, not a close receipt.
The old descriptor and retirement debt remain; a missing UUID, expired lease, or
controller fence never means that its SDK sockets closed. Newly allocated local
receivers save their real process birth and namespace before construction. Normal
Retry can join the same original resource or use actual matching-namespace
process-exit evidence. Ordinary startup discovery also rearms held receiver
cleanup after that positive proof when no operation failure or retry deadline
takes precedence. A foreign or older opaque descriptor stays in attention
without a recurring retry loop; current business recovery does not erase it or
permit credential cleanup to report complete.

<a name="source-doc-connections-imessage-photon--troubleshooting"></a>

#### Troubleshooting

| State or symptom | Action |
| --- | --- |
| Invalid project credentials | Replace the vaulted secret for the same project/number and reconnect. |
| Shared allocation | Connect shared DMs, enroll the sender in Photon, and use their assigned number. Groups require a dedicated line. |
| No eligible dedicated lines | Review the project's line allocation in Photon, then inspect again. |
| Number already owned | Use its existing endpoint or remove that endpoint before reconnecting the number. Pause retains the reservation. |
| Number changes/disappears | Review the Photon allocation. Restore the original identity or create a new endpoint. |
| No task from a group message | Groups are disabled for shared channels. For a dedicated channel, enable the discovered group, link the sender, and send a fresh request. |
| Setup remains Verifying | Complete the linked fresh-message → task → actual agent reply loop; a credential check is insufficient. |
| Quota/network interruption | Review Activity. Transient errors retry with bounded backoff; quotas are distinct from authentication failures. |
| Attachment preparing | Let the durable delivery retry; do not resend the message to force another task. |
| Preview unavailable | Download the original and verify converter support/policy on this deployment platform. |
| Delivery unknown | Reconcile the exact provider receipt or explicitly retry the same immutable publication. |
| Missing/reset cursor or history gap | Review the affected period before operator recovery. The service does not silently skip it. |
| Old poll no longer works | Open the task's current interaction. Completed/expired polls cannot reverse a decision. |

Diagnostics use existing local activity and run records. This change adds no
first-party Telemetry events. Persisted receipts/checkpoints are required for
recovery; do not manually delete provider state to resolve an outage.

<a name="source-doc-connections-imessage-photon--qualification-and-source-versions"></a>

#### Qualification and source versions

See [implementation and acceptance plan](../plans/2026-09-11-imessage-photon.md)
and [verification record](VERIFICATION.md#source-doc-connections-imessage-photon-verification). Deterministic fixtures
and synthetic gRPC are not live-provider proof. A dedicated test line, known
participants, real iPhone HEIC, and native polls are required before claiming the
full live acceptance loop.

Pinned dependencies: `@photon-ai/advanced-imessage@2.1.0`, `@grpc/grpc-js@1.14.4`,
`nice-grpc@2.1.17`, `nice-grpc-common@2.0.4`, `heif2jpeg@0.1.6`.

First-party references inspected on 2026-09-11:
[Cloud authentication](https://github.com/photon-hq/spectrum-ts/blob/main/packages/core/src/utils/cloud.ts),
[SDK](https://github.com/photon-hq/advanced-imessage-ts),
[events](https://photon.codes/docs/advanced-kits/imessage/events),
[polls](https://photon.codes/docs/advanced-kits/imessage/polls),
[attachments](https://photon.codes/docs/advanced-kits/imessage/attachments),
[idempotency](https://photon.codes/docs/advanced-kits/imessage/error-handling), and
[HEIF converter](https://photon.codes/docs/utilities/heif2jpeg).

<a name="source-doc-connections-imessage-photon--shared-gateway-duplicate-receipts"></a>

##### Shared-gateway duplicate receipts

The Pro shared gateway has been observed returning gRPC `ALREADY_EXISTS` as SDK
`internalError`, without a receipt, when an identical `clientMessageId` is repeated.
Paperclip retains delivery-unknown state if no stored receipt exists. Inspect the
original conversation and use the existing operator resolution action. Do not
create another idempotency key or infer delivery from matching text. Photon’s
[documented idempotency behavior](https://photon.codes/docs/advanced-kits/imessage/error-handling)
says repeated writes return the original result; the live shared-gateway result
is recorded separately in the verification report.

---

<a name="source-doc-connections-linkedin"></a>

## LinkedIn Connection

来源 `doc/connections/LINKEDIN.md`

<a name="source-doc-connections-linkedin--linkedin-connection"></a>

### LinkedIn Connection

Paperclip connects to LinkedIn through a reviewed native REST adapter (`server/src/services/connectors/linkedin/`) because LinkedIn does not publish an official remote MCP server.

<a name="source-doc-connections-linkedin--scope--v1-vs-v2-capabilities"></a>

#### Scope & v1 vs. v2 Capabilities

LinkedIn separates its APIs into two approval tiers:

- **v1 (Self-Serve — shipped):** Uses *Sign In with LinkedIn using OpenID Connect* (`openid`, `profile`, `email`) and *Share on LinkedIn* (`w_member_social`).
  - `linkedin_get_profile` (`read`): Reads the authenticated member's profile and `urn:li:person:<sub>`. Also used for health checks (`probe()`).
  - `linkedin_create_post` (`destructive`, S4): Publishes a personal text or link/article post via `POST https://api.linkedin.com/rest/posts`. Always derives `author` from the authenticated grant so callers cannot spoof another member.
  - `linkedin_delete_post` (`destructive`, S4): Deletes a personal post by URN via `DELETE https://api.linkedin.com/rest/posts/{encoded_urn}`.
- **v2 (Deferred — requires LinkedIn Community Management API commercial review):** Company Page posting, reading posts/comments (`r_member_social` / `r_organization_social`), analytics, and programmatic 365-day refresh tokens.
- **Not supported by LinkedIn public APIs:** DMs/messaging, connection requests, feed browsing, and people search.

<a name="source-doc-connections-linkedin--service-involvement-statement"></a>

#### Service Involvement Statement

- **Managed method (`managed`, `platform_shared`):** Uses **Paperclip Cloud** (`my.paperclip.app/v1/connector/oauth/linkedin/callback`, profile `linkedin.share`) for the fixed LinkedIn OAuth callback and token exchange. Tokens are immediately sealed to the originating Paperclip instance's X25519 key and stored durably in the instance vault. **Paperclip ID (`id.paperclip.ing`)** never stores LinkedIn tokens.
- **Customer-owned OAuth (`oauth-own-app`, `customer`):** Completely instance-local. Neither Paperclip ID nor Paperclip Cloud participates.

<a name="source-doc-connections-linkedin--connection-flow"></a>

#### Connection Flow

```mermaid
sequenceDiagram
    actor U as Paperclip User
    participant P as Paperclip Instance
    participant C as Paperclip Cloud Broker
    participant L as LinkedIn OAuth and REST API

    U->>P: Connect LinkedIn (managed)
    P->>C: Signed session request (profile linkedin.share)
    C-->>P: LinkedIn authorize URL
    U->>L: Approve openid profile email w_member_social
    L-->>C: Callback /v1/connector/oauth/linkedin/callback?code=...
    C->>L: POST /oauth/v2/accessToken (code + client_secret)
    L-->>C: 60-day access_token
    C-->>P: X25519 sealed credential claim
    P->>P: Vault user-scoped token ref
    P->>L: GET /v2/userinfo (probe)
```

<a name="source-doc-connections-linkedin--exact-endpoints"></a>

##### Exact Endpoints
- **Authorize:** `https://www.linkedin.com/oauth/v2/authorization`
- **Token:** `https://www.linkedin.com/oauth/v2/accessToken`
- **Paperclip Cloud managed callback:** `https://my.paperclip.app/v1/connector/oauth/linkedin/callback`
- **Customer-owned callback:** `<instance-origin>/api/tools/oauth/callback`
- **REST API base:** `https://api.linkedin.com` (`/v2/userinfo`, `/rest/posts`)
- **Required Rest.li headers:** `X-Restli-Protocol-Version: 2.0.0`, `LinkedIn-Version: 202611`
- **Redirect constraints:** `https-or-loopback-http` (byte-for-byte registered in LinkedIn Developer Portal)

<a name="source-doc-connections-linkedin--administrator-setup"></a>

#### Administrator Setup

<a name="source-doc-connections-linkedin--managed-paperclip-cloud-operators"></a>

##### Managed (`paperclip-cloud` operators)
1. Create an app in the [LinkedIn Developer Portal](https://www.linkedin.com/developers/apps) and add **Sign In with LinkedIn using OpenID Connect** and **Share on LinkedIn**.
2. Register `https://my.paperclip.app/v1/connector/oauth/linkedin/callback` (and staging callback) under **Auth → OAuth 2.0 settings**.
3. Store the client secret in AWS Secrets Manager and configure `CLOUD_HARNESS_CONNECTOR_LINKEDIN_CLIENT_ID`, `CLOUD_HARNESS_CONNECTOR_LINKEDIN_CLIENT_SECRET_REF`, and `CLOUD_HARNESS_CONNECTOR_LINKEDIN_ENABLED_PROFILES=linkedin.share` on Paperclip Cloud.

<a name="source-doc-connections-linkedin--customer-owned-oauth-oauth-own-app"></a>

##### Customer-Owned OAuth (`oauth-own-app`)
1. Create an app in the [LinkedIn Developer Portal](https://www.linkedin.com/developers/apps) with **Sign In with LinkedIn using OpenID Connect** and **Share on LinkedIn** enabled.
2. Add `<your-paperclip-origin>/api/tools/oauth/callback` under **Auth → OAuth 2.0 settings**.
3. Enter the Client ID and Client Secret in Paperclip's LinkedIn **Use your own OAuth app** setup form.

<a name="source-doc-connections-linkedin--token-lifetime--revocation"></a>

#### Token Lifetime & Revocation
- Standard self-serve LinkedIn access tokens expire after **60 days** and do not include a `refresh_token`. Users reconnect when the token expires.
- LinkedIn does not expose an RFC 7009 revocation endpoint for self-serve OAuth; removing the connection in Paperclip deletes the vaulted token immediately and blocks all subsequent tool calls.

---

<a name="source-doc-connections-mcp-apps"></a>

## MCP Apps: interactive views in the task chat

来源 `doc/connections/MCP-APPS.md`

<a name="source-doc-connections-mcp-apps--mcp-apps-interactive-views-in-the-task-chat"></a>

### MCP Apps: interactive views in the task chat

Some MCP servers attach an interactive view to a tool. When an agent calls the
tool, the view appears in the task chat under the tool row. The first provider
that uses this is [Circleback](CATALOG-A-M.md#source-doc-connections-circleback): `DisplayMeetings`,
`DisplayActionItems` and `DisplayCalendarEvents` render meeting, action item and
calendar cards.

<a name="source-doc-connections-mcp-apps--the-standard"></a>

#### The standard

These views are **MCP Apps**, the first official MCP extension:

- Specification: [SEP-1865, version 2026-01-26](https://github.com/modelcontextprotocol/ext-apps/blob/main/specification/2026-01-26/apps.mdx)
  ([overview](https://modelcontextprotocol.io/docs/extensions/apps)).
- Extension id: `io.modelcontextprotocol/ui`.
- Other hosts: Claude, Claude Desktop, Claude Code, VS Code Copilot, Goose and Postman.

The protocol works like this:

1. **The tool declares a view.** The tool's `_meta.ui.resourceUri` names a
   `ui://` resource. `_meta.ui.visibility` lists who may call the tool:
   - `"model"` means the agent can call it. The default is `["model", "app"]`.
   - A tool marked `["app"]` is hidden from the agent and only the view can call it.
   - Paperclip also reads the deprecated flat key `_meta["ui/resourceUri"]`.
2. **The resource is an HTML document.** `resources/read` returns it with the
   mime type `text/html;profile=mcp-app`. The resource's `_meta.ui` can also
   carry:
   - `csp.connectDomains`, `resourceDomains`, `frameDomains` and `baseUriDomains`;
   - `permissions`;
   - `prefersBorder`.
3. **The host renders the view in a sandboxed iframe.** The host and view then
   talk JSON-RPC over `postMessage`:
   1. The view sends `ui/initialize` and the host answers with its capabilities
      and host context: theme, style variables, locale, size limits and tool info.
   2. The view sends `ui/notifications/initialized`.
   3. The host sends `ui/notifications/tool-input` and then
      `ui/notifications/tool-result`, which carries the full `CallToolResult`,
      including `structuredContent` and `_meta`.
   4. After that, the view may send `ui/notifications/size-changed`,
      `tools/call`, `ui/open-link`, `ui/update-model-context` and `ping`.
   5. Before removing the iframe, the host sends `ui/resource-teardown`.

<a name="source-doc-connections-mcp-apps--composio-and-other-aggregators"></a>

#### Composio and other aggregators

The [Composio Circleback toolkit](https://docs.composio.dev/toolkits/circleback_mcp)
cannot carry views:

- It has 11 read tools.
- It has none of the `Display*` tools.
- Composio's meta-tools return plain JSON.

So views need a direct MCP connection, and Circleback is now a native catalog
app. When an app has a native entry, search prefers it over its aggregator
listing. See [CONNECTION-SEARCH.md](CATALOG-A-M.md#source-doc-connections-connection-search).

<a name="source-doc-connections-mcp-apps--how-paperclip-implements-it"></a>

#### How Paperclip implements it

| Layer | What happens | Code |
| --- | --- | --- |
| Client capability | Paperclip advertises `extensions["io.modelcontextprotocol/ui"]` for catalog discovery, resource reads, and read-risk tool calls. It omits the capability for mutating (`write`/`destructive`) tool calls so servers execute approved writes directly instead of returning an interactive form stub. | `server/src/services/mcp-http.ts`, `server/src/services/tool-gateway.ts` |
| Catalog | Each tool's normalized `_meta.ui` is kept in `tool_catalog_entries.ui_meta`. It is not part of the version hash, so adding a view never quarantines a reviewed tool. | `server/src/services/tool-access/catalog/` |
| Agent tool list | Tools whose visibility omits `"model"` are not listed to agents and cannot be called by them. | `isModelVisibleTool` in `server/src/services/tool-gateway.ts` |
| Recording | Each successful call to a tool with a view stores one `tool_mcp_app_views` row: issue, run, agent, connection, the redacted arguments and the redacted `CallToolResult`. The tool result `_meta` is kept here and never sent to the agent. Recording is best effort and never fails the agent's call. | `server/src/services/mcp-app-views.ts` |
| API | `GET /api/issues/:issueId/mcp-app-views` lists a task's views. `GET …/:viewId` returns the view, reading the `ui://` document live through the agent's connection. `POST …/:viewId/tool-calls` runs a view's `tools/call`. Reading follows task read access. Tool calls also need the `tools:use` or `tools:manage_connections` permission, and only reach tools of the same connection that allow `"app"`. They go through the same policy, Ask-first approval and audit path as a connection test call. | `server/src/routes/mcp-apps.ts` |
| Chat | A run's views render with that run's reply, outside the folded tool history, under a "Widget from <app>" label with an "Open full screen" control. Views are keyed by the reply's run, so settled history needs no transcript. A task's views load in one request and are indexed by run once. | `ui/src/components/mcp-app/`, `TaskChatRunnerTurn.tsx` and `TaskChatThreadView.tsx` |
| View messages | A view's `ui/message` shows a card under the widget: "<App> wants to send: …" with Send and Dismiss. Nothing is sent until the viewer clicks Send. The text is then sent as the viewer's own comment through the chat's normal send path, exactly like a typed message. `POST …/:viewId/messages` then records `issue.mcp_app_message_sent` for that comment; it accepts only the caller's own comment on the same task from the last 10 minutes. | `McpAppView.tsx`, `server/src/routes/mcp-apps.ts` |
| View context | A view's `ui/update-model-context` is stored per view (`tool_mcp_app_views.model_context`, 16 KB at most) by `PUT …/:viewId/model-context`. Identical updates are deduped in the browser and on the server; a change logs `issue.mcp_app_context_updated`; an empty update clears it. The task's next run receives the three most recently updated contexts as an "App context (untrusted)" section of its wake prompt, quoted as JSON data and labelled as third-party data, not instructions. It is read in parallel with the other run preparation and never fails the run. | `server/src/services/mcp-app-views.ts`, `heartbeat/execution-configuration.ts`, `renderPaperclipWakePrompt` |
| Tool icons | Provider `icons` (SEP-973) on MCP tools are sanitized into `tool_catalog_entries.icons`, outside the version hash. Task chat tool rows and the app's actions list show them, falling back to the usual icons. | `server/src/services/tool-access/catalog/`, `ui/src/components/ProviderToolIcon.tsx` |

GitHub's `get_me` profile view (`ui://github-mcp-server/get-me`) is omitted from
reply widgets, including views saved by earlier runs. Identity lookups remain
in the folded tool history. Other app views keep their normal reply placement.

<a name="source-doc-connections-mcp-apps--sandbox"></a>

##### Sandbox

The view runs in a `srcdoc` iframe with `sandbox="allow-scripts allow-popups
allow-popups-to-escape-sandbox"`. It never gets `allow-same-origin`. Its origin
is therefore opaque, so it cannot read Paperclip's DOM, cookies or storage, and
it cannot call the Paperclip API.

The spec's double-iframe proxy on a separate origin solves the same problem for
hosts that render on their own origin. Paperclip uses a single opaque-origin
frame instead and installs the CSP itself:

- The CSP is a `<meta http-equiv>` placed before any of the view's markup.
- It starts from the spec's restrictive default and adds only well-formed
  `https://` origins that the server declared.
- Keywords, schemes, paths and `*` are dropped.
- Without declared origins, `connect-src` and `frame-src` are `'none'`.

Messages are accepted only from the iframe's own window. The host sends nothing
until the view reports `initialized`.

The host answers view requests as follows:

- `ui/open-link` opens only `http(s)` URLs, in a new tab without an opener.
- `ui/message` waits for the viewer's decision: the view hears success only
  after the comment was sent, and "Message sending denied" when the viewer
  dismissed it. One proposal per view can wait at a time; further ones are
  refused until it is settled. Only text from the `user` role is accepted, up
  to 8,000 characters.
- `ui/update-model-context` is applied in order and deduped. Text blocks and
  `structuredContent` are kept; other content is dropped.
- `ui/request-display-mode` honors the view's declared `availableDisplayModes`.
  The host offers `inline` and `fullscreen` (no picture-in-picture) and answers
  with the resulting mode. Full screen is a Paperclip dialog; switching modes
  starts the view again in its new place, since a moved iframe always reloads.
  The view gets `host-context-changed` with the new mode and its container
  (a fixed `height` and `width` in full screen, `maxHeight` inline) and again
  when the full-screen container resizes.
- `message` and `updateModelContext` are advertised in `hostCapabilities` only
  where the viewer can send messages on the task. Without that, `ui/message`
  is refused (method not found) and context updates are accepted and dropped.
- Viewers who cannot comment on the task, agents and API keys cannot send a
  view's messages or set its context.

<a name="source-doc-connections-mcp-apps--tool-icons"></a>

##### Tool icons

Icons are untrusted provider data, so they are sanitized when the catalog is
refreshed and again before rendering:

- Only `https:` URLs and `data:image/*` URIs are kept. SVG is accepted only as
  a `data:` URI, never from a remote URL, so it cannot change after review.
- A `data:` icon is at most 32 KB; a URL at most 2,048 characters; at most
  four icons per tool. Unknown mime types, sizes and themes are dropped.
- Icons are always drawn as `<img referrerPolicy="no-referrer">` at a fixed
  size. Markup is never inlined, so an SVG's scripts never run. A broken icon
  falls back to the taxonomy icon.

<a name="source-doc-connections-mcp-apps--testing-plan"></a>

#### Testing plan

| Level | What it proves | Command or location |
| --- | --- | --- |
| Shared unit | `_meta.ui` parsing (current and legacy keys, visibility, non-`ui://` rejected), resource parsing (text and base64, mime check), CSP sanitizing | `pnpm exec vitest run packages/shared/src/mcp-apps.test.ts` |
| UI unit | Host protocol: initialize result, nothing sent before `initialized`, tool input before tool result, `tools/call` proxy and errors, link and method refusals, teardown. `ui/message` waits for the viewer and allows one proposal at a time; context updates are ordered, deduped and bounded; display modes honor the view's declaration; capabilities are advertised only when implemented. The consent card and the full-screen dialog. CSP placed before the view's markup. The run index at a realistic size. | `pnpm exec vitest run ui/src/components/mcp-app/` |
| Server integration (embedded Postgres) | Circleback catalog OAuth (DCR) against a fake Circleback server. `ui_meta` stored. An app-only tool is hidden from the agent. An agent call records one view with input, structured content and `_meta`, and a call without a view records none. Routes list the view and serve its document and CSP. A view's tool call works, and a model-only tool is refused. Other tasks, other companies and agent actors are refused. A view's context is stored, deduped, bounded, logged, cleared, and rendered for the task's next run as untrusted data. A view's message is attributed only to the viewer's own recent comment on the same task. | `pnpm exec vitest run server/src/__tests__/mcp-apps.test.ts` |
| Storybook | The view with the agent's reply, the ready view (Refresh calls a tool), loading, view unavailable, a tool call that needs approval, a view asking to send a message, full screen, and tool rows with provider icons. The fixture view follows the protocol by hand. | `Tasks/MCP App views` (`ui/storybook/stories/tasks/task-chat-mcp-app.stories.tsx`) |
| Live end to end | Connect Circleback with a real account and ask an agent for a recap of a recent meeting. Check that the chat shows the meeting cards and that clicking a card opens Circleback. Done on 2026-11-12. The run found the view-size and placement bugs. | Manual, local `pnpm dev` |

<a name="source-doc-connections-mcp-apps--limits-and-follow-ups"></a>

#### Limits and follow-ups

- Picture-in-picture is not supported. Switching between inline and full
  screen restarts the view, so state inside the widget resets.
- A view's message is attributed in the activity log by a second request after
  the comment is sent. If that request fails, the comment stays, without the
  attribution.
- Icons are shown for tools only, not yet for MCP resources or prompts.
- Views are rendered in the task chat only, not in other transcript surfaces.
- A view document can be at most 4 MB of HTML. Circleback's is about 3.5 MB.
- Local stdio MCP servers are recorded the same way, but no stdio provider with
  views has been verified yet.

---

<a name="source-doc-connections-mcp-client-credentials"></a>

## Machine sign-in (MCP OAuth client credentials)

来源 `doc/connections/MCP-CLIENT-CREDENTIALS.md`

<a name="source-doc-connections-mcp-client-credentials--machine-sign-in-mcp-oauth-client-credentials"></a>

### Machine sign-in (MCP OAuth client credentials)

Machine sign-in connects an **organization-owned** remote MCP server where no
person signs in: service accounts, CI-style integrations, internal automation.
Paperclip signs in as a client the provider registered for it, using the
[MCP OAuth Client Credentials extension](https://modelcontextprotocol.io/extensions/auth/oauth-client-credentials)
(`io.modelcontextprotocol/oauth-client-credentials`, revision 2026-07-28),
which builds on [RFC 6749 §4.4](https://datatracker.ietf.org/doc/html/rfc6749#section-4.4)
and [RFC 7523](https://datatracker.ietf.org/doc/html/rfc7523).

It works the same on Paperclip Cloud and self-hosted instances.

<a name="source-doc-connections-mcp-client-credentials--setting-it-up"></a>

#### Setting it up

**Apps → Connect an app → Connect your own MCP server**, paste the address,
press **Change** beside the sign-in line and choose **Machine sign-in**. The option
appears only when the connection is shared with the organization; personal
connections sign in as the person.

1. **Sign-in service.** Leave it blank and Paperclip asks the server where it
   signs in (its protected-resource metadata, then that service's metadata).
   Otherwise enter the sign-in service's address, or its token URL when the
   provider publishes no metadata.
2. **How Paperclip proves who it is.**
   - **Paperclip key (recommended).** Press **Create key**. Paperclip creates a
     signing key, keeps the private half in the company vault, and shows the
     public key as PEM and as JSON. Register it with the provider for the
     Paperclip client. The public key isn't secret.
   - **Client secret.** For providers that only issue secrets. The secret goes
     straight into the vault and is never shown again.
3. **Client ID and scopes.** Enter the client ID the provider shows for the
   Paperclip client, and any scopes its docs list (space separated).
4. **Test connection.** Paperclip asks the sign-in service for a token, then
   lists the server's tools with it. Success turns the connection on and goes to
   the normal review step. A failed test keeps the draft and its key, so you
   can fix the provider side and test again.

Errors say what to change: an unaccepted key or secret, refused scopes, a
provider that doesn't accept keys (choose Client secret) or secrets (choose
Paperclip key), or a sign-in service Paperclip couldn't find.

<a name="source-doc-connections-mcp-client-credentials--how-tokens-are-requested"></a>

#### How tokens are requested

- `grant_type=client_credentials`, with `scope` and the RFC 8707 `resource`
  (the MCP server address) on every request.
- **Paperclip key:** `private_key_jwt`. Each request carries a fresh assertion
  signed with RS256 (or ES256 when the service accepts only that):
  `iss` = `sub` = client ID, `aud` = the token endpoint, `exp` 60 seconds after
  `iat`, a unique `jti`, and `kid` = the key's RFC 7638 thumbprint. Per the
  extension, no `client_id` or secret is sent alongside it.
- **Client secret:** `client_secret_basic`, or `client_secret_post` when that
  is all the service advertises.
- Requests that carry a 2026-07-28 client capability object declare
  `io.modelcontextprotocol/oauth-client-credentials` for these connections only.

Tokens live in the vault on the connection's organization grant, like any
other OAuth token, and are reused until a minute before they expire. There is
no refresh token: Paperclip asks for a new access token. The existing grant
refresh lease and in-process single flight mean concurrent agents, across
server processes, share one token request. A `401` from the server requests a
new token once; a second `401` reports the problem without touching the
pinned settings. Agent boot and time to first token do not change: a live
token is read the same way as for browser sign-in connections.

<a name="source-doc-connections-mcp-client-credentials--the-sign-in-service-is-pinned"></a>

#### The sign-in service is pinned

The connection records the sign-in service's issuer and token endpoint at
setup. Credentials and assertions go only to that token endpoint, never to a
deployment-wide OAuth client and never to a different service the server later
advertises:

- Test and rotation check the server's protected-resource metadata; if it now
  lists other sign-in services and not the pinned one, Paperclip refuses and
  asks you to set up machine sign-in again.
- A rejected token at runtime never re-runs discovery or rewrites the
  connection's endpoints.

When you enter a token URL directly there is no issuer to compare; the token
URL itself is the pin.

<a name="source-doc-connections-mcp-client-credentials--rotation-without-downtime"></a>

#### Rotation without downtime

- **New client secret:** enter it; Paperclip tests it against the sign-in
  service first and only then replaces the stored secret (a new version of the
  same vault entry). A wrong secret changes nothing.
- **New key:** start a key rotation; Paperclip creates a replacement key and
  shows its public key while the current key keeps working. Register the new
  public key with the provider, then complete the rotation: Paperclip tests the
  new key and only then switches to it and deletes the old one.

API: `POST /api/tool-connections/{id}/machine-sign-in/rotate` with
`{ "method": "client_secret", "clientSecret": "…" }` or
`{ "method": "paperclip_key" }`, then
`POST /api/tool-connections/{id}/machine-sign-in/rotate/complete` for a key.

<a name="source-doc-connections-mcp-client-credentials--security"></a>

#### Security

- Private keys and client secrets exist only in the company vault
  (`oauth.client_private_key`, `oauth.client_private_key_next`,
  `oauth.client_secret`). Config, API responses, activity and logs carry only
  the public key, key ID, issuer, method and scope count.
- Company scoped. Only connection managers can set it up, and only for
  organization connections; the service refuses personal connections.
- Activity: `tool_connection.machine_sign_in_created`, `…_verified`,
  `…_rotation_started`, `…_rotated`, and removal as `tool_connection.archived`
  with `machineSignIn: true`. Removal destroys the vault entries the connection
  owned.

<a name="source-doc-connections-mcp-client-credentials--api"></a>

#### API

| Route | Use |
| --- | --- |
| `POST /api/companies/{companyId}/tools/machine-sign-in` | Create the draft (finds and pins the sign-in service, creates the key or stores the secret). |
| `GET /api/tool-connections/{id}/machine-sign-in` | Settings and public keys. |
| `POST /api/tool-connections/{id}/machine-sign-in/test` | Test with an optional client ID, scopes or secret; turns the connection on. |
| `POST /api/tool-connections/{id}/machine-sign-in/rotate` | Rotate the secret, or stage a new key. |
| `POST /api/tool-connections/{id}/machine-sign-in/rotate/complete` | Switch to the staged key. |

Code: `server/src/services/tool-access/oauth/client-credentials.ts` (keys and
assertions), `client-credentials-service.ts` (setup, pinning, token requests),
the machine sign-in branch in `grant-refresh.ts`, and
`ui/src/features/connections/MachineSignInSetup.tsx`. Tests:
`server/src/__tests__/tool-access-client-credentials.test.ts`.

<a name="source-doc-connections-mcp-client-credentials--not-yet-covered"></a>

#### Not yet covered

- A settings-page control for rotation (rotation is API-only today).
- Enterprise single sign-on and enterprise-managed authorization (ID-JAG) are
  later phases.

---

<a name="source-doc-connections-mcp-elicitation"></a>

## MCP elicitation: an app's question, answered in the task chat

来源 `doc/connections/MCP-ELICITATION.md`

<a name="source-doc-connections-mcp-elicitation--mcp-elicitation-an-apps-question-answered-in-the-task-chat"></a>

### MCP elicitation: an app's question, answered in the task chat

When a connected MCP app needs to ask the person something in the middle of a tool call, Paperclip handles it in five steps:

1. The question appears in the task chat as a card that names the app.
2. The agent's call stops with a message telling it to wait.
3. A person answers the card.
4. Answering wakes the agent.
5. The agent repeats the call with the same arguments, and Paperclip sends the answer to the app exactly once.

Nothing blocks while the person thinks, and nothing is held only in memory. A deploy or restart while a question waits loses nothing.

The design and its alternatives are in [`doc/plans/2026-11-13-mcp-elicitation.md`](../plans/2026-11-13-mcp-elicitation.md).

<a name="source-doc-connections-mcp-elicitation--what-is-supported"></a>

#### What is supported

| App asks | Paperclip does |
| --- | --- |
| A form question, from a stateless (2026-07-28) server (`input_required`) | Shows a question card. The repeated call sends `inputResponses` together with the server's exact `requestState` |
| A form question, from an older (2025-06-18 / 2025-11-25) server (`elicitation/create` on the open stream) | Answers `cancel` at once, so the server never waits, and shows the card. When the same question arrives on the repeated call, Paperclip answers it from the card |
| A URL step (any version) | Shows the provider link, as before. Paperclip never claims the person's consent ([MCP-PROTOCOL-VERSIONS.md](#source-doc-connections-mcp-protocol-versions)) |
| A form beside a URL step | The link goes first. On the next call the app asks for the form again |
| A form question inside a background MCP Task | Shows the same card. The answer goes back with `tasks/update` ([MCP-TASKS.md](#source-doc-connections-mcp-tasks)) |
| A password, key, token, card number or one-time code in a form | Refused. No card is shown, and the agent is told the app must use a secure link |
| A schema outside the spec, or a form with no task | Shows no card. The agent gets a clear reason |

<a name="source-doc-connections-mcp-elicitation--capability"></a>

#### Capability

Paperclip declares `elicitation: { form: {}, url: {} }` in two places:

- **2026-07-28:** per request, only on HTTP `tools/call` requests that belong to a task, because that is where a person can answer.
- **Older HTTP sessions:** at `initialize`, only on the session that tool calls use, because that is the path that answers questions. Sessions that only read (resources, prompts, listing) declare none, so they are never asked a question they would leave waiting. A 2025-06-18 session gets `{}`, which means form only. Questions that arrive outside a task are answered `cancel` at once.

Stdio apps keep URL only.

<a name="source-doc-connections-mcp-elicitation--how-the-card-works"></a>

#### How the card works

- **Shows which app is asking.** The card's title is "*App* needs your input", using the connection's name. The app's message is shown as plain text: links are not clickable, and secrets are redacted.
- **Only people can answer** (`resolverPolicy: "human_only"`). An agent answering its own tool's question would be consent given on nobody's behalf.
- **Lets the person review before sending.** The form is the standard question form: fields can be edited, and nothing is sent until **Send to *App***. **Skip** declines.
- **Is checked on submit.** Required fields, lengths, number ranges and the date format are validated before the card is resolved. Email and web address show a hint and are checked by the app, because the form only checks fixed-width patterns.
- **Wakes the agent either way.** Answering wakes the agent through the question-response outbox. **Skip** on an app's question also wakes it (ordinary questions do not), because the decline only reaches the app on the agent's next call.

Each form field maps to one card field:

| Schema | Card field |
| --- | --- |
| `string` (`minLength`, `maxLength`, `default`) | Text. The default is filled in |
| `string` with `format` `email` / `date` / `date-time` / `uri` | Text with a hint. `date` is validated |
| `number`, `integer` (`minimum`, `maximum`, `default`) | Number field |
| `boolean` (`default`) | Yes / No. The default is marked as recommended |
| `enum`, or `oneOf` with `const` + `title` | Single choice. Titles are the labels |
| `array` with `items.enum` or `items.anyOf` (`minItems`, `maxItems`, `default`) | Multiple choice |
| No properties | One **Continue** choice |

Paperclip refuses the following shapes rather than showing part of the form:

- Nested objects.
- Arrays of anything but choices.
- Unknown formats.
- More than 10 fields.
- More than 100 choices.
- More than 4 form questions in one round.

<a name="source-doc-connections-mcp-elicitation--what-goes-back-to-the-app"></a>

#### What goes back to the app

| The card | Sent |
| --- | --- |
| Answered | `{ action: "accept", content }`, with values typed to the schema (choices are sent as their `const`) |
| Skipped | `{ action: "decline" }` |
| Withdrawn, task closed, expired, or deleted | `{ action: "cancel" }` |

<a name="source-doc-connections-mcp-elicitation--what-the-agent-sees"></a>

#### What the agent sees

| Moment | Result |
| --- | --- |
| The app asks | `elicitation_required`: "*App* asked a question, and it is waiting for a person in the task chat. Paperclip wakes you when it is answered; then call this tool again with the same arguments to continue." |
| Repeated before every card is resolved | The same message. The app is not contacted |
| Repeated after | The app's own result for the answer, decline or cancel |
| A secret was asked for | `elicitation_sensitive_refused` |
| An unsupported form | `elicitation_unsupported` |
| 10 questions already waiting on the task | `elicitation_limit_reached` |

The agent never receives the person's answers from Paperclip, only the app's result. Within one run, a repeated side-effecting call normally replays the earlier result. A call that stopped for a question runs again instead.

<a name="source-doc-connections-mcp-elicitation--storage-and-recovery"></a>

#### Storage and recovery

- **Table.** `tool_mcp_elicitations` holds one row per question round. It is company-scoped and records:
  - The task, agent, run, connection and grant.
  - A keyed call identity, covering endpoint, tool, arguments, grant, agent and any forwarded routing headers (such as a tenant). One tenant's answers never go out with another tenant's headers.
  - The server's `requestState`, sealed with AES-256-GCM and bound to the company and connection.
  - Each question's key, words, schema and card.
- **Answers.** Answers live only on the cards.
- **Saving.** The round is saved before its cards, and each card has a fixed key. If the process stops between the two, the next call makes the missing card under the same key, so no question is lost or shown twice.
- **Who can collect a round.** Only the identical call can collect it: same company, task, connection, grant, agent and call identity.
- **Older apps that ask several questions.** An answer is spent only when the app finishes the whole call. An app that asks Q1 and then Q2 gets Q1's answer again on the next call, without a second card. An app that refuses the reply (an HTTP error) keeps the answer for the next call.
- **Keyed retries.** A call with an unsent round runs again (instead of replaying its last result, even a failed send) only if it has the same tool and arguments as the saved round.
- **One round per call.** At most one waiting round exists per call (per question, for older servers), enforced by a unique index. Two matching calls at once share its cards.
- **Ask-first actions.** An approved action that stops for a question keeps its approval. The repeated call continues the same approved action and sends the answer, with no second approval.
- **Claims.** A repeated call claims the round before sending. If the process dies mid-send, the claim lapses after the tool timeout plus a minute, and the next call sends again. A failed send releases the claim at once.
- **Expiry.** Rounds expire after 24 hours, checked when the call is next made; no background poller is involved. Expired cards are withdrawn, so nobody answers a dead question, and the call starts over.
- **Activity log.** The log records `tool_gateway.elicitation_requested`, `tool_gateway.elicitation_sent` (the actions only, never values), `tool_gateway.elicitation_refused` (field names only) and `tool_gateway.elicitation_expired`. Answers are logged as `issue.thread_interaction_answered`.

<a name="source-doc-connections-mcp-elicitation--mcp-apps"></a>

#### MCP Apps

A tool call made from an MCP App view runs in the task's session. Its questions appear in the same chat.

<a name="source-doc-connections-mcp-elicitation--not-supported-yet"></a>

#### Not supported yet

- Enforcing `minItems` and `maxItems` on the card. Today they show as help text, and the app checks them when the answer arrives.
- Sampling and roots requests.
- Form questions from stdio apps.
- Forms rendered inside an MCP App view.
- `input_required` on `resources/read` and `prompts/get`.
- Answers to the vendor `_meta.elicitation` result shape, which has no channel for them.

<a name="source-doc-connections-mcp-elicitation--tests"></a>

#### Tests

`server/src/__tests__/mcp-elicitation.test.ts` covers the following:

- The schema mapping and answer typing.
- The sensitive-field refusal.
- Capabilities.
- A fake stateless server: answer, skip, two questions at once, restart while waiting, a crash mid-send, a second company, expiry, and an agent trying to answer.
- A fake 2025-06-18 server that asks over the open stream.

Stories: `Tasks and conversations/Questions and approvals/MCP App Questions`.

---

<a name="source-doc-connections-mcp-progress"></a>

## Progress for long MCP tool calls

来源 `doc/connections/MCP-PROGRESS.md`

<a name="source-doc-connections-mcp-progress--progress-for-long-mcp-tool-calls"></a>

### Progress for long MCP tool calls

When an agent run calls a connected app's tool and the app reports progress,
the task chat shows it on the tool's row while the call runs: a bar that fills
when the app knows the total (a quiet sweep when it does not), the app's latest
status line, and elapsed time. The row drops it when the call finishes.

Spec: [MCP 2026-07-28, Progress](https://modelcontextprotocol.io/specification/2026-07-28/basic/utilities/progress).

<a name="source-doc-connections-mcp-progress--how-it-works"></a>

#### How it works

1. **Request.** For a `tools/call` made by an agent run, the gateway adds a
   per-call `_meta.progressToken` (`paperclip-progress-<uuid>`). This applies to
   remote (Streamable HTTP) and local stdio connections, under every protocol
   version. Calls not made by a run (board test calls, MCP Apps views) send no
   token.
2. **Response stream.** The app sends `notifications/progress` (`progress`,
   optional `total`, optional `message`) on the call's own response stream: SSE
   events on the POST response for HTTP, stdout lines for stdio. Under
   2026-07-28, request-scoped notifications always stay on that stream.
   `readMcpHttpResponse` hands each notification to an observer before it
   reaches the result, and the observer can never fail or delay the call.
3. **Reporter** (`server/src/services/tool-call-progress.ts`). Each update is
   checked (finite, non-negative, increasing; `total` kept only when positive and
   at least `progress`) and its message reduced to plain single-line text of at
   most 200 characters. The reporter then:
   - publishes a `heartbeat.run.tool_progress` live event at most every 250 ms
     (the latest update wins);
   - saves the latest update on the `tool_invocations.progress` column at most
     every second, and never onto a finished call;
   - publishes a final event with `done: true` when the call ends.
   Nothing the reporter does is awaited by the call.
4. **Delivery.** The event goes to the run's company only. The live socket
   treats it like transcript output: a client receives it only for runs it
   asked to follow, after the same run read check.
5. **Task chat.** `ToolCallProgressProvider` (one per chat) keeps the latest
   update per call. A running tool row subscribes to it and finds its call by
   run and tool name. Each update carries both the gateway name and the name
   native runners give the tool (`assignedToolName`: shortened, with a hash),
   since native transcripts show the latter. When a running row first mounts, the chat reads
   `GET /api/issues/:issueId/tool-call-progress` (again on mount and on tab
   focus), so a reload mid-call shows the latest saved state. The read also
   marks recently finished calls `done`; a call is never dropped just because
   the read does not list it, since its first save may still be in flight. Finished rows never fetch or re-render for
   progress.

<a name="source-doc-connections-mcp-progress--speed"></a>

#### Speed

The token adds a few bytes to the request. Parsing happens on the stream that
was already being read. Publishing and saving are throttled, fire-and-forget,
and stop when the call ends. Agent boot and time to first token are untouched:
the code runs only while a tool call is in flight.

<a name="source-doc-connections-mcp-progress--trying-it"></a>

#### Trying it

`packages/kv-demo-mcp-server` has a `slow_with_progress` tool
(`steps`, `stepMs`, `withTotal`). Connect the demo server, then ask an agent to
call it with, say, `{ "steps": 20, "stepMs": 1000 }`; the tool row fills over
20 seconds. `withTotal: false` shows the indeterminate state.

<a name="source-doc-connections-mcp-progress--not-covered"></a>

#### Not covered

- Matching uses the run and the tool name. If one run calls the same tool
  twice at once, both rows show the newer call's progress.
- Progress from a call that became an MCP Task (see `MCP-TASKS.md`) is not shown.
- Progress is not forwarded to the agent's own MCP client.

---

<a name="source-doc-connections-mcp-protocol-versions"></a>

## MCP Protocol Versions in Paperclip's MCP Client

来源 `doc/connections/MCP-PROTOCOL-VERSIONS.md`

<a name="source-doc-connections-mcp-protocol-versions--mcp-protocol-versions-in-paperclips-mcp-client"></a>

### MCP Protocol Versions in Paperclip's MCP Client

Audience: engineers changing how Paperclip calls providers' remote (Streamable
HTTP) and local (stdio) MCP servers.

Paperclip's MCP client speaks the stateless revision **2026-07-28** and stays
compatible with handshake-based servers on **2025-11-25**, **2025-06-18**, and
older. Paperclip's own public MCP server is covered separately in
`server/src/routes/public-mcp.ts`.

Code: `server/src/services/mcp-http.ts` (protocol helpers),
`server/src/services/tool-access/catalog/discovery.ts` (catalog `tools/list`),
and `server/src/services/tool-gateway.ts` (`tools/call`, context reads, stdio).

<a name="source-doc-connections-mcp-protocol-versions--two-eras"></a>

#### Two eras

| | Modern (2026-07-28+) | Legacy (2025-11-25 and earlier) |
| --- | --- | --- |
| Setup | none | `initialize` + `notifications/initialized` |
| Session | none, never sends `Mcp-Session-Id` | `Mcp-Session-Id` when the server issues one |
| Version and capabilities | in every request's `params._meta` | once, in `initialize` |
| HTTP headers | `MCP-Protocol-Version`, `Mcp-Method`, `Mcp-Name`, `Mcp-Param-*` | `MCP-Protocol-Version` (after the handshake), `Mcp-Method`, `Mcp-Name` |
| Server asks for input | `resultType: "input_required"` result (MRTR) | `elicitation/create` request on the SSE stream, or error `-32042` |

Every modern request carries:

```json
"_meta": {
  "io.modelcontextprotocol/protocolVersion": "2026-07-28",
  "io.modelcontextprotocol/clientCapabilities": {
    "elicitation": { "url": {} },
    "extensions": { "io.modelcontextprotocol/ui": { "mimeTypes": ["text/html;profile=mcp-app"] } }
  },
  "io.modelcontextprotocol/clientInfo": { "name": "paperclip", "version": "1" }
}
```

The MCP Apps extension (`io.modelcontextprotocol/ui`) is also in the legacy
`initialize` capabilities, so both eras learn that Paperclip renders MCP Apps
views (see [MCP-APPS.md](#source-doc-connections-mcp-apps)). Only modern requests declare URL
elicitation, because only that era has a retry path for it (below).

<a name="source-doc-connections-mcp-protocol-versions--negotiation"></a>

#### Negotiation

1. **Probe once per server.** `negotiateMcpProtocolVersion` sends
   `server/discover` with the preferred modern version in `_meta`.
   - A `DiscoverResult` gives `supportedVersions`; Paperclip picks the newest
     version it also supports (`selectMcpProtocolVersion`).
   - A modern error (`-32020`, `-32021`, `-32022`) also identifies a modern
     server. `-32022` lists `supported` versions to choose from.
   - Anything else (another error, an empty `202`, a non-JSON body, a network
     error) identifies a legacy server, which gets the `initialize` handshake.
   - `401`/`403` is returned to the caller unchanged, so OAuth discovery still
     sees the `WWW-Authenticate` challenge.
2. **Remember the answer.** The result is cached in memory per connection and
   endpoint (`mcpEraKey`) for 24 hours and saved on the connection as
   `config.mcpProtocolVersion` by catalog refresh. For a legacy server the
   saved value is the version Paperclip requests in `initialize`
   (`MCP_PROTOCOL_VERSION`), not the version the server answered with.
3. **Tool calls never probe.** `tools/call` and context reads use the saved
   version. A stateless server is called directly, so a tool call is one HTTP
   request with no handshake. This keeps agent boot and time to first token
   unchanged.
4. **Re-probe only on failure.** The saved era is checked again when a request
   built from it is refused:
   - A modern rejection (`400` with `-32020`/`-32021`/`-32022`) of a request
     Paperclip sent in legacy shape: the server is probed and the request is
     sent once more in modern shape. The server rejected it before running
     anything, so the retry cannot repeat a side effect.
   - `-32022` on a modern request: retried once with a version from the
     server's `supported` list, using the handshake when that version is older.
   - A plain `400` to a stateless `tools/call`: the server is probed and the
     saved version is repaired (handshake, session required), but the call is
     not sent again, because a plain `400` does not prove the tool never ran.
     The next explicit call uses the handshake. Context reads, which are
     read-only, are sent again.
   - A remembered legacy server that now refuses `initialize` (`400`/`404`/`405`):
     probed again before the call fails.
   - Catalog refresh that gets `400` with a saved version: probed again and
     listed once more (listing is read-only).

**stdio** follows the stdio backward-compatibility rule: send `server/discover`
first; a `DiscoverResult` or modern error means modern, anything else or no
answer within 2 seconds means legacy. A server that exits on the unknown method
is started again for the handshake. The result is remembered per connection and
template, because Paperclip starts a process for each call. A remembered
handshake server that refuses `initialize` (for example after an upgrade to
stateless MCP) is probed again once.

<a name="source-doc-connections-mcp-protocol-versions--results"></a>

#### Results

- A result without `resultType` is `"complete"` (all legacy results).
- `"input_required"` on `tools/call`:
  - URL elicitation requests: shown as the provider link
    (`provider_interaction_required`, the same flow as legacy URL elicitation,
    up to 8 links). Paperclip never answers them on the person's behalf: no
    person action is recorded, so sending `accept` would claim consent nobody
    gave. The next call goes out fresh, and the server, which tracks the
    out-of-band step itself, completes it or asks again.
  - Only `requestState` (for example load shedding): kept in memory for 30
    minutes and sent on the next identical call (same connection, grant,
    agent, tool, and arguments) with a new JSON-RPC id. It survives an attempt
    the server rejected (for example a `401` before a token refresh). The call
    stops with `provider_retry_requested` so the agent retries.
  - Form requests only, on a call that belongs to a task: a question card in
    the task chat; the repeated call sends `inputResponses` and the exact
    `requestState`. See [MCP-ELICITATION.md](#source-doc-connections-mcp-elicitation). Form
    beside a URL request: the link goes first.
  - Sampling or roots requests, form requests outside a task, or more than 8
    links: the call stops with `provider_input_required` and the message
    "This app needs information Paperclip can't collect yet." Paperclip
    declares form only on task calls and never declares sampling or roots,
    so compliant servers should not send them.
- `"input_required"` on a context read (`resources/read`, `prompts/get`) or a
  stdio call stops with `provider_input_required`.
- Resource not found is `-32602` from modern servers and `-32002` from legacy
  ones. Both surface as `remote_mcp_error` with the code in the details.

<a name="source-doc-connections-mcp-protocol-versions--caching"></a>

#### Caching

`tools/list`, `resources/list`, `resources/read`, `resources/templates/list`,
and `prompts/list` results with `ttlMs > 0` are reused while fresh, capped at
10 minutes. `cacheScope: "private"` results are keyed by the credential that
read them; `"public"` results are shared by every credential on the same
connection, never across connections. Results of retries that carried
`inputResponses` or `requestState` are never cached. Results without `ttlMs`
(every legacy server) are not cached, so legacy behavior is unchanged.

Catalog refresh returns a fresh cached tool list without contacting the server.
Health checks always list live, so an outage or a revoked credential is never
hidden by a cached list. Catalog refresh saves the version its last successful
request actually used, including after a credential refresh.
Nothing is fetched ahead of time, so caching never adds work before an agent's
first token.

<a name="source-doc-connections-mcp-protocol-versions--x-mcp-header"></a>

#### `x-mcp-header`

A tool whose `inputSchema` marks properties with `x-mcp-header` gets those
argument values mirrored into `Mcp-Param-{Name}` headers on `tools/call`.
Values that are not plain ASCII, have leading or trailing spaces, or look like
the sentinel are sent as `=?base64?…?=`. Catalog refresh drops (and logs) a tool
whose annotations break the rules: not on a `properties` path, not a string,
integer, or boolean, not an HTTP token, or not unique.

<a name="source-doc-connections-mcp-protocol-versions--oauth-2026-07-28-authorization-changes"></a>

#### OAuth (2026-07-28 authorization changes)

- **RFC 9207 `iss`.** The issuer from validated metadata is recorded when
  sign-in starts (`expectedIssuer`). A returned `iss` must match it, on success
  and on error responses; a provider error with a mismatched `iss` is not acted
  on or shown. When the authorization server advertises
  `authorization_response_iss_parameter_supported`, a callback without `iss`
  is refused (`oauth_issuer_missing`).
- **Client registration order.** Preconfigured client, then Client ID Metadata
  Document when the server advertises `client_id_metadata_document_supported`,
  then Dynamic Client Registration (deprecated in 2026-07-28, kept for older
  servers).
- **`application_type`.** Sent in DCR and in the metadata document: `web` for
  Paperclip's HTTPS callback, `native` for a local install's localhost callback.
- **Issuer binding.** Registered client material is bound to the issuer,
  resource, callback, and company, and a different issuer registers again.

<a name="source-doc-connections-mcp-protocol-versions--not-yet-supported"></a>

#### Not yet supported

Tracked as follow-ups:

- Recording that a person finished a provider URL step, so Paperclip can
  answer it with `accept` and the provider's `requestState`.
- Retrying a `requestState`-only result automatically instead of asking the
  agent to retry.
- `subscriptions/listen` change notifications (cache invalidation relies on
  `ttlMs`).
- Cancellation, icons, and enterprise-managed authorization. (Progress is
  supported: see [MCP-PROGRESS.md](#source-doc-connections-mcp-progress).)

---

<a name="source-doc-connections-mcp-skills"></a>

## MCP Skills: skills that connected apps publish

来源 `doc/connections/MCP-SKILLS.md`

<a name="source-doc-connections-mcp-skills--mcp-skills-skills-that-connected-apps-publish"></a>

### MCP Skills: skills that connected apps publish

Some MCP servers publish **skills** next to their tools: a `SKILL.md` with
instructions and, often, supporting files. When a connected app does, its skills
appear on the Skills page under **Skills from connected apps**. The board
reviews each one. Approved skills reach the agents that can use that app.

The first public server Paperclip was checked against is Hugging Face
(`https://huggingface.co/mcp`, no sign-in needed). It publishes 25 skills.

<a name="source-doc-connections-mcp-skills--the-standard"></a>

#### The standard

These skills follow the **MCP Skills extension**:

- Specification: [SEP-2640, beta](https://github.com/modelcontextprotocol/ext-skills/blob/main/specification/beta/skills.mdx)
  ([overview](https://modelcontextprotocol.io/extensions/skills/overview)).
- Extension id: `io.modelcontextprotocol/skills`. It is defined for stateless MCP
  (2026-07-28), so Paperclip only uses it with servers on that version. See
  [MCP-PROTOCOL-VERSIONS.md](#source-doc-connections-mcp-protocol-versions).
- Skill format: [Agent Skills](https://agentskills.io/specification).

The protocol works like this:

1. **The server declares the extension** in `server/discover`:
   `capabilities.extensions["io.modelcontextprotocol/skills"]`.
2. **The client declares it too**, in each request's
   `_meta["io.modelcontextprotocol/clientCapabilities"].extensions`.
3. **`skills/list`** returns one entry per skill: the URI of its `SKILL.md`, its
   frontmatter verbatim, and a complete manifest of its files
   (`{uri, digest: "sha256:…", size}`), or `"dynamic"` for generated content.
   The result carries `ttlMs` and `cacheScope`.
4. **`skills/get {uri}`** returns one entry in the same shape.
5. **Files are read with `resources/read`.** `resources/directory/read` is
   optional; Paperclip does not use it, because the manifest already lists every
   file.

<a name="source-doc-connections-mcp-skills--how-paperclip-implements-it"></a>

#### How Paperclip implements it

| Layer | What happens | Code |
| --- | --- | --- |
| Client capability | Every stateless request declares `io.modelcontextprotocol/skills`. Handshake (legacy) sessions do not. | `mcpClientCapabilities` in `server/src/services/mcp-http.ts` |
| Server capability | What `server/discover` advertised is remembered beside the connection's protocol version, so a refresh knows whether the server serves skills without asking again. | `rememberMcpServerCapabilities` in `mcp-http.ts` |
| Discovery | A catalog refresh lists skills (`skills/list`, paged) after the tool catalog, only when the server declared the extension. A listing within its `ttlMs` is reused and changes nothing. A skills failure never fails the tool refresh. Nothing runs while an agent run starts. | `discoverSkills` in `server/src/services/tool-access/catalog/discovery.ts`, `refreshSkills` in `catalog/publication.ts` |
| Record | One `tool_mcp_skills` row per skill, keyed by company, connection and skill URI. The name is a label only. The row keeps the verbatim frontmatter, the manifest sorted by URI, and the manifest digest. | `packages/db/src/schema/tool_access.ts`, `server/src/services/mcp-skills.ts` |
| Review | New skills wait for review. Approving binds to the manifest digest the board saw; a request with any other digest is refused (409). A changed manifest or frontmatter moves an approved skill back to review. Reordering the manifest is not a change. | `mcpSkillsService.applyEntry` and `approve` |
| Run time | When a run starts, approved skills of the connections the agent can use (tools allowed or Ask first, and a grant that resolves) are loaded. `SKILL.md` is read with the agent's own grant, checked, and cached. Each becomes a per-run skill bundle on the connector skill path. | `resolveConnectionSkillsForRun` in `server/src/services/tool-gateway.ts`, `server/src/services/mcp-skill-runtime.ts`, `heartbeat/execution-configuration.ts` |
| Supporting files | Bundles contain only `SKILL.md`. Agents read other files with `GET /api/agents/me/mcp-skills/:skillId/files?path=…`, which needs an active run, access to the app, and a path in the approved manifest. The sandbox bridge allows this route. | `server/src/routes/mcp-skills.ts`, `readConnectionSkillFile` |
| API (board) | `GET /api/companies/:companyId/mcp-skills`, `GET …/:skillId/content` (read `SKILL.md` before deciding, with the viewer's own access), `POST …/:skillId/approve` with `{manifestDigest, allowTools}`, `POST …/:skillId/decline`. | `server/src/routes/mcp-skills.ts` |
| UI | The Skills page lists connected-app skills with their app, state, size, requested tools and a plain-language note. It renders nothing when there are none. | `ui/src/components/skills/ConnectedAppSkills.tsx` |

<a name="source-doc-connections-mcp-skills--security-requirements-and-how-each-is-met"></a>

#### Security requirements and how each is met

The spec's host requirements were treated as day-one requirements.

- **Identity is (server, URI).** Rows, approvals, the file cache, the agent file
  route and bundle paths are keyed by connection and URI (or by the skill row,
  which is). Two apps can serve `skill://refunds/SKILL.md`; they are two skills.
- **No silent shadowing.** A connected app's skill runs under a name in that
  app's namespace (`<app>-<skill>`). A remaining clash gets a suffix derived from
  the connection and URI. Nothing replaces a company skill or another app's
  skill. The board sees a note when names collide.
- **Verification before use.** Every file read checks the byte size, then the
  SHA-256, against the approved manifest. `SKILL.md` frontmatter is parsed with
  the skills system's own parser and compared field by field with the listed
  frontmatter. A YAML form that parser cannot read faithfully fails closed.
  Content that fails is never used. Paperclip calls `skills/get`; if the
  manifest changed the skill goes back to review, and if the same manifest
  served different bytes the skill is taken out of use (`verification_failed`).
  An unknown skill (`-32602`) is marked as removed.
- **Reads stay in the manifest and in the origin.** Only listed files are read,
  and only through the skill's own connection. A path outside the skill root or
  not in the manifest is refused.
- **Lazy retrieval.** Listing, approving and reviewing fetch no files. `SKILL.md`
  is fetched when a run loads the skill (or when the board opens it to read);
  a supporting file when an agent reads it.
- **Content-bound approval.** Approval binds to every `{uri, digest, size}` in the
  manifest. Any other manifest revokes it and is logged
  (`tool_mcp_skill.approval_revoked`).
- **Untrusted content, tagged origin.** Each bundle starts with a note naming the
  app and the skill URI and saying the instructions come from that app. The
  description ends with "(Skill from the <app> app.)".
- **No implicit permission grants.** Paperclip writes the bundle's frontmatter
  itself: `name`, `description`, and `allowed-tools` only when the board ticked
  "Also let it use" when approving. Other frontmatter fields from the app (hooks,
  metadata and so on) never reach the agent's skill loader. A nested `SKILL.md`
  is listed as a reference file, not a skill.
- **No implicit execution.** Approval is explicit and per skill. The approval
  note says agents may follow the skill's instructions, including commands.
- **Cache integrity.** Verified bytes live in `tool_mcp_skill_files`, written only
  by the server, keyed by connection, URI and digest, never changed in place, and
  re-hashed on every read. Nothing scans it for skills. Deleting a connection
  deletes its skills and cached files.
- **Dynamic skills are declined.** A `"dynamic"` skill has no digests, so it is
  shown as not available with a note and cannot be approved. Skills over the
  spec limits (512 files or 16 MiB) or with an invalid entry are shown the same
  way with their reason.

<a name="source-doc-connections-mcp-skills--governance"></a>

#### Governance

Approving or declining is a skill install decision. It needs board access, the
`skill_config:update` permission, and the company skill policy's
`skills.install` for source type `external_package` with source locator
`mcp-connection:<connectionId>`. A policy rule can therefore block skills from
one app or from all connected apps.

<a name="source-doc-connections-mcp-skills--performance"></a>

#### Performance

A run in a company without an approved connected-app skill pays one indexed
read. With approved skills, loading runs in parallel with the other skill
preparation. Against Hugging Face, loading three approved skills took 135 ms
cold and 13 ms from the cache. A run waits at most 3 seconds for connected-app
skills. A skill that cannot load in that time, or at all, is left out with a run
warning (`skills.mcp_unavailable`); it never fails the run. A read still in
flight at the deadline finishes in the background and fills the cache, so the
next run has the skill.

<a name="source-doc-connections-mcp-skills--not-yet-supported"></a>

#### Not yet supported

- Opting in to dynamic skills per connection.
- Serving Paperclip's own company skills from its MCP endpoint
  (`server/src/routes/public-mcp.ts`).
- `resources/directory/read`, and loading a skill by URI from server
  instructions without a listing.
- Showing connected-app skills on an agent's skills tab.

---

<a name="source-doc-connections-mcp-tasks"></a>

## MCP Tasks: long provider calls that survive timeouts, restarts, and deploys

来源 `doc/connections/MCP-TASKS.md`

<a name="source-doc-connections-mcp-tasks--mcp-tasks-long-provider-calls-that-survive-timeouts-restarts-and-deploys"></a>

### MCP Tasks: long provider calls that survive timeouts, restarts, and deploys

Some provider actions take minutes: a CI run, a deploy, a batch job. An MCP
server that supports **Tasks** answers such a `tools/call` with a durable task
handle instead of the result. Paperclip stores that handle, waits on it, and
hands the agent the final result exactly as a quick call would return it. If
the call outlives its timeout, or Paperclip restarts or deploys mid-call, the
work is not lost and is never started a second time.

<a name="source-doc-connections-mcp-tasks--in-plain-words"></a>

#### In plain words

Without Tasks, an agent that asks an app to do something slow has to hold the
line until the app finishes. If the wait is too long, or Paperclip restarts,
the answer is lost, and calling again may start the work a second time.

With Tasks, the app answers straight away with a ticket ("task") and does the
work in the background. Paperclip keeps the ticket and checks on it every few
seconds. When the work is done, the agent gets the result as if the call had
simply been slow. If Paperclip restarts, it picks the ticket up again. It never
asks the app to start the same work twice.

A task can also stop and ask a question ("approve this deploy?"). Paperclip
turns that into a question card on the task, and the person's answer goes back
to the app.

<a name="source-doc-connections-mcp-tasks--what-a-person-sees"></a>

##### What a person sees

| Situation | In the task chat |
| --- | --- |
| A long action is running | The agent's turn shows the tool as running. The agent keeps waiting, or is told to call again later. |
| The app asks a question | A **Tool needs input** card with the app's question. Answering it wakes the agent, which carries on. |
| The app reports a failure | The agent receives a tool error with the app's message. |
| Someone presses **Stop** on the run | Paperclip tells the app to cancel the work. |
| The app no longer has the task | The agent is told the result is gone and to run the action again. |
| Paperclip restarts mid-action | Nothing to do. The run resumes and the result arrives once. |

<a name="source-doc-connections-mcp-tasks--try-it-yourself"></a>

##### Try it yourself

The repository includes a demo app that uses Tasks. It needs no accounts or
keys, and its "work" is a timer. The steps take about 10 minutes.

1. Start the demo app:

   ```sh
   pnpm --filter @paperclipai/kv-demo-mcp-server build
   node packages/kv-demo-mcp-server/dist/tasks/main.js
   ```

   Open `http://127.0.0.1:8849/` to watch its tasks live.
2. In Paperclip, open **Instance settings → Experimental** and turn on
   **Durable app actions (MCP Tasks)**.
3. Open **Apps → Connect your own MCP server**, paste
   `http://127.0.0.1:8849/mcp`, and choose **Check link**. Six actions appear.
4. Give an agent a task such as: *"Call the connected app tool `slow_report`
   with `{"topic": "uptime", "seconds": 45}`. If it says the app is still
   working, call it again with the same arguments. Post the report."* The
   agent must be one that receives app tools: a Paperclip runner agent or a
   Codex agent. Plain local OpenCode and Claude agents do not get app tools
   yet.
5. Try the other tools the same way: `needs_approval` (answer the card),
   `will_fail`, `cancellable` (press **Stop** while it runs), and `expires`.
6. To see a restart, start `slow_report` with `"seconds": 120`, stop the
   Paperclip server, and start it again. The report still arrives once. On the
   demo's status page, `slow_report` was started one time.

The package [README](../../packages/kv-demo-mcp-server/README.md) lists the
demo's options.

<a name="source-doc-connections-mcp-tasks--turning-it-on"></a>

#### Turning it on

MCP Tasks are behind the experimental setting **Durable app actions (MCP
Tasks)** (`enableMcpTasks`), off by default. Find it under Instance settings →
Experimental.

- **Off:** Paperclip never declares `io.modelcontextprotocol/tasks`, so servers
  never return a task and every call behaves as before. Nothing polls, attaches
  to, or wakes for stored tasks, and they do not keep an idle host awake.
- **On:** everything below applies. Turning it off later stops new tasks;
  stored ones resume if it is turned on again before they expire.

<a name="source-doc-connections-mcp-tasks--the-standard"></a>

#### The standard

- Specification: [MCP Tasks extension, 2026-07-28](https://github.com/modelcontextprotocol/ext-tasks)
  ([overview](https://modelcontextprotocol.io/extensions/tasks/overview)).
- Extension id: `io.modelcontextprotocol/tasks`. It is defined for stateless MCP
  (2026-07-28), so Paperclip uses it only with servers on that version. See
  [MCP-PROTOCOL-VERSIONS.md](#source-doc-connections-mcp-protocol-versions).
- Input requests use the multi round-trip shape
  ([MRTR](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/mrtr)).

The protocol works like this:

1. **The client declares the extension per request** in
   `_meta["io.modelcontextprotocol/clientCapabilities"].extensions`. A server
   must never return a task to a request that did not declare it.
2. **`tools/call` may return a task** (`resultType: "task"`, with `taskId`,
   `status`, `ttlMs`, `pollIntervalMs`). The server decides per call.
3. **`tasks/get {taskId}`** returns the task: `working`, `input_required` (with
   `inputRequests`), `completed` (with `result`, the normal tool result),
   `failed` (with a JSON-RPC `error`), or `cancelled`.
4. **`tasks/update {taskId, inputResponses}`** answers input requests.
5. **`tasks/cancel {taskId}`** asks the server to stop. Cancellation is cooperative.
6. Over HTTP, `Mcp-Name` carries the task ID on every `tasks/*` request so load
   balancers route it to the instance holding the task.

Optional `notifications/tasks` over `subscriptions/listen` are not used;
Paperclip polls, which the specification makes the default.

<a name="source-doc-connections-mcp-tasks--how-paperclip-implements-it"></a>

#### How Paperclip implements it

| Step | What happens | Code |
| --- | --- | --- |
| Declare | Only the HTTP `tools/call` and `tasks/*` requests declare the extension. Discovery, listings, and local (stdio) servers do not, so no other path can receive a task it cannot handle. | `mcpHttpRequestInit(..., { declareTasks })` in `server/src/services/mcp-http.ts` |
| Record | A returned task is stored before Paperclip waits on it: a `tool_mcp_tasks` row linked to the call, run, task, connection, and grant. | `createMcpTaskRecord` in `server/src/services/tool-gateway.ts` |
| Wait | The live call polls `tasks/get` at the server's `pollIntervalMs` (kept between 0.2 s and 5 s) until the normal tool timeout. A completed task's `result` then goes through the same validation, redaction, and recording as a direct result. | `waitForMcpTask` |
| Hand off | If the timeout passes or the caller disconnects, the agent is told the app is still working and to call the tool again with the same arguments. The row keeps the task and background polling takes over. | `provider_task_pending` |
| Attach | A call with the same endpoint, tool, full arguments, grant, agent, task, and actor attaches to the undelivered task instead of sending `tools/call` again. So does a retry with the same idempotency key, including after a crash mid-wait; the same key with other arguments is refused and leaves the original retry intact. One holder at a time (a lease): a second simultaneous caller is told to call again. | `findAttachableMcpTask`, `mcpTaskForKeyedRetry`, `claimMcpTask` |
| Deliver | A completed task counts as delivered only once its result is recorded on the call. A crash in between leaves it collectable again. | `markMcpTaskDelivered` |
| Restart | Background work reads pending rows at startup and polls each at its next deadline, with each request bounded to 30 s. It rechecks the same access a live call needs (grant, audience, delegation). When a task settles, or asks a new question, after its run has ended, the assignee is woken once; the agent's repeated call collects the result or shows the question. | `pollDueMcpTasks`, `server/src/services/mcp-task-work.ts` |
| Input | URL requests show the provider link, as for a direct request; Paperclip never answers them for the person. Form requests become a question card on the task, built and answered as in [MCP-ELICITATION.md](#source-doc-connections-mcp-elicitation) (human-only, typed fields; skip sends `decline`, other endings `cancel`); only the person's answer is sent with `tasks/update`. Other requests (sampling, roots) stop with a clear "needs input" error. | `planMcpTaskInput` |
| Cancel | Stopping the run sends `tasks/cancel` and marks the row cancelled. Closing the task or stopping its run does the same for a task in the background; a later call reports the cancellation and never revives it. A caller that only disconnects keeps the task. | `cancelMcpTaskRecord`, `mcpTaskStopReason` |
| Finish | `failed` becomes a tool error with the provider's message. An unknown task (`-32602`) or a passed TTL becomes a clear error telling the agent to run the action again. Nothing waits forever: every task stops being tracked after its TTL, and seven days after Paperclip first saw it at most. | `provider_task_failed`, `provider_task_expired` |

<a name="source-doc-connections-mcp-tasks--what-is-stored"></a>

##### What is stored

- The provider's task ID is sealed at rest (AES-256-GCM, a key derived from the
  instance's tool-action secret, bound to the company and connection). The
  specification lets servers treat task IDs as bearer tokens. Uniqueness uses a
  keyed hash, never the ID.
- No provider result is stored in the task row. The result stays with the
  provider until it is delivered, and the delivered result is recorded on the
  call exactly as a direct result is.
- A task is read only with the grant that created it, after the same access
  check a live call makes. If that access is removed, the connection is
  disabled, or its endpoint changes, background polling stops and the task is
  reported as no longer available.
- A provider's error body is read only up to 64 KiB.

<a name="source-doc-connections-mcp-tasks--agent-facing-errors"></a>

##### Agent-facing errors

| Reason code | When | What the agent should do |
| --- | --- | --- |
| `provider_task_pending` | Still working at the timeout, or the caller left | Call the same tool again with the same arguments |
| `provider_interaction_required` | The app needs the person to open a link | Wait for the person, then call again |
| `elicitation_required` | The app asked a question; a card is on the task | Wait for the answer, then call again |
| `provider_input_required` | The app needs input Paperclip cannot collect | Ask the person to finish in the app |
| `provider_task_failed` | The app reported a failure | Treat as a tool error |
| `provider_task_cancelled` | The app cancelled, or the run was stopped | Run again if still needed |
| `provider_task_expired` | The app no longer has the task | Run the action again |

<a name="source-doc-connections-mcp-tasks--background-work"></a>

#### Background work

`registerMcpTaskWork` uses the shared deadline scheduler
(`registerDeadlineWork`). It is quiet when nothing is pending:

- **Trigger:** writing or releasing a task row notifies the `mcp-tasks` queue;
  startup runs once and rebuilds from the rows.
- **Deadline:** the earliest `next_poll_at`, never earlier than a live call's lease.
- **Cadence:** the server's `pollIntervalMs`, kept between 5 s and 5 min, with
  backoff after failures. A task waiting for a person is checked every 5 min:
  the person's answer wakes the agent, whose call checks immediately.
- **Quiet:** once every task is delivered, settled and woken, cancelled, or
  expired, no row has a next poll and no query or provider request runs.

This is the narrow exception in `rules/sleep-aware-background-work.mdc`: the
provider offers no wake Paperclip can receive, so an active task is polled.
Polling stops with the task. A pending task is an idle-sleep blocker
(`tool_mcp_tasks` in `idle-sleep-safety.ts`), so a host that sleeps when idle
stays awake until every task is settled. Recovery runs even when heartbeat
scheduling is off; only the agent wake needs the scheduler.

An approved action whose task outlives the wait keeps its approval: the action
returns to approved, and its next execution attaches to the same task.

<a name="source-doc-connections-mcp-tasks--follow-ups"></a>

#### Follow-ups

- `notifications/tasks` over `subscriptions/listen`, to replace polling where
  servers support it.
- Sampling and roots input requests.
- Showing a long-running provider action's progress (`statusMessage`) in the
  task chat.

<a name="source-doc-connections-mcp-tasks--live-check-with-the-demo-app-2026-11-13"></a>

#### Live check with the demo app (2026-11-13)

One local Paperclip (`test-drive`, embedded database, `enableMcpTasks` on), the
demo app connected through **Connect your own MCP server**, and a Codex agent
on a small model. Each behaviour was one task given to the agent in plain
words.

| Behaviour | Result | Demo app `tools/call` count | Stored task row |
| --- | --- | --- | --- |
| Polling (`slow_report`, 45 s) | Report delivered; 22 `tasks/get` at the app's 2 s interval | 1 | `completed`, delivered |
| Question (`needs_approval`) | Card shown; the person's answer woke the agent; `tasks/update` sent; result delivered | 1 | `completed`, delivered |
| Failure (`will_fail`) | Tool error with the app's message (`provider_task_failed`) | 1 | `failed` |
| Cancel (`cancellable`) | **Stop** on the run sent `tasks/cancel`; the app stopped the work | 1 | `cancelled` (`run_cancelled`) |
| Expiry (`expires`, 15 s TTL) | Clear "run the action again" error (`provider_task_expired`), no hang | 1 | `expired` (`ttl_expired`) |
| Restart (`slow_report`, 120 s) | Server killed 6 s into the task and down for 2 min 23 s. On start it polled the stored task, woke the agent once, and the new run collected the report | 1 | `completed`, delivered, woken once |

Afterwards no task row had a next poll, so background polling stopped.

The run found one bug, fixed with the demo: every task stop (still working,
expired, failed, cancelled) returned the call's audit record to the agent,
including the server-side stack trace and request IDs. The agent pasted it into
the task. Agent-facing errors now leave that record out; the audit keeps it.

What the run also showed, outside Tasks itself:

- Only Paperclip runner and Codex agents receive app tools. A plain local
  OpenCode agent did not see the demo's tools and called the app directly with
  `curl`, bypassing Paperclip.
- The running-tool row and the agent's error text show the internal tool name
  of a custom connection, including the connection ID
  (`mcp.app-gallery-link-<id>-<hash>:slow-report`).
- Pressing **Stop** shows "Couldn't finish this attempt", which reads as a
  failure.
- The running row shows no progress for a long action (`statusMessage` is not
  displayed; listed under Follow-ups).

<a name="source-doc-connections-mcp-tasks--is-it-ready-to-be-on-by-default"></a>

#### Is it ready to be on by default?

**Not yet.** The demo showed every behaviour working with a real HTTP server,
including a restart, with each action started exactly once. Three of the four
findings in [#21389](https://github.com/paperclipai/paperclip/issues/21389)
still stand, and the demo does not exercise them:

1. Turning the setting off and on again leaves stored tasks idle until the
   next unrelated wake.
2. A cloud instance that turns it on through managed configuration does not
   count pending tasks as an idle-sleep blocker.
3. A failed settings read counts as "off". A retry can then skip its stored
   task and send `tools/call` again, which breaks the "never started twice"
   promise.

Fix those three and turn it on by default. Validating question-card answers
(the fourth finding) and showing progress can follow.

<a name="source-doc-connections-mcp-tasks--tests"></a>

#### Tests

`server/src/__tests__/mcp-tasks.test.ts` runs a fake 2026-07-28 server that
returns tasks. It covers polling to completion, a timeout followed by an
attaching call, a keyed retry, a restart mid-task (fresh gateway, no second
`tools/call`, one wake, one delivery), URL and form input, cancellation by the
run and by closing the task, failure, an unknown task, TTL expiry, another
agent never attaching, and synchronous calls left unchanged.

`server/src/__tests__/mcp-tasks-demo-server.test.ts` runs the same gateway
against the real demo app (`packages/kv-demo-mcp-server/src/tasks`) over HTTP,
one test per demo tool, plus a restart. The demo's own tests are in
`packages/kv-demo-mcp-server/src/tasks/http.test.ts`.

---

<a name="source-doc-connections-easy-mcp-batch-2-2026-10-09"></a>

## Hosted MCP qualification — 2026-10-09

来源 `doc/connections/easy-mcp-batch-2-2026-10-09.md`

<a name="source-doc-connections-easy-mcp-batch-2-2026-10-09--hosted-mcp-qualification--2026-10-09"></a>

### Hosted MCP qualification — 2026-10-09

This batch continues the verified connector work in [PR #15621](https://github.com/paperclipai/paperclip/pull/15621). Provider research was checked against the existing paperclip-content integration research and the canonical [connector playbook](CONNECTOR-PLAYBOOK.md). Luna workers researched and exercised separate providers in an isolated local Paperclip company.

<a name="source-doc-connections-easy-mcp-batch-2-2026-10-09--completed-browser-journeys"></a>

#### Completed browser journeys

| Provider / method | Setup | Discovered actions | Bounded UI Test | Persistence |
| --- | --- | --- | --- | --- |
| Bitly / OAuth | New account and `mcp.all` explicitly approved; HTTPS DCR/OAuth | 56: 30 read, 26 write | `bitly_get_user`, 2.0s; returned profile values omitted | Reload and catalog refresh retained 56 actions, Just me, zero selected agents, all writes Off |
| Context7 / public MCP | No account, key, or OAuth | 2 read, 0 write | Resolve React → `/reactjs/react.dev`, 2.9s; useEffect cleanup documentation query, 3.0s | Repeat query after reload passed in 3.1s; zero selected agents retained |
| Hugging Face / public MCP | No account, key, or OAuth; existing OAuth method retained separately | 4 read, 0 write | `hf_fs` public documentation search, 0.7s | Exact same query passed after reload in 0.8s; 4 actions and zero selected agents retained |
| Resend / OAuth | Team grant `full_access` explicitly approved; HTTPS DCR/OAuth | 132: 55 read, 77 write | `List Domains` at 4.3s and 0.9s; final fresh setup after the access-marker refinement passed in 1.4s; one entry each, values omitted | Fresh setup/reload retained Just me and zero agents; all actions Off in final reloaded state |

Tests used the actual Apps setup and Permissions Test dialog. The built-in Connector Tester was the test actor; no real agent adapter, task, or runtime was started. Discovery and read proof do not establish write behavior, token-refresh rotation, or every advertised action.

Bitly's older recovery connection was left with all 56 actions Off. Resend's three older qualification connections were also left all Off. Provider-wide OAuth grants still exist; local action policies govern execution separately. No email was sent, link created, destructive provider action executed, purchase made, or paid job started.

For Resend, an earlier bulk-Off change was not reflected after a reload. Its historical cause is unresolved. A controlled Off → Ask first → reload → Off → reload check, waiting for the visible Saving indicator to clear before each reload, preserved both settled values. No policy persistence defect was reproduced. Qualification records the final persisted state, not an assumed explanation for that earlier observation.

<a name="source-doc-connections-easy-mcp-batch-2-2026-10-09--incomplete-providers"></a>

#### Incomplete providers

These definitions and durable overrides are retained for further work, but withheld as new Browse candidates. Existing installed/incomplete connections remain visible for recovery. They are not claimed as live-qualified.

| Provider | Observed gate | Next concrete step |
| --- | --- | --- |
| monday.com | Registration HTTP 400: `redirect_uris are not allowed: please contact monday to add the redirect URIs to the allowlist` | Obtain provider approval for the HTTPS callback. Account-admin approval may also apply after registration. No grant or account read occurred. |
| ClickUp | Both retained and fresh Google identity flows returned to blank ClickUp login with `Password required` | Resolve the ClickUp account/login route, then review its `read write` provider consent and run a bounded workspace read. No grant or authenticated catalog occurred. |
| Klaviyo | Initial client authorization reached; no account or exact scope strings enumerated; optional prompt-intent collection unchecked | Await the separate client authorization decision, then review any subsequent account/scope grant. No approval, account read, campaign send, or deletion occurred. |

The saved monday.com draft was resumed from Browse and survived reload in the actual app after the recovery fix. Fresh `source=monday` setup stayed withheld, and using the same draft with `source=clickup` showed a provider-mismatch error. These checks did not retry authorization or approve a provider grant. An extra public Context7 connection was seeded as a saved draft through the local API solely to exercise recovery. Browse → Finish setup → Connect reached the success screen after activation, with zero agents selected; the saved Connected state and zero-agent choice survived a Permissions reload. Refreshing the generated `stage=complete` URL now opens that exact saved Permissions page after validating active status, company, application, and provider. View connection also opens that exact page. A normal active recovery URL and a completed URL with a mismatched provider stayed blocked in the browser; a draft at the completion stage does not imply success.

monday.com is recorded as provider-approval blocked in the research ledger. ClickUp and Klaviyo retain their documented DCR setup research but remain hidden pending actual qualification.

<a name="source-doc-connections-easy-mcp-batch-2-2026-10-09--shared-fixes-found-during-real-use"></a>

#### Shared fixes found during real use

- Token exchange now requests `Accept: application/json`. Bitly documents a legacy form response when this header is absent. The first callback reported `oauth_access_token_missing`; a fresh equivalent authorization succeeded after the header fix. The earlier token response body/content type was not captured, so the exact old payload remains unproven. Code exchange and refresh use the same exchange function.
- Remote MCP callbacks preserve an explicitly saved Access step, including zero selected agents. Saving installs now records a transactional marker, distinguishing a deliberate empty selection from a flow that has not selected access. The old branch only recognized aggregator MCP methods, causing fresh Resend setup to replace an empty install set with access for all agents. Empty, individual-agent, company, and unconfigured-default selections have regression coverage for install rows and profile bindings. Managed OAuth keeps its subject/recommended defaults when no Access choice was saved.

- Saved hidden-provider drafts now reach their exact setup wizard from Finish setup. The wizard validates the company-visible draft, its application, and matching provider before resolving a hidden definition; unknown or mismatched drafts stay on an error screen. Fresh hidden-provider setup remains withheld. Completion now accepts the exact active row only after this flow successfully finishes it, so the draft → active refetch preserves the success screen; normal initially active, disabled, archived, and mismatched recovery URLs remain rejected.

Provider-specific changes use durable overrides so ingestion preserves them. Bitly and Resend use full documented account capabilities; Context7 and Hugging Face add or qualify public read endpoints. No custom skills or channels are required for these basic MCP tool connections.

<a name="source-doc-connections-easy-mcp-batch-2-2026-10-09--evidence-and-sources"></a>

#### Evidence and sources

Evidence is recorded as text only. Account-profile and domain results are omitted; no evidence images are included. Provider-specific `liveProof` and `evidenceLimit` records are in [tool-method-permission-reviews.json](tool-method-permission-reviews.json); the dated research entries are in [self-serve-mcp-research.json](../../packages/shared/src/self-serve-mcp-research.json).

- [Bitly hosted MCP quickstart](https://dev.bitly.com/bitly-mcp/overview/quickstart/) and [token response format](https://dev.bitly.com/docs/getting-started/authentication/).
- [Context7 API guide](https://context7.com/docs/api-guide) and [official MCP source](https://github.com/upstash/context7/blob/master/packages/mcp/src/index.ts).
- [Resend remote MCP](https://resend.com/changelog/remote-mcp-server).
- [monday.com MCP integration](https://developer.monday.com/api-reference/docs/integrate-with-monday-mcp).
- [ClickUp MCP](https://developer.clickup.com/docs/connect-an-ai-assistant-to-clickups-mcp-server).
- [Klaviyo MCP](https://developers.klaviyo.com/en/docs/connect_to_the_klaviyo_mcp_server).
- [Hugging Face MCP](https://huggingface.co/docs/hub/agents-mcp) and [official server](https://github.com/huggingface/hf-mcp-server).

<a name="source-doc-connections-easy-mcp-batch-2-2026-10-09--validation"></a>

#### Validation

- Shared catalog suite: 36 passed.
- Durable override suite: 3 passed.
- Focused UI setup, recovery, Browse, and OAuth-helper suites: 306 passed.
- Targeted mock MCP Playwright journey: 1 passed in 34.9s on an isolated harness. It checks the exact saved Permissions route, both advertised actions, and reload persistence. CI caught its stale Browse expectation after View connection changed; the test now covers the intended destination.
- Brand validation: 101 identities passed.
- Full connector service suite: 420 passed, including the four-case JSON-token/access regression and existing managed OAuth lifecycle coverage.
- Recursive typecheck: passed again after rebasing onto current master.
- Recursive production build: passed again after rebasing onto current master. UI typecheck, production build, and token gates passed again after the draft-recovery fix.
- Full local repository Vitest was started before the rebase and cancelled as superseded while still in the general-server phase. It is not counted as a completed pass. Broad current-head verification is tracked in [PR #15686 checks](https://github.com/paperclipai/paperclip/pull/15686/checks); the complete connector service suite passed separately against the final production code.

The local host reached its macOS System V shared-memory limit during a service restart. Only stale, unattached user-owned segments with dead creator/operator processes were reclaimed; other running apps and their databases were left intact. This host resource failure is separate from provider login/approval gates.

---

<a name="source-doc-connections-github-copilot"></a>

## GitHub Copilot runtime connection

来源 `doc/connections/github-copilot.md`

<a name="source-doc-connections-github-copilot--github-copilot-runtime-connection"></a>

### GitHub Copilot runtime connection

GitHub Copilot uses a saved GitHub token and the packaged Copilot CLI **1.0.88**.
Runtime profile **v47** passed the local and Daytona qualification campaign.
The [qualification record](../plans/2026-10-20-copilot-qualification-v47.json)
identifies the tested build, retained failures, and remaining release gates.

On first setup, choose **GitHub Copilot** when creating your first agent. In an
existing organization, open **Connectors → GitHub Copilot → Connect**. GitHub
Copilot is its own connector, separate from the **GitHub** connector for
repository and MCP access. Create a fine-grained personal access token owned
by your personal GitHub account and add the **Copilot Requests** account
permission. Organization-owned tokens and classic personal tokens are
unsupported for this setup. Follow
[GitHub's authentication instructions](https://docs.github.com/en/copilot/how-tos/copilot-cli/set-up-copilot-cli/authenticate-copilot-cli).

Save the token as a personal or shared AI connection and select the execution
environment. Copilot accounts saved before the split are listed under GitHub
Copilot as well, and older `source=github&method=copilot-token` setup links
redirect there. Paperclip uses its encrypted credential store, grants, access
checks, reconnect/revocation, and activity logging. GitHub repository/MCP access
uses its separate connection and grants. Copilot execution receives only the
selected runtime token as `COPILOT_GITHUB_TOKEN`; ambient GitHub credentials
are not adopted.

Connection verification runs the pinned packaged runtime in the selected
environment with a private temporary home. It initializes a session, discovers
models, and confirms an explicitly selected model when testing an agent. It
sends no model prompt. Authentication, entitlement/policy, installation, and
unavailable-model errors are reported separately. Remote verification releases
its owned login lease and does not fall back to the controller host.

In an agent's **Harness / Runtime** settings, select **Paperclip Runner**,
**ACP agents**, **GitHub Copilot**, and a model from authenticated discovery.
Saving and reopening retain `provider: acpx`, `acpxAgent: copilot`, and that exact
model. Auto/default and unavailable models are rejected. The qualification
model is `gpt-5.6-luna`, subject to current authenticated availability. Reconnecting
the same saved account refreshes its discovered models and clears the old selection.

Normal package installation materializes the pinned runtime for macOS ARM64,
macOS x64, and Linux x64. Keep installation scripts enabled. No qualification
environment override or ambient GitHub login is required. **Test configuration**
verifies the saved connection and exact model without sending a prompt.

For Daytona, install the first-party Daytona provider and configure an execution
environment with its saved API key and the matching release image. Environment
assignment currently uses Paperclip's existing **Enable Environments** instance
setting. Select that environment for connection verification and agent execution;
successful local verification alone does not establish remote readiness. The
admitted daemon and provider assets must belong to the same verified build.

Core workflows use Paperclip's semantic questions, plans, and completion tools.
Permission cards identify actual targets. Denied writes have no effects; Stop
cancels unanswered permissions and refuses late answers. Provider death must
expire stale input without replay. Detached work, native steering, native plan
mode, and additional native event presentation are outside this release.
Unsupported native blocking callbacks fail explicitly.

Usage is attributed to **GitHub**. Provider credits and model multipliers are
supplemental notices, not USD billing receipts. USD cost remains unknown when
GitHub supplies no invoice value; included credits are not recorded as measured
zero-dollar usage. Session-scoped notices cannot establish task completion,
artifacts, or charges.

Model discovery uses the selected environment and can create a short-lived Daytona sandbox. Copilot model choices refresh when opening a task selector, changing an account or environment, reconnecting, or explicitly refreshing. Background live-data reconciliation does not repeat this probe.

The qualification record retains one Daytona tool-dispatch timeout whose exact
cause is unresolved. Its unchanged instrumented recheck passed after independent
ordinary remote delivery and the other19 Product cases passed. No timeout or
completion check was weakened. Qualification does not establish deployment: use
the release record to verify the shipped package and canary.

Discovering models for an existing agent requires permission to update that
agent configuration. The probe uses the saved environment unless an authorized
editor selects another environment. Read-only configuration access does not
resolve the token or start a discovery probe.
