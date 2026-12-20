# Connection catalog A–M

**第 1 部分** · [第 2 部分](CATALOG-A-M-2.md)

- [AgentMail email connections](#source-doc-connections-agentmail)
- [Asana](#source-doc-connections-asana)
- [AWS](#source-doc-connections-aws)
- [Braintrust](#source-doc-connections-braintrust)
- [Browser Use Cloud](#source-doc-connections-browser-use)
- [Buffer](#source-doc-connections-buffer)
- [Chat Connector UX](#source-doc-connections-chat-connector-ux)
- [Circleback](#source-doc-connections-circleback)
- [Composio broker retirement](#source-doc-connections-composio-broker-retirement)
- [Connection search](#source-doc-connections-connection-search)
- [Connector icons](#source-doc-connections-connector-icons)
- [Daytona connection](#source-doc-connections-daytona)
- [Ditto](#source-doc-connections-ditto)
- [Dreamdata](#source-doc-connections-dreamdata)
- [Enterpret connection](#source-doc-connections-enterpret)
- [Fireflies](#source-doc-connections-fireflies)
- [Gauge](#source-doc-connections-gauge)
- [Connecting any remote MCP server](#source-doc-connections-generic-remote-mcp)
- [GitHub managed connection](#source-doc-connections-github)
- [Gmail connection](#source-doc-connections-gmail)
- [Google Workspace service consent](#source-doc-connections-google-workspace-service-consent)

<a name="source-doc-connections-agentmail"></a>

## AgentMail email connections

来源 `doc/connections/AGENTMAIL.md`

<a name="source-doc-connections-agentmail--agentmail-email-connections"></a>

### AgentMail email connections

AgentMail is a default **channel** connection. Open Connectors → AgentMail;
no experimental setting is required. Setup has two steps: pick the agent, then
pick its email address and create it. For a new connection, the first step also
suggests an accessible saved AgentMail account key, or asks for a new API key.
New credentials default to company-wide human access and only the selected agent.
Reusing a key preserves its grants and other agent installs. The domain dropdown sits
beside the email name and defaults to the first verified custom domain, falling
back to `agentmail.to`. An explicit choice is preserved across reloads. Receiving
mode, sender guidance, and trust settings are under **Advanced options**; an
existing low-trust agent still needs its required work boundary and runtime.
There is no separate review or Permissions detour. Each provider thread in the
inbox becomes one Paperclip task. Subjects are not identifiers. The same email
delivered to two connected inboxes creates two independent tasks.

**Add connection** starts a fresh setup identity, so an earlier unfinished key
or address cannot silently replace the new form. **Finish setup** on a draft row
resumes that exact inbox with its saved account and request ID, including an
address already allocated before a later provider failure. Cancel and Done
return to Connectors; Email settings opens the inbox settings. The email step
groups the task/thread explanation under **How it Works**.

After allocation, the address is shown as text with **Finish connecting**.
**Choose a different address** restores the editable name and domain fields with
a new setup identity. The previous inbox stays in AgentMail, and its draft can
still be resumed from Connectors. Retrying never silently creates a replacement.
Changing accounts also opens a new setup URL after saving the replacement key
and retiring the empty draft, so refresh preserves the new account and request.

Get API keys from [AgentMail's API-key page](https://console.agentmail.to/dashboard/api-keys).
When an agent requests AgentMail in a chat or task, an inline card asks only for
the key. It defaults to company-wide human access and this agent only, then
creates an address (or connects the existing address for an inbox-scoped key).
The agent resumes only after its inbox is usable. Access can be adjusted later on the saved connection’s Permissions page.

Setup accepts an AgentMail API key or the saved company credential from another
AgentMail connection. Organization and pod keys create an inbox-scoped runtime
key. An existing inbox-scoped key can connect only its own inbox. Credentials
are vaulted and resolved by the server; they are not passed to agents. An inbox
can have only one non-archived Paperclip endpoint across the instance.

The shared API-key field offers labeled saved credentials and an explicit new-key
choice. The server filters suggestions by company, provider, active secret, and
current-user grants. Scope metadata is saved during key validation; legacy keys
are checked with bounded concurrency under a shared three-second deadline.
No secret values are returned. Use still rechecks authorization and the key.
Organization/pod keys are preferred over inbox-only keys. The same picker is used
by the inline card. Unrelated or unbound secrets are not suggested.

An inbox-only key is caught on the agent/key step before the email form. Choose
an account key to type a new name and pick a domain, or explicitly choose
**Use the existing inbox instead**. Old locked drafts recover at this key choice.
The selected credential or explicit new-key choice survives refresh without
storing the key text. Failed inline setup offers **Change API key** before any
address is allocated; it retires an empty draft and preserves the replacement
request identity across refresh.
Switching preserves the agent and starts a new setup request. Agent dropdowns
use the shared avatar-aware selector for both options and the selected value.
An already allocated inbox must finish its original setup before changing accounts.

Verified custom domains are selectable after checking the API key. Complete DNS
setup in [AgentMail](https://docs.agentmail.to/custom-domains). Paperclip does not
register domains or manage DNS.

Debounced address checks search the account's visible inbox list (up to 100
entries), rather than requesting a not-yet-created inbox by ID. Live testing
found that AgentMail retains negative inbox lookups: an address checked before
creation could return 404 during access-key creation even after the inbox was
created successfully. Listing avoids this failure. A match is taken; absence is
unknown because the address may be outside the returned page or credential scope.
Final creation still handles global address conflicts.

Failed provider requests retain their HTTP status, a fixed operation name, and
an allowlisted [AgentMail error code](https://docs.agentmail.to/errors). For
example, `create_inbox` with `missing_permission` differs from `limit_exceeded`.
An HTTP 403 alone does not establish the cause. Missing or unrecognized codes
appear as `unknown`. Error-body inspection is limited to 8 KiB and one second;
malformed, larger, or stalled responses keep the original HTTP failure. Provider
messages, suggested fixes, URLs, inbox identifiers, and credentials are excluded
from these diagnostics. These diagnostics do not retry or suppress failures.

Advanced options and the Permissions page explain that an unrestricted inbox can
receive mail from anyone. Configure sender allowlists in AgentMail; Paperclip does not manage
or verify them. AgentMail controls new-message and reply lists separately. The
setup lets the operator review the agent’s trust settings and configure a project
or root-task boundary for **Low-trust review**. Incoming tasks are placed
inside that boundary. Low-trust execution also requires isolated workspaces and an active sandbox
environment selected for the agent; setup rejects an unavailable runtime. New
inbound tasks request isolated execution. The trust preset itself does not
sandbox filesystem or network access. Standard agents remain selectable with a warning.

A boundary project without a configured workspace can process email in a private
task directory inside the selected sandbox. It does not need a Git repository.
An explicitly configured workspace strategy still applies and must be usable.

Removing the assigned agent’s saved-connection access or revoking its credential
grant stops receiving and sending. Connection creation saves the vaulted binding,
human grants, and agent access in one database transaction.
The catalog's **Remove connection** action uses the email inbox control API for
AgentMail, including unfinished drafts. It preserves provider inboxes and task
history while disconnecting Paperclip and removing its owned runtime credentials.

Each inbox has distinct **Settings**, **Access**, **Conversations**, and
**Activity** views. Access reuses the saved account's credential and agent controls,
so changes apply to every inbox using that account. Conversations links email
threads to their tasks; Activity shows the shared delivery and publication feed.
Settings leads with the agent’s email address: click it to copy with confirmation,
or use **View inbox** to open that inbox in AgentMail’s console. It also explains
how email becomes tasks.
Receiving mode, last mail check, and Pause/Resume are grouped below. Reconnect
credentials live in an expandable section, followed by a separate Disconnect
action. Inbox lifecycle controls use the email API, and reconnect opens inbox Settings.
Unconfirmed email delivery is resolved in its task rather than through chat replay.

<a name="source-doc-connections-agentmail--receiving-and-task-lifecycle"></a>

#### Receiving and task lifecycle

WebSocket is the default and needs no public HTTP URL. The server authenticates
with an Authorization header, keeping the provider key out of the connection URL
([provider handshake](https://www.agentmail.to/docs/api-reference/websockets/websockets)). The service holds a
renewable database lease, subscribes to the connected inbox, and reconnects with
backoff. Webhook mode needs the configured public HTTPS webhook base URL. Setup
registers a Paperclip-owned webhook. The raw request body is verified using Svix
before the inbox is admitted to the shared durable delivery queue.
The API key needs inbox-scoped `webhook_create`, `webhook_read`, and
`webhook_delete` permissions in addition to mail access. AgentMail's
"Send & read mail" preset alone cannot register a webhook. A rejected
registration while switching from WebSocket leaves live receiving active.

Both transports deduplicate by inbox, event kind, and provider message ID. A
per-conversation worker lease serializes work; independent conversations can
proceed concurrently. Provider messages, comments, and attachment links preserve
the provider message identity. A reply to a completed task reopens it. A cancelled
task retains new mail but does not wake its agent. Provider-classified spam,
blocked and unauthenticated mail do not start automatic work. Recognized automatic
replies can be retained in an existing conversation but do not wake an agent or
create a new task.

Activation establishes the intake cutoff. Activation, reconnect, and periodic
maintenance scan paginated message metadata and fetch eligible messages using a
receipt-time checkpoint with a five-minute overlap. Metadata scans traverse all
pages because AgentMail sorts messages by the sender's timestamp: a newly
received message can have an old Date header. Message-ID deduplication makes
repeated scans safe. Earlier messages in a newly active thread are imported as
context without separate historical wakeups. There is no automatic historical
mailbox import and no assumption of WebSocket replay.

Incoming mail wakes the selected agent through its normal task execution path,
including its configured permissions and budget controls. The external sender
is recorded in the email envelope; an email address never grants Paperclip
membership or board authority.

<a name="source-doc-connections-agentmail--explicit-email-actions"></a>

#### Explicit email actions

Internal comments, progress, final responses, approvals, and errors never send
email. Email endpoints have an explicit publication mode; shared automatic chat
publication paths exclude them. Sending email does not close a task.

The task displays the email envelope, extracted reply text, full text context,
attachments, and delivery outcomes. Use the normal task conversation to ask the
agent to send an email or reply. There is no separate email composer or mode
switch. The agent uses an explicit email action; task messages themselves are
not sent as email. Reply uses Reply-To when present, otherwise the sender;
reply-all must be requested.
Bcc is retained in the originating envelope but is not copied to reply inputs.
Remote email images are not rendered. Attachments use Paperclip's content-type,
size, company, and task bounds.

An agent must own the inbox, be assigned the source task, and supply the running
source task's `X-Paperclip-Run-Id` at acceptance. Board actions require company
write access. Configured action policies apply to both. Authority is checked
again when the durable send executes. A new conversation creates its child task
and immutable send intent in one transaction before contacting AgentMail.

All paths below are relative to `/api`:

| Operation | Path |
| --- | --- |
| Save credential and human/agent access | `POST /companies/:companyId/email/connections` |
| Inspect a saved credential | `POST /companies/:companyId/email/connections/:connectionId/inspect` |
| Check an address without creating an inbox (connection manager) | `POST /companies/:companyId/email/connections/:connectionId/check-address` |
| List authorized inboxes | `GET /companies/:companyId/email/inboxes` |
| Inspect setup credentials (connection manager) | `POST /companies/:companyId/email/inspect` |
| Create or attach an inbox (connection manager) | `POST /companies/:companyId/email/inboxes` |
| Pause, resume, disconnect | `POST /email/inboxes/:endpointId/control` |
| Replace credentials / receiving mode | `POST /email/inboxes/:endpointId/reconnect` |
| Start an email child task or reply | `POST /companies/:companyId/email/send` |
| Read the email context of a bound task | `GET /companies/:companyId/email/tasks/:issueId` |
| Read delivery outcome | `GET /companies/:companyId/email/deliveries/:publicationId` |
| Resolve an uncertain outcome (connection manager) | `POST /companies/:companyId/email/deliveries/:publicationId/resolve` |

A new send request:

```json
{
  "endpointId": "<inbox-endpoint-uuid>",
  "parentIssueId": "<current-task-uuid>",
  "to": ["recipient@example.com"],
  "cc": [],
  "bcc": [],
  "subject": "Question about the proposal",
  "text": "Could you clarify the delivery date?",
  "attachmentIds": [],
  "idempotencyKey": "<new-request-uuid>"
}
```

A reply request uses `conversationId` and `replyToMessageId` from the bound task:

```json
{
  "endpointId": "<inbox-endpoint-uuid>",
  "conversationId": "<email-conversation-uuid>",
  "replyToMessageId": "<provider-message-id>",
  "replyAll": false,
  "text": "Thanks, that answers the question.",
  "attachmentIds": [],
  "idempotencyKey": "<new-request-uuid>"
}
```

Native runners with an active, authorized inbox receive `agentmail_inboxes`,
`agentmail_read_thread`, `agentmail_send`, and `agentmail_delivery`. The system
also installs the AgentMail skill for those agents through the normal runtime
skill path. These tools supply run authority and work independently of the
optional generic runtime API rollout. Where enabled, `search_api` and `call_api`
also expose these operations. The CLI uses the same authenticated
operations and inherits the agent run ID:

```sh
paperclipai email inboxes
paperclipai email thread "$PAPERCLIP_TASK_ID"
paperclipai email send --file email-request.json
paperclipai email reply --file email-reply.json
paperclipai email delivery '<publication-uuid>'
```

A `202` response includes task, conversation, and publication IDs immediately.
The publication progresses through queued, sent, delivered, failed, or uncertain.
Delivery callbacks update that publication and do not create new correspondence.
Retries reuse the same immutable request and provider idempotency key. The worker
stops automatic retries after 23 hours, conservatively inside AgentMail's 24-hour
deduplication window. An uncertain receipt can be resolved by matching its
provider message ID and Paperclip publication header, or by an operator confirming
that it was not sent. The latter marks it failed; any resend is a new explicit
action. Do not change an idempotency key just because a request timed out.

<a name="source-doc-connections-agentmail--disconnect-and-diagnostics"></a>

#### Disconnect and diagnostics

Reconnect preserves inbox and task identity. Pause stops intake and sending.
Disconnect archives the local endpoint and removes its credential bindings,
unreferenced vaulted credentials, and only the webhook/runtime key created by
Paperclip. It never deletes the provider inbox or task history. If a revoked key
prevents provider cleanup, local disconnection still completes and reports that
Paperclip's provider registrations need cleanup in AgentMail.

Connection settings show state, receiving mode, catch-up time and errors. Tasks
show publication failures and uncertain delivery resolution. Delivery admission,
message processing and agent wakeup are separate from provider delivery and model
startup; live latency measurements must distinguish those stages.

Setup reads only allowlisted, documented provider error codes from a bounded
response body. An inbox-creation `resource_taken` or `already_exists` error,
including HTTP 403, appears beside the email field as “This email address is
already in use.” Other 403 errors retain permission guidance. Provider messages,
fixes, and links are never forwarded. Existing addresses visible to the saved
account are flagged before submission. The initial name and subsequent edits
trigger a read-only check after a 350 ms pause; changing the name or domain
aborts the previous request and ignores its result. Checks use the saved credential
behind the same company, connection-management, and connector-feature gates.
Taken addresses show clickable alternatives, excluding known conflicts. A failed
creation also remembers that address in the non-secret setup draft.

[AgentMail's `not_found` response](https://docs.agentmail.to/errors#not_found)
also hides inboxes outside the credential's scope, so a lookup cannot prove
global availability. Missing addresses show that availability is confirmed on
creation and offer alternatives without claiming they are free. Lookup failures
are visible and leave creation available for its authoritative check; known
conflicts and pending checks disable creation. Other taken addresses are reported
when creation is attempted, without leaving the address step.

Browser refresh preserves non-secret draft fields and the setup request ID;
API keys are never saved in browser storage. Retrying the same setup resumes any
inbox already created before the failure. Drafts are scoped to the agent requested
by the setup link. Once an inbox has been allocated, its agent and address stay
fixed during recovery. A failed progress lookup can be retried in place.

When the account and inbox share a setup request ID, completion replaces the
account’s untouched initial agent access with the final selected agent. That
default applies only once and only while the original install rows are unchanged.
Later permission edits and retries preserve existing agent or company installs.
Reusing an account from another setup also preserves its existing installs. Both paths use the email
setup permission (`tools:manage_connections`), without an additional agent-edit
permission.

<a name="source-doc-connections-agentmail--verification-and-live-qualification"></a>

#### Verification and live qualification

Deterministic coverage lives in `server/src/__tests__/agentmail-api.test.ts`,
`server/src/__tests__/email-routes-provider-errors.test.ts`,
`server/src/__tests__/email-channels.integration.test.ts`, and
`tests/e2e/agentmail.spec.ts`. It exercises real database transactions with a fake
provider, plus browser setup and explicit task email actions.

Before labeling an installation live-qualified, use a disposable inbox and an
approved test recipient. In each transport mode, receive a message, verify one
task and one wake, send an explicit reply, and verify provider threading and
delivery. Also disconnect/reconnect, interrupt receiving, and verify catch-up.
Record provider message IDs and timestamps without copying credentials. Compare
the durable delivery `received_at` with the wake request time separately from
provider transit time and model startup. Automated fixtures do not constitute
live provider qualification.

Provider references: [inboxes](https://docs.agentmail.to/inboxes),
[webhook verification](https://docs.agentmail.to/webhook-verification),
[idempotency](https://docs.agentmail.to/idempotency),
[message listing](https://docs.agentmail.to/api-reference/inboxes/messages/list),
[reply API](https://docs.agentmail.to/api-reference/inboxes/messages/reply).

<a name="source-doc-connections-agentmail--sandbox-execution"></a>

##### Sandbox execution

AgentMail runs in the Paperclip control plane using its vaulted credentials. It
is a REST connection, not a local-stdio MCP server. The connection health check
validates the key against AgentMail; it does not launch a local command or discover
MCP tools.

Agents in Daytona and other sandbox environments use the same task email actions.
The sandbox callback bridge allows inbox discovery, bound-thread reads, delivery
reads, and explicit sends. The controller enforces company, inbox, task/run, and
action-policy checks. Mailbox setup, credential inspection, reconnect, and manual
delivery resolution remain outside that sandbox API surface. Native runners use
the assigned AgentMail tools through their run-bound tool channel. Neither path exposes the
AgentMail provider key to the sandbox.

---

<a name="source-doc-connections-asana"></a>

## Asana

来源 `doc/connections/ASANA.md`

<a name="source-doc-connections-asana--asana"></a>

### Asana

Paperclip uses [Asana's official remote MCP server](https://developers.asana.com/docs/integrating-with-asanas-mcp-server)
at `https://mcp.asana.com/v2/mcp`. The default connection uses Paperclip's
shared OAuth app through the Cloud connector broker. An enrolled self-hosted
instance can use that same app. **Use your own Asana OAuth app** is available
without enrolling the instance, including when the shared app is unavailable.

<a name="source-doc-connections-asana--your-own-app"></a>

#### Your own app

1. Open [Asana My apps](https://app.asana.com/0/my-apps) and create an
   **Asana MCP** app. An API app or personal access token will not authorize MCP.
2. Under OAuth, copy the exact callback displayed in Paperclip into Redirect URLs.
   For local development Paperclip uses `localhost`, even if opened at `127.0.0.1`.
   Public deployments should configure their canonical HTTPS URL.
3. Under Manage distribution, select the workspaces that can use the app and save.
4. Enter the client ID and client secret in Paperclip and continue to Asana.

MCP v2 still requires OAuth and a preregistered client; it does not offer dynamic
client registration. Asana MCP currently grants one fixed `default` scope.
Paperclip's action permissions govern which discovered tools an agent can use.
The client secret is encrypted in the local credential vault and sent only to
the token endpoint. Resuming setup with the same client ID preserves the secret;
changing the client ID requires the matching new secret.

<a name="source-doc-connections-asana--discovery-and-lifecycle"></a>

#### Discovery and lifecycle

Asana's live v2 resource challenge points to
`https://mcp.asana.com/.well-known/oauth-protected-resource/v2`. The root metadata
still describes the retired v1 issuer. The curated method pins the v2 discovery
URL and re-resolves it for saved connections, repairing drafts that cached v1.
Saved manual-client bindings from that exact v1 issuer/resource are repaired for
Asana v2 while preserving company and callback checks. Other binding changes
still require new credentials. Secret reuse is shown only when the requesting
user has an active grant with a saved client-secret reference.
Authorization and token exchange use `https://app.asana.com/-/oauth_authorize`
and `https://app.asana.com/-/oauth_token`, with PKCE S256.

The managed `asana.mcp` profile uses the existing signed Cloud connector protocol,
including instance-bound encrypted token delivery and refresh. Availability is
advertised only after the broker has its MCP app credentials and profile enabled.
The shared app's provider secret is held by the broker, never distributed to
instances. Rolling out the shared option requires the companion broker support,
app registration, allowed distribution, and provider configuration.

<a name="source-doc-connections-asana--verify"></a>

#### Verify

Test both managed and custom sign-in in the browser. Confirm that callback and
workspace selection succeed, tools load, and a read-only tool such as **Get me**
works through **Test** as an installed agent. Also verify canceled/interrupted
setup can resume, and that refresh works after token expiration. Never place
provider tokens or client secrets in screenshots or test fixtures.

Also connect a second account after renaming the first connection. Both custom
and shared app connections must finish with separate permission profiles, even
when the first profile still uses the provider's original name.

---

<a name="source-doc-connections-aws"></a>

## AWS

来源 `doc/connections/AWS.md`

<a name="source-doc-connections-aws--aws"></a>

### AWS

The AWS connection lets agents work in an AWS account through AWS's hosted MCP
server (`https://aws-mcp.<region>.api.aws/mcp`). Paperclip stores no long-lived
AWS key for the role method. For each connection, the control plane mints a
one-hour bearer token at call time. Agents see the AWS tools like any other
connector's tools and never receive AWS credentials.

It is available on every instance. The former `enableAwsConnector` experimental
setting is a compatibility key whose value is ignored.
The design and the spike that proved it are in
[the AWS connector plan](../plans/2026-11-17-aws-connector-and-minted-credentials.md)
and [the workload identity issuer](../plans/2026-11-17-workload-identity-issuer.md).

<a name="source-doc-connections-aws--vendor"></a>

#### Vendor

- App key: `aws`
- App name: AWS
- Reuse classification: MCP-direct (AWS-hosted MCP server), with credentials
  minted by Paperclip.
- Security tier: S4
- Plugin needed? No

<a name="source-doc-connections-aws--transport-and-auth"></a>

#### Transport and auth

- Transport: `mcp_remote`. The endpoint is chosen from AWS's eight published
  regions. Tool calls need an initialized MCP session (`mcpSessionRequired`).
- Auth: the method declares `credentialMinter: "aws_mcp"`. Stored credential
  fields are inputs to the minter and are never sent as headers. The gateway and
  connection health checks resolve the `Authorization` header in
  `server/src/services/connectors/aws/mcp-credentials.ts`.
- **Role method (`aws-role`, recommended):** no stored keys.
  1. The connection proves itself with a 5-minute token signed by the company's
     workload identity issuer (`sub = connection:<id>`,
     `aud = sts.amazonaws.com`).
  2. STS `AssumeRoleWithWebIdentity` returns role credentials.
  3. AWS Sign-in `CreateOAuth2TokenWithIAM` (`client_credentials`, resource
     `aws-mcp.amazonaws.com`) returns the bearer token.

  This method needs a public HTTPS address that AWS can reach.
- **Access-key method (`aws-access-key`):** a dedicated IAM user's key, stored
  as this connection's vault secrets (`credentials.accessKeyId`,
  `credentials.secretAccessKey`). Read only uses `GetFederationToken`. Full
  access uses the key directly. With a role ARN, the minter uses `AssumeRole`.
  This method works on any instance, including local ones.
- **Access level** is set per connection:
  - `read_only` (the default) adds `ReadOnlyAccess` and
    `AWSMCPSignInOAuthAccessPolicy` as session policies, so AWS refuses changes
    even when the role allows them. Without the second policy, the token
    exchange fails.
  - `full` uses everything the role or key allows.
- **Caching:** the token is cached in memory for each connection and grant until
  about 55 minutes in. It is minted again when these change:
  - the saved settings;
  - the stored key references;
  - connection or grant status.

  When AWS answers 401, the gateway mints a fresh token and does not replay the
  call. The caller retries. Catalog discovery lists again automatically.
- **Revocation:** delete the connection, or remove the role's trust or the IAM
  user's key in AWS. Tokens already issued expire within the hour.

<a name="source-doc-connections-aws--connection-flow"></a>

#### Connection flow

```mermaid
sequenceDiagram
    participant Agent
    participant Gateway as Paperclip control plane
    participant STS as AWS STS
    participant Signin as AWS Sign-in
    participant MCP as AWS MCP server
    Agent->>Gateway: tools/call aws___run_script
    Gateway->>Gateway: sign connection token (cached bearer skips the next three steps)
    Gateway->>STS: AssumeRoleWithWebIdentity (role, token, read-only policies)
    STS->>Gateway: fetches issuer JWKS, returns role credentials
    Gateway->>Signin: CreateOAuth2TokenWithIAM (SigV4 with role credentials)
    Signin->>Gateway: bearer token (1 hour)
    Gateway->>MCP: tools/call with Authorization Bearer
    MCP->>Gateway: result (AWS ran the script in its sandbox)
    Gateway->>Agent: result
```

- Issuer discovery: `GET /oidc/companies/<companyId>/.well-known/openid-configuration`
- Issuer keys: `GET /oidc/companies/<companyId>/jwks.json`
- Paperclip callback: none.
- Paperclip ID / Paperclip Connect involvement: none. The instance is its own
  OIDC issuer.

<a name="source-doc-connections-aws--administrator-setup"></a>

#### Administrator setup

The role method takes two steps, because the role must trust a connection that
already exists. The setup screen walks through them:

1. In Connectors, open AWS. Choose the endpoint region and the access level,
   then click **Connect**. There is no role ARN to enter yet: the role does not
   exist until the next step creates it.
2. Paperclip saves a draft without contacting AWS and publishes the company's
   issuer. The role is named after the connection (`paperclip-<connection id>`),
   and CloudFormation fills in the account, so nothing is typed by hand. The
   screen shows one thing by default:
   - **Set it up with your agent** copies a prompt for an agent (Claude Code,
     Codex) on a computer signed in to the AWS account. The agent checks which
     account the CLI uses, checks for an existing identity provider, deploys
     the template with `aws cloudformation deploy` and reports the stack's
     `RoleArn` output. For full access it asks which policy to attach. The
     prompt holds no AWS credential, but its progress token is a credential
     for this setup's checklist: give the prompt only to your own agent, not
     to a shared chat or public place. The token only updates that checklist
     and stops working after six hours.
   - While the agent works, the step shows its live checklist (it sets and
     ticks off its steps with the URLs and token in the prompt; see
     `docs/api/agent-setup-progress.md`), and its finish summary carries the
     role ARN. When the agent finishes, the screen fills in that ARN itself. It
     accepts only an ARN naming this connection's own role, and keeps any ARN
     you typed yourself.

   **Or do it by hand** shows the same setup without an agent, and holds the
   Role ARN field. It opens on its own when a test fails or the agent finished
   without a usable ARN:
   - **With CloudFormation.** Download the template, create a stack from it in
     the AWS account, set `CreateIdentityProvider` to `false` if the account
     already has an identity provider for this issuer, choose `AccessPolicyArn`
     for full access, and acknowledge that the stack creates IAM resources
     (`CAPABILITY_NAMED_IAM`). Copy `RoleArn` from the stack's outputs into the
     Role ARN field.
   - **In the IAM console or AWS CLI.** Add an OpenID Connect provider with the
     shown provider URL and audience, then create the role with the shown trust
     policy (replace `ACCOUNT_ID`), which trusts only `connection:<id>`. Attach
     `AWSMCPSignInOAuthAccessPolicy` and the agents' permissions. The CLI
     commands read the account ID themselves and print the role ARN to paste
     into the Role ARN field.

   If the instance's address changed after the draft was saved, the screen
   shows no steps and asks you to go back and click **Connect** again, which
   saves the draft with the current address.
3. Click **Test connection**. Paperclip saves the role ARN, mints a token, lists the tools and
   finishes setup. If AWS refuses, the screen shows why, in place.

The screen reads `GET /api/tool-connections/{connectionId}/aws-setup`, which
returns the issuer, audience, subject, trust policy and template, and never a
secret. AWS hosts quick-create links only for templates stored in Amazon S3, so
Paperclip offers a download instead of a hosted template.

For the access-key method, create a dedicated IAM user with
`AWSMCPSignInOAuthAccessPolicy`, `sts:GetFederationToken` and the agents'
permissions. Then connect with the key. Setup lists the tools immediately.

**Verify:** the connection lists 8 tools. A test call of `aws___run_script` that
runs `ListBuckets` succeeds. With read-only access, a `CreateBucket` call is
refused by AWS with "no session policy allows".

<a name="source-doc-connections-aws--tools-and-risk"></a>

#### Tools and risk

Reviewed tool risk is declared in the app definition:

- **Writes:** `aws___run_script` (the only tool that calls AWS APIs) and
  `aws___get_presigned_url`.
- **Reads:** documentation search and read, skills, regions, regional
  availability and task status.
- **Unlisted tools:** treated as writes.

Read-only connections are enforced by AWS through the session policy, not by
hiding `run_script`.

<a name="source-doc-connections-aws--failure-codes"></a>

#### Failure codes

Each code appears on the connection's health with a plain message. AWS's own
error text is never shown, because it can contain account IDs and ARNs.

| Code | Health | Meaning |
|---|---|---|
| `aws_mcp_settings_invalid` | error | Saved settings are incomplete, or the URL is not AWS's endpoint for the saved region. |
| `aws_identity_unavailable` | error | The role method needs a stable public HTTPS address. |
| `aws_issuer_changed` | error | The instance's address changed since setup. Register the new issuer in AWS (and update the role's trust), then reconnect: reconnecting records the current address. |
| `aws_role_access_denied` | error | AWS refused the role: it is missing, or its trust does not match this connection. |
| `aws_access_key_invalid` | error | The access key is invalid or inactive, or the user cannot call `GetFederationToken`. |
| `aws_mcp_signin_denied` | error | The token exchange was refused. Attach `AWSMCPSignInOAuthAccessPolicy`. |
| `aws_unavailable` | degraded | AWS did not respond, or throttled the request. |

<a name="source-doc-connections-aws--verification-record"></a>

#### Verification record

On 2026-11-18, the integrated path ran against the Paperclip dev AWS account.
It used Paperclip's own setup, catalog and gateway code, real STS and Sign-in,
and AWS's MCP server. The issuer was behind a temporary public tunnel.

- **Access key, read only:** 8 tools listed. `run_script` `ListBuckets`
  succeeded in 8.9 s (cold sandbox). `CreateBucket` was refused by the session
  policy.
- **Role:** the draft was saved without contacting AWS, and the issuer was
  published. After the IAM provider and a role trusting only that connection
  were created, resuming setup listed 8 tools. `ListBuckets` succeeded in
  12.8 s (cold sandbox). `CreateBucket` was refused by the role's own
  permissions.

All IAM users, keys, roles, providers and buckets were deleted afterwards.

Not live-tested yet: Paperclip Cloud staging, the CloudFormation template (not
built yet), and `AssumeRole` from an access key with a role ARN (covered by unit
tests only).

---

<a name="source-doc-connections-braintrust"></a>

## Braintrust

来源 `doc/connections/BRAINTRUST.md`

<a name="source-doc-connections-braintrust--braintrust"></a>

### Braintrust

Updated: 2026-10-21. Status: US OAuth connected and exercised against an
authorized account; US API-key and both EU methods still require live account
qualification. The remaining qualification gaps are listed below.

Braintrust is a P2 resource connection using Paperclip's existing remote MCP
transport, vault, catalog, access profiles, policy evaluation, run-scoped gateway,
and audit. Sign-in tokens are never reused as resource tokens; id.paperclip.ing
never stores resource tokens; no connections hub on the ID service.

<a name="source-doc-connections-braintrust--methods-and-setup"></a>

#### Methods and setup

The curated definition is authored in
[`scripts/app-definition-overrides/braintrust.json`](../../scripts/app-definition-overrides/braintrust.json)
and regenerated into the shared catalog. All methods use Streamable HTTP, S4
risk, and the same read/write capability profile.

| Method key | Account region | Authentication | MCP resource |
| --- | --- | --- | --- |
| `mcp-oauth` | US | OAuth; recommended default | `https://api.braintrust.dev/mcp` |
| `mcp-api-key` | US | API key | `https://api.braintrust.dev/mcp` |
| `mcp-eu-oauth` | EU | OAuth | `https://api-eu.braintrust.dev/mcp` |
| `mcp-eu-api-key` | EU | API key | `https://api-eu.braintrust.dev/mcp` |

Open **Apps → Braintrust** or `/apps/connect?source=braintrust`, choose access,
then select the method for the account's region. OAuth registers a client
dynamically and requests only `mcp`. No client ID or secret is entered manually.
For an API key, create a separate key in Braintrust **Settings → API keys**, then
paste it into Paperclip's password field. Paperclip projects the write-only
credential as `Authorization: Bearer <key>`. See the official
[MCP setup guide](https://www.braintrust.dev/docs/integrations/developer-tools/mcp).

Braintrust OAuth and API keys inherit their account's permissions. Paperclip
cannot grant an issued key additional access. See Braintrust's
[authentication model](https://www.braintrust.dev/docs/admin/authentication).
Use the normal personal or shared credential identity and agent selection.
Personal invocation credentials remain owned by their user; shared credentials
use the company vault. Client-registration credentials are separate from
invocation credentials. Agents receive gateway access, never the provider key.

There is no Paperclip project filter: project IDs in tool arguments do not
establish an access boundary. Resource authorization remains with Braintrust,
while Paperclip enforces company, grant, agent, task, and action policy.

Self-hosted Braintrust uses **Connect your own MCP server** with the deployment's
MCP URL. See the [generic remote MCP guide](#source-doc-connections-generic-remote-mcp). This
connector does not configure Paperclip's Braintrust trace exporter.

<a name="source-doc-connections-braintrust--public-protocol-evidence"></a>

#### Public protocol evidence

Unauthenticated probes on 2026-10-21 returned an HTTP 401 challenge from both
regional MCP resources. Each challenge identified its own protected-resource
document, with the exact `/mcp` resource and same-origin authorization server.

| Metadata or operation | US | EU |
| --- | --- | --- |
| Protected resource | `https://api.braintrust.dev/.well-known/oauth-protected-resource/mcp` | `https://api-eu.braintrust.dev/.well-known/oauth-protected-resource/mcp` |
| Authorization server | `https://api.braintrust.dev/.well-known/oauth-authorization-server` | `https://api-eu.braintrust.dev/.well-known/oauth-authorization-server` |
| Authorization | `https://api.braintrust.dev/oauth/authorize` | `https://api-eu.braintrust.dev/oauth/authorize` |
| Token | `https://api.braintrust.dev/oauth/token` | `https://api-eu.braintrust.dev/oauth/token` |
| Registration | `https://api.braintrust.dev/oauth/register` | `https://api-eu.braintrust.dev/oauth/register` |

Both servers advertise `authorization_code` and `refresh_token`, scope `mcp`,
PKCE `S256` and `plain`, and token authentication `client_secret_post`,
`client_secret_basic`, and `none`. Paperclip uses PKCE S256 and declares only
`ownershipModes: ["dcr"]`. Neither metadata document advertised CIMD or a
revocation endpoint. No dynamic registration, consent, token exchange, or
authenticated tool discovery was performed by these public probes.

<a name="source-doc-connections-braintrust--actions-and-governance"></a>

#### Actions and governance

The Braintrust connector owns the reviewed tool-risk inventory. The connector
policy registry selects it and declares catalog review behavior; the shared
connection service applies those policies. Retrieval tools are reads, including SQL, schema and
experiment inspection, object lookup, trace inspection, chart previews,
documentation search, and skill loading. Loading a provider skill is a governed
read; it does not install a Paperclip skill.

`edit_dataset_rows` is destructive because rows can be permanently deleted.
`set_automation_status` is destructive because activation can enable retention
or delivery automation. Other mutations and execution tools are writes,
including evaluations, evaluator/facet/preprocessor tests, dataset additions,
patterns, dashboards, alerts, online scoring, and Topics processing. Evaluations
and model-backed processing can incur provider costs. Unknown tools default to
write. Provider annotations may raise risk but cannot downgrade reviewed
mutations. The
[permission reviews](tool-method-permission-reviews.json) record the scope and
provider-permission rationale for every method.

Risk classification does not change the central action defaults: discovered
actions initially use Paperclip's current **Allowed** defaults. Operators can
set actions to **Ask first** or **Off** on **Permissions**. Existing decisions
survive reconnect and refresh. After initial discovery, new or changed tools
are quarantined for review; reconnect and refresh preserve that setting.

<a name="source-doc-connections-braintrust--recovery-and-removal"></a>

#### Recovery and removal

**Save & exit**, cancellation, **Finish setup**, and reconnect use the existing
setup controller. Resume the saved connection and its exact regional method.
An invalid or expired key needs replacement; OAuth access failures need fresh
authorization. Do not switch regions to repair a credential error. An
insufficient-permission failure requires the owner to authorize an account or
key with the intended Braintrust access.

Remove the connection in Paperclip to clear its local credentials and tool
access. Deactivate an API key in Braintrust separately to invalidate copies
outside Paperclip. API keys are displayed once; expired keys require replacement,
as described in the
[authentication documentation](https://www.braintrust.dev/docs/admin/authentication).
OAuth provider-side revocation is unqualified: the public metadata advertises
no revocation endpoint, so local removal must not be described as remote token
invalidation.

<a name="source-doc-connections-braintrust--qualification-record"></a>

#### Qualification record

Public metadata is protocol evidence, not proof of account authorization or
tool execution. An existing signed-in US account was authorized for a temporary
personal connection in an isolated source-checkout instance on 2026-10-21.

| Method | Public regional metadata | Connect / authenticated discovery | Bounded read / disposable write | Real run gateway / refresh or reconnect | Local removal / provider revocation / secret inspection |
| --- | --- | --- | --- | --- | --- |
| `mcp-oauth` | pass, US | pass; 49 tools | pass; synthetic insert and readback | pass; process-agent runs and OAuth reconnect; token expiry/refresh not forced | removal and structural redaction pass; remote revocation unqualified |
| `mcp-api-key` | pass, US; does not validate a key | not run; no test key supplied | not run | not run | not run |
| `mcp-eu-oauth` | pass, EU | not run; available account uses US data plane | not run | not run | not run |
| `mcp-eu-api-key` | pass, EU; does not validate a key | not run; no EU account/key supplied | not run | not run | not run |

The live US connection discovered 17 reads and 32 non-read actions. Provider
annotations raised several write classifications to destructive; unreviewed
names remained writes. `list_recent_objects` performed a bounded read.
`edit_dataset_rows` created one synthetic row in a new disposable dataset, and
`sql_query` read it back. Both ran through real process-agent heartbeats and
run-scoped gateway sessions. The qualification harness delivered the gateway
capability through a private temporary file; this does not qualify automatic
credential delivery for a native CLI harness. No provider credential was sent
to the process agent and no evaluation/model execution was invoked.

Catalog refresh and OAuth reconnect retained the same connection, US method,
49 actions, and changed-tool quarantine configuration. A subsequent bounded
read succeeded. The provider returned `openid profile email offline_access` in
the token response scope despite the authorization request containing only
`mcp`; Paperclip retained that discrepancy as provider metadata. Access-token
expiry and refresh were tested with fixtures, not forced on this live grant.

Cleanup deleted the synthetic row, verified an empty result, and removed the
new empty dataset in Braintrust after explicit approval. Local connection
removal revoked two vault secrets and one grant, removed the installation and
49 profile entries, and rejected a subsequent call with `tool_not_found`.
Qualification gateway sessions were revoked and their private files deleted.
The owned server and database were stopped and the disposable instance data
was removed.
Remote OAuth token invalidation remains unqualified because no revocation
endpoint is advertised.

Connection/catalog API responses contained no raw credential fields. The
isolated server log had no bearer values, access/refresh-token values, or OAuth
callback codes under credential-shaped scans. This was a structural redaction
check, not an exact decrypted-token search. Non-submitted key canaries were
absent from browser storage during the separate UI walkthrough. Fixture tests
provide exact canary redaction assertions. The sanitized
[qualification record](braintrust-qualification-2026-10-21.json) separates
live, browser, and simulated-provider evidence.

Qualify each method independently in an owned isolated instance. Record the
revision, deployment, region, credential identity, discovered inventory, action
decision, and audit correlation. Use synthetic resources for writes; prove
Allowed, Ask-first, Off, quarantine, wrong-owner, and cross-company behavior
through the real run-scoped gateway. Verify cancellation/resume and reconnect
without duplicate connections or regional changes. Inspect API responses,
browser storage, logs, and stored secret references without copying tokens or
customer traces into evidence. Fixture-backed verification establishes
Paperclip behavior only; record its commands/results separately from live
provider proof, following the
[connector playbook](CONNECTOR-PLAYBOOK.md#step-9-align-with-production-validation).

<a name="source-doc-connections-braintrust--deterministic-verification"></a>

##### Deterministic verification

On 2026-10-21, the Braintrust service fixture exercised all four methods with a
simulated provider and the actual encrypted vault, database, catalog, policy,
and run-scoped gateway. It covered OAuth DCR/PKCE and cancellation/resume,
personal/shared credential ownership, allowed reads and writes, approval and
Off decisions, schema-change quarantine, refresh/reconnect, wrong-owner and
cross-company denial, revocation, and redaction. See
[`braintrust-connection.test.ts`](../../server/src/__tests__/braintrust-connection.test.ts)
and the connector-owned
[`risk.ts`](../../server/src/services/connectors/braintrust/risk.ts).

The catalog suite validates all four reviewed contracts. Apps setup tests cover
each region/authentication choice and retrying the saved EU OAuth connection.
Brand validation checks the official local artwork; provenance is recorded in
[`braintrust-brand-provenance-2026-10-21.json`](braintrust-brand-provenance-2026-10-21.json).
These checks establish Paperclip behavior with fixtures, not live Braintrust
account compatibility.

The isolated browser walkthrough passed 15 checks covering Apps and direct-link
entry, all four method choices and reloads, password-field validation,
cancellation, personal/shared access controls, and official light/dark artwork.
Its first pass exposed missing pre-auth caveats: warnings were present in the
definition but were not rendered by the setup form. The capability summary and
key helper now show account permissions, costs, permanent deletion, and
automation risks before authorization; the repeated walkthrough passed.

---

<a name="source-doc-connections-browser-use"></a>

## Browser Use Cloud

来源 `doc/connections/BROWSER-USE.md`

<a name="source-doc-connections-browser-use--browser-use-cloud"></a>

### Browser Use Cloud

This connection delegates website work to Browser Use's hosted agent through its
v4 REST API. The task's Browser tab embeds the provider's interactive live viewer.
The connection's API key stays in Paperclip's vault and is never exported to the
agent, local browser tools, or the board UI.

<a name="source-doc-connections-browser-use--connect-and-configure"></a>

#### Connect and configure

Choose **Browser Use Cloud** (`browser-use-cloud`) in Apps, select agent access, enter a project API key from
[Browser Use settings](https://cloud.browser-use.com/settings), and review
Permissions. No OAuth registration, callback, Paperclip ID, or external connection
broker is required. Cloud and self-hosted instances use the same server-side path.
The instance needs outbound HTTPS to `api.browser-use.com`; browsers need access
to `live.browser-use.com`. An operator-supplied CSP must permit that viewer origin
in `frame-src`.

The setup probe reads profiles without creating paid work. Existing personal and
organization grants, audience restrictions, installations, policies, approvals,
and invocation audit remain authoritative. Browser settings on Permissions are
per credential: the owner (or a shared connection manager) can set a maximum cost per run and explicitly allow
existing saved profiles. No selected profiles means fresh browsers. Profiles can
contain authenticated website sessions, so selecting one grants meaningful access.
Paperclip does not create or import profiles.

<a name="source-doc-connections-browser-use--reviewed-actions"></a>

#### Reviewed actions

| Action | Risk | Scope and behavior |
| --- | --- | --- |
| `browser_start` | Destructive-capable | Delegate a task; optional allowed profile and lower cost cap. |
| `browser_status` | Read | Current run status, sanitized result, progress and recorded run cost. |
| `browser_continue` | Destructive-capable | Start a new turn in an idle owned conversation. Busy sessions reject it. |
| `browser_cancel` | Destructive-capable | Cancel hosted agent work; keep the browser for the idle window. |
| `browser_end` | Destructive-capable | Cancel work and stop every browser registered to the conversation. |
| `browser_sessions` | Read | List conversations for the current task, agent and selected grant only. |
| `browser_profiles` | Read | List existing profiles explicitly allowed for the selected grant. |

Start, continue and control are conservative because a natural-language browser
task can change external systems. They use the normal Allowed / Ask first / Off
policy, rate limits and signed approval path. A new action or schema change goes
through the existing catalog review/quarantine configuration. Arbitrary HTTP
endpoints, CDP, provider run IDs and browser IDs are not agent inputs.

Hosted execution requires a bound task and agent run. The Apps Test surface can
use `browser_profiles`; paid starts there are rejected with task guidance. For a
hosted test, use a real task so ownership, budgets and cleanup are exercised.

<a name="source-doc-connections-browser-use--runtime-and-lifecycle"></a>

#### Runtime and lifecycle

The gateway exposes reviewed REST tools to existing native and CLI tool bridges.
Authorized task/run access contributes the `browser-use-cloud` skill, bundled
with the connector in `server/src/services/connectors/browser-use-cloud/skill.ts`.
It is not in the universal `skills/` directory and is not offered to every agent.
The existing connector assignment resolver requires accessible connection tools
and a current credential grant. No assignment, disabled tools/connections, or
revoked access means no skill. The run-scoped bundle exposes its short description
for discovery and contains the detailed `SKILL.md` for using this connection.
Adapters that cannot isolate skill files receive the same authorized instructions
in their run context. Nothing is added to an agent's saved skill preferences.
Retired `paperclipai/paperclip/browser-use` selections are stripped from runtime
overlays; unrelated browser skills keep their own names and behavior.
The idempotent migration updates pre-release app/connection and financial keys
to `browser-use-cloud` without replacing credentials, grants, or browser records.

The parent agent starts
a hosted run, polls its status and stays alive until it finishes. Approved starts
can execute after the requesting turn ends: a ten-minute handoff window lets the
resumed agent attach by reading status. An expired handoff stops unfinished work.

Four company-scoped tables separate grant settings, conversation ownership, hosted
runs and browser instances. Each hosted run records its invocation, parent run,
event cursor and cost checkpoint. A leased reconciler polls minimal status,
drains bounded event pages, discovers browser instances by conversation, and
checks each instance's authoritative conversation association. Restarting the
server resumes reconciliation. The app schedules the next check from saved
session deadlines and cleanup leases. Session writes wake it after commit.
With no live sessions it performs no recurring browser database scan. Existing
sessions still poll provider state (about three seconds while running, fifteen
while idle), enforce expiry and access changes, and retry failed cleanup.
A lost paid-create response becomes an explicit
unknown outcome and is never submitted again automatically; the operator must
inspect Browser Use before starting replacement work.

Each new ready browser session opens once per task/account in the right panel. A task
card and the panel launcher reopen it. Switching tabs preserves the iframe.
Closing the tab hides it; **Close browser** in the footer menu stops the provider browser. **Stop browsing**
requests hosted-run cancellation. Visible viewers keep completed browsers open;
leaving the viewer starts a ten-minute idle window.
**Keep browser open** in the footer menu renews that window, bounded by provider expiry.
Only the final five minutes show a seconds countdown and a direct **Keep browsing**
action. **Reconnect view** reloads the live display without restarting browser work.
The footer has no cost display. **Browser size** defaults to **Fit to pane**.
A ResizeObserver measures the iframe's actual CSS size and, after 250 ms without
another meaningful change, applies the remote viewport through CDP. Only the
newest pending dimensions are retained; requests are serialized. The iframe is
not reloaded. Fixed presets disable automatic fitting until Fit to pane is chosen.
Only the visible panel in a visible document resizes. One viewer holds a 20-second
in-memory lease, renewed every eight seconds and released when hidden/unmounted.
Other viewers show **Size follows another viewer** and can explicitly choose
**Fit to this pane instead**. Automatic updates never take over a live lease or
override a newer fixed selection. A resize failure pauses fitting until a size
is explicitly selected again. Socket/server restart resets the mode to fitting.

Browser Use's current viewer has a 30-pixel tab strip and 40-pixel navigation bar.
The Paperclip token `--browser-use-viewer-chrome-height` records that measured
70-pixel allowance; Paperclip's footer is excluded by observing the iframe itself.
The provider's published viewer bundle exposes no sizing postMessage contract.
This keeps navigation available but requires rechecking the allowance if the
provider changes its chrome; it is not a guaranteed cross-origin measurement.
Remote dimensions are bounded to 6144 × 3456, scaling proportionally at the limits.
One-pixel jitter is ignored. These dimensions are browser settings, not UI tokens.

The same menu also offers Phone (390 × 844), Tablet (768 × 1024), Laptop (1280 × 800), Desktop (1440 × 900),
and **Browser default**. Presets fix the remote page viewport; changing panel size
scales that viewport. Failed resizes retain the previous selection and show an
inline error. Follow-up work uses a
normal task message and `browser_continue`, with the same conversation ID.

Cancellation/failure of the owning run, task cancellation/reassignment,
agent pause/termination, task pause, budget blocks, grant/access removal and idle
expiry request cleanup. Completing a task stops unfinished hosted work; a completed
hosted run retains its idle grace period. Stop is not considered complete until the provider confirms
it. Terminal event pages and accounting finish before the session closes. Removing
the app disables its access first, then confirms shutdown before deleting secrets.
If shutdown is pending, removal returns a retryable conflict; only cleanup retains
credential access, and retrying removal finishes secret deletion.

<a name="source-doc-connections-browser-use--credential-and-budget-boundaries"></a>

#### Credential and budget boundaries

The board list and stored tab state contain internal IDs and safe metadata only.
An authenticated, active, non-viewer company member with access to the exact grant
can request a viewer URL through a `no-store` endpoint. Agent keys cannot use that
endpoint. Only the exact HTTPS `live.browser-use.com` origin is accepted. The URL
lives in component memory, uses `no-referrer`, and is revalidated while hidden.
Provider events/results are sanitized before persistence or gateway output; live,
CDP, recording and other URL fields are excluded. Do not put a viewer link in a
comment, log, tool response or artifact.

Each dispatch uses the minimum of the requested cap, configured grant cap and
applicable remaining hard company/agent/project budgets. Unconfigured limits do
not invent a cap. Provider run `totalCostUsd` is recorded through a locked,
idempotent cumulative checkpoint and feeds normal Paperclip budget enforcement.
Each positive accounting delta also creates a linked, task-scoped `finance_events`
row in the same transaction as its `cost_events` row. Reconciliation retries do
not duplicate either entry. Costs remain available for reporting without appearing
in the browser footer. These are recorded run charges, not a live invoice. Browser hosting and
proxy fields are not added separately because their relationship to run totals
has not been verified; avoid double counting. Concurrent runs are not a shared
provider-side reservation. Recording is explicitly off. Artifact/file import,
recordings and arbitrary provider queue interruption are not part of this connection.
CDP is limited to board-authorized viewport presets and bounded pane dimensions; arbitrary commands and
credential-bearing CDP addresses are never exposed to the UI or agent tools.

<a name="source-doc-connections-browser-use--validation-and-live-proof"></a>

#### Validation and live proof

Deterministic tests use the real vault, connection setup, policy/approval gateway,
Postgres tables, reconciler and routes with a controlled v4 provider fixture.
They cover paid-create idempotency/uncertainty, ownership, delayed browser readiness,
viewer authorization and no-store headers, durable event pagination, cost dedup,
approval handoff, revoked access and shutdown before secret removal. Panel tests
check iframe preservation and tab closure. Storybook provides the production panel
with explicitly simulated interactive, idle, closed, failed and revoked states.

For live acceptance, connect a dedicated test credential in the isolated instance:

1. Confirm setup/discovery performs no paid start and the agent receives the tools.
2. Delegate a harmless public-page task with a small cap; inspect the actual viewer
   while the run is active and type/click in it.
3. Switch tabs, close/reopen, stop the hosted agent, keep an idle browser open, and
   continue through a task message. Verify a second agent or different grant cannot
   use the conversation or fetch its viewer.
4. Exercise Ask first, denied access, restart during work, provider rate limiting,
   idle expiry and connection removal. Confirm provider shutdown and one cost entry
   per cumulative billed increment without any viewer credential in audit.

The live test-drive used a fresh
database with one company, one agent and one task; it contains no cloned inbox or
task history. The connection was configured through the normal setup wizard and
given a $1 per-run limit with fresh browsers. Browser Use completed a real v4 run
that explored `paperclip.ing`, visited About and returned to the homepage. The
recorded run cost was $0.01. The completed browser was visible in Paperclip's
Browser tab, and manual address-bar navigation and Back worked inside the iframe.
Keep open renewed the idle countdown. The initial blank viewer recovered after a
page reload; provider results alone were not treated as proof of the viewer.

An earlier run exposed a runtime transport filter that excluded
Browser Use REST tools even though the skill was installed. Both runtime tool
delivery and the native assignment snapshot now include this reviewed REST
connection, with a regression test covering all seven tools. Live acceptance of
revocation, approvals, rate limiting and restart recovery remains outstanding;
those cases currently have deterministic fixture coverage.

<a name="source-doc-connections-browser-use--verification-record--2026-09-29"></a>

#### Verification record — 2026-09-29

- Footer redesign: 59 Storybook states across panel, footer, task activity and
  credential settings. UI typecheck/build, Storybook build, token gates and 34
  existing panel/state tests pass. Browser walkthrough verified the 5:01/5:00
  countdown boundary, narrow layout, timer extension, preserved page state after
  stopping work, reconnect/close controls and saving settings with offline fixtures.
- Fresh live test: setup/discovery, actual hosted task, completed result, $0.01
  accounting, interactive iframe navigation, and Keep open verified. The runtime
  delivery regression suite passes 14 tests; server TypeScript check passes.
- `pnpm -r typecheck` and `pnpm build`: passed. The final lifecycle changes also
  passed server typecheck/build and UI typecheck.
- Browser Use backend: 18 passing tests; task-panel/state/brand tests: 43 passing;
  shared app-definition tests: 24 passing; gallery route assertion: passing.
  Existing gateway/connection/removal regression suites: 429 passing tests.
- `pnpm check:token-gates`, brand asset validation, module boundary validation
  and `git diff --check`: passed.
- Browser inspection of the production panel with a simulated provider: typed
  input survived Properties/Browser tab switches; Stop agent, Keep open and End
  session behaved correctly; controls remained usable at a 390-pixel viewport.
- The full `pnpm test:run` attempt was stopped after known failures. Its gallery
  count assertion was updated for the added app and passed on retry. Its unrelated
  Slack callback-ordering test passed in isolation. There is no clean full-suite
  result from this worktree.
- The optional `pnpm check:tokens` content check finds existing names in unrelated
  Storybook fixtures. None of the new Browser Use files introduced those matches.

<a name="source-doc-connections-browser-use--provider-research"></a>

#### Provider research

Reviewed on 2026-09-29:

- [v4 overview](https://docs.browser-use.com/cloud/api-v4-overview): current REST
  base URL and API key header; minimal status polling and terminal summary.
- [v4 OpenAPI](https://docs.browser-use.com/cloud/openapi/v4.json): run/session/browser
  identities, continuation by session, events, cancellation, profiles and cost cap.
- [Live preview and recording](https://docs.browser-use.com/cloud/browser/live-preview):
  browser-ready event, interactive iframe, credential treatment and recording flags.
- Official artwork: [Browser Use logo](https://browser-use.com/logo-primary.svg),
  copied as a sanitized local SVG; provenance is in the app brand manifest.

The connector uses v4 directly. It does not mix v3 MCP task/session methods with
v4 runs, and it does not substitute Paperclip's existing execution agent adapter.

<a name="source-doc-connections-browser-use--viewer-size-and-storybook-coverage"></a>

#### Viewer size and Storybook coverage

The iframe fills the available panel height and width without a Paperclip-imposed
aspect ratio. The provider streams an existing remote viewport, so scaling its
viewer does not make the website switch responsive breakpoints.

The published v4 `RunBrowserSettings` schema exposes `screenWidth` (320–6144) and
`screenHeight` (320–3456) at browser creation. Explicit settings on a follow-up
apply only when provisioning a new browser. The schema does not list
`allowResizing`, although a live test on 2026-09-29 established that sending
`browserSettings: { allowResizing: true }` when creating an agent run enables
runtime viewport resizing. Treat this as verified provider behavior with an
OpenAPI documentation gap, not a documented contract. The standalone browser
creation API documents the same opt-in and notes its stealth tradeoff.

Live test results, using the same browser and page throughout each test:

| Browser configuration | Requested viewport | Measured page viewport | Result |
| --- | --- | --- | --- |
| Agent run, default resizing policy | 480 × 800, then 900 × 700 | Stayed 1280 × 588 | CDP commands succeeded but had no effect; native window resizing also had no effect |
| Standalone browser, `allowResizing: true` | 480 × 800, then 900 × 700 | 480 × 800, then 900 × 700 | Responsive layout and screenshot dimensions changed |
| Agent run, `browserSettings.allowResizing: true` | 480 × 800, then 900 × 700 | 480 × 800, then 900 × 700 | Both changes occurred while run status was `running`; live viewer followed the change |

The successful command was server-side CDP `Emulation.setDeviceMetricsOverride`
with `width`, `height`, `screenWidth`, `screenHeight`, `deviceScaleFactor: 1`, and
`mobile: false`. Verification checked `window.innerWidth/innerHeight`, layout
metrics, PNG screenshot dimensions, and a 600-pixel CSS media query. The media
query changed with the page width, proving reflow rather than viewer scaling.
The opted-in agent's 900 × 700 viewport persisted on a check 41 seconds later,
still during the run; the run subsequently completed. All three disposable cloud
browsers were confirmed stopped after testing.
The initial configured screen dimensions were not the actual page viewport;
browser chrome and device scaling affected the latter.

REST `PATCH /api/v4/browsers/{id}` still rejected both a dimensions-only body and
`action: "resize"` with HTTP 422. That endpoint documents only `action: "stop"`.
The live-preview docs do not specify a parent-frame resize message. Browser Use
does document [CDP attachment to a live v4 agent browser](https://docs.browser-use.com/cloud/agent/network-capture).

Automatic panel-size synchronization is implemented through
`POST /api/issues/:issueId/browsers/:browserId/viewport`. Fit requests carry bounded
width/height and a viewer UUID; fixed choices carry a validated preset. All use
the same company, task, grant and board checks as the viewer. New runs request
the resizing opt-in. A bounded CDP session verifies actual viewport dimensions,
reapplies the selection to new page targets, and serializes updates. Browser
default clears the override while retaining the selected mode. Mode and ownership
are shared by viewers on the same server process and reset on server/CDP restart.
Unsupported older browsers retain their existing size and show an actionable error.
A tab that closes or detaches during a resize is dropped; a protocol error from a
tab that is still listed fails the resize. Each failure keeps the same message
for the viewer and records only the failed step (address, discovery, socket, CDP
method and Chromium's protocol error text) as its non-secret cause for logs and Sentry.

The iframe stays mounted across resizing. Only the visible pane observes and
renews ownership; it debounces changes for 250 ms and coalesces pending updates.
A 20-second lease prevents concurrent viewers from fighting over dimensions;
the menu allows explicit takeover. See the interaction details above for viewer
chrome calibration and the fixed-size escape hatch. Resizing during an agent
action can invalidate screenshot coordinates; the live test covered a running
agent observing the page, not concurrent click safety.

Automatic fitting verification on 2026-09-29:

- 60 focused tests passed across viewport scheduling, CDP ownership and validation,
  connection routes, Browser Use service behavior and task-panel state. UI/server
  typechecks, UI/Storybook builds and token gates passed.
- In the embedded Storybook, the page reflowed at 358 × 527 and 798 × 327 while
  retaining typed input. Phone stayed 390 × 844 when the pane changed. Two viewers
  correctly handed ownership over through the menu.
- The fresh test-drive browser received a 478 × 754 Fit request and the backend verified
  those actual page dimensions. A subsequent real pane maximize/restore changed
  the remote viewport from 624 × 520 to 1040 × 520 and back through the automatic
  observer path. Its hosted viewer stayed at `about:blank` in the
  embedded browser, including after clearing the viewport override and reconnecting.
  Thus live remote sizing is verified, but a successful visual end-to-end fit in
  that test-drive remains unverified. The Storybook uses an offline fixture.

Storybook now groups the production panel and its lifecycle states, isolated footer
and expiry boundaries, task activity/reopening, and credential settings with
loading/error/access states. Offline interactions exercise keep-open, stop/close,
reconnect, profile selection, saving and changing/resetting viewport presets.
The offline viewer simulates reflow at the chosen preset and scales it to fit its
panel. It is not evidence of provider viewport resizing; that was tested separately.

<a name="source-doc-connections-browser-use--follow-up-opening-and-viewer-presence"></a>

#### Follow-up opening and viewer presence

Browser sessions appear as compact entries in the chronological task feed at
their creation time, between the request and reply. Status updates stay on the
same session entry; **Open browser** opens its side-panel tab and **View session**
shows a closed session. There is no browser list in the task header. Older
sessions outside the loaded comment window appear when that history is loaded.
Storybook's **Task activity / Inline History** demonstrates successive sessions.

Each new live session opens its Browser tab once per task and browser tab, including
follow-up requests after older browsers have closed. Repeated polling does not
steal focus back after the user switches away. Open requests are acknowledged only
after the new tab selection has been committed and persisted.

A visible, selected Browser tab sends an authorized presence POST every 30 seconds.
The server renews the existing idle window (at most once a minute), respecting
provider expiry and the reconciler's shutdown lease. Hidden tabs and collapsed
panes stop renewing; closing a viewer does not immediately destroy its browser.
The ten-minute idle window applies after the last visible presence. Explicit
Close browser, revoked access, pause/budget gates and provider expiry still win.
No paid run is started by presence. Each renewal is activity-logged.

The iframe shows a loading state and reconnects once after 15 seconds if its
document never loads, then shows a recoverable error if the retry also times out.
Inactive browser tabs do not consume that load window. A viewer that did not
load cannot own automatic sizing. When a task has several sessions, the tabs use
the same browser numbers as task activity. A closed tab offers **Open active
browser** if another live session exists, without starting another paid run.
On 2026-09-29 the same provider iframe rendered successfully in Chrome, while
Codex's embedded browser left both the provider and a plain example.com iframe
at about:blank. After reconnecting to the updated test-drive, the embedded viewer
also loaded and displayed paperclip.ing. The new-session selection and automatic
presence renewal were verified there with the same hosted session; no replacement
paid run was needed.

Follow-up verification: 54 focused tests passed (15 service/route lifecycle tests
and 39 UI tests), plus UI/server typechecks, UI build and token gates. The original
hosted session stayed idle and available after its original deadline; viewing
renewed the deadline automatically. Closing/reopening the tab selected and rendered
that same session. Proof was captured in the isolated test-drive.

Second hands-on pass reproduced a stale closed tab and a viewer that required
manual reconnect. A fresh composer request then opened paperclip.ing automatically
and stayed visible after completion, switching tabs and reloading the task. The
original stalled-navigation cause remains unproven; the bounded automatic retry
and closed-tab recovery cover those observed failure paths. Recovery was exercised
in the actual test-drive; 41 focused UI tests, UI typecheck/build and token gates
passed. The automatic timeout retry is regression-tested with a non-loading iframe.

<a name="source-doc-connections-browser-use--passkey-limitation"></a>

#### Passkey limitation

The provider's current v4 authentication and live-viewer documentation does not
document WebAuthn/passkey forwarding from the viewer's device to the cloud
browser. Do not promise that a local Touch ID or iCloud passkey will work in the
embedded viewer. The documented alternatives are saved login profiles, passwords
and TOTP codes, and human entry of verification codes. Profile sync transfers
login cookies and browser state, not a password manager; sites can reject a
transferred login or require another verification step. See [profile sync](https://docs.browser-use.com/cloud/guides/profile-sync)
and [1Password integration](https://docs.browser-use.com/cloud/guides/1password).

<a name="source-doc-connections-browser-use--uncertain-starts-and-rejected-continuations"></a>

#### Uncertain starts and rejected continuations

Each paid task includes an opaque invocation marker. The v4 API has no documented
create idempotency key. If a response is lost or the process stops before saving
provider identifiers, Paperclip never repeats the paid POST. The reconciler scans
the documented run list for that exact marker, with a durable pagination cursor.
Once found, it cancels the run, discovers and stops its browsers, and records cost.
A missing list entry is not proof that no work exists: cleanup remains pending
and retains the credential while recovery continues. Each sweep reads at most
five pages. Continuations restrict recovery to their known provider session.

Definite request rejections (such as HTTP 409 or 429) atomically record a failed
local run and return its existing browser to idle. That browser remains visible,
gets a fresh idle grace period, and can still be closed. A crash before commit
leaves the run eligible for recovery. Provider backoff also applies to cleanup.
New-browser arrivals are queued in order and are acknowledged only after the
panel has selected and persisted the tab. Polling cannot claim an unseen arrival.

---

<a name="source-doc-connections-buffer"></a>

## Buffer

来源 `doc/connections/BUFFER.md`

<a name="source-doc-connections-buffer--buffer"></a>

### Buffer

Updated: 2026-12-10. Status: `mcp-api-key` (personal Buffer API key sent as a
Bearer token to `https://mcp.buffer.com/mcp`) is the sole active connection
method for hosted and self-hosted Paperclip deployments (all 24 tools,
including post analytics `get_aggregated_post_metrics`, live-verified on
staging on 2026-12-10). Both OAuth paths (`managed` via Paperclip Cloud's
`buffer.mcp` broker and `mcp-oauth` via local DCR) are omitted from
`buffer.json` so **Apps → Buffer** goes straight to the Buffer API key screen
with no OAuth or "sign-in is unavailable" step: Buffer's DCR endpoint enforces
a redirect-URI allowlist on non-loopback HTTPS origins, and live staging
verification on 2026-12-10 proved `https://mcp.buffer.com/mcp` rejects Buffer
App Client OAuth tokens with HTTP `401` (Buffer App Client tokens only work
with Buffer's GraphQL API). Previously persisted `managed` and `mcp-oauth`
connection rows remain backward-compatible on the server.

Buffer (`buffer.com`) manages social media channels, post drafts, queues,
schedules, content ideas, reusable post templates, and post analytics. It
appears in Apps and uses Paperclip's shared remote-MCP connection, vault,
catalog, grants, policies, gateway, agent instructions, and audit trail. It is
a resource connection, not Paperclip sign-in. No plugin, database migration, or
provider-specific server adapter is required.

Paperclip connects to Buffer's hosted MCP server at `https://mcp.buffer.com/mcp`
(Streamable HTTP) with a single method:

- `mcp-api-key`: a personal Buffer API key created in **Settings → API**
  (`https://publish.buffer.com/settings/api`), sent in the
  `Authorization: Bearer <key>` header. Works on hosted Paperclip deployments
  and local installs without Cloud enrollment or OAuth allowlisting, and
  includes all 24 tools including post metrics (`get_aggregated_post_metrics`).
  Matches Buffer's official guidance for non-listed AI tools
  (`other-ai-tools.html`).

This curated connection is the preferred route for Buffer. Composio requires a
custom Buffer OAuth app and cannot issue a hosted sign-in link; connection
search and Browse prefer this built-in Buffer connector over Composio.

<a name="source-doc-connections-buffer--service-involvement"></a>

#### Service involvement

Buffer hosts the MCP resource at `https://mcp.buffer.com/mcp`. Paperclip stores
the personal Buffer API key as a secret reference in the instance vault, sends
it in the `Authorization: Bearer <key>` header to discover tools with
`tools/list`, and sends credentials only through the governed gateway.

Neither Paperclip ID nor Paperclip Cloud's OAuth broker participates for
`mcp-api-key`; credentials stay instance-local. (The dormant `buffer.mcp` broker
profile remains off in Paperclip Cloud because `https://mcp.buffer.com/mcp`
rejects Buffer App Client OAuth tokens with HTTP `401`.)

<a name="source-doc-connections-buffer--connection-flow"></a>

#### Connection flow

```mermaid
sequenceDiagram
  participant Op as Operator browser
  participant PC as Paperclip instance
  participant BM as mcp.buffer.com
  Op->>PC: Apps, Buffer, paste personal Buffer API key
  PC->>PC: Store API key as encrypted secret reference in vault
  PC->>BM: POST /mcp initialize and tools/list (Authorization: Bearer <key>)
  BM-->>PC: 24 Buffer MCP tools (including post analytics)
  PC-->>Op: Permissions screen (discovered actions start Allowed; operator can set Ask first or Off)
```

<a name="source-doc-connections-buffer--endpoints"></a>

#### Endpoints

| Purpose | URL |
| --- | --- |
| MCP resource (Streamable HTTP, POST-only) | `https://mcp.buffer.com/mcp` |
| Personal API key management | `https://publish.buffer.com/settings/api` |
| Official MCP integration docs | `https://developers.buffer.com/guides/integrations/mcp.html` |
| Official API-key setup docs | `https://developers.buffer.com/guides/integrations/other-ai-tools.html` |

Notes on Buffer's MCP endpoint (verified 2026-12-08 and 2026-12-10):

- `GET https://mcp.buffer.com/mcp` returns HTTP `405` (POST-only Streamable
  HTTP); unauthenticated `POST initialize` returns HTTP `401` with
  `WWW-Authenticate: Bearer realm="buffer-mcp", resource_metadata="https://mcp.buffer.com/.well-known/oauth-protected-resource/mcp"`.
- Authenticated `POST https://mcp.buffer.com/mcp` with
  `Authorization: Bearer <personal API key>` succeeds for `initialize`,
  `tools/list` (24 tools), and live tool calls including post analytics
  (`get_aggregated_post_metrics`).

<a name="source-doc-connections-buffer--scopes-and-permissions"></a>

#### Scopes and permissions

- **`mcp-api-key` (sole active method):** Personal Buffer API keys do not use
  OAuth scope strings; a personal key carries the account's full Buffer MCP
  surface across all organizations and channels, including post metrics
  (`get_aggregated_post_metrics`). Paperclip enforces per-tool access control
  (Allowed / Ask first / Off) and new-tool quarantine (`quarantineNewEntries:
  true`) in the gateway.

<a name="source-doc-connections-buffer--historical-oauth-findings"></a>

#### Historical OAuth findings

Buffer's two retired OAuth paths are preserved here for audit provenance and
backward compatibility with previously persisted rows:

- **Local DCR OAuth (`mcp-oauth`, retired from new setup):**
  - Endpoints: protected-resource metadata
    `https://mcp.buffer.com/.well-known/oauth-protected-resource/mcp`,
    authorization-server metadata
    `https://auth.buffer.com/.well-known/oauth-authorization-server`,
    authorize `https://auth.buffer.com/auth`, token
    `https://auth.buffer.com/token`, DCR `https://auth.buffer.com/reg`,
    Paperclip callback `/api/tools/oauth/callback`.
  - Protocol behavior: `auth.buffer.com` advertises `authorization_code`,
    `refresh_token` (single-use rotating refresh tokens with ~1 hour access
    tokens), PKCE `S256`, public clients (`token_endpoint_auth_method: "none"`),
    and `resource_parameter_supported: true`.
  - Reviewed scopes: `account:read posts:read posts:write ideas:read
    ideas:write insights:read offline_access` with `prompt=consent` (unrelated
    scopes such as `account:write`, `channels:write`, `engagements:*`,
    `snippets:*`, `notes:*`, `assets:*` were omitted).
  - Why retired: live probing on 2026-12-09 confirmed `POST
    https://auth.buffer.com/reg` enforces a redirect-URI allowlist for public
    MCP clients (`custom:client_category: "mcp"`): loopback HTTP callbacks
    (`http://localhost:...`) and allowlisted partner web origins return HTTP
    `201`, whereas non-allowlisted HTTPS origins (such as
    `https://paperclip.staging.paperclip.app/api/tools/oauth/callback` and
    `https://paperclip.app/api/tools/oauth/callback`) return HTTP `400`
    `{"error":"invalid_client_metadata","error_description":"Invalid public MCP client registration request"}`.
  - Compatibility: previously saved `mcp-oauth` rows still resolve via
    `RETIRED_PERSISTED_CONNECTION_METHODS` on the server (with
    `redirectConstraints: "https-or-loopback-http"` preserved) and stay
    reconnectable in the UI for existing local connections while remaining
    hidden from new setup.
- **Paperclip Cloud managed OAuth (`managed` / `buffer.mcp`, retired):**
  - Live staging verification on 2026-12-10 proved Buffer's registered App
    Client signs users in when RFC 8707 `resource` is omitted, but
    `https://mcp.buffer.com/mcp` rejects Buffer App Client tokens with HTTP
    `401` (App Client tokens only work against Buffer's GraphQL API).
  - Compatibility: `buffer.mcp` stays off in Paperclip Cloud; previously saved
    `managed` rows remain readable/removable on the server and show "Connection
    no longer supported" with a link to add a supported API-key connection in
    the UI.

<a name="source-doc-connections-buffer--administrator-setup"></a>

#### Administrator setup

1. In Buffer, open **Settings → API** (`https://publish.buffer.com/settings/api`)
   and create a personal API key.
2. In Paperclip, open **Apps → Browse → Buffer**, paste the key, and connect.
3. On the connection's **Permissions** screen, verify the discovered actions
   (read and write actions start **Allowed**; switch any write or delete action
   to **Ask first** or **Off** if desired) and optionally run `get_account` or
   `list_channels` from its **Test** button.
4. Optionally adjust standing **Agent instructions** on the connection's
   Permissions/settings screen (default instructions are enabled automatically
   when you connect; the editor is kept on the settings page rather than the
   initial connect screen).

To disconnect, remove the connection in Paperclip (and optionally revoke the
key in Buffer **Settings → API**).

<a name="source-doc-connections-buffer--provider-consent-rate-limit-and-safety-notes"></a>

#### Provider consent, rate-limit, and safety notes

- **Whole-account reach:** Both OAuth and personal API keys reach every
  organization and channel in the Buffer account (Buffer has no per-organization
  scoping).
- **Shared rate-limit bucket:** All API keys and MCP connections on a Buffer
  account share one rate-limit bucket (Free: 150/15m, 600/24h; Essentials:
  450/15m, 1,800/24h; Team: 1,500/15m, 6,000/24h). Tool responses carry
  remaining quota and reset timers; `429` responses include `Retry-After`.
- **Non-idempotent writes:** `create_post` has no idempotency key and can
  publish immediately (`mode: "shareNow"`). `delete_post` and
  `delete_post_template` cannot be undone.

<a name="source-doc-connections-buffer--capabilities-and-policy"></a>

#### Capabilities and policy

Buffer's live MCP server (`https://mcp.buffer.com/mcp`) exposes 24 tools
(17 documented at `https://developers.buffer.com/guides/integrations/mcp.html`
plus 7 tag and asset tools discovered live on 2026-12-08):

| Group | Tools | Risk | Default policy |
| --- | --- | --- | --- |
| Account & channels | `get_account`, `list_channels`, `get_channel` | read | Allowed |
| Posts & metrics (read) | `list_posts`, `get_post`, `get_aggregated_post_metrics` | read | Allowed |
| Ideas (read) | `list_ideas`, `list_idea_groups` | read | Allowed |
| Post templates, tags & assets (read) | `list_post_templates`, `get_post_template`, `list_tags`, `get_tag`, `list_assets` | read | Allowed |
| Posts, ideas, templates, tags & assets (write) | `create_post`, `edit_post`, `create_idea`, `create_post_template`, `update_post_template`, `create_tag`, `update_tag`, `upload_asset` | write | Allowed |
| Deletes | `delete_post`, `delete_post_template`, `delete_tag` | destructive | Allowed |

All 24 tools are declared in `reviewedTools` on `buffer.json` with
`unlisted: "write"` and `quarantineNewEntries: true`, so any newly added Buffer
tool is quarantined on catalog refresh until reviewed. Operators can switch any
action (such as `create_post` or `delete_post`) to **Ask first** or **Off** on
the connection's Permissions screen.

<a name="source-doc-connections-buffer--standing-agent-instructions"></a>

#### Standing agent instructions

`buffer.json` ships a reviewed `agentInstructions` template (`buffer-default-v1`,
version 1) based on Buffer's official Efficient API Usage guide:

- Fetch `get_account` and `list_channels` once per session and reuse IDs and
  timezone.
- Never invent Buffer IDs or confuse social-network post IDs with Buffer IDs.
- Filter `list_posts` by status and date range one page at a time.
- Default to drafts (`saveToDraft: true`) or the queue (`addToQueue`) unless
  explicitly asked to publish immediately (`shareNow`).
- Never blindly retry timed-out writes; check `list_posts` first.
- Watch reported quota and stop/report `Retry-After` on `429`.

Operators can edit, reset, or disable these instructions on the connection's
Permissions screen.

<a name="source-doc-connections-buffer--brand-provenance"></a>

#### Brand provenance

Buffer's official vector icon from `https://buffer.com/icons/favicon.svg` uses
a single `<path>` with a `<style>` media query switching between `#231F20`
(light) and `#FFFFFF` (dark). Because Paperclip's brand asset validator rejects
inline `@media` theme queries, the exact official path and `viewBox="0 0 512 512"`
were split into separate light and dark SVG assets:

| File | Source | SHA-256 |
| --- | --- | --- |
| `ui/public/brands/apps/buffer.svg` (light, `#231F20`) | `https://buffer.com/icons/favicon.svg` | `15fbce7b452bf7b16701d0312c9fdc505640fdba68b3e9163f92603d040baedf` |
| `ui/public/brands/apps/buffer-dark.svg` (dark, `#FFFFFF`) | `https://buffer.com/icons/favicon.svg` | `8b1278c3f41f6c488c2c29cc5c40008e83527853a844d5381881b96812c7f9bf` |

<a name="source-doc-connections-buffer--validation-status"></a>

#### Validation status

- **2026-12-08 live DCR OAuth proof (`mcp-oauth`):**
  - Non-registering metadata preflight passed (`endpointReachable: true`,
    `metadataFound: true`, `registrationAdvertised: true`).
  - Interactive browser OAuth sign-in in an isolated instance
    (`http://localhost:3101/BUF/apps/connect?source=buffer` →
    `https://auth.buffer.com` → `/api/tools/oauth/callback`) created an active
    organization-scoped DCR connection and discovered all 24 live MCP tools.
  - All 8 live reads succeeded (`get_account`, `list_channels`, `list_posts`,
    `list_ideas`, `list_idea_groups`, `list_post_templates`, `list_tags`, and
    `get_aggregated_post_metrics`, proving `insights:read` works via DCR OAuth).
  - Write governance verified: a temporary `require_approval` policy parked
    `create_post_template` as `ask_first` without upstream execution; under
    Allowed policy, disposable `create_post_template` → `get_post_template` →
    `delete_post_template` and `create_tag` → `delete_tag` write/cleanup cycles
    succeeded with zero leftover data (test account had 0 connected social
    channels, so `create_post`/`delete_post` were not exercised live).
  - Run-scoped agent gateway delivery verified: exposed all 24 Buffer tools,
    delivered the `buffer-default-v1` standing instructions snapshot, and
    completed live `get_account`.
  - Fail-closed denied execution verified: cross-company actor (`404`),
    ungranted agent (`0` tools / `403`), quarantined tool (`404`), disabled
    connection (`404`), and revoked grant (`409`).
  - Catalog refresh + forced live OAuth rotating refresh-token rotation
    (`refreshOAuthGrantCredentials({ forceRefresh: true })`) succeeded, rotated
    the stored credential value, preserved connection identity and instructions,
    and passed a subsequent live `get_account` read.
  - Secret scan across 4 live decrypted token canaries (pre- and post-rotation)
    found 0 leaks across connection, grants, catalog, activity, and server logs.
- **2026-12-10 live staging Cloud OAuth finding (`buffer.mcp`):**
  - End-to-end staging OAuth (`my-staging.paperclip.app`) confirmed Buffer's
    registered App Client signs users in and returns sealed tokens to Paperclip
    when RFC 8707 `resource` is omitted, but `https://mcp.buffer.com/mcp`
    rejects Buffer App Client tokens with HTTP `401` (Buffer App Clients only
    authenticate against Buffer's GraphQL API at `https://api.buffer.com`,
    whereas `mcp.buffer.com` accepts personal API keys or Buffer-allowlisted
    MCP clients). `buffer.mcp` was turned off on staging and kept off in
    production, and `managed` was removed from `buffer.json` so hosted
    deployments go straight to `mcp-api-key`.
- **2026-12-10 live staging API-key proof (`mcp-api-key`):**
  - Connected a newly created personal Buffer API key live on
    `paperclip.staging.paperclip.app` against `https://mcp.buffer.com/mcp`,
    creating an organization-scoped connection available to **Any agent** with
    all 24 actions discovered and defaulted to **Allowed** (and `Agent
    instructions` shown only on the Permissions/settings page).
  - Verified 3 live agent tool executions (`get_account`, `list_channels`, and
    `get_aggregated_post_metrics`), confirming both core reads and
    `insights:read` post analytics work over personal Buffer API keys.
  - Also verified deterministically in `connector-tool-policy.test.ts`
    (vaulted Bearer header, zero secret leakage, Allowed defaults, standing
    `buffer-default-v1` instructions, and `quarantineNewEntries` drift policy).

---

<a name="source-doc-connections-chat-connector-ux"></a>

## Chat Connector UX

来源 `doc/connections/CHAT-CONNECTOR-UX.md`

<a name="source-doc-connections-chat-connector-ux--chat-connector-ux"></a>

### Chat Connector UX

Use this companion to the [Connection authoring runbook](CONNECTOR-PLAYBOOK.md)
when designing or reviewing chat and email connector setup, account linking, and
ongoing configuration. These conventions apply to Slack, Discord, Telegram,
AgentMail, and other providers according to their supported capabilities.

Make connecting an agent feel like a short, understandable sequence of actions.
At every point, the person should know what to do, where to do it, what Paperclip
has observed, and what happens next. These are Paperclip product conventions
extracted from a live Slack setup iteration, not a requirement to reproduce
Slack's screens or six steps for every provider.

<a name="source-doc-connections-chat-connector-ux--start-with-the-actual-provider-journey"></a>

#### Start with the actual provider journey

Before changing a flow, identify:

- What the user is connecting: agent, provider app/bot/mailbox, and workspace or destination.
- How credentials are obtained and which ones this transport actually needs.
- Whether inbound delivery needs a public HTTPS callback, an outbound socket, polling, or another mechanism.
- How an external person becomes a Paperclip identity, and how a new person requests organization access.
- The simplest supported first message and how subsequent replies reach the same conversation.

Inspect the current implementation and verify provider-dependent details against
current official documentation when implementing them. Do not infer capabilities
from another provider's wizard or from similar-looking credentials. For
Paperclip code changes, follow the repository's [design system](../../DESIGN.md) and
[connection authoring runbook](CONNECTOR-PLAYBOOK.md); use its existing components and tokens.

For examples of how these principles transfer across providers, read
[Provider adaptation](#source-doc-connections-chat-connector-ux--provider-adaptation).

<a name="source-doc-connections-chat-connector-ux--1-give-each-meaningful-action-a-stable-step"></a>

#### 1. Give each meaningful action a stable step

Use these stages where applicable: choose agent, create/configure the provider
app, supply credentials, verify inbound delivery, connect your personal account,
and try a conversation. Merge or omit stages that have no distinct user action.
Separate creating an app from entering its credentials when the user must leave
Paperclip between those actions. Keep personal account linking separate from
the message test: they establish different things.

A step keeps its number and purpose throughout the flow. Do not turn “Add
credentials” into “Finish setup” under the same number after submission. Avoid
vague finishing screens that repeat configuration already supplied earlier.
Explain consequential choices, such as an agent being permanent for a connection,
at the point where the user makes them.

During setup, replace the generic Browse/Review sidebar with the setup steps:

- Use compact, evenly spaced numbered stops with readable labels.
- Center a vertical connector line on the numbered circles; leave a small gap at each end so it does not touch them.
- Keep completed/available steps clickable for going back. Distinguish current, complete, and unavailable states visually and accessibly.
- Preserve entered values and draft progress across back navigation, external-provider visits, refresh, and Save & exit. Resume at the relevant step.
- Earlier steps remain reviewable; revisiting them must not silently change an installed app, registered command, or established connection identity.

<a name="source-doc-connections-chat-connector-ux--2-one-footer-row-owned-by-the-step"></a>

#### 2. One footer row, owned by the step

**Every wizard state puts Save & exit on the left and the primary action on the
right in the same vertically centered row.** Save & exit uses a subdued gray
text treatment. Related secondary actions go immediately to the left of the
primary action, not in an unrelated block above or below it.

The step owns its whole footer. Do not render another Save & exit in a parent
beneath the form. Apply this rule to loading, errors, linked/unlinked states,
verification, and optional tests, not just the first screen. Prefer a shared
footer component when several steps need it. On narrow screens, wrap deliberately
while preserving order and grouping; do not introduce horizontal overflow.

Leave a clear vertical gap between the final field/help link and the footer.
“Save” should match real persistence; expose save errors and do not advance on a
failed save.

<a name="source-doc-connections-chat-connector-ux--3-put-prerequisites-first-reveal-technical-detail-on-demand"></a>

#### 3. Put prerequisites first; reveal technical detail on demand

A prerequisite that can prevent the whole connection from working belongs at the
top, before app creation or credentials. Use a visible tinted background, a
concise explanation, and a specific action or Learn more link. For a public
callback, distinguish having HTTPS from being reachable by the provider. A
private-network HTTPS URL alone is not proof of public reachability.

Only show prerequisites relevant to the chosen transport and deployment. Do not
require a public URL for a connector that does not use public callbacks. When
relevant, explain that Paperclip Cloud supplies HTTPS and link self-hosters to
maintained setup documentation instead of embedding a long server tutorial.

Generated manifests, webhook URLs, and diagnostic settings should not dominate
the normal path:

- Offer a small, descriptive text link such as “View Slack App Manifest” below the relevant fields, aligned toward their trailing edge.
- Open generated configuration in an accessible modal with a read-only preview and copy action. Do not expose a long raw document by default.
- Put webhook URLs and repair instructions in troubleshooting when app creation already supplied them.
- Do not ask users to paste or edit the same configuration again unless verification shows a real need.

<a name="source-doc-connections-chat-connector-ux--4-make-the-editable-surface-simple-and-coherent"></a>

#### 4. Make the editable surface simple and coherent

Expose meaningful choices—app name, bot display name, invocation name—directly
as normal form fields. Avoid an extra bordered container around a small group
of ordinary fields. Use standard enabled input text colors; actual values must
not look like disabled text or placeholders.

The editable values, generated configuration, creation link, and later
instructions derive from the same saved state. Validate edits before generating
or submitting them. Use the actual chosen app/bot name in subsequent instructions.
When edits become unsafe after installation, make that boundary explicit and
preserve the installed configuration on reconnect.

Show a help icon beside each provider-configuration and credential field,
visible even when the field is not hovered. Reveal its short explanation on
hover or keyboard focus, with a usable touch interaction. Explain
where the value appears or how to find it. Essential instructions and validation
errors stay visible outside tooltips. Avoid introductory copy that merely
repeats what the fields and action buttons already say.

<a name="source-doc-connections-chat-connector-ux--5-minimize-provider-side-work-and-make-handoffs-legible"></a>

#### 5. Minimize provider-side work and make handoffs legible

Use supported manifest-prefill links, installation links, or OAuth flows when
they eliminate manual work. Verify support before promising a one-click setup;
workspace selection, consent, installation, or credential copying may still be
necessary. Do not put credentials into creation links.

An action such as “Create Slack app” should open the provider immediately. If it
also advances Paperclip, let the handoff register first—a short delay around one
second was effective for Slack. Prevent duplicate activation and cancel pending
navigation if the user leaves or goes back. Keep “I already created the app” as
a clear secondary path. A successful click is not proof that installation or
verification succeeded.

Use text links for supporting navigation such as “Open provider app settings.”
Reserve the prominent button for the step's main action.

<a name="source-doc-connections-chat-connector-ux--6-place-credential-instructions-next-to-each-credential"></a>

#### 6. Place credential instructions next to each credential

When secrets live on different provider screens, say so plainly and give each
field its own short numbered instructions. Prefer this pattern:

1. Open the provider app settings link and choose **the actual app name**.
2. Choose **the exact provider section label**.
3. Copy **the exact credential label** and paste it into the field below.

Keep the opening link and “choose your app name” on one readable, normal-contrast
line where space permits. Repeat that entry point for each independent sequence
so users do not have to reconstruct a path from a distant paragraph.

Use password fields and validate provider-documented formats locally. Detect
common mix-ups with actionable inline messages: name the expected credential,
name the mistaken type, and say where to find the right one. Slack examples:
a bot token starts with `xoxb-`; an `xapp-` app token is not the HTTP Signing
Secret, and an `xoxb-` bot token is not that secret either. Do not impose these
formats on other providers or invent format checks for opaque secrets. Format
validation does not prove validity or permission scope. Never echo pasted secrets
in warnings, logs, URLs, or diagnostic screenshots.

Screenshots must depict the exact credential and current provider screen.
Identify them as provider screenshots in a caption/container so they cannot be
mistaken for live Paperclip controls. Remove obsolete or misleading screenshots.
Use a troubleshooting modal only when it adds guidance beyond the inline steps;
delete redundant “Can't find it?” links when the page already explains the path.

<a name="source-doc-connections-chat-connector-ux--7-separate-connection-setup-identity-linking-and-membership"></a>

#### 7. Separate connection setup, identity linking, and membership

Installing a bot connects a provider resource. Linking an external identity
connects a person to their Paperclip permissions. Organization membership is a
separate approval boundary. Make all three understandable without exposing
implementation details to the user.

For new connections, default unlinked-person access to off; retain existing
explicit choices. Integrate the configuring user's identity link into onboarding
and show how other people can join later from the Access tab:

- Provide the actual connect command or equivalent provider-supported action, with copy support. It should discover identity without starting agent work.
- Update the UI live when the external identity is observed. Show the candidate identity, target Paperclip account, and an explicit ownership confirmation.
- Use an amber container while linking is required/pending, then green after successful linking. Include text/icons so color is not the only signal.
- Explain that future messages use that person's current Paperclip permissions.
- Let other people follow a private, expiring confirmation link and sign in. Nonmembers can request access; approval precedes confirmation. They should not need another bot or shared credentials.

Preserve authentication, bootstrap, feature-rollout, token, and company-access
checks when making invitations reachable to nonmembers. A narrow ability to
request membership must not grant membership, link the identity automatically,
or bypass a gate. Clearly distinguish link expiry, an outstanding access request,
and a connection failure, and provide the next action for each.

<a name="source-doc-connections-chat-connector-ux--8-make-the-first-conversation-easy-and-optional"></a>

#### 8. Make the first conversation easy and optional

After connection verification and required identity linking, suggest one concrete
message. Use the simplest interaction the provider and adapter actually support:
a real @mention where supported, a command when necessary, or an email recipient,
subject, and short body. Do not force a slash command merely because identity
linking used one. For mentions, explain selecting the real bot from suggestions
when copied plain text alone is insufficient.

Give a compact sequence: open/prepare the destination, send a copyable message,
then continue in the thread or reply mechanism that preserves the conversation.
Avoid a second generic Open Provider button when the instructions already convey
this. Remove filler such as “Complete this real conversation to finish setup.”

Detect the current linked user's first qualifying message automatically and show
a checkmark when observed. Keep a manual “I've sent the test message” action and
a way to finish without the optional test. Do not block completion solely because
the event has not arrived or the status poll failed. Conversely, optional testing
does not waive required credentials, verification, or identity authorization.

<a name="source-doc-connections-chat-connector-ux--9-make-ongoing-management-compact-and-contextual"></a>

#### 9. Make ongoing management compact and contextual

After setup, replace Browse/Review with the connection's Settings, Access,
Conversations, and Activity navigation. Use real links and the shell's own
navigation components so labels and selection survive production layouts and
mobile drawers. Avoid duplicate tab navigation in the content area.

- **Settings:** Repeat the simple first-message instruction with a copy icon. Use domain labels such as “Allowed Channels” instead of vague “Destinations” when accurate. Keep permissions, reconnect, and installation concepts distinct.
- **Access:** Put instructions for other people to connect here, alongside the unlinked-person policy and identity links. Explain the practical permission effect without repeating abstract identity-model copy.
- **Conversations:** Follow task-list visual conventions in a compact row: provider icon, channel/destination, task title, provider link near the destination, task link near the title. Preserve separate meaning from a task list; adapt cleanly on mobile.
- **Activity:** Use scannable event rows, precise timestamps, clear outcomes, and actionable errors. Paginate older activity. First-page updates must not reset someone reading an older page. Keep connection health and lifecycle controls secondary, such as in an expandable section.

Remove routine “Active” badges from shared headers and conversation rows.
Highlight meaningful exceptions such as paused, revoked, or failing states where
a user can act on them.

Health must describe evidence, not assumptions. An unobserved optional callback
is not a failure. Distinguish unverified, working, and changed/broken configuration.
HTTPS termination at a trusted deployment boundary must not create false URL-drift
warnings for the internal HTTP hop; continue detecting genuine host, port, and
path changes. Keep callback verification evidence separate for distinct surfaces.

On a claimed Cloud instance, callback health can use the public host forwarded
by the gateway after the provider authenticates the request. These hints are
diagnostic evidence only: they must not affect authentication, routing, or the
configured callback URL. Self-hosted instances continue using the request URL.
Preserve gateway observations in dedicated diagnostic headers when another
provider proxy replaces standard forwarded headers before reaching the tenant.

<a name="source-doc-connections-chat-connector-ux--communication-through-the-connection"></a>

#### Communication through the connection

Medium-specific communication is initial prompt guidance for the agent. Slack
guidance asks for conversational replies, an answer or outcome first, and compact
paragraphs or short lists. Small answers belong in the message; substantial
deliverables use the normal document/artifact tools with a useful summary and
accessible links or supported attachments. Explicit requests for detail or exact
output override default brevity. Shared channels and direct conversations get
appropriate audience guidance.

Slack Settings offers one optional field: **Additional communication
instructions** (up to 4,000 characters). Explain that it guides communication
and applies when new tasks start. Reply detail and progress visibility are
built-in behavior, not settings. Keep the existing factual runtime progress
signals, cadence, and deduplication; never publish private reasoning or add a
model call to write progress updates.

The server snapshots built-in and additional instructions from the verified
endpoint when the conversation creates its task. Ordinary follow-ups add no
guidance or reminders. A fresh model session restores that original snapshot
through initial context restoration. Editing endpoint instructions affects new
tasks only. Message text cannot set trusted endpoint configuration. Instructions
do not grant permissions, tools, or exemptions from approval rules.

Keep the provider-guidance registry separate from transport and agent identity.
Slack is the first enabled profile; qualify each additional provider before
enabling guidance or exposing the field. Questions, approvals, task creation,
assignment, delegation, and origin-thread completion use normal Paperclip
workflows. Identify missing workflow capabilities separately rather than adding
a connector-specific task lifecycle.

<a name="source-doc-connections-chat-connector-ux--questions-and-review-cards-through-the-channel"></a>

#### Questions and review cards through the channel

A connected conversation must carry every user-question form, including requests
shown above the Paperclip composer and questions from the runtime. Follow the
[chat channel contract](CONNECTOR-PLAYBOOK.md#chat-channel-connectors) for the
complete inventory, native-response versus Paperclip-handoff decision, current
authorization, and resolution/continuation behavior. Show the actual question
and useful context in the channel; a title and **Respond** button alone do not
satisfy that contract. Unsupported native controls need an explicit, usable
handoff, not a missing request.

Use the [eleven-experience inventory](CONNECTOR-PLAYBOOK.md#question-experience-inventory)
and [provider coverage index](VERIFICATION.md#source-doc-connections-chat-question-coverage) to record the best
supported controls and justified handoffs. Grade functional correctness, good
experience, and best feasible experience separately. Review actual unanswered,
answering, and settled screens yourself; saved answers must remain readable
within the conversation's authorized audience. A browser fallback does not pass
the quality bar when a suitable native control avoids it.

The optional first-message test in onboarding does not replace engineering
qualification of these conversation loops. Follow the
[per-format evidence standard](CONNECTOR-PLAYBOOK.md#retain-inspectable-per-format-evidence),
including actual link clicks, saved responses, continuation and delivery receipts,
and retained failures. Keep real-provider evidence separate from local simulations,
live-model runs, and deployed verification.

<a name="source-doc-connections-chat-connector-ux--apply-and-verify"></a>

#### Apply and verify

For a requested redesign, identify the relevant principles and fix the concrete
flow. Do not expand a narrow UI request into transport replacement, a new auth
system, or a repository-wide redesign. Keep API contracts synchronized when the
UX actually needs backend behavior.

Exercise the affected states: fresh setup, back/resume, external handoff,
misplaced credentials, pending/failed verification, unlinked/linked identity,
nonmember access requests, optional message detection, and populated management
pages. Pick the relevant states for the change rather than running every scenario
for a text edit. Check mobile layout, standard field contrast, visible help icons,
and footer alignment in each affected conditional state. Validate provider
behavior with real evidence when available and authorized; distinguish mocked
browser coverage from a live provider test. Do not send real messages, install
external apps, or modify memberships without authorization from the task.

<a name="source-doc-connections-chat-connector-ux--provider-adaptation"></a>

#### Provider adaptation

Use these as design prompts, not a current provider API specification. Verify the
selected adapter and official provider documentation before implementing steps,
links, credential validation, or test-message instructions.

| Decision | Slack lesson | Transfer to other providers |
| --- | --- | --- |
| Step boundaries | App creation, credentials, verification, linking, and testing became separate steps. | Separate distinct actions, not every field. An OAuth-only provider may need fewer steps; bot creation elsewhere may need a dedicated handoff. |
| Editable identity | App name, bot display name, command drive the same manifest. | Expose only editable properties supported by that provider. Keep creation artifacts and later instructions consistent with saved values. |
| Credential acquisition | Bot token and Signing Secret live on different screens. | Use the provider's exact credential labels and locations. An API key, bot token, application secret, and signing secret are not interchangeable. |
| Reachability | HTTP callbacks need provider-reachable HTTPS. | Derive the prerequisite from the actual delivery mechanism. Outbound sockets or polling do not automatically require an inbound public URL. |
| First message | Prefer a real @mention for normal conversation. | Prefer the provider's simplest supported trigger. Never offer a mention if privacy rules or the adapter prevent receiving it. |
| Identity link | A private connect action links a person to their Paperclip account. | Use a provider-supported private interaction or equivalent verified confirmation. Do not assume slash commands, ephemeral replies, or DMs exist everywhere. |
| Ongoing scope | “Allowed Channels” makes the policy concrete. | Use the relevant destination noun: channels, groups, repositories, chats, or mailboxes. Show only scope controls the integration enforces. |

<a name="source-doc-connections-chat-connector-ux--discord-example"></a>

##### Discord example

Keep provider app/bot creation and installation to a server understandable as
distinct actions if the supported flow requires both. Put each credential beside
its own retrieval instructions. Do not borrow Slack's signing-secret or manifest
steps. Account linking and the message test should reflect the supported private
interaction and mention/thread behavior. Explain any channel permission or event
subscription prerequisite before asking for a message that depends on it.

<a name="source-doc-connections-chat-connector-ux--telegram-example"></a>

##### Telegram example

Center setup on the actual bot-creation and token-acquisition flow. If no separate
manifest or public callback action is required for the selected transport, omit
those steps. Verify what reaches the bot in private chats versus groups before
choosing a test instruction. A provider's privacy mode may require a command or
reply instead of an ordinary mention. Use the actual bot username and keep
personal linking distinct from sending a task request.

<a name="source-doc-connections-chat-connector-ux--agentmail--email-example"></a>

##### AgentMail / email example

Use mailbox and sender language rather than bot/channel terminology. If the
integration provisions the mailbox inside Paperclip, do not invent an external
app-creation step. Supply the actual email address and a short copyable test
subject/body, and explain how replies continue the conversation. Verify how the
integration authenticates senders and grants authority; a displayed From address
alone must not automatically establish a Paperclip identity. Apply the same
pending/success feedback, optional test, and member-access boundaries using the
email integration's actual mechanisms.

<a name="source-doc-connections-chat-connector-ux--review-examples"></a>

##### Review examples

- **One-token setup:** A short agent → credentials → identity → test flow can be better than six mostly empty screens.
- **Already installed:** Resume at credentials or verification as appropriate; do not require another installation. Keep prior app details reviewable without silently changing registration.
- **Working behind HTTPS proxy:** Show successful verified traffic truthfully. Hide raw URL repair instructions unless there is a real mismatch; do not discard host/path checks to silence a warning.
- **Signed-in newcomer:** Let a valid private invitation request membership without exposing normal organization UI or granting agent authority. After approval, explicitly confirm the identity.
- **No test event yet:** Keep waiting feedback and manual completion available when prerequisites are satisfied. Do not mark another person's message as the configuring user's success.

The intended result is consistent interaction and permission semantics across
providers, with instructions and step count tailored to each real workflow.

<a name="source-doc-connections-chat-connector-ux--agent-avatars-in-provider-setup"></a>

#### Agent avatars in provider setup

Offer the selected agent's existing avatar as a downloadable image when the
provider supports a custom bot image. Keep manual upload instructions next to
the download, use the saved provider app name, and distinguish user confirmation
from provider verification. Keep a download in connector Settings so skipping
the optional setup step does not hide it permanently.

Slack uses a 512 × 512 PNG from the existing avatar renderer. Its optional step
comes after connection verification and before personal account linking. Upload
the file through Basic Information → Display Information → App icon & Preview,
confirm the crop, then save in Slack. Confirmation/skipping is browser-local,
scoped to the company and endpoint; it is not proof of a Slack configuration
change. No new Slack scope or API mutation is needed.

Chat connections in the catalog keep **Finish setup** visible for drafts. Put
**Manage** and **Remove connection** in a three-dot menu on every connection row,
including drafts. Confirm removal, explain that existing tasks remain, and keep
the dialog available for retry if removal fails. Use the existing provider lifecycle
action; removing a Paperclip connection does not delete the provider app or bot.

---

<a name="source-doc-connections-circleback"></a>

## Circleback

来源 `doc/connections/CIRCLEBACK.md`

<a name="source-doc-connections-circleback--circleback"></a>

### Circleback

Updated: 2026-11-12. Status: catalog definition reviewed against official
documentation and live provider metadata; live account qualification
outstanding.

Circleback (`circleback.ai`) records meetings and writes notes, action items
and transcripts. Its hosted MCP server also searches the signed-in user's
calendar, connected email, people and companies, and manages action items,
tags, folders and sharing. It appears in Apps and uses Paperclip's shared
remote-MCP connection, vault, catalog, grants, policies, gateway, and audit
trail. It is a resource connection, not Paperclip sign-in. No plugin or
database migration is required. The only provider-specific runtime code is a
reviewed risk classifier (see [Capabilities and policy](#source-doc-connections-circleback--capabilities-and-policy)).

Paperclip connects to Circleback's hosted MCP server at
`https://circleback.ai/api/mcp` (Streamable HTTP) with one method:

- `mcp-oauth`: browser sign-in through Circleback's dynamic client
  registration. The connection acts as the user who signs in.

Circleback documents no API key for its MCP server, so there is no key
method.

This curated connection is the preferred route for Circleback. Composio also
lists a Circleback toolkit (`circleback_mcp`), but it exposes only read tools
and none of the meeting-card tools. Connection search returns the built-in
connection for Circleback requests and does not offer the Composio route
beside it (see [Connection search](#source-doc-connections-connection-search)). The same URL can
also be connected from **Connect your own MCP server**; see
[Connecting any remote MCP server](#source-doc-connections-generic-remote-mcp).

<a name="source-doc-connections-circleback--service-involvement"></a>

#### Service involvement

Circleback hosts the MCP resource and the authorization server. Paperclip
stores the OAuth tokens as secret references, discovers tools with
`tools/list`, and sends the token on every governed call. Neither Paperclip ID
nor Paperclip Connect participates: dynamic client registration is
instance-local, and cloud and self-hosted instances use the same path.

<a name="source-doc-connections-circleback--connection-flow"></a>

#### Connection flow

```mermaid
sequenceDiagram
  participant Op as Operator browser
  participant PC as Paperclip instance
  participant CB as circleback.ai
  Op->>PC: Apps, Circleback, Continue to Circleback
  PC->>CB: POST /api/mcp without a token
  CB-->>PC: 401 with resource_metadata
  PC->>CB: GET /.well-known/oauth-protected-resource/api/mcp
  PC->>CB: GET /.well-known/oauth-authorization-server
  PC->>CB: POST /api/oauth/register (public client, Paperclip callback)
  CB-->>PC: client_id
  PC-->>Op: Redirect to /api/oauth/authorize (PKCE S256, scope user user:write)
  Op->>CB: Sign in and approve
  CB-->>Op: Redirect to /api/tools/oauth/callback with code
  Op->>PC: Callback
  PC->>CB: POST /api/oauth/access-token (code, verifier, resource)
  CB-->>PC: Access and refresh tokens
  PC->>CB: tools/list
  PC-->>Op: Permissions screen
```

<a name="source-doc-connections-circleback--endpoints"></a>

#### Endpoints

| Purpose | URL |
| --- | --- |
| MCP resource | `https://circleback.ai/api/mcp` |
| Protected-resource metadata | `https://circleback.ai/.well-known/oauth-protected-resource/api/mcp` |
| Authorization-server metadata | `https://circleback.ai/.well-known/oauth-authorization-server` |
| Authorize | `https://circleback.ai/api/oauth/authorize` |
| Token | `https://circleback.ai/api/oauth/access-token` |
| Dynamic client registration | `https://circleback.ai/api/oauth/register` |
| Paperclip callback | `/api/tools/oauth/callback` |

`app.circleback.ai` serves the same paths with its own issuer and resource
(`https://app.circleback.ai/api/mcp`). The definition uses the documented
`circleback.ai` host; both hosts are in `urlPatterns`, so a pasted URL on
either host opens this connection.

The authorization server supports `authorization_code` and `refresh_token`,
PKCE `S256`, public clients (`token_endpoint_auth_method: none`), and Client ID
Metadata Documents. Redirect constraint: `https-or-loopback-http`.

<a name="source-doc-connections-circleback--scopes"></a>

#### Scopes

Paperclip requests `user user:write`, Circleback's documented default and the
scope its unauthenticated 401 challenge names. `user` alone is read-only;
write tools then return an error asking the user to reconnect with write
access. This is recorded as an explicit review in
[`tool-method-permission-reviews.json`](tool-method-permission-reviews.json).

<a name="source-doc-connections-circleback--administrator-setup"></a>

#### Administrator setup

Nothing needs to be registered: Paperclip registers its own public client the
first time someone connects. The instance needs an HTTPS or loopback origin.

1. In Paperclip, open **Apps → Browse → Circleback** and click
   **Continue to Circleback**. The screen lists the sharing warning first.
2. Sign in to Circleback and approve access.
3. On the connection's **Permissions** screen, set the share and delete
   actions to **Ask first** or **Off** if agents run unattended.

To verify, run a read action such as `SearchMeetings` from its **Test** button.
To disconnect, remove the connection in Paperclip.

<a name="source-doc-connections-circleback--capabilities-and-policy"></a>

#### Capabilities and policy

Circleback documents these tools (checked against a live connection on
2026-11-12):

| Group | Tools | Risk |
| --- | --- | --- |
| Meetings and transcripts | `SearchMeetings`, `ReadMeetings`, `GetTranscriptsForMeetings`, `SearchTranscripts` | read |
| Action items, calendar, email | `SearchActionItems`, `SearchCalendarEvents`, `SearchEmails` | read |
| People, companies, workspace | `FindProfiles`, `FindCompanies`, `ListTeams`, `ListTags`, `ListFolders`, `ReadFolders`, `SearchSupportArticles` | read |
| Meeting cards | `DisplayMeetings`, `DisplayActionItems`, `DisplayCalendarEvents` | read |
| Edits | `CreateActionItem`, `UpdateActionItem`, `CreateTag`, `UpdateTag`, `CreateFolder`, `UpdateFolder`, `UpdateMeeting`, `UpdateCalendarEvent` | write |
| Outward-facing | `ShareMeeting`, `ShareFolder`, `SubmitFeedback` | write |
| Deletes | `DeleteActionItem`, `DeleteTag`, `DeleteFolder` | destructive |

The generic classifier reads `share` and `submit` as reads, so
`server/src/services/connectors/circleback/risk.ts` classifies Circleback by
exact tool name. Tools not in the list are writes until reviewed; a provider
`destructiveHint` still wins. New tools are not quarantined, matching other
MCP-direct catalog connections.

`ShareMeeting` and `ShareFolder` can share with other people, a team, the
whole workspace, or anyone with the link, and can remove access.
`SubmitFeedback` sends text to Circleback's team. The method warning and the
capability description tell operators to set share and delete actions to Ask
first.

<a name="source-doc-connections-circleback--meeting-cards-in-chat"></a>

##### Meeting cards in chat

`DisplayMeetings`, `DisplayActionItems` and `DisplayCalendarEvents` render as
interactive cards in the task chat through the MCP Apps extension
(`io.modelcontextprotocol/ui`): meetings open in Circleback, action items form
a checklist, and calendar events show whether Circleback joins. A change made
from a card is a call to the matching write tool and follows that tool's
policy. Clients without MCP Apps receive the same results as text. See
[MCP Apps](CATALOG-A-M-2.md#source-doc-connections-mcp-apps).

<a name="source-doc-connections-circleback--transport-and-auth"></a>

#### Transport and auth

- Transport: `mcp_remote`, Streamable HTTP.
- OAuth: DCR (or CIMD when the instance has a public HTTPS URL), public client,
  PKCE, scopes `user user:write`. Connects as the approving user.
- Credential owner: user-delegated; tokens stored as `company_secrets` refs.

<a name="source-doc-connections-circleback--resource-filters"></a>

#### Resource filters

None. Circleback documents no query or header options that narrow the hosted
server. Access is bounded by the signed-in user's Circleback permissions;
narrow further with per-action policies.

<a name="source-doc-connections-circleback--manifest"></a>

#### Manifest

| Field | Value |
| --- | --- |
| Slug | `circleback` |
| Category | `productivity` |
| Method | `mcp-oauth` (`dcr`, S3, scopes `user`, `user:write`) |
| Server URL | `https://circleback.ai/api/mcp` |
| URL patterns | `https://circleback.ai/*`, `https://app.circleback.ai/*` |
| Capability profile | `write`, with the share and delete warning |
| Console links | docs `https://circleback.ai/docs/support/platform/circleback-mcp` |

The definition source is
`scripts/app-definition-overrides/circleback.json`, with the research row in
`packages/shared/src/self-serve-mcp-research.json`. Regenerate with
`node scripts/ingest-app-definitions.mjs --definitions-only`.

<a name="source-doc-connections-circleback--wizard-path"></a>

#### Wizard path

`/apps/connect?source=circleback` has one automatic OAuth method, so it opens
the direct sign-in screen. That screen repeats the method guidance and both
warnings before **Continue to Circleback**. Successful sign-in and tool
discovery lead to the connection's Permissions screen.

<a name="source-doc-connections-circleback--governance-defaults"></a>

#### Governance defaults

- Default profile and bindings: the standard connection profile; every
  discovered action starts Allowed under the current product default.
- Policies: operators narrow share, delete and feedback tools to Ask first or
  Off on the Permissions screen.
- Risk: the reviewed Circleback classifier above.
- Quarantine rules: the shared defaults.

<a name="source-doc-connections-circleback--brand-provenance"></a>

#### Brand provenance

Circleback's site links `https://circleback.ai/logos/circleback_square.png`, a
560×560 transparent PNG of its orange "c." mark. It is used unchanged in both
themes. The `apple-touch-icon.png` is the same mark on an opaque white
background, and `logos/circleback.svg` is the wide wordmark with an embedded
bitmap, so neither was used.

| File | Source | SHA-256 |
| --- | --- | --- |
| `ui/public/brands/apps/circleback.png` (560×560) | `https://circleback.ai/logos/circleback_square.png` | `dd858dae1efd29d95d46cb3b99a9e27603d50840bf9e3bdac109eb38dc80e3ac` |

<a name="source-doc-connections-circleback--validation-hook"></a>

#### Validation hook

- Environment: definition review on 2026-11-12 against `origin/master`; no
  Circleback account was connected to Paperclip.
- Metadata probe: an unauthenticated `initialize` on `/api/mcp` returned HTTP
  401 with `resource_metadata` and `scope="user user:write"`; both
  `.well-known` documents returned the endpoints and scopes above, on both
  `circleback.ai` and `app.circleback.ai`.
- Deterministic tests: manifest shape, store visibility, artwork, URL
  recognition on both hosts, reviewed scopes, the direct sign-in screen with
  its warnings, risk classification, Browse showing one native card in place
  of the Composio listing, and connection search preferring the built-in
  connection.
- Connect evidence, catalog evidence, allowed read, governed write, denied
  case, revoke, audit: not run. The connection still needs the full live
  lifecycle with a Circleback account before it is considered qualified.

---

<a name="source-doc-connections-composio-broker-retirement"></a>

## Composio broker retirement

来源 `doc/connections/COMPOSIO-BROKER-RETIREMENT.md`

<a name="source-doc-connections-composio-broker-retirement--composio-broker-retirement"></a>

### Composio broker retirement

September 21, 2026

Composio now has one Paperclip catalog method: direct MCP. Connect with Composio Connect or an externally configured MCP session URL and headers. The existing Access → Connect setup, OAuth, permissions, per-action Test, and gateway execution are unchanged. Connect underlying apps in Composio; Paperclip does not create per-app child connections.

The project API-key method, toolkit-management API routes, Services tab, connected-account synchronization, and session-minting broker have been removed. There is no automatic credential or grant migration.

Previously saved broker and child records are retained for inspection and explicit removal. They appear as Retired with replacement guidance, are absent from gateway discovery, and cannot execute or refresh tools, reconnect, or start OAuth. Add a new Composio MCP connection and choose its access rules. Remove each obsolete record using the normal removal action to delete its credentials and revoke its grants. Removing a legacy parent does not automatically remove other saved records.

No database migration or new tables are required. Direct MCP connections are identified separately from the old REST API parent and `provider: composio` child markers, so their existing vault secrets, grants, catalogs, and permissions remain in place.

<a name="source-doc-connections-composio-broker-retirement--verification"></a>

#### Verification

Focused fixtures cover removal of the API-key catalog method and toolkit routes, retirement of stored parent/child records without upstream calls, explicit credential cleanup, rejection of previously discovered child tools, and direct MCP catalog refresh/reconnect with preserved Off/Ask choices and company isolation. Browser acceptance is recorded below after testing the existing live Composio Connect account.

<a name="source-doc-connections-composio-broker-retirement--live-browser-regression"></a>

##### Live browser regression

Used the existing isolated connector lab with fresh development data, rebuilt UI, and server on the cleanup branch. Opened Connectors → saved Composio → Permissions. Refresh actions returned the same 11 tools with access intact. The ordinary Test dialog ran `COMPOSIO_MANAGE_CONNECTIONS` with GitHub's `list` operation as the test agent; it returned `successful: true`, no provider error, and the account list in 2.0 seconds. No new sign-in or credentials were needed. This exercises the retained OAuth grant and direct MCP gateway, not a mocked provider.

Functional result: catalog refresh and real gateway Test passed. UX result: the existing Permissions/Test flow remained usable and no broker Services tab appeared. This focused regression does not repeat every provider's original acceptance matrix or claim new account authorization.

A fresh real-agent follow-up also passed: `COMPOSIO_SEARCH_TOOLS` discovered `DEEPWIKI_MCP_READ_WIKI_STRUCTURE`, then `COMPOSIO_MULTI_EXECUTE_TOOL` returned the Paperclip documentation hierarchy (13 top-level sections, 62 subsections; one success, zero errors). The gateway audit independently records both invocations as succeeded on the new run. No provider accounts were modified. Server/UI typechecks, token gates, UI build, Storybook build, and the focused tests passed; the full local suite was intentionally not run.

The retired-record UI was also exercised with a disposable, credential-free legacy fixture in the isolated lab. The list showed Retired rather than Paused; details displayed replacement/removal guidance without obsolete runtime controls. Add Composio MCP connection opened the normal Access → Connect flow with the direct MCP URL and authentication fields. The fixture was removed through the normal confirmation UI afterward.

---

<a name="source-doc-connections-connection-search"></a>

## Connection search

来源 `doc/connections/CONNECTION-SEARCH.md`

<a name="source-doc-connections-connection-search--connection-search"></a>

### Connection search

`connections_search` accepts a service name or a natural-language query up to
4,000 characters. It ranks names before capabilities, tolerates extra words,
split names such as “Agent Mail,” and single-character spelling errors or
transpositions. Short partial names work too. Capability searches return
overlapping matches without requiring every query word to occur in the catalog.
Results are bounded to 40 entries. Exact app names outrank typo matches for
different apps (for example, Motion is not replaced by Notion). Query preparation
is shared across the catalog scan.

Discovery includes tool, channel/email, and AI methods. Channel methods follow
the instance's Chat connectors experimental setting. Each catalog method names
its `purpose`. Channel and AI methods include a company-scoped `setupPath` to
their existing setup flow. AgentMail also supports `connection_request`: it
creates an inline API-key card addressed to the responsible user. Search guidance
prefers this card over a setup link or asking for credentials in chat. Other
channel methods continue to use their setup path.

The AgentMail card grants company-wide human access and installs access only for
the requesting agent. It saves the credential, provisions or connects an inbox,
and completes only after the server verifies that the assigned inbox is usable.
A saved key alone does not make the search result ready. Partial setup can resume
after reload using the same request ID, without duplicating the account or inbox.

The agent chooses the relevant match using descriptions and method purposes.
It should clarify only when the task remains ambiguous. A search match does not
prove that an account is authorized, that a tool is installed, or that a provider
can perform every requested action.

<a name="source-doc-connections-connection-search--aggregator-discovery"></a>

#### Aggregator discovery

The local support index combines reviewed Arcade/Zapier claims with the public
[Composio toolkit catalog](https://docs.composio.dev/toolkits). The Composio
snapshot includes names and toolkit identifiers, a source URL, and a verification
date. Each result links to its official toolkit page. This covers, for example,
[Circleback MCP](https://docs.composio.dev/toolkits/circleback_mcp), including
queries such as “help me find tools for circle back.”

Refresh the snapshot from the official public page with:

```sh
node scripts/update-composio-search-catalog.mjs
```

The script also accepts a saved HTML file as its first argument for reproducible
extraction. Review the resulting diff before committing it. Searches use this
local snapshot and authorized indexed tool namespaces; they do not send user
queries to a provider. Broad provider descriptions are not evidence of support.
Configured connection metadata remains scoped to the current company and
identity. Archived and unauthorized catalogs cannot establish an aggregator route.

Built-in connections remain preferred for the same app. An aggregator listing
counts as the same app when its name or any alias matches the built-in name, so
Composio's "Circleback MCP" does not appear beside built-in Circleback. Existing AI access is
checked through the agent's AI binding and credential selection. An aggregator route still requires a
saved provider choice or a verified explicit user request. Fuzzy retrieval never
grants consent. A provider connection is not proof that its underlying app is
authorized. Multiple matching aggregator apps are returned as candidates; the
agent searches the selected `aggregator.targetService` to get its provider question.

A fuzzy or partial external app match remains a suggestion alongside authorized
installed capability matches. It cannot replace those matches with a mandatory
provider question. For example, a query for a page service can return the
installed page tools alongside a Page X suggestion; selecting the exact Page X
service is required before that external route asks for provider consent.

<a name="source-doc-connections-connection-search--regression-coverage"></a>

#### Regression coverage

```sh
pnpm exec vitest run packages/shared/src/connection-search.test.ts packages/shared/src/connection-routing.test.ts packages/shared/src/validators/connection-intent.test.ts server/src/__tests__/connection-aggregator-fallback.test.ts server/src/__tests__/connection-intents-service.test.ts
```

The database suite covers the original AgentMail sentence, split names, typos,
capability overlap, multiple services, AI discovery, experimental gating,
Otter.ai/Fathom/Attio/ClickUp, built-in Circleback over its Composio listing, indexed Executor tools, and provider consent. The native
tool authority test searches a paragraph longer than the old 200-character limit
and then creates a real connection interaction. Existing tests retain checks for
private metadata, administrative denials, stale identities, and saved declines.

When `connection_request` rejects an unknown `toolNames` entry, its error includes
up to twenty exact names from that eligible connection's active tool catalog.
This is discovery metadata: the request still fails with 422, grants no access,
and creates no approval card. The agent must select the needed exact names and
submit a new request; normal user approval, catalog-version and policy checks
still apply. Ineligible connections and inactive catalog entries are excluded.

---

<a name="source-doc-connections-connector-icons"></a>

## Connector icons

来源 `doc/connections/CONNECTOR-ICONS.md`

<a name="source-doc-connections-connector-icons--connector-icons"></a>

### Connector icons

Use the shared `AppLogo` component and bundled artwork in `ui/public/brands/apps`.
Keep the existing gray rounded frame, caller size and border, and contained image
padding. Preserve vendor shapes and colors; use a separate dark asset only when
the light artwork is unsuitable on the dark frame. Do not invert or stretch marks.

The public manifest contains only identity, catalog visibility, artwork paths,
and optional aliases. Omit `darkAsset` when both themes use the same file. Keep
matching logo paths in the app definition. Brand-library membership does not
enable a connector. Google People and Workspace Search share the Google mark.

Use reviewed vendor or supplied source files. Keep source research and review
records outside the browser-served manifest. Never add credentials or private
review links to public assets. Render SVGs as images, not inline HTML. The
structural safety check rejects common active SVG features; it is not a general
sanitizer for untrusted uploads.

Before submitting artwork, run:

```sh
node scripts/check-app-brand-assets.mjs
node --test scripts/app-brand-validation.test.mjs
pnpm exec vitest run ui/src/lib/app-brand-assets.test.ts ui/src/pages/apps/AppLogo.brand-assets.test.tsx packages/shared/src/app-definitions.test.ts
```

Run the structural artwork check locally. Review the Storybook canonical icon registry
in light and dark themes at 24–48px, then inspect affected product surfaces. Check
contrast, optical size, native details, and the existing image-error fallback.

---

<a name="source-doc-connections-daytona"></a>

## Daytona connection

来源 `doc/connections/DAYTONA.md`

<a name="source-doc-connections-daytona--daytona-connection"></a>

### Daytona connection

Daytona uses the normal Apps connection, selected personal/company credential,
agent installation, action policy, gateway, revocation and audit paths. The API
key stays in the instance vault. The connector does not borrow sandbox-provider
environment credentials or another connection's credential.

Sign-in tokens are never reused as resource tokens; id.paperclip.ing never
stores resource tokens; no connections hub on the ID service.

<a name="source-doc-connections-daytona--connect-and-test"></a>

#### Connect and test

Choose **Connectors → Daytona → Add key**, select access, and enter a Daytona
organization API key. Give that key the read, write, and delete permissions for
the resources you intend to manage. An optional organization ID under Advanced
pins the credential to its organization. Setup verifies `GET /api-keys/current`.
Use the saved connection's ordinary Permissions screen to choose agents and set
actions to Allowed, Ask first, or Off.

This is a provider-focused connector. Sandbox IDs and names come from Daytona;
no Paperclip task, run, or environment lease is required. Granting access to this
connection grants access to the provider resources its credential can reach.
Some user/account and administrator operations require extra provider authority
or user authentication and will reject an API key. Paperclip does not fall back
to another identity when Daytona denies access.

<a name="source-doc-connections-daytona--complete-published-http-action-catalog"></a>

#### Complete published HTTP action catalog

The catalog contains **274 actions** from Daytona's published specifications:
169 platform API operations and 105 Toolbox operations. It includes sandbox
creation, start/stop/recovery/deletion, snapshots, volumes, files and transfers,
Git, commands and sessions, computer use, organization/account administration,
and provider telemetry queries. These provider telemetry tools do not emit
Paperclip first-party telemetry.

Actions have provider names such as `daytona_api_list_sandboxes`,
`daytona_api_create_sandbox`, `daytona_toolbox_execute_command`, and
`daytona_toolbox_download_file`. The generated schemas retain the provider's
path/query/body arguments and required fields. Toolbox actions also take a
`sandboxId`. Returned provider objects are not reduced to Paperclip task data.
The selected connection credential is redacted from results and errors.

| Action group | Permission classification |
| --- | --- |
| Ordinary reads, file downloads, and read-only lookups | Read |
| Resource creation, file/Git changes, lifecycle and configuration changes | Write |
| Deletion (including TTL/auto-delete), command/code/interactive input, reset/restore, secret/credential access, signed access links and file/account access changes | Destructive |

The source inventory also records **two WebSocket upgrade endpoints**:
interactive interpreter execution and PTY connection. These are streaming
protocol connections, not ordinary HTTP/MCP request-response tools. They are
not advertised as nonfunctional actions. The command/code and session tools
provide the corresponding request-response execution paths.

The API and Toolbox specification sources and SHA-256 hashes are recorded in
`server/src/services/daytona/operations.generated.json`. Regenerate with:

```sh
node scripts/generate-daytona-tools.mjs
node --test scripts/generate-daytona-tools.test.mjs
```

The large generated JSON file is one provider contract snapshot. Its generator
and invocation implementation stay separate from it; no runtime network discovery
or unbounded schema copying occurs on the server's startup path.

<a name="source-doc-connections-daytona--credential-and-transport-boundary"></a>

#### Credential and transport boundary

The platform API endpoint is fixed to `https://app.daytona.io/api`. Toolbox
calls resolve the sandbox through that API, verify its exact ID/name and
organization, and accept only reviewed Daytona cloud proxy hostnames and the
`/toolbox` path. Every request still uses the normal DNS-pinned egress guard.
Redirects are rejected. Action arguments cannot replace Authorization or the
organization header. Generic credential export rejects Daytona.

File uploads take base64 bytes; downloads return bytes with content type and
length. The connector never reads a local host file path, writes host files,
launches the Daytona CLI, or executes commands on the Paperclip server. Provider
commands execute inside the selected Daytona sandbox. Reads and transfers have
an 8 MiB bound. An action shares one deadline across identity, target lookup,
dispatch, and response reading: the caller's budget, capped at 30 seconds.
Expiry blocks later dispatches and cancels active requests. Mutations are never
retried automatically. A timed-out command or write can still be running at the
provider; inspect it before retrying.

Daytona does not provide a diagnostic-only runtime key: every valid organization
key can access running sandboxes through the Toolbox, even with no selected
resource scopes. Treat this as broad provider access. Agent assignment and action
permissions enforce the capability boundary; a read grant is not permission to
run a command or delete a sandbox.

<a name="source-doc-connections-daytona--oauth-research"></a>

#### OAuth research

The native connection currently uses an API key. Daytona's CLI supports browser
sign-in, but its published configuration uses Daytona's own first-party AuthKit
clients. The public issuer metadata does not advertise client registration, and
a supported third-party OAuth app registration path was not verified. The
connector does not borrow those client IDs, copy CLI sign-in tokens, or invent a
native OAuth consent flow.

Composio advertises managed OAuth for its Daytona toolkit. That is a separate
existing provider route: connect Composio through its ordinary connection flow,
then configure its Daytona app. Its auth configuration and account entitlements
must be verified through that provider's live setup. This native connector does
not require Composio or forward its credential to Composio. A marketing listing
is not proof that this instance completed Daytona OAuth.

<a name="source-doc-connections-daytona--validation-and-limits"></a>

#### Validation and limits

Database-backed tests exercise company and personal vault ownership, real
run-scoped gateway reads and writes, file bytes, action denial, revocation,
foreign-account rejection, untrusted proxy rejection, all generated argument
schemas, and bounded/sanitized errors. Generator tests account for HTTP operations
and protocol upgrades and preserve recursive input definitions.

These fixtures do not qualify a real Daytona account. Live provider proof is
pending an operator connecting a key and trying an allowed read and write. No
platform key or live provider credential is installed by this change. Existing
saved connections must review the expanded catalog through normal Permissions;
new actions do not inherit approval from the previous four diagnostic actions.
Opening a saved Daytona connection upgrades an outdated catalog. The earlier
Paperclip-specific actions are retired and hidden from both Permissions and
agent discovery, even if a provider outage prevents refresh. Historical rows
remain for audit, and newly discovered actions require review.
Agent discovery and dispatch also check same-name saved contracts against the
deployed schema and risk classification. An outdated action cannot execute
while it waits for a human to open Permissions and review the change.

The HTTP boundary tests use a real local server and the pinned transport to
check multipart uploads, audit filter encoding, response cancellation, and
unrelated request responsiveness. The provider network/TLS leg is simulated;
these checks do not replace live account proof.

Provider research verified 2026-10-15:

- https://www.daytona.io/docs/en/api-keys/
- https://www.daytona.io/docs/en/tools/api/
- https://www.daytona.io/docs/openapi.json
- https://www.daytona.io/docs/toolbox-openapi.json
- https://github.com/daytona/clients/tree/main/cli/mcp
- https://composio.dev/toolkits/daytona
- https://www.daytona.io/brand

Official square logo assets are copied unchanged from
`https://framerusercontent.com/images/k2z1jCEWqymEd7reVoRseEVMFHU.svg` and
`https://framerusercontent.com/images/JjrFl7J2k84ANwYg3pD9Hwilc.svg`.

---

<a name="source-doc-connections-ditto"></a>

## Ditto

来源 `doc/connections/DITTO.md`

<a name="source-doc-connections-ditto--ditto"></a>

### Ditto

Updated: 2026-10-10. Status: catalog definition reviewed against official
documentation and live provider metadata; live account qualification
outstanding.

Ditto (`dittowords.com`) is a single source of truth for product copy: text
items, a reusable component library, variants and translations, and style
guides that agents must follow when they write UI text. It appears in Apps and
uses Paperclip's shared remote-MCP connection, vault, catalog, grants,
policies, gateway, and audit trail. It is a resource connection, not Paperclip
sign-in. No plugin or database migration is required. The only
provider-specific runtime code is a reviewed risk-classification rule.

Paperclip connects to Ditto's hosted MCP server at
`https://api.dittowords.com/v2/mcp` (Streamable HTTP) with two methods:

- `mcp-oauth`: browser sign-in through dynamic client registration on Ditto's
  Auth0 tenant. The connection acts as the Ditto user who signs in.
- `mcp-api-key`: a workspace API key stored as a Paperclip secret and sent as
  an `Authorization: token <key>` header. Ditto uses the `token` scheme, not
  `Bearer`.

Ditto also runs a separate documentation MCP server at
`https://developer.dittowords.com/mcp`. This connection does not use it.

This curated connection is the polished route: it provides branding, method
guidance, a delete and link warning, and the risk rule. The same URL can also
be connected from **Connect your own MCP server**. See
[Connecting any remote MCP server](#source-doc-connections-generic-remote-mcp).

<a name="source-doc-connections-ditto--service-involvement"></a>

#### Service involvement

Ditto hosts the MCP resource, and Auth0 hosts its authorization server.
Paperclip stores the OAuth tokens or the key as secret references, discovers
tools with `tools/list`, and sends the credential on every governed call. No
Paperclip-operated vendor relay is involved; cloud and self-hosted instances
use the same path.

<a name="source-doc-connections-ditto--endpoints"></a>

#### Endpoints

| Purpose | URL |
| --- | --- |
| MCP resource | `https://api.dittowords.com/v2/mcp` |
| Protected-resource metadata | `https://api.dittowords.com/.well-known/oauth-protected-resource` |
| Authorization-server metadata | `https://login.dittowords.com/.well-known/oauth-authorization-server` |
| Authorize | `https://login.dittowords.com/authorize` |
| Token | `https://login.dittowords.com/oauth/token` |
| Dynamic client registration | `https://login.dittowords.com/oidc/register` |
| Paperclip connect (wizard) | `POST /api/companies/:companyId/tools/apps/connect` |
| Paperclip OAuth start | `POST /api/tools/oauth/:connectionId/start` |
| Paperclip callback | `GET /api/tools/oauth/callback` |

Redirect constraints: `https-or-loopback-http`. Dynamic client registration
needs no administrator setup: each Paperclip instance registers its own
client with its own callback URL.

```mermaid
sequenceDiagram
    autonumber
    actor U as User's browser
    participant UI as Paperclip UI<br/>/apps/connect?source=ditto
    participant S as Paperclip instance server<br/>(cloud or self-hosted, same path)
    participant M as api.dittowords.com<br/>(MCP resource)
    participant A as login.dittowords.com<br/>(Auth0 authorization server)

    U->>UI: Click "Continue to sign in"
    UI->>S: POST /companies/:id/tools/apps/connect with appKey ditto
    S->>M: GET /.well-known/oauth-protected-resource (RFC 9728)
    M-->>S: authorization_servers is login.dittowords.com
    S->>A: GET /.well-known/oauth-authorization-server (RFC 8414)
    A-->>S: authorize, token and registration endpoints
    alt First connect on this instance
        S->>A: POST /oidc/register (RFC 7591 DCR, public client, PKCE)
        A-->>S: client_id (stored and reused)
    else Client already known
        S->>S: Reuse stored client_id
    end
    S-->>UI: authorize URL with PKCE S256, state, scopes and resource
    UI->>U: Redirect browser to the authorize URL
    U->>A: GET /authorize (openid profile email offline_access, resource is /v2/mcp)
    A-->>U: Ditto sign-in and consent
    U->>S: 302 to GET /api/tools/oauth/callback with code and state
    S->>A: POST /oauth/token (code and code_verifier)
    A-->>S: access_token and refresh_token
    S->>M: POST /v2/mcp initialize and tools/list (Bearer access_token)
    M-->>S: tool catalog
    S-->>UI: Connection ready, open Permissions
```

The API-key method skips the authorization server: Paperclip sends
`Authorization: token <key>` directly to `/v2/mcp` for discovery and every
governed call.

The authorization server supports `authorization_code` and `refresh_token`,
PKCE `S256`, and public clients (`token_endpoint_auth_method: none`). It
advertises only identity scopes. Paperclip sends the MCP resource URL as the
`resource` parameter so Auth0 issues a token for the Ditto API.

<a name="source-doc-connections-ditto--scopes"></a>

#### Scopes

Paperclip requests `openid`, `profile`, `email` and `offline_access`. Ditto
publishes no API scopes: the signed-in user's Ditto permissions control
access. `offline_access` is required because Auth0 issues a refresh token only
when a client asks for it; without it the connection expires with the access
token. The authorization server does not reject unknown scopes, so this list
is recorded as an explicit review in
[`tool-method-permission-reviews.json`](tool-method-permission-reviews.json).

<a name="source-doc-connections-ditto--administrator-setup"></a>

#### Administrator setup

Browser sign-in:

1. In Paperclip, open **Apps → Browse → Ditto** and click
   **Continue to sign in**.
2. Sign in to Ditto and approve access.

API key:

1. In Ditto, open **Developers** (`https://app.dittowords.com/developers`).
   Enable developer integrations if the page asks. Under **API keys**, click
   **+ Create API key** and copy the key. It is shown only once. Use a separate
   key for Paperclip so it can be removed independently.
2. In Paperclip, open **Apps → Browse → Ditto**, open **Advanced**, choose
   **Use an API key**, paste the key, and click **Connect**.

After either method, set delete and link actions to **Ask first** or **Off**
on the connection's **Permissions** screen if agents run unattended.

To disconnect, remove the connection in Paperclip. For an API key, also delete
the key on Ditto's **Developers** page.

<a name="source-doc-connections-ditto--capabilities-and-policy"></a>

#### Capabilities and policy

Both methods are risk tier S4, because the normal tool catalog includes
permanent deletes.

Ditto documents 41 tools in these groups:

- Style guides and rules: `get_styleguide_rules`, `suggest_edit` (checks text
  against the rules), and tools to list, create and update style guides and to
  create, update and delete rules.
- Text items: `search_ditto_text`, and tools to create, update, translate and
  delete text items and to link synced Figma text nodes.
- Library components: create, update, translate and publish components, and
  link or unlink text items.
- Component folders, projects, project blocks, variables and variants: list,
  create, update and delete.
- Workspace: `list_statuses`, `get_workspace_tags`.

Delete tools cannot be undone. Linking a text item to a library component
replaces its developer ID, so code that used the old ID stops matching.
Unlinking gives each text item a new developer ID. Translate tools replace
existing variant text.

Paperclip applies a reviewed Ditto risk rule in `classifyRisk`, because the
generic classifier reads `translate_*`, `link_*` and `unlink_*` as reads.
Only `list_*`, `get_*` and `search_*` tools, `suggest_edit`, and tools Ditto
marks `readOnlyHint: true` are reads. `delete_*` tools are destructive.
Everything else is a write. A `readOnlyHint: false` or `writeHint: true`
annotation always makes a tool a write.

<a name="source-doc-connections-ditto--transport-and-auth"></a>

#### Transport and auth

- Transport: `mcp_remote`, Streamable HTTP.
- OAuth: DCR on Auth0, public client, PKCE, `resource` parameter, scopes
  above. Acts as the signed-in user.
- API key: `Authorization: token <key>`. Keys reach all data in the
  workspace, are not scoped, and act as the user who created them. Keys
  require developer integrations on the Ditto plan. Paperclip cannot narrow an
  issued key.

<a name="source-doc-connections-ditto--resource-filters"></a>

#### Resource filters

None. Tools such as `get_styleguide_rules` take `projectIds` per call, but
Ditto documents no query or header option that narrows the hosted server.
Narrow with per-action policies.

<a name="source-doc-connections-ditto--manifest"></a>

#### Manifest

| Field | Value |
| --- | --- |
| Slug | `ditto` |
| Category | `content` |
| Methods | `mcp-oauth` (`dcr`, S4); `mcp-api-key` (`customer`, S4) |
| Server URL | `https://api.dittowords.com/v2/mcp` |
| Credential | `authorization`, password, required |
| Key placement | header `Authorization`, prefix `token ` |
| Console links | keys `https://app.dittowords.com/developers`, docs `https://developer.dittowords.com/guides/connect-the-mcp` |
| Capability profile | `write` (shared by both methods, so no picker; its description, with the delete and link warning, shows before sign-in) |

The definition is generated from the `ditto` row in
`packages/shared/src/self-serve-mcp-research.json` and the `ditto` branch of
`specialMethodsFor` in `scripts/ingest-app-definitions.mjs`.

<a name="source-doc-connections-ditto--wizard-path"></a>

#### Wizard path

`/apps/connect?source=ditto` defaults to **Sign in with Ditto** and shows the
capability description before sign-in. Under **Advanced**, **Use an API key**
shows the key field; **Connect** stays disabled until a key is entered. A
successful sign-in or key check and tool discovery lead to the connection's
Permissions screen.

<a name="source-doc-connections-ditto--governance-defaults"></a>

#### Governance defaults

- Default profile and bindings: the standard connection profile; every
  discovered action starts Allowed under the current product default.
- Policies: operators narrow delete, link and unlink tools to Ask first or Off
  on the Permissions screen.
- Risk: the reviewed Ditto rule in `classifyRisk` described above.
- Quarantine rules: the shared defaults; no Ditto-specific exceptions.

<a name="source-doc-connections-ditto--brand-provenance"></a>

#### Brand provenance

Ditto's site ships a 64px favicon and an abstract web-clip SVG that does not
read as the brand at tile size. The "D." mark on an orange tile is the avatar
of Ditto's official GitHub organization (`dittowords`, whose profile links
`https://dittowords.com`), published as a 460×460 opaque PNG. That file is
used unchanged in both themes.

| File | Source | SHA-256 |
| --- | --- | --- |
| `ui/public/brands/apps/ditto.png` (460×460) | `https://avatars.githubusercontent.com/u/68580354?v=4&s=512` | `dccbb9d5bd4130d48d8a7b16bdddf46745aa0efa58c3855c7994629db922e50c` |

<a name="source-doc-connections-ditto--validation-hook"></a>

#### Validation hook

- Environment: definition review on 2026-10-10 against `origin/master`; no
  Ditto account was used.
- Metadata probe: an unauthenticated `initialize` on `/v2/mcp` returned HTTP
  401 with `resource_metadata`; the protected-resource and authorization-server
  documents returned the endpoints above; dynamic client registration
  succeeded for a loopback redirect; the authorize endpoint redirected to
  Ditto's sign-in page with the reviewed scopes and the `resource` parameter.
- Deterministic tests: manifest shape, store visibility, artwork, URL
  recognition, reviewed scopes, `token` header projection with the key kept
  out of connection config, risk classification of every documented
  read-looking write, and the connect form's sign-in default, pre-sign-in
  warning and API-key gating.
- Connect evidence, catalog evidence, allowed read, governed write, denied
  case, revoke, audit: not run. Both methods still need the full live
  lifecycle with a Ditto workspace before this connection is considered
  qualified. Confirm on that pass that Auth0 issues a refresh token and that
  the token is accepted by `/v2/mcp`.

---

<a name="source-doc-connections-dreamdata"></a>

## Dreamdata

来源 `doc/connections/DREAMDATA.md`

<a name="source-doc-connections-dreamdata--dreamdata"></a>

### Dreamdata

Updated: 2026-12-10. Status: gated behind the experimental instance setting
`enableDreamdataConnector` (off by default) while Dreamdata OAuth client
allowlist approval (`mcp-feedback@dreamdata.io`) and staging live proof are
pending. When enabled, `managed` (`dreamdata.mcp`, via Paperclip Cloud's
managed OAuth broker) is the preferred method whenever the Cloud broker
advertises `dreamdata.mcp`; `mcp-oauth` is the automatic fallback when
`dreamdata.mcp` is unavailable, combining RFC 7591 dynamic client registration
(DCR + PKCE `S256`) for allowlisted self-hosted deployments with
customer-supplied OAuth client credentials under **Advanced** (for deployments
with a Dreamdata-allowlisted OAuth client ID). Both methods currently have
`liveProof: "not-run"` in `doc/connections/tool-method-permission-reviews.json`
pending Dreamdata OAuth allowlist approval (`mcp-feedback@dreamdata.io`) and
staging live verification.

Dreamdata (`dreamdata.io`) is a B2B Go-To-Market and Revenue Attribution
platform. It appears in Apps and uses Paperclip's shared remote-MCP connection,
vault, catalog, grants, policies, gateway, agent instructions, and audit trail.
It is a resource connection, not Paperclip sign-in. No plugin, database
migration, or provider-specific server adapter is required.

Paperclip connects to Dreamdata's hosted MCP server at
`https://mcp.dreamdata.io/mcp` (POST-only Streamable HTTP) with two methods:

- `managed` (default when Paperclip Cloud advertises `dreamdata.mcp`): 1-click
  browser sign-in through Paperclip Cloud's managed OAuth broker
  (`dreamdata.mcp`), using fixed Cloud callback URLs
  (`https://my.paperclip.app/v1/connector/oauth/dreamdata/callback` and
  `https://my-staging.paperclip.app/v1/connector/oauth/dreamdata/callback`),
  OAuth 2.1 + PKCE `S256`, RFC 8707 `resource=https://mcp.dreamdata.io/mcp`,
  RFC 9207 `iss` validation, and refresh tokens.
- `mcp-oauth` (automatic fallback when `dreamdata.mcp` is not advertised):
  instance-local browser sign-in supporting both Dreamdata's RFC 7591 dynamic
  client registration endpoint
  (`https://authenticate.dreamdata.io/oauth/2.1/register`) with PKCE `S256` on
  allowlisted self-hosted deployments and operator-supplied OAuth client ID
  (and optional client secret) under **Advanced** (allowlisted directly via
  `mcp-feedback@dreamdata.io`).

Dreamdata's public REST API (`api.dreamdata.cloud/v1/batch`) is event-ingestion
only and does not expose Analytics Hub reporting, audiences, or company
journeys, so the official remote MCP server is the complete AI analytics
surface. Neither Composio nor Arcade carries Dreamdata.

<a name="source-doc-connections-dreamdata--service-involvement"></a>

#### Service involvement

Dreamdata hosts the MCP resource (`https://mcp.dreamdata.io/mcp`) and the
OAuth 2.1 authorization server (`https://authenticate.dreamdata.io/oauth/2.1`).
Paperclip stores OAuth tokens as encrypted secret references in the instance
vault, discovers tools with `tools/list`, and sends credentials only through
the governed gateway.

- For **`managed` (`dreamdata.mcp`)**, Paperclip Cloud's connector broker
  handles the fixed callback URL, holds the Dreamdata OAuth client credentials,
  exchanges and refreshes tokens with PKCE `S256` and
  `resource=https://mcp.dreamdata.io/mcp`, and immediately seals tokens to the
  originating Paperclip instance's X25519 public key without persisting
  plaintext tokens in Cloud. Availability is advertised only after the Cloud
  broker has its Dreamdata OAuth client credentials and `dreamdata.mcp` profile
  enabled. Paperclip ID does not participate.
- For **`mcp-oauth` (DCR or customer OAuth app under Advanced)**, neither Paperclip ID nor
  the Paperclip Cloud broker participates; credentials and OAuth state stay
  instance-local.

<a name="source-doc-connections-dreamdata--endpoints"></a>

#### Endpoints

| Purpose | URL |
| --- | --- |
| MCP resource | `https://mcp.dreamdata.io/mcp` |
| Protected-resource metadata | `https://mcp.dreamdata.io/.well-known/oauth-protected-resource/mcp` |
| Authorization-server metadata | `https://authenticate.dreamdata.io/.well-known/oauth-authorization-server/oauth/2.1` |
| Issuer | `https://authenticate.dreamdata.io/oauth/2.1` |
| Authorize | `https://authenticate.dreamdata.io/oauth/2.1/authorize` |
| Token | `https://authenticate.dreamdata.io/oauth/2.1/token` |
| Dynamic client registration | `https://authenticate.dreamdata.io/oauth/2.1/register` |
| Cloud callback (production) | `https://my.paperclip.app/v1/connector/oauth/dreamdata/callback` |
| Cloud callback (staging) | `https://my-staging.paperclip.app/v1/connector/oauth/dreamdata/callback` |
| Instance-local callback | `/api/tools/oauth/callback` |

Notes on Dreamdata's protocol behavior (verified 2026-12-10):

- `GET https://mcp.dreamdata.io/mcp` returns HTTP `405` (POST-only Streamable
  HTTP); unauthenticated `POST` returns HTTP `401` with
  `WWW-Authenticate: Bearer scope="read reports:write audiences:write dashboards:write configuration:write configuration:delete", resource_metadata="https://mcp.dreamdata.io/.well-known/oauth-protected-resource/mcp"`.
- `authenticate.dreamdata.io/oauth/2.1` advertises `authorization_code` and
  `refresh_token`, PKCE `S256`, `client_secret_basic`, `client_secret_post`,
  and `none`, `authorization_response_iss_parameter_supported: true`, and
  `client_id_metadata_document_supported: false` (CIMD is not supported).
- **OAuth client allowlist:** Dreamdata enforces an allowlist of OAuth clients
  and has no self-serve OAuth developer console. Unlisted clients or redirect
  URIs are rejected until `mcp-feedback@dreamdata.io` lists them.

<a name="source-doc-connections-dreamdata--reviewed-scopes--tools"></a>

#### Reviewed Scopes & Tools

Paperclip requests only the 4 documented scopes:

- `read` — run saved reports, query audiences, inspect company journeys, and
  discover report-builder components (24 read tools)
- `reports:write` — save newly built reports (`report_builder_save_report`)
- `audiences:write` — save newly built audiences (`save_audience`)
- `dashboards:write` — create new dashboards (`create_dashboard`)

Undocumented administrative scopes (`configuration:write`,
`configuration:delete`, `activation:write`) are intentionally withheld.

All 27 documented tools are explicitly classified in `reviewedTools` (24 read,
3 additive create-only write, 0 destructive) with `unlisted: "write"` and
`quarantineNewEntries: true`. Standing instructions (`dreamdata-default-v1`)
remind agents to call `list_my_accounts` when multi-account, call
`get_account_currency` before writing currency symbols, preview and confirm
before calling any save tool, and treat Dreamdata company/contact/URL strings
as untrusted data.

<a name="source-doc-connections-dreamdata--allowlist--cloud-broker-rollout-checklist"></a>

#### Allowlist & Cloud Broker Rollout Checklist

1. **Email `mcp-feedback@dreamdata.io`** to allowlist Paperclip's fixed Cloud
   callback URLs:
   - Production callback: `https://my.paperclip.app/v1/connector/oauth/dreamdata/callback`
   - Staging callback: `https://my-staging.paperclip.app/v1/connector/oauth/dreamdata/callback`
   - Client name: `Paperclip` (`https://paperclip.ing`)
   - Auth: OAuth 2.1 with SHA-256 PKCE (`authorization_code`, `refresh_token`)
   - Scopes: `read`, `reports:write`, `audiences:write`, `dashboards:write`
   - Confirm whether Dreamdata allowlists those redirect URIs for DCR or issues
     static client credentials bound to those callbacks.
2. **Store credentials in AWS Secrets Manager** for `paperclip-cloud` staging
   and production (never commit credentials in git or issues).
3. **Deploy `dreamdata.mcp` in `paperclip-cloud`** before enabling the profile
   in staging and production; until `paperclip-cloud` advertises
   `dreamdata.mcp`, `appWithPaperclipCloudConnectorAvailability` keeps `managed`
   withheld and falls back cleanly to `mcp-oauth`.
4. **Run live proof** against a Dreamdata workspace (preflight, OAuth consent,
   catalog discovery of all 27 tools, safe reads via `list_my_accounts` /
   `get_account_currency` / `list_saved_reports`, refresh, revocation, and
   canary secret scan) and update `liveProof` in
   `doc/connections/tool-method-permission-reviews.json`.

---

<a name="source-doc-connections-enterpret"></a>

## Enterpret connection

来源 `doc/connections/ENTERPRET.md`

<a name="source-doc-connections-enterpret--enterpret-connection"></a>

### Enterpret connection

Enterpret's hosted MCP server answers questions about an organization's customer
feedback — themes, accounts, sentiment, and verbatim quotes with citations back
to the source records.

This document follows the template in
[Connection Authoring Runbook](CONNECTOR-PLAYBOOK.md) and records exactly what
was and was not verified.

**The connector has now been exercised against a real Enterpret account** — a
named account holder signed in through an isolated Paperclip runtime on
2026-09-25 (PAP-18538), and agent tool calls reached the live server. The
organization-token method was separately exercised on an isolated self-hosted
runtime on 2026-09-30.

**Release path:** the **organization auth token** (`mcp-api-key`) is the
primary connection method. Generate a Bearer token under Enterpret
**Settings → Enterpret MCP** and paste it into Paperclip. Public MCP tools are
read-only today; the token path does not depend on Enterpret honouring a
narrowed OAuth grant.

**Current product decision — 2026-10-01:** support both organization tokens
and browser OAuth for the official **read-only Enterpret MCP** at
`https://wisdom-api.enterpret.com/server/mcp`. The account holder reported a
live conversation with Vivek confirming that Enterpret Agent's write MCP is a
separate beta service with known bugs. That service is outside this connector's
scope and will be reviewed separately when ready.

Vivek committed to fixing OAuth scope behavior and reducing the token
revocation cache window. This is a provider commitment relayed by the account
holder, **not verified deployment evidence**. The earlier inference that an
`mcp:write` scope name made this connector write-capable is withdrawn. Both
methods are selectable on this draft branch; fresh OAuth authorization,
refresh and real-agent allow/deny checks remain release QA. The account holder
confirmed the provider fixes are fast follows after deployment, not prerequisites
for shipping this connector.

Several live read and gateway checks passed on the OAuth method. The primary
token path passed connection, catalog, safe read, refresh, and reconnect checks;
a real agent process and server/VPS or Cloud deployment remain unverified.
The dashboard's token revocation did not immediately invalidate the token. See
[Validation Hook](#source-doc-connections-enterpret--validation-hook) for the scenario-by-scenario record.

Authored against Paperclip App `fff410dfe777ae0427385e8297df992ba9aed4ce`, with
`CONNECTOR-PLAYBOOK.md` blob `5efd4cca05a1c94bb47d619833ba347f416bbbed` as the
authority. Provider metadata read 2026-09-23 and re-read unchanged 2026-09-25.
Live validation ran on App `ef1606f037a7828a7ba774949e811847c1a1d386`.

<a name="source-doc-connections-enterpret--vendor"></a>

#### Vendor

- App key: `enterpret`
- App name: Enterpret
- Owner: unassigned. No Paperclip maintainer currently owns an Enterpret account.
- Reuse classification: **MCP-direct**
- Reason for classification: Enterpret publishes an official hosted MCP server
  over Streamable HTTP whose authorization server is discoverable from the
  endpoint itself. No REST shim and no vendor-specific wrapper is needed; the
  tools map onto ordinary read grants.
- Security tier: **S3**
- Plugin needed? No. The provider is expressible as metadata plus a transport:
  no plugin tables, workers, webhooks, or dedicated UI.

<a name="source-doc-connections-enterpret--why-a-catalog-entry-at-all"></a>

##### Why a catalog entry at all

An operator can already reach this server with no Paperclip code change, through
**Connect your own MCP server** or **Advanced → Paste a config**
([Generic remote MCP](#source-doc-connections-generic-remote-mcp)). The catalog entry adds only:
official artwork, two labelled methods with the correct client-ownership and
grant-identity shape, a reviewed scope allowlist narrower than the advertised
set, a recorded risk tier, and the provider docs link. Those are real but
incremental. Treat the generic path as the baseline, not as a lesser fallback.

<a name="source-doc-connections-enterpret--transport-and-auth"></a>

#### Transport And Auth

- Transport: `mcp_remote` (Streamable HTTP)
- Endpoint: `https://wisdom-api.enterpret.com/server/mcp`. The bare and
  trailing-slash forms behave identically — `401`, no redirect.
- Auth modes: **API key / organization auth token** (`mcp-api-key`, primary)
  and **OAuth** (`mcp-oauth`). Both methods are selectable on one catalog entry.
- OAuth scopes: requested `mcp:read`. Advertised by the provider: `email`,
  `mcp:read`, `mcp:write`. See [Scope decision](#source-doc-connections-enterpret--scope-decision). Fresh OAuth authorization and refresh checks are pending provider deployment.
- Key scope: the Enterpret auth token is generated per Enterpret organization
  and carries that organization's access. Enterpret does not document a
  restricted or read-only token variant. Public tools remain read-only.
- Credential owner: the auth token is an organization credential
  (`grantKinds: ["organization"]`); OAuth is user-delegated
  (`grantKinds: ["user"]`).
- Secret storage: `company_secrets` refs only. The definition records the header
  placement, never a value.
- Revocation behaviour: **no `revocation_endpoint` is advertised.** See
  [Revocation gap](#source-doc-connections-enterpret--revocation-gap).

<a name="source-doc-connections-enterpret--connection-flow-mandatory"></a>

##### Connection Flow (mandatory)

```mermaid
sequenceDiagram
    participant O as Operator
    participant P as Paperclip instance
    participant R as wisdom-api.enterpret.com
    participant A as oauth.enterpret.com
    O->>P: Connect Enterpret, method mcp-oauth
    P->>R: POST /server/mcp initialize, unauthenticated
    R-->>P: 401 WWW-Authenticate with resource_metadata
    P->>R: GET /server/mcp/.well-known/oauth-protected-resource
    R-->>P: authorization_servers https://oauth.enterpret.com
    P->>A: GET /.well-known/oauth-authorization-server
    A-->>P: authorize, token, register, PKCE S256, auth method none
    P->>A: POST /register, RFC 7591 dynamic client registration
    A-->>P: client_id for this Paperclip instance
    P->>O: Redirect to /authorize with PKCE challenge
    O->>A: Sign in and consent
    A-->>P: Redirect to /api/tools/oauth/callback with code
    P->>A: POST /token, code plus verifier
    A-->>P: Access token and refresh token
    P->>R: POST /server/mcp with the access token
```

- Auth endpoints (exact paths), all read from provider metadata on 2026-09-23:
  - Authorize: `https://oauth.enterpret.com/authorize`
  - Token: `https://oauth.enterpret.com/token`
  - Registration (DCR): `https://oauth.enterpret.com/register`
  - Discovery: `https://wisdom-api.enterpret.com/server/mcp/.well-known/oauth-protected-resource`
    (RFC 9728) → `https://oauth.enterpret.com/.well-known/oauth-authorization-server`
    (RFC 8414). `https://oauth.enterpret.com/.well-known/openid-configuration`
    also resolves.
  - Also advertised: `/introspect`, `/userinfo`. `jwks_uri` points at AWS Cognito
    pool `us-east-2_kLiRrPBis`.
  - Paperclip callback: `/api/tools/oauth/callback`
- Redirect constraints: `https-or-loopback-http` in the definition. An HTTPS
  redirect URI was accepted by DCR and round-tripped through a real consent on
  2026-09-25. Whether Enterpret would also accept a loopback HTTP redirect
  remains **unprobed** — the live run used HTTPS.
- Paperclip ID / Paperclip Connect involvement: **none.** Enterpret is an
  RFC 7591 DCR provider, so registration is instance-local and Cloud and
  self-hosted use the same path. The only per-instance difference is the
  hostname inside the redirect URI.

The definition ships `serverUrl` only. A complete `authorizationEndpoint` +
`tokenEndpoint` pair would be authoritative and would suppress discovery
permanently, including endpoints a previous discovery had persisted. Discovery
resolves cleanly here — the `issuer` in the RFC 8414 document matches the issuer
used to build the URL — so there is nothing to hard-code and nothing to keep
current.

<a name="source-doc-connections-enterpret--scope-decision"></a>

##### Scope decision

Paperclip requests `mcp:read` for the official read-only endpoint. The live
2026-09-25 observation is preserved:

```text
Paperclip authorization request  mcp:read
Enterpret token response         no scope field
Enterpret token introspection    openid email profile mcp:read mcp:write
```

This proves a mismatch between requested and reported scopes. It does **not**
prove the token can invoke write tools or authenticate to the separate beta
Enterpret Agent MCP. No write tool was observed or invoked on this endpoint.
The previous description of this as a verified write-capable connector was
stronger than the evidence and is superseded by the 2026-10-01 product decision.

The account holder relayed Vivek's commitment to fix OAuth behavior. Validate a
fresh authorization and refresh against current provider behavior, record
requested and reported scopes separately, and confirm the tool inventory still
belongs to the official read-only service. Do not widen the scope request or
add the beta write endpoint to this definition.

#14059 independently records whether scopes are provider-asserted or inferred
from the request. That improves Paperclip's reporting; it cannot prove a
provider's actual endpoint or capability boundary.

<a name="source-doc-connections-enterpret--revocation-gap"></a>

##### Revocation gap

The RFC 8414 document advertises no `revocation_endpoint` — re-read 2026-09-25
and still absent. Removing the connection in Paperclip clears local credential
material and gateway access, but there is no documented provider-side instrument
to invalidate an issued OAuth token. The auth-token method is separate: the
dashboard has a Revoke control, but an immediate post-revocation read still
succeeded on 2026-09-30. Whether generating another token invalidates an
earlier one is untested.

An `introspection_endpoint` *is* advertised, and Paperclip calls neither. That
is worth separating: introspection tells you what a token can do, which is how
the scope mismatch above was found, but it cannot take a token away.

Consequence: the OAuth **Revoke and reconnect** scenario cannot reach
`verified` through a provider-side revocation call — confirmed by the live
metadata, not merely predicted. The organization-token Revoke control failed
the immediate denial check. Local removal passed and must be recorded as
exactly that rather than as full provider-side revocation.

**Operator instruction.** Disconnecting Enterpret in Paperclip is only half of
revoking it — and for OAuth the other half is not a procedure this validation
can hand you. The two methods differ, and they must not be described as one:

- **OAuth.** Paperclip cannot revoke the token: no `revocation_endpoint` is
  advertised and Paperclip ships no RFC 7009 client. Whether the Enterpret
  dashboard offers any way to withdraw an authorized MCP client is
  **unverified** — this validation neither found such a control nor confirmed
  one exists, so no step here should be written as if it does. Until Enterpret
  confirms a procedure, plan on the issued token staying valid **until it
  expires**, treat expiry as the only assured end of access, and ask Enterpret
  support for a revocation path rather than assuming the dashboard has one.
- **Auth token.** The dashboard can generate and revoke organization tokens.
  On 2026-09-30 it confirmed "Your token has been revoked," but that same
  token immediately connected again and completed `get_organization_details`
  through an isolated Paperclip instance. Provider-side invalidation therefore
  **failed the immediate check**. Vivek later explained a 24-hour validity
  cache and committed to reducing it; the new delay and deployment are unverified. Do not treat the dashboard confirmation, generating another token,
  or local disconnect as proof of revocation. Confirm the old token is denied.

Any runbook or teardown that treats "disconnect in Paperclip" as provider-side
revocation can leave a live credential at Enterpret. The OAuth grant tested
above also carried `mcp:write`.

<a name="source-doc-connections-enterpret--administrator-setup-mandatory"></a>

#### Administrator Setup (mandatory)

- What the admin must register: **nothing.** Enterpret advertises RFC 7591
  dynamic client registration, so the Paperclip instance registers itself at
  connect time. No client ID, no client secret, no callback URL to pre-register.
- Where to register it: not applicable. For the auth-token method, an Enterpret
  admin generates a token at **Settings → Enterpret MCP → Generate** under
  **Auth Token**. Check the expiry shown for each token in the dashboard; the
  token generated for the 2026-09-30 QA run showed **three months**.
- Instance prerequisites: outbound HTTPS to `wisdom-api.enterpret.com` and
  `oauth.enterpret.com`. A public HTTPS base URL is **not** required — that
  applies to the Client ID Metadata Document tier only, and an instance without
  one falls through to DCR.
- How to verify the connection works: after connecting, the connection health
  and catalog check should list Enterpret's tools. `get_organization_details`
  is the narrowest read and identifies which Enterpret organization the
  credential resolves to — run that first, and confirm it is the organization
  you intended.

<a name="source-doc-connections-enterpret--resource-filters"></a>

#### Resource Filters

- Required filters: none expressible. Enterpret's MCP surface scopes every call
  to the organization behind the credential; the server documents no per-source,
  per-account, or per-workspace request parameter.
- Optional filters: none.
- Write-enabling filters: not applicable — no write action is exposed.
- Filters enforced by: **the credential itself.** The account boundary is the
  only boundary, which is why the organization a credential resolves to has to
  be confirmed at setup rather than assumed.

<a name="source-doc-connections-enterpret--manifest"></a>

#### Manifest

- schemaVersion: 1
- slug: `enterpret`
- name: Enterpret
- description: "Ask questions about your customer feedback and pull verbatim
  quotes with citations."
- categories: `["analytics"]`
- branding and provenance: `/brands/apps/enterpret.png`. The official Enterpret
  app icon, 256×256, retrieved 2026-09-23 from the `apple-touch-icon` linked by
  `https://www.enterpret.com/`, unmodified.
  SHA-256 `aca19ddae5f52a2caa4f3664286a76cd9439316e0fa3c39890f646536aebc522`.
  The provider's nav logo is a 120×24 light-on-dark wordmark, wrong shape for a
  square tile and unusable on a light frame; the app icon is the correct
  official mark and needs no dark variant.
- docsUrl: `https://enterpret.support.site/article/enterpret-mcp-server`
- Methods:

| | `mcp-api-key` (primary) | `mcp-oauth` (OAuth) |
| --- | --- | --- |
| label | Use an auth token | Sign in with Enterpret |
| transport | `mcp_remote` | `mcp_remote` |
| auth | `api_key` | `oauth` |
| ownershipModes | `["customer"]` | `["dcr"]` |
| grantKinds | `["organization"]` | `["user"]` |
| defaults | `serverUrl` | `serverUrl`, `scopesHint: ["mcp:read"]` |
| credentialFields | `authorization`, password, required, secret | — |
| keyPlacement | header `Authorization`, prefix `Bearer ` | — |
| riskTier | S3 | S3 |
| release role | Primary / store-ready | Personal browser sign-in; fresh release QA pending |

  `ownershipModes` omits `customer` on the OAuth method on purpose: Enterpret
  documents no way for a customer to register their own OAuth application, and
  `ownershipModes` must reflect what the provider advertises rather than the
  `method()` helper's `["customer", "dcr"]` default.

- oauthStrategy and connectorProfile: not used. This is not a Paperclip-managed
  OAuth provider.
- capabilityProfile and variants: not needed.
- tenantFields and extensionFields: none. There is no tenant identifier to
  supply — the credential determines the organization.
- credentialSources: none. Not Vercel Connect eligible.
- configRequirements: none.
- guidanceMd, warnings, consoleLinks: see the generated definition at
  `packages/shared/src/app-definitions/enterpret.json`.
- riskTier: S3. Enterpret exposes broad content access — an organization's
  complete customer feedback corpus including verbatim quotes with speaker
  attribution. It is not S4: no payments, external sends, refunds, production
  deployment, deletion, or tenant-wide administration is documented.
- requiredResourceFilters: none, for the reason in
  [Resource Filters](#source-doc-connections-enterpret--resource-filters).
- urlPatterns: `["https://wisdom-api.enterpret.com/*"]`
- setupPrerequisite: not used; the account requirement is carried in method
  warnings.
- redirectConstraints: `https-or-loopback-http` (unprobed).
- availability: omitted; organization-token and DCR OAuth methods are selectable
  on this draft branch. Browse visibility is enabled. Release readiness still
  requires the account-bound QA recorded below; selectable setup does not mean
  the provider's pending fixes have been verified.

<a name="source-doc-connections-enterpret--actions"></a>

#### Actions

**Observed.** An authenticated `tools/list` ran against the live server on
2026-09-25 and returned **8** tools. Two corrections to the previously
documented table:

- `execute_cypher_query` is **absent** from the live server. The legacy alias is
  no longer served, so it cannot be called and does not need a policy.
- Every one of the 8 tools self-reports `readOnlyHint: true` — **including
  `run_graph_query`**. Paperclip trusts provider annotations to derive
  `riskLevel`, so a Cypher-executing tool self-certifies as `read` and lands on
  Allowed by default. That is the provider's claim, not a verified property, and
  it is exactly the case where a provider annotation should not be believed.

**Read the two status columns as the configuration used for the live validation
run.** Shipping defaults now classify `run_graph_query` as **write** (despite
the provider `readOnlyHint`) and put write/destructive actions on **Ask first**
via `recommendedDefaultsForApp` for Enterpret. Other observed tools remain
Allowed reads. The live-run `deny` below was applied by hand and is stronger
than Ask first; operators who want Off can still set that after connect. See
[Governance Defaults](#source-doc-connections-enterpret--governance-defaults).

| Tool | Risk | Status in validation | Filters | Approval in validation | Audit fields | Negative case |
| --- | --- | --- | --- | --- | --- | --- |
| `get_organization_details` | read | active | credential org | allow | actor, run, connection, tool, outcome | ungranted actor is denied before dispatch |
| `get_graph_schema` | read | active | credential org | allow | same | same |
| `get_query_examples` | read | active | credential org | allow | same | same |
| `search_graph_fields` | read | active | credential org | allow | same | same |
| `search_graph_values` | read | active | credential org | allow | same | same |
| `run_graph_query` | **write** (Paperclip override) | **deny — set by hand; ships Ask first** | credential org | deny (set by hand) | same, plus redacted query shape | same |
| `find_user_quote` | read | active | credential org | allow | same, plus quote redaction | same |

Legacy aliases `get_schema` and `search_knowledge_graph` remain served for the
lifetime of an existing session and are dropped when the host refreshes its tool
list. `execute_cypher_query` is no longer served at all.

`run_graph_query` currently retains Paperclip's conservative **write** risk
classification and Ask first default because it accepts general Cypher. This
is a Paperclip policy safeguard, not evidence that Enterpret permits mutations.
Vivek's read-only clarification applies to this official MCP. A scope name or
tool name does not establish write access. A later risk-policy change can cite
Enterpret's server-side read-only contract and safe live query proof.

Denial was verified on the live connection: a granted agent calling
`run_graph_query` through the gateway got **HTTP 403 `deny_default`**, and the
tool was absent from that agent's own `tools/list`.

Evidence plan: `find_user_quote` returns verbatim customer text with speaker
attribution, and `run_graph_query` can return feedback records. Do not put
those results in screenshots, exported evidence, or PR text. Paperclip currently
retains provider responses close to verbatim in its invocation log, so a quote
tool call can persist feedback there. Limit access and retention accordingly;
the token-path QA uses only `get_organization_details` and records tool name,
decision, and outcome without copying the payload.

<a name="source-doc-connections-enterpret--wizard-path"></a>

#### Wizard Path

- User path (auth token, primary): gallery card → paste the token from
  **Settings → Enterpret MCP** → access defaults.
- User path (OAuth): gallery card → **Sign in with Enterpret** → browser
  authorization using instance-local DCR → access defaults.
- Configuration steps: none beyond credentials. There is no tenant field to
  fill.
- Error states: expired auth token (check the dashboard expiry); an account with no
  access to the organization's feedback. A scope *rejection* turned out not to
  be one of them — Enterpret accepts the `mcp:read` request and reports broader scopes
  (see [Scope decision](#source-doc-connections-enterpret--scope-decision)), so the flow completes and the failure
  is silent rather than visible in the wizard.
- Also observed on the live run, and not an Enterpret problem: a headless agent
  hits HTTP 409 `user_authorization_required` on this connection's `per_user`
  credential policy until the user grant is delegated to that agent.
- Redacted metadata shown: endpoint origin and path, method key, resolved
  Enterpret organization from `get_organization_details`, tool names and count.
  Never the token, the authorization code, or feedback content.

<a name="source-doc-connections-enterpret--governance-defaults"></a>

#### Governance Defaults

- Default profile: Enterpret-specific `recommendedDefaultsForApp` — read
  actions Allowed; write and destructive actions (including `run_graph_query`)
  start as **Ask first**.
- Profile bindings: standard.
- Policies: `classifyRisk(..., "enterpret")` forces `run_graph_query` to
  **write** even when the provider advertises `readOnlyHint: true`. Combined
  with Ask-first defaults, new connections no longer ship that Cypher tool as
  Allowed. Operators who want **Off** can still set that after connect.
- **Narrowing an install is not a containment control.** The gallery connect
  flow creates both a company install and a company-level binding of the
  `app:<connectionId>` profile. Restricting the install to named agents rewrites
  the install and adds an agent binding but leaves the company binding in place,
  which keeps authorizing every agent in the company. Installs gate runtime
  materialization; the *profile binding* is what authorizes. Containment becomes
  real only when the company binding is also removed. Verified on the live
  connection: both agents still resolved 7 allowed tools after the install was
  narrowed, and the ungranted control agent dropped to 0 of 8 only after the
  company binding was unbound.
- Quarantine rules: `quarantineNewEntries` is connection-level runtime setup,
  not an `AppDefinition` field. Paperclip enables it for Enterpret connections.
  Enterpret's catalog demonstrably drifts — it renamed three tools and kept the
  old names as session-scoped aliases, and `execute_cypher_query` has since
  disappeared entirely — so newly advertised tools are held for review on a
  subsequent catalog refresh, including after token replacement. The earlier
  live run found the old default was
  `false`; the new default still needs live refresh validation.
- Rate limits: none set.

<a name="source-doc-connections-enterpret--validation-hook"></a>

#### Validation Hook

<a name="source-doc-connections-enterpret--organization-auth-token-qa-2026-09-30"></a>

##### Organization auth-token QA (2026-09-30)

This was a separate **self-hosted, same-machine** run on an isolated worktree,
database, and Paperclip instance at App commit
`dbe63eaae16fdb2f5386b324067e482f84f7fc7a`. The account holder generated
one QA-only organization token in Enterpret's MCP settings. Its dashboard
showed **Expires in 3 months**, so setup copy must not promise six months.
The token value, feedback content, and full provider responses are excluded
from this record.

| Check | Observed result |
| --- | --- |
| Connect and discover | `mcp-api-key` connected as an organization grant; health was `ok`; authenticated catalog refresh found 8 tools. |
| Safe allowed read | `get_organization_details` returned success for the intended Enterpret organization. The same bounded read succeeded again after reconnect. No quote or graph-query tool was invoked. |
| Agent policy preview | The selected test agent's access summary changed the read action to `off` and back to `allowed` when its profile was toggled. The Test panel showed “No call will be made” while Off. |
| Refresh and reconnect | Catalog refresh retained 8 actions. Reconnecting with the same valid token preserved the connection and catalog quarantine setting. An intentionally invalid replacement failed, then reconnecting with the valid token restored `active`/`ok`. This is **not** evidence that an expired token was renewed or that rotating a token revokes its predecessor. |
| Activity | The safe call produced an explicit-grant decision and completed-call event. Connection activity remained queryable. |
| Local disable and removal | Disabling the QA connection exposed zero actions in the agent access summary. Archiving it cleared the local secret, grant, install, and catalog entries. |
| Provider-side revocation | After the Enterpret dashboard said the QA token was revoked, the same token immediately connected again and completed the same bounded organization read. Immediate provider-side invalidation **failed**. Vivek later explained invalidated tokens remain cached for 24 hours and committed to reducing the window. The new delay and deployment are unverified. Both QA connections were removed. |
| Actual agent execution | Not exercised on this token path. An earlier OAuth QA run proved agent-session denies through the real gateway, but it does not substitute for a token-path agent process. |

The board's `POST /tool-connections/:id/test-calls` is **not** an agent-policy
denial probe. With the agent's action Off, that endpoint still returned
`allowed` and invoked the safe provider read because it evaluates the board
user's policy. The agent access summary and Test panel correctly showed Off.
This mismatch is a shared Test endpoint issue, already noted in the OAuth QA
below; do not cite the test call as proof of an agent deny. The QA profile was
restored to Allowed. No customer-feedback content was requested.

This run did not exercise a real agent process, a self-hosted VPS, or Cloud.
Those remain separate verification steps before claiming those deployment
shapes.

<a name="source-doc-connections-enterpret--earlier-oauth-qa-2026-09-25"></a>

##### Earlier OAuth QA (2026-09-25)

- Environment: an **isolated, issue-owned Paperclip runtime** on the maintainer
  host — its own `PAPERCLIP_HOME`, its own embedded Postgres, its own ports,
  reachable tailnet-only over HTTPS. It shared nothing with any other instance:
  no database, no credentials, no ports, no worktree. Torn down after the run.
- Deployment shape: **self-hosted, same machine.** Self-hosted VPS and Cloud
  remain untested, and nothing below is inferred for them.
- Method keys exercised: `mcp-oauth`. `mcp-api-key` remains untested.
- Date and tested commit: 2026-09-25, App
  `ef1606f037a7828a7ba774949e811847c1a1d386`
- Account: a named Enterpret account holder signed in personally through the
  isolated UI and consented. Paperclip never saw a password, an OTP or an
  authorization code, and no token value appears in any artifact.
- Client registration: dynamic. `registrationSource: "dcr"`, a **public** client
  (`token_endpoint_auth_method: none`, so there is no client secret). Nothing
  was pre-registered by hand.
- Provider metadata: re-read on the day of the test and unchanged from the
  2026-09-23 reading, field for field.

Unauthenticated reproduction — these need no account and are safe to re-run:

```sh
curl -s -i -X POST https://wisdom-api.enterpret.com/server/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"probe","version":"0"}}}'
curl -s https://wisdom-api.enterpret.com/server/mcp/.well-known/oauth-protected-resource
curl -s https://oauth.enterpret.com/.well-known/oauth-authorization-server
```

Reproducing the scope finding needs a live token. The shape of the check, with
the token withheld:

```sh
# RFC 7662. `scope` here is the scope OF THIS TOKEN, which is the only place
# the scope mismatch is visible: the token is opaque and the token response omitted
# `scope` entirely.
curl -s https://oauth.enterpret.com/introspect \
  -d "token=$ACCESS_TOKEN" -d "client_id=$DCR_CLIENT_ID"
# -> {"active": true, "scope": "openid email profile mcp:read mcp:write", ...}

# Negative control, same client_id, bogus token. Proves the scope is bound to
# the token rather than echoed back from the client registration.
curl -s https://oauth.enterpret.com/introspect \
  -d "token=not-a-real-token" -d "client_id=$DCR_CLIENT_ID"
# -> {"active": false, "rejection_reason": "invalid_token"}   (no `scope` field)
```

**Method note for the next connector.** Do not use
`POST /tool-connections/:id/test-calls` to show that an ungranted agent is
denied. It accepts an `agentId` and returns a `decision`, so it reads like an
agent-authorization probe, but it evaluates policy as the **board user**, which
is full-control by design. During this run it returned `decision: "allowed"` and
executed a real provider call for an agent that was denied on all 8 tools. Every
denial row below was instead produced through the real agent path: mint an agent
API key, open a gateway session, and call with the session token.

<a name="source-doc-connections-enterpret--nine-production-validation-scenarios"></a>

##### Nine production-validation scenarios

Per deployment, self-hosted first. Cloud has no evidence of any kind and is
never inferred from a self-hosted result.

| Scenario | Self-hosted, same machine | Self-hosted, server/VPS | Cloud |
| --- | --- | --- | --- |
| Setup and consent | **pass** — account holder signed in; connection reached `active`, health `ok` | not run | not run — no Cloud instance |
| Authentication | **pass** — DCR public client registered against the live provider; token exchange succeeded | not run | not run |
| Catalog and configuration | **pass** — authenticated `tools/list` returned 8 tools; `execute_cypher_query` absent | not run | not run |
| Allowed execution | **pass** — `get_organization_details` resolved to the intended organization; one further bounded metadata read also succeeded | not run | not run |
| Denied execution | **pass** — ungranted agent got HTTP 403 `deny_default` and saw 0 tools; `run_graph_query` stayed 403 for the *granted* agent | not run | not run |
| Runtime delivery | **not proven** — gateway and policy were exercised by a real agent-authenticated session, but no agent process ever ran; see below | not run | not run |
| Refresh and recovery | **not run** — refresh deliberately not exercised once the scope mismatch was found | not run | not run |
| Revoke and reconnect | **cannot pass** — no `revocation_endpoint` exists to call. Local disable verified: the connection was disabled and the gateway decision flips to deny | cannot pass — structural, not deployment-dependent | cannot pass |
| Activity and secret handling | **pass** — invocations audited with correct decisions and actor attribution; tokens AES-256-GCM at rest with no plaintext in secret storage; API returns `secretId` references only | not run | not run |
| **Granted scope (OAuth)** | **scope mismatch observed** — reported scopes differed from the request; write capability was not established; fresh OAuth QA pending | fails identically for OAuth — provider-side | fails identically for OAuth |

Self-hosted VPS and Cloud are `not run`, not "probably fine". Nothing in the
same-machine column is carried across, and nothing here is carried over from the
PAP-18519 loopback mirror either.

**Why runtime delivery is `not proven`, precisely.** Every allowed and denied
result above was produced through the real gateway path — an agent-minted
session, `actor_type: agent` on the invocation row, decided by the real policy
service. What did **not** happen is an agent *process*. Minting that session
requires a `heartbeat_runs` row, and the two rows used here were inserted by
hand for that precondition alone. Both show `started_at` NULL, no pid, no
transcript and no run events other than the reaper's, and the instance later
marked them `failed` / `process_lost` — which is the reaper correctly noticing
there was never a process behind them, not a product defect. So this connector
is proven to work under Paperclip's *authorization and transport* layer, and is
untested under an actual agent runtime driving it through a heartbeat. Scenario
6 needs a genuine woken agent run before it can be called a pass.

Three further findings from the run, recorded because they change how an
operator should read this connector rather than what it does:

- **`per_user` credential policy blocks unattended agents.** A headless run has
  no acting user, so a `kind: user` grant yields HTTP 409
  `user_authorization_required`. The minimal fix is a delegation of that one
  grant to that one agent — narrower than promoting to an organization grant,
  and it widens nothing at the provider. The delegation path additionally
  requires the run's `invocationSource` to be `automation` or `timer`; an
  `on_demand` run stays 409. Note `credentialPolicy: per_user` is a runtime
  default here, not something this definition pins.
- **Tool results are persisted close to verbatim.** `result_summary` on an
  invocation stores the provider response body with an empty `redactedFields`.
  It stays in the instance database, but for Enterpret that means a
  `find_user_quote` result would write customer feedback text into the run log.
  `find_user_quote` was deliberately **not** called during validation.

<a name="source-doc-connections-enterpret--deployment-support-matrix"></a>

##### Deployment support matrix

Labels as defined in the connector skills' shared matrix.

| Capability | Self-hosted, same machine | Self-hosted, server/VPS | Cloud |
| --- | --- | --- | --- |
| Definition generates, validates and typechecks | `verified` | `verified` | `verified` — the checks are deployment-independent |
| Official branding passes the artwork checks | `verified` | `verified` | `verified` |
| Provider metadata discovery resolves (RFC 9728 → 8414) | `verified` against the provider, from this runtime | `verified` — same request, no deployment dependency | `untested` |
| Paperclip's discovery ladder resolves this shape | `verified` against the live provider | `untested` | `untested` |
| DCR client registration | `verified` — public client registered at connect time, nothing pre-registered | `untested` | `untested` |
| OAuth consent and token exchange | `verified` | `untested` | `untested` |
| Auth-token (header) connection | `verified` — connected, discovered 8 tools, and completed a safe read on 2026-09-30 | `untested` | `untested` |
| Authenticated `tools/list` | `verified` — 8 tools on OAuth and the organization-token path | `untested` | `untested` |
| Agent execution through the gateway | `verified` on OAuth — allowed and denied paths through an agent-authenticated session; token path used the board Test panel only | `untested` | `untested` |
| Execution driven by an actual agent runtime | `untested` — the sessions above were minted against hand-inserted run rows; no agent process ran | `untested` | `untested` |
| Granted scope matches the requested scope (OAuth) | `scope mismatch observed` — fresh OAuth QA pending; scope names do not establish write capability | `failed` for OAuth — provider-side | `failed` for OAuth — provider-side |
| Provider-side revocation | OAuth has no advertised `revocation_endpoint`; the organization token's dashboard Revoke control failed an immediate denial check on 2026-09-30 | `untested` | `untested` |
| Store visibility (token path) | `ready` — organization auth token is primary; both auth methods target the official read-only MCP | `ready` — same definition | `ready` — same definition |

<a name="source-doc-connections-enterpret--what-must-happen-before-this-is-store-visible"></a>

##### What must happen before this is store-visible

**Organization auth token path (primary) — release criteria**

Steps 1–3 below are **done** as of 2026-09-25 and are kept for the record. The
mechanical store-visibility flip for the token path is also done on this branch
(clear `availability`, remove `"enterpret"` from `APP_STORE_HIDDEN_SLUGS`, set
`catalogVisible: true`). Remaining follow-ups improve confidence; they are
**not** blocked on Enterpret fixing OAuth scopes.

1. ~~An authorized Enterpret organization credential, held by a named owner.~~
   **Done** — a named account holder signed in personally (OAuth path).
2. ~~An authenticated `tools/list`, to replace the documented tool table with an
   observed one and to classify `run_graph_query`.~~ **Done** — 8 tools
   observed. `run_graph_query` is still not classifiable: its only annotation is
   the provider's own `readOnlyHint: true`, which the live evidence gives no
   reason to trust. Enterpret states public tools are read-only today; treat
   that as product guidance, not a substitute for a Paperclip deny policy.
3. ~~Authorization to attempt DCR against `oauth.enterpret.com`.~~ **Done** —
   DCR succeeded; a public client, no pre-registration needed.
4. ~~Catalog visibility for the token path.~~ **Done on this branch** —
   `availability` cleared, `"enterpret"` removed from `APP_STORE_HIDDEN_SLUGS`,
   `catalogVisible: true`, tests and Storybook updated so organization auth
   token is primary. OAuth is now selectable for the official read-only MCP.
5. **Partly done 2026-09-30:** `mcp-api-key` connected on an isolated
   self-hosted instance; authenticated catalog, bounded allowed read, refresh,
   failed replacement and valid reconnect, local disable, removal, and activity
   passed. Token-path agent-session deny remains untested. The board Test
   panel's Off preview is not a substitute for that check.
6. **Partly done:** reconnect with the same valid token and recovery from an
   invalid replacement passed. Recovery from actual expiry and server/VPS
   deployment remain untested. The dashboard's revocation confirmation failed
   the immediate invalidation check; old-token invalidation after rotation was
   not tested.

**Both auth methods — release validation and provider follow-up**

OAuth is supported for the official read-only MCP. Before calling the new
revision release-ready:

- Test a fresh OAuth authorization and refresh against the current provider.
  Record requested and reported scopes without
  treating scope names as proof of access to the beta Agent MCP.
- Exercise a safe allowed read and a denied call through a real agent session;
  the board Test endpoint does not prove agent authorization.
- Document the current revocation behavior: invalidated tokens can remain
  active in Enterpret’s cache for up to 24 hours. Local disconnect removes
  Paperclip’s stored credential and access, but does not immediately invalidate
  copies elsewhere. The account holder accepted shipping with this known limit.
- After deployment, follow up on Enterpret’s OAuth fix and reduced revocation
  window. Confirm the new maximum delay and retest after the provider deploys
  those fixes. These provider changes are fast follows, not release gates.
- Keep Enterpret Agent's beta write MCP outside this PR. Adding it later needs
  separate endpoint, credential-boundary, action-risk, and write QA review.

The connector can ship with current provider behavior once Paperclip’s
functional QA, CI, and review pass. Keep the PR draft until those checks pass;
do not block release on the provider’s fast-follow fixes.

---

<a name="source-doc-connections-fireflies"></a>

## Fireflies

来源 `doc/connections/FIREFLIES.md`

<a name="source-doc-connections-fireflies--fireflies"></a>

### Fireflies

Verified against official documentation and public protocol metadata on 2026-09-23.

<a name="source-doc-connections-fireflies--connect-meeting-data"></a>

#### Connect meeting data

In **Apps → Fireflies**, choose who can use the connection, then sign in with
Fireflies. Alternatively, open Fireflies **Settings → Developer Settings**, copy
your API key, and use **Use an API key**. Credentials are stored in Paperclip's
vault and tools use the ordinary connection grants, policy, and audit path.

Setup is **Access → Connect**. Successful authentication and catalog discovery
complete setup; manage action permissions and test tools on the connection's
Permissions screen. Available data follows the connected Fireflies account's
permissions. Writes follow Paperclip's normal defaults and any restrictions you
configure. Reconnect and catalog refresh preserve **Off** and **Ask first**
selections; newly discovered actions keep the normal connection defaults.

Stable meeting tools include `fireflies_get_transcripts`,
`fireflies_get_transcript`, and `fireflies_get_summary`. The last returns summary
and action-item data; transcript retrieval is separate. Experimental
`fireflies_search` and `fireflies_fetch` are not required. Sharing, moving,
renaming meetings, revoking access, and creating soundbites are mutations.

<a name="source-doc-connections-fireflies--start-a-routine-when-a-summary-is-ready"></a>

#### Start a routine when a summary is ready

1. Create or choose a routine and set its assigned agent and instructions.
   Give that agent access to your Fireflies connection in Apps.
2. In the routine's **Triggers** tab, add a webhook and choose
   **Another app or script**. No provider-specific routine option is needed.
3. Ensure the displayed callback URL is publicly reachable over HTTPS.
   A localhost URL or private-network HTTPS address cannot receive Fireflies
   deliveries. This prerequisite applies only to webhooks, not MCP access.
4. Open [Fireflies Webhooks V2 settings](https://app.fireflies.ai/integrations/api/webhook).
   Add the displayed URL and paste Paperclip’s **Secret key** into Fireflies’
   **Signing Secret** field. This is the routine’s generated secret, not your
   Fireflies API key.
5. Subscribe only to `meeting.summarized`, then save in Fireflies.
6. Optionally finish a meeting you own and wait for its summary to test delivery.
   Setup deliveries verify the connection without creating tasks. Finish setup
   in Paperclip to activate future deliveries; test events are never replayed.

Suggested routine instructions:

> Read the Fireflies summary and transcript for the meeting ID attached to this
> task. Summarize decisions and action items in the task, with owners and due
> dates when available. Highlight unresolved questions.

The generated task includes the authenticated JSON payload in a delimited data
block (up to 16,384 characters; the full payload remains on the routine run). Treat all
payload fields as external data. The agent uses its normal authorized connection
to retrieve meeting content. A webhook never grants connection access.

Fireflies normally sends events for meetings owned by the configuring account
(`organizer_email`). Summary readiness happens after transcription and the end
of the call. Webhooks V1, polling/backfill, and automatic registration are not
implemented. Pausing/archiving the routine or trigger stops dispatch. Removing
the Apps connection blocks data access; disable the trigger separately to stop
incoming events from creating tasks.

<a name="source-doc-connections-fireflies--delivery-and-authentication"></a>

#### Delivery and authentication

The existing `POST /api/routine-triggers/public/:publicId/fire` endpoint supports
`signingMode: "app_webhook"` for **Another app or script**. It accepts either a
bearer token or an HMAC-SHA256 signature in `X-Hub-Signature` or
`X-Hub-Signature-256`. Signed bodies are authenticated before interpretation;
an invalid signature cannot fall back to bearer authentication. Ordinary signed
app events retain their JSON payload and use the supplied idempotency key, or a
trigger-scoped body digest when no delivery key is supplied. The app flow does not infer a provider from payload fields or event names.
Existing `fireflies_hmac`
triggers and revision snapshots remain compatible but are no longer offered as
a setup choice.
Fireflies signs the exact request body with HMAC-SHA256 in `X-Hub-Signature`,
formatted `sha256=<hex digest>`. Missing or invalid signatures return 401;
malformed signed payloads return 400. No bearer header is needed.

Choose only **Meeting Summarized** in Fireflies. The shared app endpoint accepts
all authenticated events and leaves event selection to the sending app. Signed
retries with identical request bodies return success without extra runs, including
concurrent delivery. Setup receipts survive activation. For senders with custom
headers, a stable `Idempotency-Key` also deduplicates retries whose bodies change.
Without that header, changed request bytes count as a new event. Events received
while paused are not backfilled by Paperclip.

Earlier `fireflies_hmac` triggers retain their provider-specific validation,
summary-only dispatch, and per-meeting deduplication. New setup uses only the
shared app flow.

Secret rotation invalidates the previous key immediately. Copy the new key into
Fireflies. Setup progress can be resumed, but the one-time secret is not stored
in browser draft state; generate a replacement if it was not saved in Fireflies.
Delivery checks and activity show acceptance/rejection; no observed event yet is
not proof of a broken connection.

On Cloud deployments, the front door must forward the public routine webhook
path without requiring a browser session. The application still verifies the
trigger secret. A `tenant_session_required` response means the request was
blocked by the Cloud gateway before webhook authentication. Updating the tenant
application alone does not change that gateway policy.

<a name="source-doc-connections-fireflies--provider-evidence-and-artwork"></a>

#### Provider evidence and artwork

- [MCP configuration](https://docs.fireflies.ai/getting-started/mcp-configuration):
  endpoint `https://api.fireflies.ai/mcp`, OAuth and bearer API keys.
- Live unauthenticated GET: 401 with resource metadata at
  `https://api.fireflies.ai/.well-known/oauth-protected-resource/mcp`.
- Authorization metadata at
  `https://api.fireflies.ai/.well-known/oauth-authorization-server` advertises
  issuer `https://api.fireflies.ai/`, `/authorize`, `/token`, `/register`, and
  `/revoke`; PKCE `S256`; authorization-code and refresh-token grants; token
  authentication `client_secret_post` and `none`; scopes `email` and `profile`.
  Public metadata inspection does not register an OAuth client.
- [MCP tools](https://docs.fireflies.ai/mcp-tools/overview) documents stable
  meeting reads and mutations; experimental search/fetch availability varies.
- [Webhooks V2](https://docs.fireflies.ai/graphql-api/webhooks-v2) documents
  signatures, payloads, ownership limits, and the requirement to respond within
  10 seconds. Paperclip uses normal routine dispatch and does not wait for agent
  execution or fetch meeting content during webhook handling.
- Official SVG: `https://fireflies.ai/api/logos/file/fireflies.svg`, linked from
  Fireflies' product site. Bundled unchanged as `ui/public/brands/apps/fireflies.svg`;
  native gradients preserved and validated with the shared SVG safety checker.
  The same colored mark is used on both theme frames.

<a name="source-doc-connections-fireflies--validation-boundary"></a>

#### Validation boundary

Automated tests cover catalog contracts, OAuth/API-key fixtures, signature and
payload validation, event filtering, deduplication, setup activation, rotation,
company isolation, and setup UI. Account authorization and a real Fireflies
delivery require a Fireflies account and publicly reachable callback. Mocked
fixtures are not evidence of a successful live account connection.

Validation on 2026-09-23:

- Eight focused suites: 537 tests passed, including actual gateway reads through
  OAuth/API-key fixtures and permission preservation on reconnect.
- Shared refresh regression coverage: another 104 tests passed across gateway,
  connection removal, Railway, and email integration callers.
- Repository-wide Vitest coverage completed through the stable runner's server,
  workspace, and both serialized groups (148 route suites). The initial full
  invocation stopped on two reconnect fixture failures; those were fixed and
  the complete connection suites and shared refresh callers rerun successfully.
- `pnpm -r typecheck`, `pnpm build`, token gates, and branding validation passed.
- Existing MCP browser suite: eight passed, two provider-dependent cases skipped.
- Isolated app HTTP proof: signed setup receipt, activation/redelivery, ignored
  transcription event, and two concurrent summary deliveries producing one run.
- Real Apps screens expose the normal Access step followed by browser sign-in
  and API-key choices; no browser errors were observed.
- Production webhook wizard checked in Storybook at desktop and mobile widths,
  including back/resume, verification steps, and light/dark official artwork.
- Embedded-browser live account proof: completed catalog → Access → OAuth
  consent → Permissions with the official provider. Discovered 20 actions
  (14 reads, 6 writes), and ran `fireflies_get_transcripts`,
  `fireflies_get_transcript`, and `fireflies_get_summary` successfully as the
  selected preview agent. The summary included overview and action items.
  Turning the summary action Off blocked its test; refreshing actions preserved
  that restriction. Restored the previously authorized read after testing.
- Published webhook contract proof: `server/src/__tests__/fixtures/fireflies-webhooks-v2.json`
  preserves the official V2 examples for all three events, including short and
  long meeting IDs, numeric millisecond timestamps, and an optional string
  client reference. Fixed HMAC test vectors were generated independently with
  Python over the documented UTF-8 bodies. Tests accept those exact bytes and
  reject whitespace-only alterations. This is provider-derived contract evidence,
  not a captured live delivery.
- Real provider webhook delivery is still pending a publicly reachable callback.
  Fireflies’ live V2 settings offer a **Meeting Summarized** subscription and a
  **Test Webhook** step. No production meeting completion has been tested.

<a name="source-doc-connections-fireflies--ui-review-in-storybook"></a>

#### UI review in Storybook

Open **PR reviews → Fireflies and app webhooks** (`fireflies-pr.stories.tsx`).
The 27 stories use production components and simulated data; they do not authorize
accounts or send provider requests.

| Changed surface | Story coverage |
| --- | --- |
| Catalog definition and branded artwork | Fireflies catalog; artwork in dark/light themes; Access, OAuth, API-key, and retry screens |
| Preserved action restrictions | Permissions with Allowed, Ask first, and Off examples |
| `RoutineWebhookDialog.tsx` | Choosing the sender, the one-time key with agent instructions, waiting/received/rejected test states, HTTPS warning, hidden key and Replace key, existing bearer and signed webhooks, mobile and light theme |
| Routine page and Edit dialog | Saved app webhook, replaced key, rejected delivery, adding a webhook from the Edit dialog |

```sh
pnpm storybook
pnpm build-storybook
pnpm exec playwright test --config tests/storybook-visual/fireflies-pr.config.ts
```

The browser check loads every review story, runs its interaction assertions, and
checks the mobile setup footer and horizontal overflow. The existing webhook
stories also retain coverage of the shared flow outside this PR review group.

---

<a name="source-doc-connections-gauge"></a>

## Gauge

来源 `doc/connections/GAUGE.md`

<a name="source-doc-connections-gauge--gauge"></a>

### Gauge

Updated: 2026-10-08. Status: catalog definition reviewed against official
documentation and live provider metadata; live account qualification
outstanding.

Gauge (`withgauge.com`) measures how AI answer engines mention and cite a
brand, combines that with SEO, analytics and ads data, and runs a content
pipeline that can publish to a connected CMS. It appears in Apps and uses
Paperclip's shared remote-MCP connection, vault, catalog, grants, policies,
gateway, and audit trail. It is a resource connection, not Paperclip sign-in.
No plugin, database migration, or provider-specific runtime code is required.

Paperclip connects to Gauge's hosted MCP server at
`https://app.withgauge.com/mcp` (Streamable HTTP) with two methods:

- `mcp-oauth`: browser sign-in through Gauge's dynamic client registration.
  The user chooses one Gauge organization on the consent screen.
- `mcp-api-key`: an organization API key stored as a Paperclip secret and
  sent as an `Authorization: Bearer <key>` header.

This curated connection is the polished route: it provides branding, method
guidance, and a publish warning. The same URL can also be connected from
**Connect your own MCP server**. See
[Connecting any remote MCP server](#source-doc-connections-generic-remote-mcp).

<a name="source-doc-connections-gauge--service-involvement"></a>

#### Service involvement

Gauge hosts the MCP resource and the authorization server. Paperclip stores
the OAuth tokens or the key as secret references, discovers tools with
`tools/list`, and sends the credential on every governed call. No
Paperclip-operated vendor relay is involved; cloud and self-hosted instances
use the same path.

<a name="source-doc-connections-gauge--endpoints"></a>

#### Endpoints

| Purpose | URL |
| --- | --- |
| MCP resource | `https://app.withgauge.com/mcp` |
| Protected-resource metadata | `https://app.withgauge.com/.well-known/oauth-protected-resource` |
| Authorization-server metadata | `https://app.withgauge.com/.well-known/oauth-authorization-server` |
| Authorize | `https://app.withgauge.com/mcp/oauth/authorize` |
| Token | `https://app.withgauge.com/mcp/oauth/token` |
| Dynamic client registration | `https://app.withgauge.com/mcp/oauth/register` |

The authorization server supports `authorization_code` and `refresh_token`,
PKCE `S256`, and public clients (`token_endpoint_auth_method: none`). It
advertises the scopes `mcp`, `openid`, `profile`, `email` and
`organizations`, and rejects unknown scopes with HTTP 400.

<a name="source-doc-connections-gauge--scopes"></a>

#### Scopes

Paperclip requests only `mcp`, the scope that grants MCP access. The identity
scopes are not needed: Gauge selects the organization on its consent screen,
not through a scope. This is recorded as an explicit review in
[`tool-method-permission-reviews.json`](tool-method-permission-reviews.json).

<a name="source-doc-connections-gauge--administrator-setup"></a>

#### Administrator setup

Browser sign-in:

1. In Paperclip, open **Apps → Browse → Gauge** and click
   **Continue to sign in**.
2. Sign in to Gauge, choose the organization, and approve access.

API key:

1. In Gauge, open **Settings → Integrations → API Keys** and click
   **Generate API Key**. Use a separate key for Paperclip so it can be deleted
   independently.
2. In Paperclip, open **Apps → Browse → Gauge**, open **Advanced**, choose
   **Use an API key**, paste the key, and click **Connect**.

After either method, set publish actions to **Ask first** or **Off** on the
connection's **Permissions** screen if agents run unattended.

To disconnect, remove the connection in Paperclip. For an API key, also
delete the key in Gauge under **Settings → Integrations → API Keys**, which
revokes every connection that uses it.

<a name="source-doc-connections-gauge--capabilities-and-policy"></a>

#### Capabilities and policy

Gauge documents about 25 tools in these groups:

- AI visibility and citations: mentions, citations, answers, visibility and
  performance trends, and the sources and pages behind them.
- Topics and prompts: browse tracked prompts and answers; create, generate,
  move and tag prompts; bulk keyword updates, which replace each prompt's
  full keyword list.
- SEO and keyword reporting: organic rankings, volume, difficulty, and the
  keywords a domain or page ranks for.
- GA4, Search Console and PostHog reports, where those integrations are
  connected in Gauge.
- Google Ads and OpenAI Ads reporting.
- Content pipeline: brief, research, outline, write, review, images, and
  publish to a connected CMS as a draft, to staging, or live.
- Memory files and saved skills: list, read, create and edit.
- Action Center: list, create, assign, set due dates and update status.
- Ask Gauge: natural-language questions answered from the organization's
  data.

Tool names were not captured during this review because it needed a signed-in
account. The generic `classifyRisk` rules apply: `publish`, `create`,
`update`, `set` and similar verbs are writes, and `delete` or `remove` is
destructive. Bulk keyword replacement and live CMS publishing are the
highest-impact actions. The method warnings and the API-key helper tell
operators to put publish actions behind Ask first. If live discovery shows
mutations with read-like names, add a reviewed `gauge` rule to
`classifyRisk`, as Superagent has.

<a name="source-doc-connections-gauge--transport-and-auth"></a>

#### Transport and auth

- Transport: `mcp_remote`, Streamable HTTP (SSE is also documented).
- OAuth: DCR, public client, PKCE, scope `mcp`. Connects as the approving
  user, limited to the chosen organization.
- API key: `Authorization: Bearer <key>`. Keys are bound to one
  organization, are not scoped, and carry no user identity. Requests are
  attributed to the organization. Paperclip cannot narrow an issued key.

<a name="source-doc-connections-gauge--resource-filters"></a>

#### Resource filters

None. Gauge documents no query or header options that narrow the hosted
server. Each connection is already limited to one organization; narrow further
with per-action policies.

<a name="source-doc-connections-gauge--manifest"></a>

#### Manifest

| Field | Value |
| --- | --- |
| Slug | `gauge` |
| Category | `analytics` |
| Methods | `mcp-oauth` (`dcr`, S3, scope `mcp`); `mcp-api-key` (`customer`, S3) |
| Server URL | `https://app.withgauge.com/mcp` |
| Credential | `authorization`, password, required |
| Key placement | header `Authorization`, prefix `Bearer ` |
| Console links | docs `https://docs.withgauge.com/help/mcp` |

The definition is generated from the `gauge` row in
`packages/shared/src/self-serve-mcp-research.json` and the `gauge` branch of
`specialMethodsFor` in `scripts/ingest-app-definitions.mjs`.

<a name="source-doc-connections-gauge--wizard-path"></a>

#### Wizard path

`/apps/connect?source=gauge` defaults to **Sign in with Gauge**. Both methods
share one `write` capability profile, so there is no capability picker, but
the access step shows its description, including the publish warning, before
sign-in. Under
**Advanced**, **Use an API key** shows the key field; **Connect** stays
disabled until a key is entered. A successful sign-in or key check and tool
discovery lead to the connection's Permissions screen.

<a name="source-doc-connections-gauge--governance-defaults"></a>

#### Governance defaults

- Default profile and bindings: the standard connection profile; every
  discovered action starts Allowed under the current product default.
- Policies: operators narrow publish and bulk-edit tools to Ask first or Off
  on the Permissions screen.
- Risk: the generic `classifyRisk` rules.
- Quarantine rules: the shared defaults; no Gauge-specific exceptions.

<a name="source-doc-connections-gauge--brand-provenance"></a>

#### Brand provenance

Gauge's site ships only a 32×32 favicon, below the catalog's 128px minimum.
The same orange "G" gauge mark is the avatar of Gauge's official GitHub
organization (`withgauge`, whose profile links `https://withgauge.com/`),
published as a 460×460 transparent PNG. That file is used unchanged in both
themes.

| File | Source | SHA-256 |
| --- | --- | --- |
| `ui/public/brands/apps/gauge.png` (460×460) | `https://avatars.githubusercontent.com/u/213101673?v=4&s=512` | `bf1f63a5d30b7f6af1064b74f5f66bf5ea6454d6036a068bf8b0c926fa3f37a6` |

<a name="source-doc-connections-gauge--validation-hook"></a>

#### Validation hook

- Environment: definition review on 2026-10-08 against `origin/master`; no
  Gauge account was used.
- Metadata probe: an unauthenticated `initialize` on `/mcp` returned HTTP 401
  with `resource_metadata`; both `.well-known` documents returned the
  endpoints and scopes above; dynamic client registration succeeded for a
  loopback redirect; the authorize endpoint accepted `scope=mcp` (redirect to
  Gauge sign-in) and rejected an unknown scope with HTTP 400.
- Deterministic tests: manifest shape, store visibility, artwork, URL
  recognition, reviewed scope, bearer-header placement, and the connect
  form's sign-in default, the publish warning before sign-in, and API-key
  gating.
- Connect evidence, catalog evidence, allowed read, governed write, denied
  case, revoke, audit: not run. Both methods still need the full live
  lifecycle with a Gauge organization before this connection is considered
  qualified.

---

<a name="source-doc-connections-generic-remote-mcp"></a>

## Connecting any remote MCP server

来源 `doc/connections/GENERIC-REMOTE-MCP.md`

<a name="source-doc-connections-generic-remote-mcp--connecting-any-remote-mcp-server"></a>

### Connecting any remote MCP server

Paperclip can connect a standards-compliant remote HTTP MCP server without a
Paperclip code change. A curated `AppDefinition` is a **convenience layer** —
branding, tailored fields, scoped defaults, support copy — not a prerequisite.

This is the documented baseline for connecting anything. Read
[Connection authoring runbook](CONNECTOR-PLAYBOOK.md) when you want to add the branded
convenience layer on top for a vendor Paperclip should promote.

Accepted in the [generic remote MCP plan](/PAP/issues/PAP-17078#document-plan),
implemented in [PAP-17087](/PAP/issues/PAP-17087).

<a name="source-doc-connections-generic-remote-mcp--the-two-routes"></a>

#### The two routes

| Route | Where | Use it when |
| --- | --- | --- |
| Guided URL | **Apps → Connect an app → Connect your own MCP server** | You have the server's address. Paperclip probes it and walks you through whatever it needs. |
| Paste a config | **Advanced → Paste a config** | A README gave you an `mcpServers` snippet, or the server needs headers with names Paperclip could not guess. |

Both routes normalize through the same backend contract, so auth discovery,
secret handling, catalog refresh and review cannot diverge between them.

**Advanced → Run your own** is a separate, higher-trust path for local stdio
commands and is deliberately not covered here.

Don't know the address or the headers? The question-mark control beside
**Paste a config** gives you a request you can hand to an agent: it asks the
agent to consult the vendor's current documentation and reply with one
paste-ready `mcpServers` JSON object using credential *placeholders*, plus notes
on how to obtain each credential. Paste only the JSON block back into Paperclip;
Paperclip reads the header names from it and asks you for the values, which it
stores as Paperclip secrets.

<a name="source-doc-connections-generic-remote-mcp--what-the-guided-url-flow-does"></a>

#### What the guided URL flow does

After you paste an address and press **Check link**, Paperclip probes the
endpoint and branches:

| Endpoint says | You get |
| --- | --- |
| Nothing needed | Discovered actions, straight to review. |
| Needs authorization, and publishes discoverable OAuth metadata | **Sign in to continue** — a browser sign-in at the provider. |
| Needs authorization, but no discoverable sign-in | A prompt to add the key or headers its docs list, with the sign-in options open below it. |
| Needs a client you registered yourself | A prompt for a client ID and secret. The draft connection is kept — you don't start over. |
| Not a valid address / private network / unreachable | The specific problem and which field to change. |

An unknown server is labelled **Unverified server** with its host shown, at every
step through review, access and install. Reads are enabled for review;
state-changing actions start off; newly discovered actions are quarantined until
reviewed. That is the same treatment a curated connection gets.

For **Just me**, the first probe of a new URL with no supplied credentials runs
before a personal authorization exists. If the server requires OAuth, Paperclip
creates the personal grant only after sign-in succeeds. If the server is public,
Paperclip creates a personal grant with no credentials after the probe succeeds.
That successful public probe saves the draft identity and its grant. A later
catalog-refresh failure leaves them available for retry instead of undoing a
grant that another setup attempt may already be using.
Catalog and default-profile writes after that probe are atomic: a failure rolls
back that step while retaining the established draft identity.
Later health checks still require the user's authorization and return an
actionable `422` error when it is missing.

<a name="source-doc-connections-generic-remote-mcp--personal-apps-on-shared-agents"></a>

##### Personal apps on shared agents

Installing a personal app on an agent does not require every user who runs that
agent to connect the app. Runs start without probing optional apps or warning
about another user's missing credentials. The installed app's cached tools stay
available even when its shared health check needs attention.

Authorization happens when the agent calls an app tool. Paperclip uses the run's
responsible user, never another user's personal grant. If that user has not
connected the app, the tool returns `user_authorization_required` and adds an
inline connection request. Unrelated work can continue without using the app.
Disabled or uninstalled apps remain unavailable.

Optional assigned apps do not emit run-start connection warnings, including
unavailable shared apps. Their health state and reconnect controls remain in
Apps. An unrelated run does not need to act on that state.

<a name="source-doc-connections-generic-remote-mcp--connecting-another-paperclip-instance"></a>

##### Connecting another Paperclip instance

Every Paperclip serves its assistant connection at `/mcp/paperclip` (see
[Public Paperclip MCP connection](../INTEGRATIONS.md#source-doc-public-mcp)). Pasting that address
connects your agents to another instance — for example a colleague's — so they
can file and follow tasks there. Paperclip recognizes the address and, using
only the address you typed (nothing the other server says):

- names the connection after that instance with its distinctive part first —
  `acme Paperclip` for `acme.paperclip.app`, `localhost-3101 Paperclip` for a
  local instance — and prefixes its tools with the same host-derived label,
  so agents see
  `mcp.acme-paperclip-<id>:paperclip-create-task` (native runners:
  `app_mcp_acme_paperclip_…_paperclip_create_task_…`), never a bare
  `create_task` that looks like their own. Other address-based connections
  keep their existing tool names. Setup records the prefix on the connection
  (`paperclipPeerToolNamespace`) when it is created, so renaming or
  reconnecting never changes tool names that saved tool-name rules, agents or
  pending approvals refer to. Paperclip connections created before this keep
  their original names;
- adds agent instructions (template `paperclip.peer`, editable and
  resettable under **Agent instructions** on the connection's Permissions page)
  saying these tools act on a different
  Paperclip, that agents keep using their own Paperclip tools for their own
  work, and that links from the other instance must be quoted in full;
- refuses the address of this same instance (`paperclip_self_connection`,
  422), because its tools are already built in.

Actions start on, as for any other connection. A name or instructions you
supply yourself are kept.

<a name="source-doc-connections-generic-remote-mcp--slack-app-access"></a>

##### Slack app access

If Slack reports that MCP access is disabled for the app, ask the Slack app
owner to enable MCP access in the app's Slack settings, then refresh the
connection. Signing in alone does not enable that app setting. Paperclip shows
this as a setup error and keeps the connection available for retry. See
[Slack's MCP app requirements](https://docs.slack.dev/ai/slack-mcp-server/#app-identity).

<a name="source-doc-connections-generic-remote-mcp--choosing-how-the-server-signs-in"></a>

##### Choosing how the server signs in

The connect screen states the sign-in choice in one line, **Paperclip asks the
server how to sign in.**, with a **Change** link, the same shape as the access
line below it. **Change** lists five options (six for organization connections), each with its fields directly
beneath it when selected:

- **Let Paperclip check** — the default; Paperclip probes and walks you through it.
- **Key or token** — sent as an `Authorization` header.
- **Browser sign-in** — you sign in at the provider. **Use your own client ID**
  reveals a client ID and secret, for providers that require you to register
  Paperclip first.
- **Custom headers** — for servers that name their own headers.
- **No sign-in needed** — the server is open to anyone with the address.
- **Machine sign-in** — organization connections only. Paperclip signs in as a
  client you registered with the provider, using a Paperclip key or a client
  secret, with no person involved. It runs its own setup and test in place of
  **Check link**. See [Machine sign-in](CATALOG-A-M-2.md#source-doc-connections-mcp-client-credentials).

**Done** collapses the list back to a one-line summary of the choice. It stays
open while the chosen option still needs a value.

Every value you enter becomes a Paperclip secret. Values are write-only: they
never appear in stored config JSON, logs, activity details, API responses after
write, or UI readback. Only header *names* are shown in review and diagnostics.

Paperclip refuses to send header names it manages or that belong to the
transport — `Host`, `Cookie`, `Content-Length`, `Transfer-Encoding`,
hop-by-hop headers, and anything under `Proxy-*` or `Sec-*` — and rejects
values containing line breaks or control characters. This is enforced in shared
code (`packages/shared/src/mcp-remote-headers.ts`), checked at the API boundary,
and re-checked in the service immediately before the header is projected onto a
real request.

<a name="source-doc-connections-generic-remote-mcp--how-sign-in-gets-a-client"></a>

#### How sign-in gets a client

You never choose this; Paperclip resolves it and the wizard shows none of it.
Recorded here for security review and diagnostics. In preference order:

1. **Deployment-preconfigured client.** `PAPERCLIP_TOOL_OAUTH_<PROVIDER>_CLIENT_ID`
   / `_SECRET` and the unsuffixed `PAPERCLIP_TOOL_OAUTH_CLIENT_ID` / `_SECRET`
   apply only to gallery apps, at the token endpoint their app definition
   fixes. A pasted server never gets a deployment client. Add a client of your
   own to the connection, or use CIMD or dynamic registration.
2. **Client ID Metadata Document (CIMD).** When the authorization server
   advertises `client_id_metadata_document_supported`, Paperclip presents the URL
   of its own published metadata document as the `client_id`. Nothing is
   registered. **Requires a public HTTPS base URL** (`PAPERCLIP_PUBLIC_URL`):
   the authorization server has to fetch that document server-to-server, so
   loopback and plain-HTTP deployments fall through to the next tier.
   The document is served unauthenticated at `/api/tools/oauth/client-metadata`
   and contains only this deployment's callback and the grant/response/auth
   methods Paperclip uses — no company, connection or secret data.
3. **Dynamic client registration (RFC 7591).** When the authorization server
   advertises a `registration_endpoint`. Paperclip registers a public client
   (`token_endpoint_auth_method: none`, `application_type: web`, PKCE S256).
4. **Manual preregistered client.** The client ID and secret you paste under
   **Change → Browser sign-in → Use your own client ID**.

A generic connection may register (tiers 2 and 3) **only after** validated
protected-resource and authorization-server discovery actually produced a
metadata document, and only on an explicit operator connect action. An endpoint
that merely returns a 401 does not earn a registration.

<a name="source-doc-connections-generic-remote-mcp--client-binding"></a>

##### Client binding

Client material is bound to the authorization-server issuer, the MCP resource
URL, the callback URI, and the company. If any of those change:

- a Paperclip-minted client (CIMD or DCR) is **re-registered**;
- a client you supplied yourself is **not** — Paperclip stops and asks you to
  re-enter it, because it cannot register on your behalf in a console it does
  not control.

Credentials are never reused across issuers or across companies.

<a name="source-doc-connections-generic-remote-mcp--endpoint-addresses-are-validated-before-they-are-used"></a>

##### Endpoint addresses are validated before they are used

Every OAuth endpoint address is chosen by the remote server — in discovered
metadata, in a `WWW-Authenticate` hint, in a pasted config, or in a gallery
default — and the authorization endpoint additionally becomes a top-level browser
navigation. All of them are parsed by one shared validator
(`checkOAuthEndpointUrl` in `@paperclipai/shared`) and must be:

- **`https:`.** Plain `http:` is refused, except for a loopback host under the
  local-development policy (the same policy that allows private remote
  endpoints), and except for this deployment's own origin.
- **Free of embedded credentials.** `https://accounts.google.com@evil.test/…`
  reads as the wrong site to a human, so Paperclip refuses it.
- **Free of a fragment**, and a well-formed absolute URL.

`javascript:`, `data:`, `file:` and friends are therefore refused before they can
reach `window.location`. The board applies the same validator to the address it
receives, so an unsafe value cannot pass the API boundary and then execute at the
navigation boundary. A refusal is reported as
`oauth_<kind>_endpoint_rejected` (422) and the unsafe value is never persisted on
the connection.

An address that passes is still only an address: a valid HTTPS authorization page
can be a phishing page. The redirect screen names the host you are being sent to,
and the **Unverified server** label stays visible for an endpoint with no curated
definition.

<a name="source-doc-connections-generic-remote-mcp--protocol-conformance"></a>

##### Protocol conformance

- RFC 8707 `resource` on authorization, token, and refresh requests, naming the
  canonical MCP endpoint (origin + path, no query or fragment), so the
  authorization server can audience-restrict the token to that server.
- RFC 9728 protected-resource discovery, path-aware first
  (`/.well-known/oauth-protected-resource<path>`) then origin.
- RFC 8414 authorization-server discovery for issuers with a path, in the
  spec's insertion form (`/.well-known/oauth-authorization-server<path>`) and
  the widely deployed OIDC suffix form (`<path>/.well-known/...`). A metadata
  document whose `issuer` disagrees with the issuer used to build the discovery
  URL is discarded.
- RFC 9207 `iss` validated against the persisted expected issuer when the
  authorization server returns it. A mismatch refuses the code rather than
  exchanging it. An absent `iss` is tolerated — it is optional and widely
  omitted.
- PKCE S256, exact redirect/state binding, and SSRF/private-network and redirect
  limits are unchanged from the curated path.

The discovered auth kind, issuer, and resource are persisted on the connection,
so refresh, reconnect, revoke and diagnostics all use the generic path instead of
falling back to `authKind: none` semantics.

<a name="source-doc-connections-generic-remote-mcp--staying-connected-after-access-token-expiry"></a>

##### Staying connected after access-token expiry

For generic MCP connections, Paperclip adds `offline_access` to the selected
tool scopes when the **authorization server** advertises it in
`scopes_supported` and does not explicitly exclude the refresh-token grant.
This works even when the MCP server's challenge or protected-resource metadata
lists only tool scopes. Paperclip requests `prompt=consent`, stores the actual
requested scopes for callback completion and reconnect, and refreshes access
tokens using its existing encrypted-vault and rotating-token lease paths.
Curated Apps continue to use their reviewed scope and authorization-parameter
allowlists.

The provider still decides whether to issue a refresh token. Existing grants
without one require another sign-in; reconnect also discovers refresh support
for older generic connections that already cached their OAuth endpoints.
Transport failures and provider-revoked refresh tokens are separate errors.

<a name="source-doc-connections-generic-remote-mcp--local-oauth-expiry-simulation"></a>

###### Local OAuth expiry simulation

Run the standalone MCP/OAuth test server with no external credentials:

```sh
node scripts/mcp-fixtures/servers/oauth-refresh-fixture.mjs
```

It binds only to `127.0.0.1` and prints an MCP URL. Add that URL through
**Apps → Connect an app → Connect your own MCP server** on a local/private
Paperclip instance with a loopback HTTP callback URL, approve the test consent
page, and use **read_status**.
Access tokens last two minutes; later calls should refresh without another
sign-in. Stop the fixture with Ctrl-C; all provider state is in memory.

The fixture separates the MCP resource's `mcp:read` scope from the identity
provider's `offline_access` scope. It issues refresh tokens only with offline
consent and a registered refresh grant, enforces PKCE/client/resource binding,
rejects expired access tokens, and rotates refresh tokens after every use.
Diagnostics record only protocol events and scope names, never token values.

Run the fixture controls and Paperclip integration regressions:

```sh
node --test scripts/mcp-fixtures/servers/oauth-refresh-fixture.test.mjs
pnpm exec vitest run server/src/__tests__/generic-mcp-connection.test.ts
```

The integration tests use actual loopback HTTP and a disposable PostgreSQL
database. They cover shared and personal sign-in, a successful gateway tool
call, two expiry/refresh rotations without another sign-in, scope overrides,
unsupported refresh, and reconnecting a legacy cached connection. Provider time
and cached expiry timestamps are advanced explicitly, so no real-time wait is
needed. The standalone controls prove that omitting offline scope or consent
creates an access-only grant that loses MCP access after expiry.

<a name="source-doc-connections-generic-remote-mcp--curated-definitions-remain-optional"></a>

#### Curated definitions remain optional

A curated definition matching a pasted endpoint is offered as a branded
shortcut beside the generic form — never instead of it. A definition adds labels,
logos, field validation, scoped defaults and support copy. It does **not** unlock
a separate execution capability, and it must not create a second connection or
change ownership.

The bespoke [PostHog connection](CATALOG-N-Z.md#source-doc-connections-posthog) is the worked example: it is the
polished route for most users, and PostHog is also connectable generically
through this page with either a key or browser sign-in.

<a name="source-doc-connections-generic-remote-mcp--verifying"></a>

#### Verifying

Deterministic coverage lives in
`server/src/__tests__/generic-mcp-connection.test.ts` uses a simulated MCP/OAuth
provider and a real loopback HTTP server for the personal public-URL regression.
It needs no vendor credentials. Tests create an isolated PostgreSQL database
and close their servers after use.
A credentialed vendor smoke (for example live PostHog OAuth) may be recorded by
QA but is not required for deterministic verification.

<a name="source-doc-connections-generic-remote-mcp--opt-in-generic-notion-live-smoke"></a>

##### Opt-in generic Notion live smoke

`pnpm smoke:notion-generic-live` exercises the generic **Advanced → Paste a
config** route against `https://mcp.notion.com/mcp`. It is intentionally outside
the normal unit, browser, and CI-required suites. Run it only against an
already-running, browser-reachable HTTPS Paperclip instance with these bindings
provided by the execution environment:

- `PAPERCLIP_E2E_BASE_URL`, `PAPERCLIP_E2E_EMAIL`, and
  `PAPERCLIP_DEV_LOGIN_PASSWORD` for the target instance;
- `PAPERCLIP_API_URL`, `PAPERCLIP_API_KEY`, `PAPERCLIP_RUN_ID`, and
  `PAPERCLIP_TASK_ID` for the control plane;
- the approved on-demand secret binding
  `access.notion_generic_flow_test_account`, delivered by the agent secret API
  under its normalized key `generic-flow-test-account`, for the existing Notion
  test account.

If that account requires an emailed one-time code, also set `AGENTMAIL_API_KEY`
and `NOTION_AGENTMAIL_INBOX_ID` for the already-configured forwarding inbox. The
smoke loads the AgentMail SDK only after Notion presents the code challenge,
accepts only a fresh authenticated Notion message, fills the code once in
memory, and never records the message, address, or code.

Check the URL, health endpoint, and binding metadata without retrieving the
credential value or opening a browser:

```sh
pnpm smoke:notion-generic-live -- --dry-run
```

The live command retrieves the credential only after the safe preflight and
Paperclip login succeed. It disables trace, video, and HAR capture, takes only
post-callback screenshots, enables and invokes only `notion-get-self`, proves
`notion-create-pages` remains locally denied, and removes its uniquely named
connection in a `finally` cleanup. Its `summary.json` and PNG files contain
sanitized IDs, decisions, outcomes, and endpoint origins/paths only; they
default to `PAPERCLIP_RUN_SCRATCH_DIR`, or to `NOTION_EVIDENCE_DIR` when set.

Run the credential-free harness checks with:

```sh
node --test scripts/smoke/notion-generic-live.test.mjs
```

---

<a name="source-doc-connections-github"></a>

## GitHub managed connection

来源 `doc/connections/GITHUB.md`

<a name="source-doc-connections-github--github-managed-connection"></a>

### GitHub managed connection

GitHub is a Paperclip Cloud-managed GitHub App connection with an advanced PAT
compatibility method. Cloud owns the fixed public OAuth callback and signed
webhook inbox; provider tokens are sealed to the enrolled instance and stored
only in its existing encrypted secret system.

<a name="source-doc-connections-github--catalog-entries"></a>

#### Catalog entries

**GitHub** connects an account for repository tools, Git, and `gh`, and opens
Access → Connect directly. **GitHub Code Review Bot** connects one agent to a
GitHub App for pull-request reviews and mentions, and opens Choose agent directly.
It is available by default in Connectors and does not require turning on
**Chat connectors** or any experimental setting. The legacy
`enableGitHubReviewBots` key is kept for compatibility only and is always on.

Both entries reuse the existing GitHub integrations. Bot endpoints retain the
`github` provider identity and existing setup, reconnect, and management URLs;
saved bot connections and drafts appear under GitHub Code Review Bot. GitHub
repository and MCP URLs still resolve to the ordinary GitHub tool connection.

<a name="source-doc-connections-github--bot-instructions-and-triggers"></a>

#### Bot instructions and triggers

Bot Settings uses the shared Markdown editor for common and event-specific
instructions. Type `/` and select a company skill to insert a saved skill link.
Common instructions accompany every admitted GitHub task; event-specific
instructions accompany that event. Selected skills are materialized for the run
and explicitly invoked by the native Runner, subject to existing tool and
isolation restrictions. The admitted configuration snapshot determines skill
selection for each wake, including queued events. GitHub messages, repository
content and other companies' skills cannot assign skills to the run.

Authorized @mentions remain available when **Run automatically** is on or off.
The switch in Settings reveals the PR and issue event checkboxes. Access lists
company members and external contributors separately. Author include/exclude filters
in Settings control whose activity starts automatic work; there is no per-person
automatic-run switch. Automatic events still require an authorized author and an
enabled event. Legacy `people[].automaticReviews` values are accepted but ignored.
External contributors additionally need **Allow automatic runs for external contributors**.
Their restricted guest profile and sponsor requirements are unchanged.

The passing-score number field accepts a whole number from 1 to 5, defaulting to 5.
Paperclip publishes a successful **Paperclip Review** check only after a complete
assessment of the current commit meets the threshold; lower scores fail and
incomplete assessments require action. To block merging, separately require this
check from the dedicated App in GitHub branch protection or a ruleset. A new head
commit needs its own check. Report-only mode publishes a neutral conclusion, which
GitHub can accept for a required check; it does not enforce a score requirement.
This includes incomplete assessments and failed runs: their checks remain neutral
and explain the failure without presenting a passing assessment.
A passing score does not formally approve a PR. **Approvals and change requests**
contains those optional agent permissions. Scheduling filters, ignored files,
and inline-comment options have separate disclosures. The header shows the App
identity, copyable mention, avatar download, and GitHub branding settings.

Published review summaries use the GitHub bot's display name in their heading.
The check name remains **Paperclip Review**. Multiple bots can review the same
PR through separate GitHub Apps: each keeps its own task, summary, findings, and
check. Check updates match both the App ID and the endpoint/PR/commit identity.
Repository branch rules decide separately which App's check is required to merge.

<a name="source-doc-connections-github--self-hosted-setup"></a>

#### Self-hosted setup

The setup screen states the default access in one line, with **Change** for
other choices. **Continue to GitHub** on that screen starts the provider
handoff.

A self-hosted instance needs one Paperclip Cloud approval before its first
managed connection. After approval, setup returns to the connect screen and continues to
GitHub without another instance approval or a service restart.

If an unapproved enrollment link expires, return to setup and select
**Continue**. Paperclip asks the server for a valid link. The server reuses a
live pending enrollment or replaces an expired one; this does not revoke or
repeat an existing instance approval.

<a name="source-doc-connections-github--identity-resolution"></a>

#### Identity resolution

Fresh setup does not reuse an archived personal connection found by name and
provider. It creates a separate application and connection with an available
name, such as `GitHub (2)`. The archived identity, credentials, grants, and
history stay unchanged. An explicit reconnect or application-targeted setup
continues the existing identity and requires its personal owner.

Every MCP call, `gh` invocation, native Git operation, checkout, health check,
and webhook binding uses the same order:

1. An active dedicated GitHub grant for the current agent.
2. The active personal GitHub grant owned by the run's `responsibleUserId`.
3. For automated work without a responsible user, a personal grant only when
   an existing standing delegation names the agent.
4. Legacy `GH_TOKEN`/`GITHUB_TOKEN` only when no managed GitHub connection is
   configured for the company.

An unavailable or ambiguous managed identity fails visibly. It never falls
through to another person, an organization credential, or a legacy token.
Agent grants are company-scoped, have exactly one `subjectAgentId`, cannot be
organization defaults, and are installed only for that agent.

The connection installation is the credential owner's consent boundary. A
personal setup may target every agent or a selected set, and runtime resolution
considers only an enabled, active connection installed for the current agent.
Within that boundary, Paperclip treats the run's server-resolved
`responsibleUserId` as its credential principal, including for automated work;
agents cannot choose or spoof this field. The owner must still be an active
non-viewer company member at each use. A standing delegation is needed only
when a run genuinely has no responsible user.

<a name="source-doc-connections-github--credential-lifecycle"></a>

#### Credential lifecycle

The production, staging, and development GitHub Apps deliberately disable
user-to-server token expiration. The resulting long-lived access token is
checked with GitHub's `/user` endpoint every 30 days, together with installation
and repository summary refresh. Routine continuity requires no browser visit.

If GitHub returns an expiring access token and rotating refresh token instead,
Paperclip stores both encrypted and:

- refreshes at least one hour before access expiry;
- forces a rotation at least every 30 days while the instance is active;
- serializes refresh through the existing database refresh lease and compare-
  and-swap update;
- atomically advances both secret values before clearing the lease;
- retries one forced refresh after a provider `401`.

Only an unrecoverable provider invalidation marks a grant
`needs_reauthorization`. Installation removal or suspension is reported as an
installation-health failure, not as token expiry.

<a name="source-doc-connections-github--repository-access"></a>

#### Repository access

GitHub can return `403 Resource not accessible by integration` inside an MCP tool
error even when the connection itself is healthy. When the target repository belongs
to an account or organization where the Paperclip GitHub App is installed (or the
connected user's own personal account), a failed tool approval shows
**GitHub access needed** and **Manage GitHub access**, which opens that connection's
Permissions page. Check the connected account and the App's access to the intended
account and repository there. When a managed GitHub App write targets an external
organization or account outside the App's installations, Paperclip blocks approval
cards before asking the user to approve a doomed write and classifies runtime
integration `403` denials as `github_repo_outside_app_installations` instead of
`github_access_denied`. Suspended installations are preserved separately in the
snapshot (`suspendedInstallationOwnerLogins`) so writes targeting a suspended
organization classify as `github_app_installation_suspended` with explicit
unsuspend + Refresh access guidance instead of advising a fresh install. When an
installation webhook marks the owner snapshot incomplete (`bindingSync`), both
the pre-check and runtime `403` classification fall back to `github_access_denied`
until access is refreshed. Failed cards and agent continuation instructions explain
that refreshing access alone cannot grant write permission before the App is
installed on that organization, and advise posting directly on GitHub, using a
personal access token connection, or having an organization administrator install
the App and refresh access on the Permissions page before retrying.
The original provider error remains in the action's
error details and diagnostic record. Paperclip does not replay the write or hide
other working tools. Saved GitHub approval errors receive the same presentation.
The agent's continuation wake carries server-written next steps and tells it
not to retry until access is repaired. It must never automatically replay a
stored approval.
Deferred historical errors receive the same guidance as their saved cards.
Direct MCP calls and connection tests receive the same method-specific repair
steps. A GitHub provider denial is an MCP tool error result, not an HTTP
authentication failure for the gateway. Invalid gateway credentials still fail
authentication before any provider call.
Repair steps are attached after provider output passes content checks, so model
checks inspect the provider's text without treating Paperclip's own instructions
as untrusted output. Unsafe provider responses still fail those checks.

For an App connection's `create_repository`, the agent checks the intended
repository owner first. The authenticated GitHub username and the accounts
where the App is installed are separate. An organization installation does not
grant access to the user's personal repositories. Personal repository creation
needs App access to that personal account; organization creation needs App access
to that organization and the tool's `organization` argument. When the App is
installed on exactly one account, and its access snapshot identifies that
account as an organization, `create_repository` and `fork_repository` calls that omit `organization` use
that organization, because the personal account is unavailable. Paperclip fills
it in before policy, approval, and audit, so approval cards and test results
show the owner. An explicit owner is unchanged, and any other installation set
keeps GitHub's personal-account default. The agent must
keep the owner requested by the user. The user can choose the intended account
from **Add More Repos on GitHub**, then select **Refresh access**. If creation remains
unavailable, the user can create the repository on GitHub and give the App access,
then the agent continues with that repository. Token connections ask
the user to check token permissions and repository selection, then update or
replace that token. If the method is unavailable, the agent asks the user to
check the connection's authentication method. GitHub's text stays in the
untrusted result.

OAuth completion verifies `/user`, every page of `/user/installations`, and every
page of each installation's accessible repositories. Setup remains incomplete
until at least one installation and repository are available. Paperclip stores
the authenticated username and a grant-scoped display snapshot containing only
repository IDs, full names, installation IDs, and private-repository flags. GitHub stays authoritative:
this snapshot never authorizes repository access.

The permissions page shows repositories across authorized accounts by default.
Use the account filter and search to narrow the list. The list scrolls after
about ten rows and marks known private repositories with a lock. Configure on
GitHub opens the app account chooser so users can add or update organization
access. Refresh access after changing the selection. Older snapshots omit the
private flag until refreshed. If a legacy grant lacks its app chooser URL,
**Load GitHub configuration** refreshes access and recovers the app slug from
GitHub installation metadata. The page does not substitute a single-installation
settings URL for the account chooser.

The permissions page shows the authenticated GitHub account and the complete
accessible repository list. **Refresh access** reloads it from GitHub. Older
grants and grants invalidated by newer installation lifecycle events prompt for a
refresh instead of presenting a stale list. The page links to GitHub's
installation management page. Selected repositories are recommended; all-
repository access retains its warning.

Fresh local test-drives use production Paperclip Cloud. Instance enrollment
and provider enablement are separate: enrollment alone does not enable GitHub
OAuth. Production must advertise the `github.code` profile (see Cloud's
`docs/github-connector-deploy-bootstrap.md`). If it is unavailable, setup
preserves the sign-in intent and offers a retry instead of silently switching
to a personal access token. A successful retry preserves the chosen audience.

<a name="source-doc-connections-github--github-actions-tools"></a>

#### GitHub Actions tools

Managed and PAT connections request `X-MCP-Toolsets: default,actions` for MCP
discovery and invocation. GitHub's default catalog excludes Actions; granting
Actions permissions alone does not expose workflow tools. Existing connections
can use **Refresh actions** after upgrading to discover the added tools.
The normal catalog, access, approval, and quarantine rules still apply.

To dispatch an existing workflow, use `actions_run_trigger` with
`method: "run_workflow"`, the repository owner and name, `workflow_id`, `ref`,
and any workflow `inputs`. The workflow must declare `workflow_dispatch`.
The GitHub App installation or fine-grained PAT needs **Actions: Read and
write** for the repository. App owners set that permission on the GitHub App
registration; installation owners must approve an increase before it takes
effect. Paperclip's action controls do not grant GitHub permissions.

The tool also supports rerunning and cancelling runs and deleting run logs.
It retains GitHub's destructive classification. Read tools include
`actions_list`, `actions_get`, and `get_job_logs`.

Provider references: [MCP toolset configuration](https://github.com/github/github-mcp-server/blob/main/docs/server-configuration.md)
and [workflow dispatch permissions](https://docs.github.com/en/rest/actions/workflows#create-a-workflow-dispatch-event).

GitHub response reconciliation reads run status and request identity without
loading prompts, runtime profiles, results, or log excerpts. Request ownership
checks still use current company, agent, task, and accepted message provenance.
The run context projection retains `issueId`, `taskId`, `wakeCommentId`, and
`wakeCommentIds`; larger runtime data stays in its owning reads.

<a name="source-doc-connections-github--webhook-delivery-recovery"></a>

#### Webhook delivery recovery

The Cloud connector authenticates the outer event batch before it processes
individual encrypted App deliveries. If an inner delivery cannot be decrypted
or fails its route binding check, the instance reports a failed delivery and
leaves it unacknowledged in Cloud. A local warning includes the authenticated
delivery ID and a fixed failure reason, without event contents or raw errors.
Other valid events in the batch can still finish and acknowledge independently.
Failed ciphertext never reaches the
GitHub webhook handler. The broker retains failed deliveries for retry under
its normal lease and retention policy; this does not recover a lost old key.

<a name="source-doc-connections-github--webhooks"></a>

#### Webhooks

For the shared GitHub account connector, Paperclip Cloud verifies
`X-Hub-Signature-256` against the exact bounded request
body before parsing, deduplicates by `X-GitHub-Delivery`, and persists a minimal
normalized event before returning `202`. Raw webhook payloads are discarded.
When registering an active binding, Paperclip sends the current user token only
inside the signed, payload-bound broker request so Cloud can verify access to
that exact installation; Cloud neither logs nor persists that proof token.
Deliveries fan out independently to every enrolled instance bound to the GitHub
installation and are sealed to each instance's public key.

The instance polls with backoff, stores a company-scoped idempotency receipt,
and acknowledges only successful applications. A merged pull request updates
its matching external-object snapshot and immediately runs the existing merge-
confirmation resolver. It wakes the assignee only when that interaction's
continuation policy requests it; unrelated Paperclip issues are not closed.
The periodic GitHub merge sweep remains the reconciliation fallback.

Installation lifecycle events refresh or invalidate installation summaries and
remove obsolete Cloud bindings. Activity records contain event identifiers and
outcomes but no webhook content. GitHub webhook content is never first-party
telemetry.

<a name="source-doc-connections-github--dedicated-agent-apps"></a>

#### Dedicated agent Apps

The bot wizard uses Cloud gateway protocol version 2. The stack builds the
private manifest for a personal account or organization. GitHub still asks the
user to confirm creation and repository installation. The stack exchanges the
returned manifest code directly with GitHub and stores every App secret in its
vault, including the private key, client secret, and webhook verifier.

Cloud stores only opaque, instance-bound callback routes and encrypted callback
claims. It does not exchange codes, track App or installation identity, store
GitHub secrets, or interpret bot events. It forwards original webhook bytes,
provider headers, and signature in an envelope sealed to the stack before
writing the inbox. The stack decrypts and authenticates those bytes through its
existing durable ingress. Cloud-managed Apps are excluded from the direct-tenant
callback recovery scanner and its callback-mismatch warning; the Cloud inbox owns
relay delivery retries. Only that local check can verify a connection or
admit work. After a repair, a fresh authenticated event for the bound installation
can verify webhook delivery even when the relay deduplicates a redelivered old ping.
This also applies while the connection needs attention: the signed event verifies
delivery without retaining its content, admitting work, or changing repository
access, even when its repository is disabled or unavailable. Verification returns
the connection to the provider-setup step; later installation events cannot
activate it. The manager must still complete reconnect and activation before new
review requests can run.
Shared-App account connectors keep the behavior described above.

Unverified gateway traffic has request, byte, pending-queue, retention and wake
limits. Its transport deduplication includes the body and signature, so a forged
request cannot occupy a real delivery's identifier. A ping received before its
verifier reaches the vault remains queued for retry. Malformed and forged
traffic is discarded after local verification. Installation returns only request
a state refresh; the stack queries GitHub to establish installation authority.

OAuth state, PKCE, consent, repository discovery, recovery and lifecycle changes
also stay in the stack. Interrupted single-use manifest exchanges require
recovery of the existing App instead of a second creation. Direct webhook and
manual existing-App recovery remain available. Connecting does not prove that
an agent runtime can execute a review.

<a name="source-doc-connections-github--one-main-response-per-pull-request"></a>

##### One main response per pull request

A pull request task can retain both its main discussion and inline finding
threads. Bot tool discovery lists each endpoint/catalog tool once across those
threads. Publishing an inline finding therefore does not duplicate the tool
catalog on the task's next run. Both conversation mappings remain available for
authorized follow-up replies.

The main PR conversation shares one App-owned comment across pushes, mentions,
and repeat reviews. Paperclip does not post a placeholder **Working on this…**
or **Review queued…** comment when work starts: automatic PR reviews report
live progress on the GitHub check run (using `in_progress` immediately on
admission, with an optional per-bot check name defaulting to **Paperclip
Review**), and comment mentions are acknowledged with an `eyes` reaction that
is removed once the bot responds. The first comment is posted when the agent
publishes its assessment or reply (or a terminal status notice if execution
stops without publishing), and repeat reviews update that same main PR comment.
Its identity survives restarts and reconnects. Existing request comments can be
adopted without creating another main comment. Issue conversations and
inline-review threads retain one editable response per request.

The agent's `update_comment` tool edits the current request's working comment.
It takes a body and a stable idempotency key, with no caller-selected comment ID
or destination. Instructions encourage brief, factual progress updates during
longer work. Distinct updates use distinct keys; retries reuse the same key.
Progress does not complete an assessment or change a review check.

The `comment` tool replaces that same comment with the final answer.
`submit_review` replaces it with the allowed review summary; checks, inline
findings and explicitly permitted formal reviews remain separate. Corrected
assessments can update the summary again. Delayed progress cannot overwrite a
final answer. Native final text stays in Paperclip and creates no extra comment.
Legacy connections without a saved review configuration retain automatic run
progress and final replies until upgraded to this tool-owned response model.

Receipts are bound to the company, App, task, accepted request and original
runtime generation. The existing publication lease serializes edits, and
App-owned markers recover uncertain creation without posting duplicates.
Deleted or no-longer-owned comments are not recreated or edited. Coalesced runs
settle a deleted earlier working comment without blocking the current response,
review findings, or check publication. Failed runs
update the same comment when no final reply is confirmed or unresolved. Maintenance
also reconciles acknowledged requests when recovery stops before a publication
is staged. Requests saved on a blocked task report that work is paused and stay
open for resumed progress or stopped-run cleanup. An older
run cannot replace a newer run's response. A run
that ends without a final reply clears a remaining working state honestly.
Repository restrictions, person authorization and governed tool checks remain
in effect for edits. Existing disabled or quarantined tools stay disabled.
Existing native sessions refresh incompatible tool checkpoints so the agent
can see `update_comment`. The same Paperclip task and saved history remain.

<a name="source-doc-connections-github--explicit-bot-mentions-and-subscriptions"></a>

##### Explicit bot mentions and subscriptions

Issue and PR descriptions, discussion comments, inline comments, and review
summaries retain uploaded attachment references when they mention the bot.
Private images use the exact unchanged source's authenticated GitHub rendering;
repository/thread identity and body hashes remain bound across restarts. Signed
image URLs and credentials are never added to durable attachment descriptors.

A manual message beginning with another recipient's @mention does not wake this
bot through its thread subscription, including Apps outside Paperclip such as
`@greptile review`. Mentions of other connected GitHub bots are also filtered
elsewhere in the body. Paperclip filters that
delivery before creating task work or adding an acknowledgement. Explicitly
mentioning both bots allows both to receive the request, subject to their normal
authorization and repository checks.

Unaddressed follow-ups and incidental human or unknown mentions retain the existing
subscription behavior. Explicitly mentioning this bot admits a request even when
another recipient is named. The routing rule does not change automatic issue or PR
event policies. Archived bots and identities from other companies or providers
are excluded from the routing lookup.

<a name="source-doc-connections-github--retrying-a-saved-request"></a>

#### Retrying a saved request

A normal task Retry can continue a newer saved GitHub message after an earlier
attempt failed. Execution revalidates the exact admitted successor, its current
linked principal and repository access, and the durable continuation receipt;
it does not repeat the admission that already consumed the recovery hold.
A failed native predecessor still requires its committed failed result and
exact executor termination proof. Successful results and uncertain delivery do
not grant a replay. A certified failed-chat Retry retains the exact accepted
message identity when its predecessor stopped before identity initialization,
so a published review can expose its authorized passive response wait.
When the exact failed GitHub request cannot be repeated (for example, the
attempt already recorded a result, its output was already published, the run
did not start from a GitHub message, or the requester's GitHub access changed),
a person's Retry continues the task from its saved work instead, the same way a
new message on the task would. That continuation runs as the person who clicked
Retry in a fresh session, never with the GitHub requester's authority, and never
repeats the original request or its output. It still passes the normal current
access and executor-containment checks. Automatic Retry on a person's behalf
does not take this path; it continues only with the exact GitHub request.

If that successor failed at Retry authorization before runtime or provider
startup, the next normal Retry follows its canonical source receipt. The exact
system diagnostic, settlement events, empty execution evidence and absence of
allocated resources establish that narrow recovery path. A generic setup
failure or a claimed `providerWorkStarted: false` does not establish it.

The canonical task Retry also recognizes an isolated-directory binding failure
at the workspace preparation boundary before allocation. Its structured reason
and task binding, trusted failed settlement, dispatch-only profile and absence
of execution resources must all agree. Other workspace validation failures do
not inherit this permission. Current request authorization still runs at both
admission and execution; a failed unadmitted Retry intent does not replace the
saved request or prevent a later deliberate Retry.

<a name="source-doc-connections-github--run-projection"></a>

#### Run projection

The resolved token is leased at run start as an audited class-3 secret and is
projected only into the child process:

- `GH_TOKEN`, `GITHUB_TOKEN`, and an internal credential-helper environment key;
- `GIT_TERMINAL_PROMPT=0`;
- process-scoped `GIT_CONFIG_COUNT/KEY_n/VALUE_n` entries that clear ambient
  helpers, install a `github.com`-only helper, and rewrite GitHub SSH remotes to
  HTTPS;
- author and committer identity using
  `<numeric-id>+<login>@users.noreply.github.com`.

Tokens never appear in arguments, URLs, files, logs, events, or model context,
and the projection never replaces `HOME`.

Cloud deployment and exact GitHub App registration settings live in
`paperclip-cloud/docs/github-connector-deploy-bootstrap.md`.

---

<a name="source-doc-connections-gmail"></a>

## Gmail connection

来源 `doc/connections/GMAIL.md`

<a name="source-doc-connections-gmail--gmail-connection"></a>

### Gmail connection

Paperclip connects to Google's hosted Gmail MCP server at
`https://gmailmcp.googleapis.com/mcp/v1`. Gmail authorization is separate from
Google sign-in:

- Google sign-in identifies a Paperclip ID user and requests only
  `openid email profile`.
- Gmail authorization lets that user's agents search and read mail and create
  drafts. It requests only `gmail.readonly` and `gmail.compose`.

Do not add Gmail scopes to the Google sign-in client. The existing Paperclip
Cloud application at `my.paperclip.app` hosts the public Gmail OAuth callback;
Paperclip ID remains identity-only. The originating Paperclip instance remains
the durable owner of the encrypted access and refresh tokens.

> Google Workspace MCP is a Developer Preview. Enroll the required Workspace
> organization and test accounts in Google's Developer Preview Program before
> relying on the service.

<a name="source-doc-connections-gmail--deployment-layout"></a>

#### Deployment layout

Use a separate Google Cloud project and OAuth web client for each environment:

| Environment | Suggested project id | OAuth client name | Authorized redirect URI |
| --- | --- | --- | --- |
| Development | `paperclip-gmail-dev` | `Paperclip Gmail Connection Dev` | Local Paperclip Cloud origin + `/v1/connector/oauth/google/callback` |
| Staging | `paperclip-gmail-staging` | `Paperclip Gmail Connection Staging` | `https://my-staging.paperclip.app/v1/connector/oauth/google/callback` |
| Production | `paperclip-gmail-prod` | `Paperclip Gmail Connection Production` | `https://my.paperclip.app/v1/connector/oauth/google/callback` |

Replace the development port if the local Paperclip Cloud application uses another
port. Do not register Tailscale, customer, or other self-hosted Paperclip
instance URLs with Google. The browser always returns to Paperclip Cloud first;
Cloud then sends an opaque, one-time claim identifier to the exact
originating instance URL that was enrolled before the flow began.

Keeping projects separate is a Paperclip release policy. It prevents a
development credential or consent-screen change from affecting production and
keeps restricted-scope Gmail verification independent of Google sign-in.

<a name="source-doc-connections-gmail--google-cloud-setup"></a>

#### Google Cloud setup

Repeat this procedure in development, staging, and production. Complete and
test development first, then staging. Do not enable production authorization
until Google verification and Paperclip Security review are complete.

<a name="source-doc-connections-gmail--1-create-the-project"></a>

##### 1. Create the project

1. Open [Google Cloud project creation](https://console.cloud.google.com/projectcreate).
2. Select the Paperclip Cloud organization and billing account.
3. Create the environment-specific project from the table above.
4. Limit Owner and Editor access to the smallest operator group.
5. Add a monitored engineering or security contact.
6. Record the project id in the private environment runbook. Do not put a
   client secret in the runbook or repository.

<a name="source-doc-connections-gmail--2-enable-gmail-and-gmail-mcp"></a>

##### 2. Enable Gmail and Gmail MCP

In **APIs & Services → Library**, enable:

- Gmail API: `gmail.googleapis.com`
- Gmail MCP API: `gmailmcp.googleapis.com`

The equivalent command is:

```sh
gcloud services enable \
  gmail.googleapis.com \
  gmailmcp.googleapis.com \
  --project=PROJECT_ID
```

Do not enable Drive, Docs, Sheets, Calendar, Chat, or People for the Gmail-only
release.

<a name="source-doc-connections-gmail--3-configure-branding"></a>

##### 3. Configure branding

Open **Google Auth Platform → Branding**. Set:

- App name: `Paperclip`
- User support email: a monitored support address
- Logo: the approved Paperclip logo
- Homepage: the public Paperclip product page
- Privacy policy: the public policy that describes Gmail data handling
- Terms of service: the public Paperclip terms
- Authorized domain: `paperclip.app`
- Developer contact: a monitored security or engineering group

The homepage, privacy policy, and terms must be live on the verified domain
before production verification. The privacy policy must explain that the
originating Paperclip instance stores Gmail credentials and that Paperclip Cloud
performs bounded OAuth exchange, refresh, and provider-supported revocation
without durable plaintext token storage.

<a name="source-doc-connections-gmail--4-configure-the-audience"></a>

##### 4. Configure the audience

Open **Google Auth Platform → Audience**.

- Development: select **External**, keep the app in **Testing**, and add only
  developer test accounts.
- Staging: select **External**, keep the app in **Testing**, and add only QA,
  security-review, and verification accounts.
- Production: select **External** and move to **In production** only after the
  required restricted-scope verification and security work is complete.

Google limits an external testing app to 100 test users. For non-basic scopes,
testing grants and their offline refresh tokens can expire after seven days.
Treat that expiry as expected test behavior.

<a name="source-doc-connections-gmail--5-add-the-exact-scopes"></a>

##### 5. Add the exact scopes

Open **Google Auth Platform → Data Access → Add or remove scopes → Manually add
scopes** and add only:

```text
https://www.googleapis.com/auth/gmail.readonly
https://www.googleapis.com/auth/gmail.compose
```

Do not add `mail.google.com`, `gmail.modify`, `gmail.send`, Drive, Calendar, or
profile/sign-in scopes. Gmail read and compose are restricted scopes. Public
production use therefore requires Google's restricted-scope verification and
may require an independent security assessment for server-side handling.

<a name="source-doc-connections-gmail--6-create-the-oauth-client"></a>

##### 6. Create the OAuth client

Open **Google Auth Platform → Clients → Create Client**:

1. Select **Web application**.
2. Enter the environment-specific client name from the table above.
3. Add exactly the matching authorized redirect URI.
4. Leave **Authorized JavaScript origins** empty. This is a server-side flow.
5. Create the client.
6. Copy the client id and newly displayed secret directly into the matching
   deployment secret manager.

Never paste either credential into an issue, document, chat, screenshot,
committed `.env`, build log, or browser-visible configuration. Step 7 lists the
deployment variables that receive them.

<a name="source-doc-connections-gmail--7-configure-the-paperclip-cloud-broker-deployment"></a>

##### 7. Configure the Paperclip Cloud broker deployment

Set these on the existing Paperclip Cloud application that owns the redirect URI above. This is
the broker half of the configuration; the originating Paperclip instance is
configured separately under [Configure each originating Paperclip
instance](#source-doc-connections-gmail--configure-each-originating-paperclip-instance).

| Variable | Development | Staging | Production |
| --- | --- | --- | --- |
| `CLOUD_HARNESS_CONNECTOR_GOOGLE_GMAIL_CLIENT_ID` | Dev client id | Staging client id | Production client id |
| `CLOUD_HARNESS_CONNECTOR_GOOGLE_GMAIL_CLIENT_SECRET_REF` | Dev secret-manager ref | Staging secret-manager ref | Production secret-manager ref |
| Fixed callback | Local Cloud origin + `/v1/connector/oauth/google/callback` | `https://my-staging.paperclip.app/v1/connector/oauth/google/callback` | `https://my.paperclip.app/v1/connector/oauth/google/callback` |
| `CLOUD_HARNESS_CONNECTOR_GOOGLE_ENABLED_PROFILES` | `gmail.read` during the first test | Add reviewed staging profiles | Add only approved production profiles |
| `CLOUD_HARNESS_CONNECTOR_ENVIRONMENT` | `development` | `staging` | `production` |

The client id and secret reference must both be present before a profile can be
used. The callback is derived from Paperclip Cloud's configured customer origin
and the provider's fixed in-code path; it is not accepted from a request or an
environment override. `CLOUD_HARNESS_CONNECTOR_GOOGLE_ENABLED_PROFILES` is the
profile kill switch. An omitted profile is advertised as disabled and every
authorization, refresh, and revocation request for it fails closed.

Set `CLOUD_HARNESS_CONNECTOR_ENVIRONMENT` explicitly in every environment. Every signed
connector request declares its own environment, and the broker accepts the
request only when that value matches both this deployment's environment and the
environment recorded on the enrolled instance. That three-way match is what
makes a leaked staging instance key inert against production, so it must equal
the instance's `PAPERCLIP_CLOUD_CONNECTOR_ENVIRONMENT`.

Paperclip Cloud derives a safe development, staging, or production fallback
from its own customer origin, but the explicit value makes environment
isolation reviewable and avoids a custom hostname being treated as development.
The value is never derived from `NODE_ENV`.

<a name="source-doc-connections-gmail--connector-request-requirements"></a>

#### Connector request requirements

The Gmail authorization request must use:

- the Gmail connector client, not the Google sign-in client;
- `/v1/connector/oauth/google/callback` on Paperclip Cloud;
- `response_type=code`;
- the two exact Gmail scopes above;
- `access_type=offline`;
- `prompt=consent` for every connect and explicit reconnect;
- a random, short-lived, single-use state value; and
- PKCE S256.

Do not send `include_granted_scopes`. After token exchange, compare the granted
scope set with the two required scopes. If either is missing, leave that
personal connection grant inactive and let the user retry deliberately.

No access token, refresh token, Google authorization code, client secret, or
token fragment may appear in a browser URL. The browser return from Paperclip
Cloud to the originating instance contains only an opaque one-time claim id and
the instance's local state.

<a name="source-doc-connections-gmail--token-custody-and-instance-enrollment"></a>

#### Token custody and instance enrollment

The expected flow is:

```mermaid
sequenceDiagram
    actor U as User browser
    participant P as Originating Paperclip instance
    participant C as Paperclip Cloud connector
    participant G as Google OAuth
    participant V as Instance encrypted vault

    U->>P: Apps → Gmail → Connect
    P->>C: Signed, environment-bound authorization session
    C-->>U: Existing Cloud login and destination confirmation
    C-->>U: Google authorization URL with state and PKCE
    U->>G: Grant Gmail read and draft access
    G-->>C: Authorization code at the fixed Cloud callback
    C->>G: Exchange with the Gmail client secret
    C-->>U: Opaque one-time claim for the enrolled instance
    U->>P: Return to exact enrolled instance URL
    P->>C: Signed one-time claim
    C-->>P: Instance-encrypted token response
    P->>V: Encrypt tokens and bind them to the chosen user or organization grant
```

Before an instance can create a session:

1. The instance generates an Ed25519 signing key and a separate X25519 seal
   key. Both private keys stay local; Ed25519 authenticates requests and
   X25519 lets Paperclip Cloud encrypt token responses that only the instance can
   open.
2. An instance administrator signs in to Paperclip Cloud through its existing
   Paperclip ID OIDC login and enrolls the instance. Enrollment is
   instance-global: ordinary company membership cannot start it, and the
   initiating administrator must complete the return callback.
3. Paperclip Cloud binds the account, opaque instance id, both public keys,
   deployment environment, and exact allowed browser return origins.
4. On authenticated private instances, the setup request supplies its verified
   same-origin HTTPS address and enrollment binds it automatically. This makes a
   Tailscale HTTPS setup config-free while still rejecting a bare or mismatched
   `Host` header. Loopback HTTP is development-only; other plaintext origins are
   rejected.
5. Create, claim, refresh, and supported revoke requests are signed, audience-bound,
   timestamped, and protected by a one-time `jti` replay cache.

Paperclip Cloud may retain instance-encrypted initial-token ciphertext for at most
five minutes. It binds the first claim to a stable local redemption id and only
returns the same ciphertext to that redemption id during the retry window. It
deletes the ciphertext on expiry and excludes it from long-term backups. Refresh
and supported revoke operations handle plaintext only in memory for one bounded
request.

Removing a managed Google profile asks Paperclip Cloud to revoke the grant.
Google treats revocation as client-wide for the user, so the broker revokes at
Google only when no other live binding it knows of could share the grant, and
otherwise reports that other connections remain. Paperclip commits the local
removal first and calls the broker only after that; the answer never changes
the local result. See "Removing a managed Google connection" in
[GOOGLE-WORKSPACE.md](GOOGLE-WORKSPACE.md).

<a name="source-doc-connections-gmail--configure-each-originating-paperclip-instance"></a>

##### Configure each originating Paperclip instance

These steps apply to Paperclip Cloud workspaces. Paperclip's own Google
sign-in is not available on a self-hosted Paperclip; a self-hosted instance
connects Gmail with its own Google OAuth client. See
[Self-hosted instances: use your own Google client](GOOGLE-WORKSPACE.md#self-hosted-instances-use-your-own-google-client).

Generate the two long-lived instance keys once. PEM-encoded PKCS#8 keys work
directly with Paperclip:

```sh
openssl genpkey -algorithm ED25519 -out paperclip-cloud-signing.pem
openssl genpkey -algorithm X25519 -out paperclip-cloud-sealing.pem
openssl pkey -in paperclip-cloud-signing.pem -pubout -out paperclip-cloud-signing.pub.pem
openssl pkey -in paperclip-cloud-sealing.pem -pubout -out paperclip-cloud-sealing.pub.pem
```

Keep both private files in the instance secret manager. Enroll only the public
files with Paperclip Cloud, together with the instance id, the matching environment,
and every exact browser return origin. Then configure the originating Paperclip
deployment:

| Variable | Development | Staging | Production |
| --- | --- | --- | --- |
| `PAPERCLIP_CLOUD_CONNECTOR_BASE_URL` | Local Paperclip Cloud URL | `https://my-staging.paperclip.app` | `https://my.paperclip.app` |
| `PAPERCLIP_CLOUD_CONNECTOR_ENVIRONMENT` | `development` | `staging` | `production` |
| `PAPERCLIP_CLOUD_CONNECTOR_INSTANCE_ID` | Enrolled development instance id | Enrolled staging instance id | Enrolled production instance id |
| `PAPERCLIP_CLOUD_CONNECTOR_SIGN_PRIVATE_KEY` | Development Ed25519 private key | Staging Ed25519 private key | Production Ed25519 private key |
| `PAPERCLIP_CLOUD_CONNECTOR_SEAL_PRIVATE_KEY` | Development X25519 private key | Staging X25519 private key | Production X25519 private key |

Use separate keypairs and instance enrollments across environments. The
connector is unavailable unless all four identity/key variables are present.
HTTP is accepted only for a loopback Paperclip Cloud URL; staging and production
must use HTTPS.

Cloud-hosted stacks receive these values automatically through the existing
per-stack secret-reference delivery path. A self-hosted instance does not use
these keys for Google. Its Apps enrollment action still serves other
Paperclip-managed providers, such as GitHub and Asana: it generates the keys
and writes them to the ignored instance secret directory with owner-only
permissions.

`PAPERCLIP_ID_CONNECTOR_*` values are not aliases for this protocol. Paperclip
ID used different endpoints, signing metadata, envelope purposes, and Google
client credentials. An instance with only those legacy values fails with
`CONNECTOR_MIGRATION_REQUIRED`. On Paperclip Cloud, deliver the new enrollment
keys and reconnect each legacy Google grant. On a self-hosted instance, reconnect
Gmail with your own Google OAuth client. A Google grant that a self-hosted
instance already holds through Paperclip keeps refreshing until the Paperclip
Cloud sunset date; after that date, Paperclip asks the user to reconnect with
their own Google OAuth client. Cloud-hosted fleets must deliver the new
enrollment keys before they deploy a binary that enables the Cloud connector.

<a name="source-doc-connections-gmail--paperclip-access-defaults"></a>

#### Paperclip access defaults

Gmail uses the same credential ownership choice as the rest of the Apps setup:

- **Just me** stores the Gmail credential on the connecting user's grant.
- **Any human in the organization** stores it on the default organization grant
  so a deliberately shared mailbox or Workspace account can back
  organization-wide use.
- The disclosure states that Gmail access can search/read mail and create
  drafts. Sending mail is not enabled.
- A user grant does not automatically authorize an agent. The user must also
  install the connection for that agent, select an access profile, and grant
  standing delegation before autonomous use.
- Read, search, get, and list tools may be enabled after explicit profile
  review.
- Draft creation and label changes require **Ask first**.
- Trash, spam, destructive label changes, newly discovered tools, nested
  execution, and any future send tool remain blocked until separately reviewed.

<a name="source-doc-connections-gmail--broker-rejection-diagnostics"></a>

#### Broker rejection diagnostics

A rejected connector request includes its operation, HTTP status, and an
allowlisted broker reason in the server error. For example,
`RETURN_ORIGIN_NOT_ENROLLED` means the callback origin is not enrolled for that
instance. Compare the current page/configured origin with the instance's enrolled
origins; do not bypass origin checks or copy credentials to a different instance.

Unknown codes, malformed bodies, oversized responses, and stalled diagnostic
reads produce `UNKNOWN_BROKER_ERROR`. This is not proof of any specific rejection
cause. Diagnostics read at most 4 KiB within 500 ms and retain no raw response
messages, URLs, tokens, authorization state, or instance/customer identifiers.
The existing error code, status, authorization, and retry behavior are unchanged.

<a name="source-doc-connections-gmail--verification-checklist"></a>

#### Verification checklist

<a name="source-doc-connections-gmail--development"></a>

##### Development

1. Enable the connector only in development.
2. Confirm the broker's `CLOUD_HARNESS_CONNECTOR_ENVIRONMENT` and the instance's
   `PAPERCLIP_CLOUD_CONNECTOR_ENVIRONMENT` both read `development`. A mismatch
   fails every signed request with an environment error before Google is ever
   contacted, which looks nothing like a Google misconfiguration.
3. Use an isolated Gmail test mailbox.
4. Connect from localhost and one explicitly enrolled Tailscale HTTPS origin.
5. From the board Test panel, run `list_labels` and a bounded
   `search_threads` query.
6. Install the reviewed profile on one test agent and repeat one read-only call
   in a fresh agent run.
7. Create a draft through an Ask-first approval and verify no send action is
   exposed.
8. Force access-token expiry and verify refresh changes only the originating
   instance's encrypted secret version.
9. Revoke the grant and verify the next call fails closed.
10. Confirm sanitized logs, activity, API payloads, agent context, and browser
    history contain no credential or authorization code.

<a name="source-doc-connections-gmail--staging"></a>

##### Staging

Repeat development verification, then add negative tests for replayed state,
wrong origin, wrong instance, wrong company, wrong user, wrong environment,
expired claim, missing scope, inactive membership, connector outage, and the
seven-day testing-token expiry.

<a name="source-doc-connections-gmail--production"></a>

##### Production

1. Complete Developer Preview enrollment, restricted-scope verification, any
   required security assessment, and Paperclip Security review.
2. Configure only the production project credentials in production secrets.
3. Start with an internal allowlist and read tools.
4. Enable Ask-first draft and label tools only after production telemetry is
   clean.
5. Keep destructive and send-email capabilities blocked.
6. Keep the environment-specific connector kill switch available. When it is
   off, new authorization and refresh fail with an actionable error and never
   fall back to Google sign-in or another user's grant.

<a name="source-doc-connections-gmail--troubleshooting"></a>

#### Troubleshooting

| Symptom | Check |
| --- | --- |
| `redirect_uri_mismatch` | The client contains the exact environment callback, including scheme, host, port, path, and no extra slash. |
| Test user cannot consent | The account is listed under the environment project's Audience test users and is enrolled in Workspace Developer Preview. |
| Refresh fails after seven days | The external app is still in Testing. Reauthorize the test user; do not treat this as token-rotation failure. |
| One required capability is missing | Inspect the returned granted scope set. Keep the grant inactive if either exact required scope is absent. |
| Local or Tailscale return is rejected | Enroll the exact origin on Paperclip Cloud. Only loopback HTTP is allowed; Tailscale must use HTTPS. |
| Every signed request fails on environment | `CLOUD_HARNESS_CONNECTOR_ENVIRONMENT`, the enrollment record, and `PAPERCLIP_CLOUD_CONNECTOR_ENVIRONMENT` must agree. |
| The managed method is unavailable | Confirm the exact profile is in `CLOUD_HARNESS_CONNECTOR_GOOGLE_ENABLED_PROFILES` and its client id and secret reference are configured. |
| Login starts asking for Gmail | Stop the rollout. The login and Gmail clients or route namespaces have been mixed. |
| Connector is unavailable | Keep the grant in `needs_reauthorization` or an actionable unavailable state. Never use a login token or another environment's client. |
| Refresh reports `reason=PROVIDER_REAUTHORIZATION_REQUIRED` | The provider revoked, expired, or already rotated the grant, or the grant no longer matches the profile. Paperclip marks it `needs_reauthorization`; the user reconnects. `reason=PROVIDER_OPERATION_FAILED` is a provider or Cloud outage; retry later. |

<a name="source-doc-connections-gmail--references"></a>

#### References

- [Configure Google Workspace MCP servers](https://developers.google.com/workspace/guides/configure-mcp-servers)
- [OAuth 2.0 for web server applications](https://developers.google.com/identity/protocols/oauth2/web-server)
- [Google OAuth 2.0 policies](https://developers.google.com/identity/protocols/oauth2/policies)
- [Choose Gmail API scopes](https://developers.google.com/workspace/gmail/api/auth/scopes)
- [Google Workspace API user data and developer policy](https://developers.google.com/workspace/workspace-api-user-data-developer-policy)

---

<a name="source-doc-connections-google-workspace-service-consent"></a>

## Google Workspace service consent

来源 `doc/connections/GOOGLE-WORKSPACE-SERVICE-CONSENT.md`

<a name="source-doc-connections-google-workspace-service-consent--google-workspace-service-consent"></a>

### Google Workspace service consent

New Workspace setup uses one account connection and three service groups:
Gmail, Drive (including Docs, Sheets, and Slides), and Calendar. Every group
starts enabled with read and write access. The picker can disable groups or
choose read-only access. Chat, Contacts/directory, and cross-service search are
not offered. Existing individual-service connections remain compatible.

`GoogleWorkspaceServicesDialog` is shared by Apps and task-hosted setup.
It appears before creating an OAuth draft or starting reconnect. Cancel does
not create a connection. Reconnect reads the current subject's grant and
restores its saved request; failure to load never substitutes broader defaults.
Account-page reconnect calls without a new selection also restore the exact
subject's saved request on the server. Missing request/grant evidence blocks
reconnect until a service choice is supplied; new-account defaults never replace it.
The same service fields appear in Storybook's **Google Workspace → Service
consent preview → Production picker**. Storybook callbacks do not grant access.

The `workspaceServices` input accepts only nonempty combinations of `gmail`,
`drive`, and `calendar`, each `read` or `write`. The server derives exact scopes
from the shared closed registry. Default write access requests ten scopes.
Read & write Calendar adds `calendar.events.freebusy` to the per-service
`calendar.write` profile's two scopes, so free/busy lookups work over REST.
Grants made before that change still count as read & write Calendar.
Drive file creation is limited to app-opened/app-created files; Docs, Sheets,
and Slides have their respective editor scopes. Gmail uses `gmail.compose`
for draft creation; Google permits sending under that scope, but Paperclip's
closed tool allowlist still excludes sending.

Every selectable combination stays inside the 14 scopes submitted for Google
verification, kept as an explicit list in `GOOGLE_WORKSPACE_SUBMITTED_SCOPES`.
The server rejects an authorization request that carries any other scope. On
callback and refresh it ignores any other scope Google reports, on both the
managed and the customer-owned path.

Both customer OAuth and managed Cloud OAuth bind the request to durable OAuth
state. The broker must support nonempty `workspace.all` scope subsets, preserve
them in the provider URL and encrypted claim binding, and reject unknown scopes.
Refresh now signs the 14 as its binding, so the app must be deployed before the
broker narrows its `workspace.all` registry to the 14. Other managed profiles
retain their exact-set contract.

Only provider-reported consent enables tools. Callback and refresh cap effective
permissions to the saved request, including read-only implications of broader
Google grants. Accumulated grants cannot enable unselected services or writes.
Credential ownership, agent installations, action policies, company boundaries,
and single-use state remain under their existing enforcement paths.

Production readiness additionally requires the intended OAuth client and
`workspace.all` profile to be enabled on the target broker, a deployed app and
broker with matching contracts, and live reviewer-path verification. Passing
Storybook or fixture-backed OAuth tests does not establish Google verification
approval, production deployment, or a successful live grant.
