# Connection catalog N–Z

- [Neon](#source-doc-connections-neon)
- [PostHog connection](#source-doc-connections-posthog)
- [Railway](#source-doc-connections-railway)
- [MCP connector brand assets](#source-doc-connections-remote-mcp-brand-sources)
- [Independent MCP connectors — acceptance, 2026-09-21](#source-doc-connections-remote-mcp-live-acceptance)
- [Connections Security Threat Model](#source-doc-connections-security-threat-model)
- [Sentry](#source-doc-connections-sentry)
- [Automatic Slack app setup](#source-doc-connections-slack-automatic-setup)
- [Slack tools for connected agents](#source-doc-connections-slack-task-tools)
- [Smoke Lab — agent-driven browser runner (runbook)](#source-doc-connections-smoke-lab-browser-runner)
- [Smoke Lab — hands-on tutorial](#source-doc-connections-smoke-lab-tutorial)
- [Supabase](#source-doc-connections-supabase)
- [Superagent](#source-doc-connections-superagent)
- [Telem.AI connection](#source-doc-connections-telem)
- [Unikraft connection](#source-doc-connections-unikraft)
- [Vercel Connect credential source](#source-doc-connections-vercel-connect)
- [Deployment-configured native connector yield overrides](#source-doc-connections-native-connector-yield)
- [Slack app ownership and setup](#source-doc-connections-slack-setup)
- [Telegram agent chat setup](#source-doc-connections-telegram-setup)
- [Vercel deployment connection](#source-doc-connections-vercel)
- [Verified MCP connectors — 2026-10-08](#source-doc-connections-verified-mcp-qualification-2026-10-08)

<a name="source-doc-connections-neon"></a>

## Neon

来源 `doc/connections/NEON.md`

<a name="source-doc-connections-neon--neon"></a>

### Neon

Updated: 2026-10-02. Status: catalog definition reviewed against official
documentation and live provider metadata; live account qualification
outstanding.

Neon appears in Apps and uses Paperclip's shared remote-MCP OAuth connection,
vault, catalog, grants, policies, gateway, and audit trail. It is a resource
connection, not Paperclip sign-in. No plugin, provider-specific runtime code,
or database migration is required.

Paperclip connects to Neon's hosted MCP server at `https://mcp.neon.tech/mcp`.
The connection supports two explicit methods:

- browser OAuth, recommended for Neon accounts; or
- a Neon API key stored as a Paperclip secret and sent as an
  `Authorization: Bearer ...` header.

Paperclip does not silently fall back from OAuth to an API key. The selected
method is saved on the connection and reused for reconnects.

This curated connection is the polished route: it provides branding, optional
project pinning and read-only controls, field validation, and tailored
guidance. None of it is *required* to reach Neon's server. Neon can also be
connected generically from **Connect your own MCP server** by pasting
`https://mcp.neon.tech/mcp`, with no Paperclip-specific code involved. See
[Connecting any remote MCP server](CATALOG-A-M.md#source-doc-connections-generic-remote-mcp).

<a name="source-doc-connections-neon--service-involvement"></a>

#### Service involvement

Neon hosts both the MCP resource and its OAuth authorization service on the
same origin. Paperclip discovers the OAuth endpoints, dynamically registers the
client, stores returned credentials as secret references, and handles the
callback at `/api/tools/oauth/callback`. No Paperclip-operated vendor relay is
involved; cloud and self-hosted instances use the same path.

```mermaid
sequenceDiagram
    actor A as Administrator
    participant P as Paperclip
    participant M as mcp.neon.tech

    A->>P: Choose Sign in with Neon
    P->>M: GET /.well-known/oauth-protected-resource/mcp
    M-->>P: Authorization server: https://mcp.neon.tech
    P->>M: GET /.well-known/oauth-authorization-server
    M-->>P: authorize, token, register, revoke endpoints; scopes read, write
    P->>M: POST /api/register (dynamic client registration)
    M-->>P: Client registration
    P-->>A: Open browser authorization (scope: read write, PKCE S256)
    A->>M: Approve access
    M-->>P: Redirect to /api/tools/oauth/callback
    P->>M: POST /api/token (authorization code)
    M-->>P: Access and refresh tokens
    P->>M: tools/list on /mcp with optional projectId and readonly query
    M-->>P: Neon tool catalog
```

The hosted endpoints retrieved on 2026-10-02:

| Purpose | Endpoint |
| --- | --- |
| MCP resource (Streamable HTTP) | `https://mcp.neon.tech/mcp` |
| Protected-resource metadata | `https://mcp.neon.tech/.well-known/oauth-protected-resource/mcp` |
| Authorization-server metadata | `https://mcp.neon.tech/.well-known/oauth-authorization-server` |
| Authorize | `https://mcp.neon.tech/api/authorize` |
| Token | `https://mcp.neon.tech/api/token` |
| Dynamic client registration | `https://mcp.neon.tech/api/register` |
| Revoke | `https://mcp.neon.tech/api/revoke` |
| Paperclip callback | `/api/tools/oauth/callback` |

The authorization server advertises `code` responses, PKCE `S256`,
`authorization_code` and `refresh_token` grants, `none` client authentication
for registered public clients, and exactly two scopes: `read` and `write`.
Paperclip requests both so the connection has the write surface described
below; the read-only switch narrows the server itself rather than the token.
Caller widening beyond the reviewed scopes is rejected.

Neon's older SSE endpoint (`https://mcp.neon.tech/sse`) is deprecated and
returns `410 Gone` on or after 2026-10-01. Paperclip does not offer it.

<a name="source-doc-connections-neon--administrator-setup"></a>

#### Administrator setup

1. In **Apps → Browse**, choose **Neon**.
2. Explicitly choose **Sign in with Neon** or **Use an API key**.
3. Continue directly with Neon's defaults. No project ID is required.
4. Open **Advanced** only when you need to pin the connection to one
   **project ID** or force **Read-only mode**.
5. For OAuth, continue through browser consent. For API-key setup, create a
   key in Neon Console → **Settings → API keys** and paste it into Paperclip.
   Prefer a project-scoped key, which Neon limits to one project with Editor
   rights; personal and organization keys reach every project the account can
   access. Never put the key in connection configuration or a URL.
6. Review discovered actions on the connection's **Permissions** screen. Every
   discovered action starts **Allowed**, including writes and destructive
   actions. Set deletion, branch reset, and compute mutations to **Ask first**
   where operator review is wanted.

Use a public HTTPS Paperclip origin or a loopback HTTP origin such as
`http://localhost:3100`. A plain HTTP tailnet hostname is not loopback; use
HTTPS or change the local canonical origin before connecting.

When configured, Paperclip appends `projectId=<id>` and `readonly=true` as
query parameters on the server URL, exactly as Neon documents. The same URL is
used for catalog discovery and tool execution, and a caller cannot override it.
Neon documents a repeatable `category=<name>` filter as well; Paperclip's
tenant fields serialize lists as one comma-joined value, so that filter is not
offered. Use the per-action Off / Ask first / Allowed controls to narrow the
catalog instead.

<a name="source-doc-connections-neon--capabilities-and-policy"></a>

#### Capabilities and policy

The catalog is discovered live from the actual provider schemas. Neon groups
its tools into these categories:

| Category | What the tools do | Classification |
| --- | --- | --- |
| `docs` | Look up Neon documentation | Read |
| `schema`, `observability` | Inspect tables and columns, compare schemas, query logs, check availability | Read; may expose application data |
| `projects`, `branches`, `endpoints` | List, create, describe, delete projects and branches; manage roles, databases and computes | Write or destructive |
| `snapshots` | Create, restore and schedule snapshots | Write or destructive |
| `querying` | Execute SQL, apply schema changes, run diagnostics | Write; read-only mode limits SQL to `SELECT` |
| `neon_auth`, `data_api` | Provision Neon Auth, manage OAuth providers, enable or disable the Data API | Write |
| `functions`, `storage` | Deploy functions, manage buckets and objects | Write or destructive |

Neon enforces the account, organization, and project permissions behind the
credential. The optional project pin and read-only switch are enforced by
Neon's server, not by Paperclip. `requiredResourceFilters: ["project"]` is
reviewed policy metadata that names the boundary operators should set; it is
not a local allowlist.

Neon's own guidance: the hosted server grants broad database management
capabilities, so always review and authorize actions before execution, and
prefer development or testing projects over production data.

<a name="source-doc-connections-neon--vendor"></a>

#### Vendor

- App key: `neon`
- App name: Neon
- Reuse classification: MCP-direct
- Reason for classification: official hosted Streamable HTTP server with
  RFC 7591 dynamic registration and documented bearer API keys; common fields
  represent every documented option Paperclip can serialize.
- Security tier: S4
- Plugin needed? No.

<a name="source-doc-connections-neon--transport-and-auth"></a>

#### Transport and auth

- Transport: `mcp_remote`
- Endpoint: `https://mcp.neon.tech/mcp`
- Auth modes: OAuth (DCR, PKCE) or API key
- OAuth scopes: `read`, `write` (explicit, reviewed)
- Key scope: whatever the Neon key carries; Paperclip cannot widen it
- Credential owner: company or user grant through the standard access screen
- Secret storage: `company_secrets` refs only
- Revocation: Neon publishes `/api/revoke`; Paperclip removal revokes the
  grant and deletes stored secrets

<a name="source-doc-connections-neon--resource-filters"></a>

#### Resource filters

- Required filters: none on the default path
- Optional filters: `projectId` (query `projectId`), `readOnly` (query
  `readonly=true`, omitted when off)
- Write-enabling filters: none; writes depend on the credential and on
  read-only mode being off
- Filters enforced by: Neon's hosted server

<a name="source-doc-connections-neon--manifest"></a>

#### Manifest

- slug: `neon`; name: Neon; categories: `data`
- branding: `/brands/apps/neon.png` (official touch icon, both themes)
- docsUrl: `https://neon.com/docs/ai/neon-mcp-server`
- methods: `mcp-oauth` (Sign in with Neon, `dcr`), `mcp-api-key` (Use an API
  key, `customer`, `Authorization: Bearer` header)
- tenantFields: `projectId` (text, advanced, `^[a-z0-9-]+$`, max 64),
  `readOnly` (checkbox, advanced, default off)
- riskTier: S4; requiredResourceFilters: `project`
- urlPatterns: `https://mcp.neon.tech/*`; redirectConstraints:
  `https-or-loopback-http`

Source of truth: the `neon` block in `scripts/ingest-app-definitions.mjs`, the
ledger row in `packages/shared/src/self-serve-mcp-research.json`, and the two
reviews in `doc/connections/tool-method-permission-reviews.json`. Regenerate
with `pnpm connections:ingest-app-definitions` (or `--definitions-only`
without the research corpus).

<a name="source-doc-connections-neon--wizard-path"></a>

#### Wizard path

- User path: Apps → Browse → Neon → method → Access → Connect.
- Configuration steps: none required; Advanced holds project pin and
  read-only mode.
- Error states: discovery or OAuth failures stay inline on Connect with a
  retry of the same saved connection; an invalid project ID is rejected before
  the provider is contacted.
- Redacted metadata shown: method, pinned project ID, read-only flag. Tokens
  and keys are never shown.

<a name="source-doc-connections-neon--governance-defaults"></a>

#### Governance defaults

- Default profile and bindings: the standard connection profile; every
  discovered action starts Allowed under the current product default.
- Policies: operators narrow destructive categories to Ask first or Off on the
  Permissions screen.
- Quarantine rules: the shared defaults; no Neon-specific exceptions.

<a name="source-doc-connections-neon--brand-provenance"></a>

#### Brand provenance

Neon's own app icon, the black tile with the green logomark, is used because the
bare logomark from the brand kit is a thin outline that reads weakly at 24–36px
on the light frame. The file is Neon's official touch icon, copied byte-for-byte
on 2026-10-02 and used unchanged in both themes (Neon's brand colours are
black and `#34D59A`).

| File | Source | SHA-256 |
| --- | --- | --- |
| `ui/public/brands/apps/neon.png` (180×180) | `https://neon.com/apple-touch-icon.png`, the icon linked from `https://neon.com/` | `a6cf4b0772b06a5a64ccfefbfb8b7a1af56e0876eb10c9052f43c8624f4a0b61` |

The brand kit at `https://neon.com/brand` publishes the bare logomark as SVG
(light and dark colour variants) but no vector of the tile; the raster official
icon is preferred over a locally composed SVG so the artwork stays the
vendor's own.

<a name="source-doc-connections-neon--validation-hook"></a>

#### Validation hook

- Environment: definition review on 2026-10-02 against `origin/master`;
  no Neon account was used.
- Metadata probe: both `.well-known` documents above returned HTTP 200 with the
  endpoints and scopes recorded here. An unauthenticated `initialize` on
  `/mcp` returned HTTP 401 with
  `WWW-Authenticate: Bearer ... resource_metadata="https://mcp.neon.tech/.well-known/oauth-protected-resource/mcp"`.
- Deterministic tests: manifest shape, store visibility, artwork, reviewed
  scopes, scope-widening rejection, URL projection of the project pin and
  read-only flag, and invalid project ID rejection.
- Connect evidence, catalog evidence, allowed read, governed write,
  denied case, revoke, audit: not run. Each exposed method still needs the
  full live lifecycle with a Neon development project before this connection
  is considered qualified.

---

<a name="source-doc-connections-posthog"></a>

## PostHog connection

来源 `doc/connections/POSTHOG.md`

<a name="source-doc-connections-posthog--posthog-connection"></a>

### PostHog connection

Paperclip connects to PostHog's hosted MCP service at
`https://mcp.posthog.com/mcp`. The connection supports two explicit methods:

- browser OAuth, which is recommended for hosted PostHog accounts; or
- a PostHog personal API key stored as a Paperclip secret and sent as an
  `Authorization: Bearer ...` header.

The retained [Vercel Connect](#source-doc-connections-vercel-connect) implementation can reference
a connector managed in Vercel without storing a PostHog bearer. That preview's
new-connection UI is currently withheld; the supported product path remains
PostHog OAuth or an API key managed directly by Paperclip.

Paperclip does not silently fall back from OAuth to an API key. The selected
method is saved on the connection and reused for reconnects.

This curated connection is the polished route and is what most users should use:
it provides branding and optional project/read-only/feature/tool controls,
field validation, and tailored guidance. None of it is *required* to reach
PostHog's MCP server. Since [PAP-17087](/PAP/issues/PAP-17087), PostHog can also
be connected generically from **Connect your own MCP server** by pasting
`https://mcp.posthog.com/mcp` — with a personal API key, with explicit headers, or
through browser sign-in — with no Paperclip-specific code involved. See
[Connecting any remote MCP server](CATALOG-A-M.md#source-doc-connections-generic-remote-mcp).

<a name="source-doc-connections-posthog--service-involvement"></a>

#### Service involvement

PostHog hosts both the MCP resource and OAuth authorization service. Paperclip
discovers the OAuth endpoints, dynamically registers the client when needed,
stores returned credentials as secret references, and handles the callback at
`/api/tools/oauth/callback`. No Paperclip-operated vendor relay is involved.

```mermaid
sequenceDiagram
    actor A as Administrator
    participant P as Paperclip
    participant M as mcp.posthog.com
    participant O as oauth.posthog.com

    A->>P: Choose PostHog sign-in
    P->>M: Discover protected-resource metadata
    M-->>P: Authorization server metadata URL
    P->>O: Discover endpoints and register OAuth client
    O-->>P: Client registration
    P-->>A: Open browser authorization
    A->>O: Approve access
    O-->>P: Redirect to /api/tools/oauth/callback
    P->>O: Exchange authorization code
    O-->>P: Access and refresh tokens
    P->>M: tools/list with optional project and catalog controls
    M-->>P: PostHog tool catalog
```

The current hosted endpoints are:

| Purpose | Endpoint |
| --- | --- |
| MCP resource | `https://mcp.posthog.com/mcp` |
| Protected-resource metadata | `https://mcp.posthog.com/.well-known/oauth-protected-resource/mcp` |
| Authorization-server metadata | `https://oauth.posthog.com/.well-known/oauth-authorization-server` |
| Authorize | `https://oauth.posthog.com/oauth/authorize/` |
| Token | `https://oauth.posthog.com/oauth/token/` |
| Dynamic client registration | `https://oauth.posthog.com/oauth/register/` |
| Revoke | `https://oauth.posthog.com/oauth/revoke/` |
| Paperclip callback | `/api/tools/oauth/callback` |

Redirect-URI constraints and token lifetimes remain provider-controlled and
must be rechecked during credentialed QA; Paperclip does not encode guessed
values for either.

<a name="source-doc-connections-posthog--administrator-setup"></a>

#### Administrator setup

1. In **Apps → Browse**, choose **PostHog**.
2. Explicitly choose **Sign in with PostHog** or **Use a personal API key**.
3. Continue directly with PostHog's defaults. No project ID is required.
4. Open **Advanced** only when you need to pin the connection to a numeric
   project ID, force **Read-only mode**, use a customer-owned OAuth app, or
   narrow the catalog with **Feature groups** or **Individual tools**.
5. The default setup requests all feature groups and tools. Paperclip fixes
   the advanced response mode to individual tools so each
   action can be governed; CLI mode is unavailable until nested execution is
   governed.
6. For OAuth, continue through browser consent. For API-key setup, create a
   personal API key using PostHog's **MCP Server** preset and paste it into
   Paperclip. Never put the key in connection configuration or a URL.
7. Review discovered actions. Every discovered action starts **Allowed**,
   including writes and destructive actions. Unknown PostHog tools are still
   classified as write risk so operators can identify and narrow them when needed.

When configured, Paperclip sends the optional project pin as the
`x-posthog-project-id` managed header. Without it, PostHog keeps an active
project and exposes its project-switching tool. Pinning removes that switching
capability. Paperclip sends configured `readonly`, `features`, `tools`, and
internally managed `mode` values as query parameters. Leaving the optional
feature and tool filters blank exposes the
full catalog. The managed header is identical during catalog discovery and tool
execution, and a caller cannot override it. PostHog documents these options in its [MCP
overview](https://posthog.com/docs/model-context-protocol) and [MCP
FAQ](https://posthog.com/docs/model-context-protocol/faq).

PostHog does not charge for MCP requests themselves, but the actions they
perform can consume normal PostHog usage or AI credits.

---

<a name="source-doc-connections-railway"></a>

## Railway

来源 `doc/connections/RAILWAY.md`

<a name="source-doc-connections-railway--railway"></a>

### Railway

Updated: 2026-09-16. Status: implementation review; live provider qualification outstanding.

Railway appears in Apps and uses Paperclip's shared remote-MCP OAuth connection,
vault, catalog, grants, policies, gateway, and audit trail. It is a resource
connection, not Paperclip sign-in. No plugin or database migration is required.

<a name="source-doc-connections-railway--connect-and-use"></a>

#### Connect and use

1. Open Apps → Railway → Connect.
2. Sign in to Railway and choose the workspaces offered on its consent page.
   If dynamic registration is rejected, supply a registered Railway OAuth client
   in the existing customer-client setup. Local loopback consent has succeeded;
   HTTPS and customer-client registration still require qualification. Do not supply a Railway project token to
   the hosted MCP endpoint.
3. Review the discovered actions. Install the connection for selected agents.
   Active actions start Allowed under the current product default. Choose Ask
   first for deployment actions or commands that need operator review.
4. Refresh actions to check API access. Paperclip uses the hosted `list-workspaces`
   read to discover a workspace, then makes a bounded project query with that
   explicit workspace ID and the actual OAuth credential before adding direct tools.
   Account-wide project queries are not valid probes for workspace-scoped consent.
   Railway documents OAuth access to GraphQL, but a hosted-MCP token is not
   assumed to have a suitable audience. Rejection leaves hosted tools available
   and direct operations unavailable. No other credential is used as a fallback.
5. Have an agent list projects, services and environments through the gateway,
   then inspect an explicit service/deployment target. Never paste OAuth tokens
   or private SSH keys into agent prompts or runtime configuration.

Use a public HTTPS Paperclip origin, or a loopback HTTP origin such as
`http://localhost:3100`. The shared callback is `/api/tools/oauth/callback`.
The configured canonical auth origin controls the callback. A plain HTTP tailnet
hostname is not loopback; use HTTPS or change the local canonical origin before
connecting. Loopback consent succeeded locally; HTTPS still needs live proof.

<a name="source-doc-connections-railway--capabilities-and-policy"></a>

#### Capabilities and policy

| Action | Scope and limits | Classification |
| --- | --- | --- |
| Hosted project/service listing and feature-flag reads | Actual discovered schemas; provider credential scope | Read for reviewed names |
| Hosted `get-logs` | Deployment or service logs, using the provider's discovered schema and credential scope | Read; sensitive application data |
| Other hosted actions | Actual discovered schemas; provider credential scope | Write or destructive |
| Hosted `railway-agent` and `accept-deploy` | Disabled at discovery and denied at dispatch, including normalized aliases | Destructive; unavailable |
| `paperclip-railway-list-projects`, `list-services`, `list-environments` | Explicit workspace ID for projects, project ID for services/environments; 1–100 results per page, cursor ≤512 characters | Read |
| `service-status`, `list-deployments`, `deployment-status` | Explicit project/environment/service IDs; deployment ID where applicable | Read |
| `read-logs` | Build/runtime; ≤500 lines; time bounds/filter; ≤64 KiB of log entries | Read; sensitive application data |
| `redeploy`, `restart`, `rollback` | Exact deployment membership checked before mutation | Destructive |
| `deploy-revision` | Unavailable: the provider mutation cannot atomically bind the approved repository and commit; old catalog entries and calls are blocked | Destructive; unavailable |
| `run-command` | Exact running deployment/container instance, ≤60 seconds, ≤64 KiB combined output | Destructive; broad privileged access |

Direct tool names have the `paperclip-railway-` prefix. Railway may not shadow
this reserved namespace. These are fixed first-party gateway operations, not a
REST catalog entry or arbitrary GraphQL passthrough. GraphQL responses have a
1 MiB hard limit, redirects are refused, provider error bodies are not surfaced,
and deployment mutations are never automatically retried. After a timeout or
ambiguous error, inspect status before retrying. Redeploy returns the provider's
resulting deployment ID; restart/rollback use the provider's
boolean result and exact target ID rather than inventing a new deployment ID.

Railway enforces the workspace/account permissions granted by consent. The
project/environment/service labels in the catalog are **not local allowlists**.
Dedicated operations verify that all supplied IDs belong to the same target.
They do not narrow a workspace-wide credential to one service. Use provider
access controls and explicit Paperclip action policies to constrain authorization.
Hosted tool arguments and filters do not establish authorization boundaries.

Read-only scripts can call the assigned hosted `get-logs` action with the
same permissions as a direct call. For an existing connection, use **Refresh
actions** to update its classification. Changed provider schemas still require
catalog review.

The broad hosted Railway agent can perform multiple internal operations; a
request to read logs does not make it read-only. Staged changes accepted by
`accept-deploy` cannot be bound to the exact changes reviewed here. Both are
blocked by a narrow provider policy. Other providers and global defaults are
unchanged. New or changed Railway schemas are quarantined after initial discovery,
including reconnect flows that normally enable newly discovered actions.

Source deployment (`paperclip-railway-deploy-revision`) is also blocked. The
`serviceInstanceDeployV2` mutation accepts a commit SHA but cannot atomically
verify the approved repository. A separate repository check can race a provider
configuration change. Paperclip therefore offers 11 direct actions and no source
deployment action. Calls saved by an older server are denied before upstream
execution, including normalized aliases; refreshing actions marks their catalog
entries disabled. Source deployment requires an atomic provider binding before
it can be re-enabled. Redeploy uses an existing deployment's previous image.

<a name="source-doc-connections-railway--container-access"></a>

#### Container access

The connection's Permissions page includes Container access:

1. Select an authorization and generate a dedicated Ed25519 key.
2. Register its **public** key in the Railway account associated with that
   authorization. Workspace key management can require workspace-admin rights.
3. Supply an independently verified `ssh.railway.com` known_hosts line. A key
   collected over an untrusted connection is not verification. No trust-on-first-use
   or host-key-check bypass is provided.
4. Enable access, then grant the Run command action to trusted agents.

The private key stays in the instance vault, attached to one exact grant.
Personal keys retain their owner binding. Each command resolves that grant's key
after normal company/run/grant/policy checks. It uses a fresh temporary directory,
0600 key files, a fixed system OpenSSH executable, a minimal environment, and no
ambient SSH agent, user configuration, host directory, forwarding, or shared
control socket. Files are removed on success, error, timeout and cancellation.
The process must confirm remote command completion; SSH exit code zero alone is
insufficient. Noninteractive commands receive no stdin.

SSH connects to a deployed service **container**, not the underlying Railway host.
The SSH username is a deployment **instance** ID, checked against that deployment.
Commands can read secrets, change data, and make network calls. They can accomplish
mutations internally even if a dedicated deployment action is Ask first. Per-tool
policy cannot approve each shell sub-operation. Log and command output is sensitive;
known credentials and recognized secret patterns are redacted, but arbitrary
application secrets cannot all be recognized.

The default gateway budget includes the requested command timeout plus ten seconds
for target checks, capped at sixty seconds. An explicit caller deadline takes
precedence and can stop the command earlier. Timeout/cancellation terminates the
local SSH connection. Remote child process
termination is not guaranteed. Persistent interactive sessions, file upload,
unrestricted Railway CLI use and arbitrary local workspace deployment are out
of scope. Source deployment is unavailable as described above.

Removing the container key deletes local private material and its grant binding
in one transaction, including for revoked grants or disconnected connections.
Reconnect preserves the key binding. Also remove the public key in Railway to
revoke provider-side enrollment. Revoking the grant blocks new upstream executions. The shared gateway can replay
already completed results from invocation history; a replay does not contact
Railway. Revocation does not recall commands already running remotely.

<a name="source-doc-connections-railway--protocol-qualification-record"></a>

#### Protocol qualification record

Public probes and official documentation checked 2026-09-13:

| Property | Evidence / remaining qualification |
| --- | --- |
| Endpoint | Exact `https://mcp.railway.com` or root slash; other paths, query strings and lookalike hosts are not bridged |
| Transport | Provider documents hosted MCP; unauthenticated Streamable HTTP initialize POST with JSON/SSE Accept returns HTTP 401 |
| Challenge | `Bearer realm="mcp", resource_metadata="https://mcp.railway.com/.well-known/oauth-protected-resource"` |
| Protected resource | Resource `https://mcp.railway.com`, issuer `https://backboard.railway.com`, header bearer |
| Authorization | `/oauth/auth?resource=https%3A%2F%2Fbackboard.railway.com` on issuer; generic OAuth flow binds the requested MCP resource |
| Token / registration | `/oauth/token`, `/oauth/register` advertised on issuer |
| Revocation endpoint | Not advertised in observed metadata; local gateway revocation is enforced independently |
| Registration | DCR advertised, customer client supported by docs; no CIMD advertisement. Loopback automatic consent succeeded; public HTTPS and customer-client consent unproven |
| PKCE | S256 advertised and exercised by deterministic fixture |
| Scopes | Advertised: openid, profile, email, offline_access, workspace:member. Request openid/offline_access/workspace:member with prompt=consent |
| Refresh | Refresh grant advertised; docs require offline_access and explicit consent. Fixture covers failure; live refresh pending |
| Tool schemas | Live tools/list captured locally: 46 hosted actions, including narrow `get-status` and `get-logs`; 44 active after the two blocked opaque actions |
| Plan / approval | Account and appropriate workspace permissions required; plan limits, app approval and SSH enrollment permissions need verification on the test account |

Sources: [hosted MCP](https://docs.railway.com/ai/mcp-server),
[OAuth](https://docs.railway.com/integrations/oauth),
[OAuth tokens](https://docs.railway.com/integrations/oauth/login-and-tokens),
[consent/scopes](https://docs.railway.com/integrations/oauth/scopes-and-user-consent),
[GraphQL](https://docs.railway.com/integrations/api),
[SSH](https://docs.railway.com/cli/ssh), and
[official CLI GraphQL schema and commands](https://github.com/railwayapp/cli/tree/ac4f16e5f3db047b941bf0b9ac3be388e7c73697).
Brand marks were sanitized from the inline SVG at
[Railway's official homepage](https://railway.com) on 2026-09-13. The original mark
contains the Railway train silhouette; the dark variant changes only its fill
for contrast. The public
manifest contains runtime artwork paths; this record retains source provenance.

<a name="source-doc-connections-railway--recovery"></a>

#### Recovery

- Cancelled consent: use Connect again; cancelled callback state cannot be reused.
- Expired/revoked OAuth or refresh failure: reconnect the affected authorization.
  Raw provider error descriptions and tokens are not shown.
- Insufficient API permissions: verify workspace access, reconnect, then refresh
  actions. Direct tools stay unavailable until the API probe succeeds.
- Restricted environment (`railway_environment_restricted`): Railway Environment
  RBAC lets non-admin members see a restricted environment but not read its
  services, deployments or logs. When a target read is denied, the client checks
  `canAccess` and reports this code instead of a consent error. Ask a project
  admin for access; reconnecting does not help. `list-environments` returns
  `canAccess` for each environment.
- An older preview reported a generic deployment error immediately after consent:
  its API probe omitted the workspace ID. Refresh actions with the current server;
  reconnect is unnecessary when the selected workspace is already authorized.
  New direct actions remain quarantined until reviewed.
- Missing service or mismatched IDs: list current resources and use one consistent
  project/environment/service/deployment target. No mutation precedes validation.
- Railway unavailable/rate-limited: wait, inspect status, then retry deliberately.
- SSH not configured or host-key mismatch: verify enrollment and host identity
  through the provider; update the connection setup. Do not disable host checks.

<a name="source-doc-connections-railway--verification-and-release-gate"></a>

#### Verification and release gate

`railway.test.ts` covers fixed API dispatch, bounds, errors, target checks and
credential redaction, including source-deployment denial with no upstream request.
`railway-ssh.test.ts` covers isolated SSH state, completion,
output limits, timeout, cancellation and cleanup. `railway-connection.test.ts`
uses observed metadata with synthetic provider responses to exercise the shared
OAuth/catalog/grant/gateway lifecycle and denies retired source-deployment catalog
entries before refresh. The fixture explicitly does not claim an
authenticated provider tool capture. Shared generic MCP suites cover callback
state/issuer binding, consent cancellation and credential handling.

Independent security review accepted the architecture for local preview on
2026-09-13. The operator subsequently completed local consent. A follow-up live
check reproduced HTTP 200 with `Not Authorized` for account-wide projects, while
the same credential succeeded with an explicit workspace. After the fix, catalog
refresh reported API access available, 44 active hosted actions, two disabled
actions, and 12 new direct actions quarantined for review. Direct project,
service and environment reads succeeded; the inspected project had no services,
so deployment status and logs could not be exercised. No provider mutation ran.
That preview included source deployment; the 2026-09-16 security fix removes it
and blocks existing entries, leaving 11 supported direct actions.

Full release acceptance remains outstanding. The operator must identify a
disposable service and deployment for the remaining checks.
Required live proof: HTTPS and supported loopback consent; actual catalog capture;
agent gateway read/logs; rejected Ask-first write with no upstream mutation;
approved scoped redeploy and resulting deployment; refresh/reconnect; revoked
grant denial; enrolled SSH key, harmless command, wrong-target denial,
timeout/cancellation, key removal and provider cleanup. The successful direct
read diagnostic does not replace the required agent-through-gateway proof.

Regenerate with `pnpm connections:ingest-app-definitions --definitions-only` when
the external research corpus is unavailable. This preserves its ingestion report.
Run targeted suites, shared definitions, `pnpm check:token-gates`, then the full
repository checks before release. See [the verification record](VERIFICATION.md#source-doc-connections-railway-review) for actual results.

Rollback: remove Railway's curated slug/promotion and setup panel to stop new
setup; disable direct runtime dispatch if needed. Preserve connection rows,
grants, vault records and the generic remote-MCP path. Existing connections must
remain recoverable and disconnectable. Remove registered SSH keys deliberately;
do not delete provider projects or application data as rollback.

---

<a name="source-doc-connections-remote-mcp-brand-sources"></a>

## MCP connector brand assets

来源 `doc/connections/REMOTE-MCP-BRAND-SOURCES.md`

<a name="source-doc-connections-remote-mcp-brand-sources--mcp-connector-brand-assets"></a>

### MCP connector brand assets

Retrieved 2026-09-21 from the providers’ own sites for the independent connector
design review. Brand-library membership does not publish a catalog connector.
The four connectors are available for setup by default. No experimental flag is required.
Zapier and Composio reuse the existing reviewed local marks.

| File | Source | SHA-256 |
| --- | --- | --- |
| `ui/public/brands/apps/arcade.png` | [Arcade site touch icon](https://www.arcade.dev/_astro/webclip.BYnZsC5R.png), linked from [arcade.dev](https://www.arcade.dev/) | `5b3704e210b6dc70fffab260d5416624f37db19108399a6d2c18c848d33465ad` |
| `ui/public/brands/apps/executor.png` | [Executor site icon](https://executor.sh/favicon-192.png), linked from [executor.sh](https://executor.sh/) | `e5fd761a0cd80d51d451cc06e9e6d0236dcc39317248a13ac5db5fcf4d52d0ca` |
| `ui/public/brands/apps/telem.svg` | [Telem.AI mark](https://telem.ai/logos/telem-icon.svg), published on [telem.ai](https://telem.ai/) (retrieved 2026-10-06) | `c65ebca449f1c5ceef874ac912ea43c919315f465304a2f9e63f5d04ac0d769d` |
| `ui/public/brands/apps/telem-dark.svg` | [Telem.AI dark mark](https://telem.ai/logos/telem-icon-dark.svg), published on [telem.ai](https://telem.ai/) (retrieved 2026-10-06) | `a2735231c47371c9247ffb9168ab0c2e684403d7c4d94a6ba9f48a71bbd14145` |

Both files preserve provider artwork without recoloring. Both Telem.AI files are byte-identical to the published files: `telem-dark.svg` is Telem.AI's own published dark variant, not a recolor. The shared AppLogo
provides the standard gray frame and contained padding. Arcade’s SVG favicon
wrapped embedded raster content; the 180px touch icon linked by the same official
page was used to satisfy the repository’s artwork safety checks.

---

<a name="source-doc-connections-remote-mcp-live-acceptance"></a>

## Independent MCP connectors — acceptance, 2026-09-21

来源 `doc/connections/REMOTE-MCP-LIVE-ACCEPTANCE.md`

<a name="source-doc-connections-remote-mcp-live-acceptance--independent-mcp-connectors--acceptance-2026-09-21"></a>

### Independent MCP connectors — acceptance, 2026-09-21

Test environment: an isolated development worktree with a fresh database and organization. No production data was cloned. The API served the compiled UI with browser-reachable OAuth callbacks. Detailed account and local-instance evidence remains in a private acceptance report.

The initial delivery was experimental. MCP aggregators are now available by default at the maintainer's request. The historical live evidence below is unchanged: three providers have real browser and real agent proof, while Zapier still lacks complete live acceptance. Removing the setup gate does not supply that missing proof. Simulations are recorded separately below.

<a name="source-doc-connections-remote-mcp-live-acceptance--default-on-rollout--2026-09-24"></a>

#### Default-on rollout — 2026-09-24

Zapier, Arcade, Composio Connect, and Executor are available by default on self-hosted and managed instances. No experimental setting is required for catalog discovery, setup, reconnect, OAuth, or agent connection search. The retired `enableMcpAggregators` setting is ignored, including saved `false` values. Connection authorization, agent access, tool permissions, and external-provider choice still apply. The legacy Composio API-key broker and child connections remain retired; see [Composio broker retirement](CATALOG-A-M.md#source-doc-connections-composio-broker-retirement).

The maintainer explicitly requested removal of the experimental gate for all four existing connectors. This rollout follows that request as a scoped exception to the playbook's live-acceptance prerequisite; it does not change the general requirement for new connectors. Zapier's missing live proof remains recorded below and is not a passing acceptance result.

Focused regression tests cover default-on settings, ignored stored and managed opt-outs, cached catalog visibility, all four direct and inline setup routes, successful server setup and discovery, agent fallback with provider choice, and removal of the Settings toggle. The former flag-off rejection test was replaced; there is no longer a flag-based setup rejection before network or credential writes.

<a name="source-doc-connections-remote-mcp-live-acceptance--live-results"></a>

#### Live results

| Provider | Functional correctness | UX readiness | Observed account, catalog, and actual results |
| --- | --- | --- | --- |
| Arcade | Passed OAuth setup, Test, real agent, Off, Ask first, denied agent, catalog additions/removal, reconnect, disconnect, and restoration. | Ready for the tested gateway OAuth flow after the fixes below. | Dedicated test gateway with a verified GitHub account. Started with 4 exposed tools, added two read actions, then removed one (5 remain). `Github.GetRepository` returned `paperclipai/paperclip`, branch `master`, repository ID `1170821064`. |
| Composio | Passed default endpoint OAuth, Test, real agent, Off, Ask first, denied agent, refresh, reconnect, disconnect, and restoration. | Ready for Composio Connect. Optional GitHub app consent remains at GitHub's user-verification screen; this does not block the verified DeepWiki action. | Verified provider account; 11 meta tools. Search discovered `DEEPWIKI_MCP_READ_WIKI_STRUCTURE`; Multi Execute returned the real Paperclip documentation hierarchy, 1 success / 0 errors. The real agent repeated discovery and execution. |
| Executor | Passed workspace OAuth, Test, real agent, Off, Ask first, denied agent, refresh, reconnect, disconnect, and restoration. Provider approve/resume, decline, cancel, and Paperclip approval → provider approval were exercised. | Ready for the tested hosted workspace with model-side resume. Decline/cancel copy now describes the deliberate outcome rather than suggesting a retry. | Dedicated test workspace with a verified provider account; 7 tools. Execution returned integration slugs `executor`, `context7`. A disposable Context7 read paused for approval; resuming the same execution returned real React library IDs. |
| Zapier | Live proof blocked after provider setup; production integration and deterministic tests are implemented. | Approved setup design and Storybook checks pass. Real URL-paste workflow still needs completion. | Created a dedicated Managed-mode server with Google Sheets Find Spreadsheet / Get Spreadsheet by ID, using an existing test account. Its generated credential is masked. Copy buttons returned an empty clipboard through automation. No Paperclip credential has been entered or live tool call made. |

The real Paperclip agent used a vaulted model credential. No secret value is stored in this report or the source tree.

<a name="source-doc-connections-remote-mcp-live-acceptance--agent-evidence"></a>

##### Agent evidence

- Gateway acceptance task: six real gateway calls; Arcade repository read and Executor skills → search → integrations list.
- Execution and disabled-tool task: Composio discovery and DeepWiki execution returned actual headings including Overview, Core Concepts, Getting Started, Server Architecture, and User Interface. Arcade's Off tool was absent from callable discovery. Executor public helper paths were readable and executable.
- Revocation and access-denial task: disconnected Arcade exposed no tools; ungranted Composio exposed no tools and reported that identity/access needed review. Executor remained available and returned its actual integration list. This verifies cross-connection isolation through a real agent.

<a name="source-doc-connections-remote-mcp-live-acceptance--governance-and-lifecycle-evidence"></a>

##### Governance and lifecycle evidence

- Arcade CountStargazers Off prevented a Test call and disappeared from the real agent's tool surface. GetRepository Ask first made no call until “Allow once”; the saved Test result then showed the actual repository response.
- Composio Multi Execute Off prevented Test execution. Search Ask first completed only after Paperclip review. Removing all agent access made Search Off despite its saved Ask first choice.
- Executor skills Off prevented testing. Removing agent access also prevented execute despite an Ask first choice. A separately allowed execution paused at the provider, preserving its execution ID. Inline acceptance resumed that ID; decline and cancel each stopped their respective execution. Paperclip Ask first → Allow once → provider pending survived navigation to Review and back.
- Arcade catalog refresh enabled newly added GetFileContents and GetIssue automatically, preserved CountStargazers Off and GetRepository Ask first, and removed GetIssue after its removal upstream. Composio/Executor refreshes retained their stable catalogs and rules. Provider-controlled additions to Composio's meta catalog were not manufactured; changed-catalog fixtures cover the common path.
- All three OAuth reconnects retained an empty agent selection and existing Off/Ask first choices. Reloaded screens agreed with effective Test access.
- Disconnected each through the real UI. Subsequent requests for previously valid Test actions returned HTTP 404 `tool_not_found` for all three. Reconnected through Apps and verified fresh Arcade repository, Composio search, and Executor skills calls. The three connections are left connected with default permissions for review.
- Removed the temporary Executor `context7.*` approval policy after testing. The dedicated test gateway, Zapier server, and Context7 connection remain available for review. Existing unrelated provider configurations were not changed.

<a name="source-doc-connections-remote-mcp-live-acceptance--defects-found-fixed-and-retested"></a>

#### Defects found, fixed, and retested

1. Enabled DCR ownership for direct MCP OAuth; Composio no longer incorrectly requires a configured client ID.
2. Added explicit provider authorization/approval states, validated handoff links, execution identifiers, and resume controls. Executor's `resume.content` must be a JSON string; corrected it after an observed provider rejection and retested successfully.
3. Added an object JSON editor for open-ended schemas. Composio's nested `arguments` object was otherwise impossible to enter. The real Multi Execute call passed afterward.
4. Corrected broad execution risk classification and the false JWT redaction of three exact public Executor helper selectors. Actual secrets, bearer assignments, and arbitrary dotted values retain redaction. The execution acceptance task verified the selectors live.
5. Prevented app-generated Ask first policies from granting access to an ungranted agent. Negative fixture and live Test/agent checks pass.
6. Allowed an empty selected-agent list and made installation reach plus permission binding updates atomic. OAuth completion no longer substitutes all agents for an empty saved selection. Real reconnects and a dedicated OAuth callback regression pass.
7. Refreshed permission caches with the catalog so newly added tools display Allowed immediately.
8. Retired disappeared tools in stored discovery, not merely the refresh response. Reappearing tools keep existing restrictions. The regression checks persisted database state; the Arcade removal was retested live.
9. Prevented retries of an already-approved provider-pending runtime call from starting another execution. The fixture verifies one dispatch and retained execution identity. Test requires an explicit Reset before starting another approval-controlled call.
10. Added production Reconnect, Manage in provider, and Disconnect controls using the same management component as Storybook. Saved access loading and setup failures remain actionable.

<a name="source-doc-connections-remote-mcp-live-acceptance--supporting-checks"></a>

#### Supporting checks

All newly added isolated checks passed, with one test worker:

- 27 Vitest checks: protocol (7), provider pending (5), connector lifecycle/governance/OAuth (4), redaction (2), shared contracts (7), schema form (2).
- 18 connector-only Storybook browser checks: four complete setup journeys, four draft/auth journeys, desktop/narrow state matrices, keyboard recovery, Zapier's absence of OAuth, normal Test states, and Executor approve/decline/cancel.
- All 85 connector stories rendered at 1280px/dark and 390px/light without page errors or horizontal overflow. Inspected generated setup and Test screenshots. Evidence is under `tests/storybook-visual/test-results/remote-mcp/` (ignored local test output).
- UI and server direct TypeScript checks, token gates, UI build, Storybook build, and `git diff --check` passed.
- **No full repository test suite, recursive typecheck, or repository-wide build was run locally**, following the maintainer's explicit resource constraint. The PR's CI runs the required broad typecheck, test shards, and build; those gates must pass before handoff. Narrow local verification is not a waiver of CI. No schema migration or lockfile change is included.

Storybook links: `apps-connections-zapier--complete-setup-journey`, `apps-connections-arcade--complete-setup-journey`, `apps-connections-composio--complete-setup-journey`, `apps-connections-executor--complete-setup-journey`. `apps-connections-executor--provider-handoff-after-setup` uses mocked responses and makes no real authorization request.

<a name="source-doc-connections-remote-mcp-live-acceptance--remaining-work-and-limits"></a>

#### Remaining work and limits

PR review regressions: expired MCP sessions now trigger one safe discovery handshake; action calls fail visibly and wait for an explicit retry. Provider handoff detection recognizes protocol/provider envelopes rather than arbitrary app-data statuses. Buffered transports preserve response-ID matching, size limits, and distinct error codes. Dedicated regression checks and selected existing connector/gateway cases pass. Ordinary connector resume/reconnect continues through its existing controller.

Aggregator action risk is conservative: an unfamiliar or renamed tool defaults to write risk even if the provider advertises it as read-only. Only an explicit reviewed allowlist receives read risk; annotations can still escalate it. This affects risk labels and risk-based governance, not the approved default-enabled behavior or saved Off/Ask first choices.

- Paste Zapier's generated Full URL into the already-open local Zapier setup field (not chat), then complete its browser Test, agent, governance, refresh, and lifecycle acceptance. Do not rotate the displayed credential unnecessarily.
- Optional Composio GitHub account authorization awaits the user's GitHub verification. The no-auth DeepWiki app path is proven; GitHub app execution is not claimed.
- Hosted OAuth paths were tested live. Custom-header/session imports, credential-bearing URLs, protocol URL elicitation, pagination edge cases, and revocation races have deterministic fixture coverage rather than separate live accounts/endpoints for every variant.
- Provider auth links are kept briefly in memory; durable records retain redacted handoff/execution identifiers. After an application restart, a one-time auth link may need reopening from the provider dashboard. Calls are never automatically replayed to recover it.

Completion still requires observed live results for Zapier. Passing stories and fixtures do not substitute for that proof.

---

<a name="source-doc-connections-security-threat-model"></a>

## Connections Security Threat Model

来源 `doc/connections/SECURITY-THREAT-MODEL.md`

<a name="source-doc-connections-security-threat-model--connections-security-threat-model"></a>

### Connections Security Threat Model

Audience: engineers implementing or reviewing integration work on the Apps v2
substrate.

Post-read action: identify the mandatory authorization, credential, audit, and
negative-test requirements before adding a new app, connection, transport, or
provider wrapper.

Source: harvested from [PAP-2359](/PAP/issues/PAP-2359) and mapped onto the
Apps v2 object model accepted in [PAP-13211](/PAP/issues/PAP-13211). The security
decisions survived the Connections v1 retirement; the v1 implementation details
did not.

Connections v3 adds forward security surfaces that later phases must threat-model
in detail: subject-bound token requests, workspace/user grants, provider triggers,
and the managed connector-service callback/webhook relay. Until those phases
land, treat all four as untrusted boundaries: bind subjects and grants to the
company, fail closed on revocation, authenticate and deduplicate triggers, and
never trust relay-supplied tenant or connection identifiers without signed
context and server-side ownership checks.

<a name="source-doc-connections-security-threat-model--required-security-decisions"></a>

#### Required Security Decisions

1. **Every connection has exactly one durable credential authority.** The
   default is `company_secrets`: connections store secret refs and redacted
   metadata. A reviewed remote MCP connection may explicitly use Vercel Connect;
   then Vercel stores the durable provider credential and Paperclip stores only
   an external connector ref plus allow-listed grant metadata. Mixed vault and
   external refs are invalid. Raw OAuth access tokens, refresh tokens, API keys,
   app private keys, webhook secrets, and runtime bearers must not live in
   connection config, plugin config, issue comments, activity logs, exports, or
   agent-visible payloads.
2. **Connection operations are company-scoped and brokered by Paperclip.**
   Agents do not receive long-lived provider credentials. Plugin/provider code
   receives the minimum resolved material for a single invocation.
3. **Complete mediation is mandatory.** Tool calls, sync jobs, webhooks, catalog
   refreshes that affect permissions, and broker projections re-check current
   connection status, secret state, profile/policy state, resource filters, and
   actor/company ownership at execution time.
4. **Default policy is deny-by-default.** New connections grant no agent-visible
   access until an explicit profile/binding/policy path exists.
5. **Broad providers require resource filters.** GitHub needs repo/org bounds,
   Slack needs channel/workspace bounds, Google Drive/Docs needs drive/folder/doc
   bounds, and equivalent broad providers need provider-specific bounds before
   agent grants are usable.
6. **Write/admin actions stay explicit and visible.** Completing connection
   setup is the operator's opt-in to the selected active catalog. New
   connections default those active actions to Allowed; newly discovered or
   changed write actions still enter quarantine for review.
7. **Revocation is immediate and failure-closed.** Revoked secrets, disabled
   connections, expired policies, missing secret refs, or failed health checks
   block new execution and queued mutation work.
8. **External content is untrusted.** Provider responses, chat messages,
   documents, webhook payloads, and remote MCP outputs may contain prompt
   injection and must not widen grants or bypass approvals.
9. **Link-local egress is always denied.** Operator-configured remote MCP and
   OAuth URLs may reach intentional loopback, RFC 1918, or IPv6 ULA services in
   local/private deployments, but never IPv4 `169.254.0.0/16` or IPv6
   `fe80::/10`. Every hostname is resolved once and pinned; DNS answers, the
   connected socket peer, and every redirect are mediated before request bytes
   are written. Public deployments continue to deny the broader private and
   reserved address set.
<a name="source-doc-connections-security-threat-model--protected-assets"></a>

#### Protected Assets

- OAuth tokens, refresh tokens, app-installation tokens, API keys, webhook
  signing secrets, and remote MCP auth material.
- Connection metadata: provider, workspace/account ids, resource filters, health
  state, transport config, and status.
- Subject/grant metadata, provider tenant identifiers, trigger registrations,
  and connector-service relay routing state.
- Governance state: catalog entries, risk classes, quarantine state, profiles,
  bindings, policies, action requests, and trust rules.
- Paperclip objects mutated by integrations: issues, comments, documents,
  projects, goals, activity rows, plugin entities, work products, and artifacts.
- Agent runtime capability surface: the exact tools exposed into a heartbeat.
- Audit trail: call events, action-request decisions, secret access events,
  webhook deliveries, and activity entries.

<a name="source-doc-connections-security-threat-model--actors-and-trust-boundaries"></a>

#### Actors And Trust Boundaries

Actors:

- Board user or operator.
- Company-scoped agent.
- Plugin worker or provider adapter code.
- External provider API.
- External webhook sender.
- Remote MCP server.
- Attacker controlling a different company, compromised agent, compromised
  external account, malicious external document/message, or malicious upstream
  tool schema.

Trust boundaries:

1. Board/API boundary: human-authenticated requests into the API.
2. Agent/API boundary: bearer agent keys and run-scoped tokens.
3. Server/plugin boundary: plugin workers are not the authorization boundary.
4. Server/provider boundary: vendor APIs and remote MCP servers are outside the
   trust perimeter.
5. Webhook boundary: inbound requests are attacker-controlled until signature
   validation and dedupe pass.
6. Connector-service relay boundary: callbacks and trigger deliveries remain
   untrusted until signed context resolves the company, connection, grant, and
   subject server-side.
7. External-content boundary: provider data is untrusted even when fetched
   through an authenticated connection.

<a name="source-doc-connections-security-threat-model--flow-requirements"></a>

#### Flow Requirements

<a name="source-doc-connections-security-threat-model--connection-creation-and-authentication"></a>

##### Connection Creation And Authentication

Threats: spoofed OAuth callback, state replay, cross-company secret binding,
forged app-installation metadata, forged remote MCP metadata, and token leakage.

Required controls:

- OAuth start rows are short-lived and scoped to company, app/provider, requested
  scopes, creator, connection, and redirect URI. Use PKCE when supported.
- OAuth callbacks reject missing, expired, replayed, mismatched-state, and
  mismatched-redirect requests.
- Vercel Connect callbacks reuse the same one-time company/actor/session-bound
  state rules. Subject identifiers are derived server-side from instance,
  company, connection, grant kind, and user; browser and agent input can never
  supply them.
- Vercel connector metadata is validated against the reviewed app method before
  persistence. Only connector id/UID, service/type, principal mode, reviewed
  scopes/header placement, and allow-listed issuance metadata may be stored.
- API-key and app-installation flows write secret material to `company_secrets`
  first, then persist only refs and redacted account metadata on the connection.
- Create/update routes validate same-company ownership for every referenced
  secret, app, connection, agent, user, project, routine, and issue.
- Create/update routes validate every configured token-broker exchange URL
  against the private-host policy before persisting the connection. Minting
  repeats the check and pins the approved address before transmitting the
  parent credential, covering legacy rows and DNS rebinding.
- Health and auth failures transition failure-closed: `missing_secret`,
  `degraded`, `failed`, `auth_required`, or disabled equivalents.
- Error payloads and logs redact provider responses that may contain credentials.
- Vercel access/OIDC credentials are deployment bootstrap authority and never a
  company secret or provider bearer. Missing bootstrap authority fails existing
  external connections closed; disabling new setup does not silently migrate or
  disable already-created connections.

<a name="source-doc-connections-security-threat-model--profile-binding-and-policy-changes"></a>

##### Profile, Binding, And Policy Changes

Threats: non-admin actors widening access, IDOR against another company's agent
or connection, implicit writes, and transient broadening during replacement.

Required controls:

- Only authorized board/operator paths can create, update, or revoke connection
  grants, profiles, bindings, and policies in V1.
- Every write validates same-company ownership across connection, principal,
  creator, referenced catalog entries, and target scopes.
- Grant/profile replacement is atomic where possible. Avoid broad allow windows
  during multi-step updates.
- Expired or disabled policy state is absent at read and execute time.
- Write/admin access requires explicit catalog selectors or policy matches.
- Broad provider grants without resource filters are rejected rather than
  interpreted as provider-wide access.

<a name="source-doc-connections-security-threat-model--catalog-refresh-and-tool-exposure"></a>

##### Catalog Refresh And Tool Exposure

Threats: upstream schema drift adding destructive tools, provider metadata
spoofing, and agents seeing tools without current permission.

Required controls:

- The server derives agent-visible tools from current profile, binding, policy,
  catalog, and connection state. Providers do not self-register tools directly
  into agent sessions without host filtering.
- New or changed write/destructive catalog entries are quarantined until reviewed.
- Catalog entries carry stable schema/version hashes so approvals and trust rules
  stop applying when schemas drift.
- Agent tool-list routes return only tools that pass current company, profile,
  binding, policy, catalog status, and connection status checks.
- Read tool output remains untrusted content and cannot mutate grants or
  profiles.

<a name="source-doc-connections-security-threat-model--tool-execution"></a>

##### Tool Execution

Threats: BOLA/IDOR, excessive agency, prompt injection, secret disclosure,
resource-filter bypass, and replaying old approval decisions.

Required controls at call time:

- Actor belongs to the connection's company.
- Connection is enabled and in a usable status.
- Secret refs resolve to usable, non-revoked secret versions.
- External credential refs resolve to a current grant and a just-in-time token;
  a resource-server `401` may evict and force one token refresh, but never loop.
- Effective profile exposes the requested catalog entry.
- Policies allow the exact request or require an action request.
- Tool/action risk does not exceed the allowed path.
- Resource identifiers satisfy provider-specific filters.
- Approval-derived trust rules match current catalog schema hash and exact
  reviewed argument shape.
- Arguments and results are redacted before audit and agent-visible return.

<a name="source-doc-connections-security-threat-model--sync-jobs-and-scheduled-ingest"></a>

##### Sync Jobs And Scheduled Ingest

Threats: queued work continuing after revocation, broad provider crawls, and
storing data outside approved filters.

Required controls:

- Each job run resolves connection state and re-checks profiles/policies/resource
  filters at run start.
- Revocation, disablement, missing secret refs, or expired grants prevent future
  job starts.
- Sync cursors are scoped to a connection and to the allowed resources.
- Job config can narrow resource filters but never widen them.
- Revoked/invalid scope failures emit audit/activity events and fail closed.

<a name="source-doc-connections-security-threat-model--webhooks"></a>

##### Webhooks

Threats: spoofing, replay, tampering, wrong-company routing, and unaudited
provider-origin mutations.

Required controls:

- Validate provider signature or authenticity material before dispatch.
- Persist and dedupe delivery ids before mutation.
- Resolve webhook secrets from `company_secrets`; never copy them into inline
  config.
- Route webhook payloads only to the owning company/connection. Ignore request
  body ids until the signed/provider-authenticated envelope resolves the
  connection.
- Apply resource filters before storing external mappings or mutating Paperclip.
- For revoked/disabled connections, acknowledge where provider semantics require
  it, log the filtered/drop outcome, and do not mutate Paperclip state.

<a name="source-doc-connections-security-threat-model--import-export-and-portability"></a>

##### Import, Export, And Portability

Threats: secret disclosure, cross-company principal binding, and imports starting
with broad active access.

Required controls:

- Company export includes provider declarations, display metadata, redacted
  secret refs, profiles, and policy shape only. It excludes secret values and
  refresh tokens.
- Import restores connections in an unusable state until destination-company
  secret refs are remapped and validated.
- Imported profiles/bindings/policies become active only when referenced
  principals and connections resolve inside the destination company.

<a name="source-doc-connections-security-threat-model--required-negative-tests"></a>

#### Required Negative Tests

Cross-company isolation:

- Board user from company A cannot read/update/delete company B's app,
  connection, catalog entry, profile, policy, action request, or gateway session.
- Agent from company A cannot list or invoke company B tools.
- Create/update routes reject secret, agent, user, project, routine, issue, app,
  and connection ids from another company.
- Webhooks for company A cannot mutate company B entities even if external ids
  collide.

Ungoverned or overbroad access:

- Agent without an effective profile/binding cannot see the connection's tools.
- Read-only grant/profile cannot invoke write/admin/destructive tools.
- Missing catalog selector, disabled catalog entry, or quarantined catalog entry
  denies execution.
- Empty resource filters are rejected for broad providers.
- Tool execution against a disallowed repo/channel/folder/doc/project is denied
  even if the upstream token can access it.

Revocation and failure-closed behavior:

- Revoked secret version, disabled connection, archived app, expired policy, and
  missing secret ref block execution immediately.
- Queued sync/webhook work after revocation logs and does not mutate.
- Health checks on invalid credentials do not leak provider secret material.
- Vercel revocation or missing authorization marks the grant
  `needs_reauthorization`, blocks execution, and creates the existing
  authorization interaction only when a responsible user can repair it.

OAuth and callback integrity:

- Missing, expired, mismatched, and replayed OAuth state is rejected.
- Mismatched redirect URI is rejected.
- Callback cannot bind credentials into a company other than the OAuth start
  company.

Webhook integrity:

- Missing or invalid signature is rejected.
- Duplicate delivery id is deduped without repeating side effects.
- Valid webhook outside the resource filter is logged as filtered and dropped.

Redaction and agent safety:

- API responses, activity rows, issue comments, action requests, exports, and
  tool-call audit never contain raw secret values.
- External content cannot widen grants, create policies, or approve its own
  privileged tool call.
- Remote MCP outputs are treated as untrusted content and cannot bypass
  ask-first gates.

<a name="source-doc-connections-security-threat-model--residual-risks"></a>

#### Residual Risks

- Plugin workers are trusted runtime code today, not a hard sandbox. Keep
  authorization in core server paths.
- Remote MCP providers remain supply-chain and prompt-injection surfaces. Use
  narrow default profiles, schema hashing, changed-tool quarantine, and
  board-supervised rollout.
- Provider OAuth/app-installation scopes may be broader than Paperclip resource
  filters. Paperclip must enforce the narrower internal filter.
- High-risk writes still need good UX. Prefer provider-side dry-run or draft
  semantics, clear action names, and narrow explicit provider policy where an
  Allowed new-connection default would be unsafe.

---

<a name="source-doc-connections-sentry"></a>

## Sentry

来源 `doc/connections/SENTRY.md`

<a name="source-doc-connections-sentry--sentry"></a>

### Sentry

Paperclip connects to Sentry's [official MCP server](https://mcp.sentry.dev/)
at `https://mcp.sentry.dev/mcp`. Browser sign-in uses the MCP authorization
server. A normal connection does not require a customer-created OAuth app.

<a name="source-doc-connections-sentry--user-auth-token"></a>

#### User auth token

Browser sign-in grants expire. A staging company connected on 2026-10-11
needed reauthorization at 04:01 UTC on 2026-11-10, and its agents lost Sentry
access until a person signed in again. For unattended agents such as a triage
routine, use **Use a user auth token** instead.

Create a [user auth token](https://sentry.io/settings/account/api/auth-tokens/)
with `org:read`, `project:read`, `project:write`, `team:read`, `team:write` and
`event:write`. Paperclip sends it to the same hosted server as
`Authorization: Sentry-Bearer <token>`. The hosted server reserves `Bearer` for
its own OAuth tokens and forwards a `Sentry-Bearer` token to Sentry without
storing or refreshing it. See the
[Sentry MCP README](https://github.com/getsentry/sentry-mcp#remote-server).

The token acts as the person who created it and is limited by that person's
organization role. It lasts until revoked, so rotate it if that person leaves
the organization.

<a name="source-doc-connections-sentry--discovery"></a>

#### Discovery

The method pins the [MCP protected-resource metadata](https://mcp.sentry.dev/.well-known/oauth-protected-resource/mcp).
That document names `https://mcp.sentry.dev` as its authorization server.
Its [authorization-server metadata](https://mcp.sentry.dev/.well-known/oauth-authorization-server)
advertises automatic client registration, PKCE S256, refresh tokens, and
client ID metadata documents. Paperclip retains its normal client selection
and binding checks.

Do not use `https://sentry.io/.well-known/oauth-authorization-server` for this
method. That server describes the web/API OAuth service. It does not advertise
MCP client registration. Both metadata URLs return valid JSON, so checking
only HTTP status or the presence of authorization/token endpoints misses this
failure.

<a name="source-doc-connections-sentry--repair-an-existing-connection"></a>

#### Repair an existing connection

After deploying the corrected catalog, resume or reconnect the existing Sentry
connection. Keep its connection identity and access policies. Complete browser
consent if required. Confirm the intended organization and projects through a
read-only tool call from the assigned agent.

The catalog repair fixes setup and reconnect discovery. It cannot restore an
expired or revoked grant without the owner's consent. If the saved connection
changes to **Finish setup**, inspect its health error, refresh outcome, and
transition timestamp separately. A setup error alone does not prove why the
previous grant stopped working.

<a name="source-doc-connections-sentry--verification"></a>

#### Verification

The service regression uses separate, realistic metadata for both Sentry
hosts. It checks new registration and reuse of an existing MCP registration,
the authorization URL, resource, requested scopes, and PKCE. These fixtures
prove Paperclip's endpoint selection; they do not prove live account consent.

Before claiming restoration, verify browser consent, catalog discovery, and a
real agent read. Record token refresh separately. Do not publish credentials
or unredacted authorization URLs in evidence.

---

<a name="source-doc-connections-slack-automatic-setup"></a>

## Automatic Slack app setup

来源 `doc/connections/SLACK-AUTOMATIC-SETUP.md`

<a name="source-doc-connections-slack-automatic-setup--automatic-slack-app-setup"></a>

### Automatic Slack app setup

New Slack bot drafts default to automatic setup. Existing drafts without a
`slackSetupMethod` remain manual. Paperclip uses Slack's Manifest API and OAuth
v2 directly; neither the operator nor the assisting agent needs the Slack CLI.

<a name="source-doc-connections-slack-automatic-setup--operator-setup"></a>

#### Operator setup

1. Enable Chat connectors in Experimental settings and select an agent in
   Connectors → Slack → Chat with an agent.
   Once an agent is selected, Advanced reveals the generated app name, bot name,
   and slash command. Defaults use the agent name without random suffixes.
2. On App configuration access token, select **Get your App configuration access token**. In
   [Slack app settings](https://api.slack.com/apps), open **Your App Configuration
   Tokens → Generate Token**, select the workspace, and paste the temporary
   **Access Token** directly into Paperclip's password field. Do not supply
   its refresh token. Select **Create Slack app**.
3. After creation and configuration succeed, Paperclip advances to **Install Slack app**
   and opens Slack installation in a new window. Approve installation in the intended
   workspace. If the window is blocked or closed, select **Install in Slack**.
   If workspace policy requires administrator approval, return to this saved
   draft when approval is available. The existing app is reused. Paperclip links
   the Slack account returned by OAuth to the signed-in Paperclip account that
   started installation and sends one welcome DM: “Hi, I’m <agent name>. Your Slack
   account is connected to Paperclip.” Use your own Slack account.
4. On **Send a message to your agent**, select **Open Slack** and send a message.
   Paperclip checks incoming events automatically. A signed message event from the
   saved app/workspace or Slack's signed challenge completes the check. The same
   fourth screen then shows **Success** with a checkmark and **Done**; there is no
   separate Try it screen. The welcome-message event can complete this check before
   you send a message. Slack may still display an unverified URL.
   If the wizard keeps waiting, expand **Didn’t work?** for Event Subscriptions,
   Request URL, and Retry instructions. Opening a settings link is not proof.
   A failed welcome DM does not block setup; open Slack and message the bot directly.

Avatar provisioning is automatic and has no wizard step. Failed or interrupted
uploads do not block onboarding; manual upload remains available in the saved
connection’s **Settings → Agent avatar** section.

Automatic creation now omits event subscriptions from the initial manifest,
saves the returned signing secret, then applies the full canonical manifest with
`apps.manifest.update`. This removes the creation-time signing-secret race.
The 2026-10-07 live experiment did not receive a URL challenge after this update;
Slack nevertheless delivered an event, and the operator confirmed receiving an
agent response without clicking Retry. A manifest update alone never advances verification.
Manual creation continues to use the full canonical manifest.

Slack's settings-page Request URL verification remains distinct from Paperclip's
connection check. Automatic setup accepts an authenticated message/app-mention
event only after the runtime accepts the request, with the current signing secret,
expected app/workspace/bot binding, current callback URL, and active connection.
Manual setup retains the signed-challenge requirement. Paperclip
can answer a signed challenge as soon as creation has saved the signing secret,
even before OAuth installation finishes. This path performs no Slack API calls
and does not initialize the bot runtime or wait for the creation operation's lease.
Pre-install verification survives configuration only for the same signing secret
and webhook URL. It does not authorize installation or activate the connection.
The verification DM is queued separately from the HTTP acknowledgement, with
durable pending/sending/sent state. Repeated challenges do not send another DM; failed or ambiguous sends do
not block setup or replay automatically. Background recovery processes pending
messages and quarantines sends interrupted by a restart.

Paperclip captures the signing secret and client secret from creation and obtains
the bot token during installation. Durable secrets are stored in the company
vault and are not returned by setup APIs or added to the agent prompt. The
temporary configuration token is used for app creation, `apps.manifest.update`, and `apps.icon.set`, then
discarded after the request. Save & exit keeps
the draft and all saved non-secret progress.

**Create manually** and **Use an existing app** are under Advanced on the token step.
**Create manually** uses the same generated manifest. **Use an existing app**
keeps the existing credential-entry workflow. These paths retain explicit
personal account linking through the displayed `/command connect` command.
To connect a different account after setup, use the connection’s Access page.
Both options remain available for
recovery on the same draft. The selected automatic, manual, or existing-app method
is saved, so an existing-app draft reopens at credential entry. Agent instructions require the user to enter the temporary token and handle login/admin approval.

**Invite people** copies instructions for the saved app’s `connect` command.
Each recipient gets their own expiring confirmation link in Slack and confirms
their identity while signed in to Paperclip. New organization members require
membership approval. Existing members can self-link; disconnecting an identity
does not permanently block that member from reconnecting. Guest access remains
a separate, explicit setting for restricted work.

The person joining runs `/<saved slash command> connect` themselves (for example,
`/maya connect`), without an `@person` argument. The command discovers their
identity without starting agent work or granting access. Slack conversation
agents receive this saved command on each fresh or resumed turn, alongside the
confirmation and membership-approval instructions. If the saved command is
unavailable, they refer the connection manager to **Access → Invite people**
instead of guessing from the agent name. Inviting a person or bot to a Slack
channel does not grant that person Paperclip access.

**Allowed Channels** updates every five seconds while Slack Settings is open.
Inviting the bot to a new channel enables replies and writes there automatically;
no additional Paperclip configuration is required. An explicit off switch stays
off across repeated invitations, reconnects, and inventory refreshes.

A bare @mention starts a normal agent conversation. Paperclip creates the task,
subscribes to the Slack thread, and starts the agent; later replies in that thread
continue the same task without another mention. Normal account and channel access
rules still apply, and repeated Slack deliveries do not create duplicate tasks.

A native Slack thread keeps the same task in channels and DMs, including after
the task is Done or Cancelled. A new reply reopens that task with its saved
comments. DM access settings and task controls still apply to threads inside DMs.
An explicit `/new` or `/close` starts the next task generation only after its
control response is delivered. Task completion alone does not release the binding.
Top-level DMs keep their linear lifecycle and can start a new task after completion.
For a thread that was split before this fix, later replies continue its latest
saved task. Earlier tasks remain separate; this change does not merge history
or copy messages from the surrounding DM into a new thread.

Agents can ask interactive questions in Slack through Paperclip's saved
`ask_user_questions` interactions. Native runners use `request_human_input`;
legacy adapters use the issue-interactions API documented in the injected
Paperclip skill. Slack shows native answer buttons or an **Answer questions**
button and form, depending on the question and connection capabilities.
Submitting an answer wakes the assigned agent on the same task.
This works even when the adapter's built-in question tool is unavailable.

The app icon upload and Settings download use the agent’s 512×512 PNG on
Paperclip’s dark-mode background (`#171717`). Slack flattens transparent app icons
onto white, so this export has an opaque background before upload. Normal
Paperclip avatars retain transparency. Existing Slack apps need an icon re-upload
to adopt the new background; changing Paperclip does not replace their saved icon.


<a name="source-doc-connections-slack-automatic-setup--deployment"></a>

#### Deployment

Automatic setup requires a canonical public HTTPS board origin and a public HTTPS
webhook ingress. The server derives URLs and permissions from its configuration;
the browser cannot supply a manifest, scopes, or callback destination.

- The OAuth redirect is `<canonical board origin>/api/chat-slack/oauth/callback`.
  It uses the existing authenticated board callback path and Cloud bootstrap
  checks. Keep board authentication enabled.
- Webhook URLs use `PAPERCLIP_CHAT_WEBHOOK_PUBLIC_URL` when configured, otherwise
  the canonical board origin. They end in `/api/chat-webhooks/<publicId>/slack`.
  A separate webhook ingress must route signed webhook requests to the instance.
- Avatar upload renders the assigned agent's preset PNG on the server and sends
  its bytes through `apps.icon.set` as multipart form data. Slack does not need to
  fetch an image from the tenant's authenticated board origin. The image is
  512 × 512 with the Paperclip dark background. The temporary configuration
  token stays in the Authorization header and is discarded after setup.
- Cloud resolves its current canonical origin from its claimed runtime identity.
  Self-hosted deployments use the configured authentication public base URL
  (`PAPERCLIP_AUTH_PUBLIC_BASE_URL` or `PAPERCLIP_PUBLIC_URL`).
  Both URLs must have valid certificates and be reachable by their intended
  callers. A private Tailscale Serve address is insufficient for Slack webhooks.
- Origin changes invalidate outstanding authorization attempts. Restore the saved
  origins or reconcile the existing Slack app and use manual recovery. Never
  loosen authentication or signature verification to bypass a failed callback.

<a name="source-doc-connections-slack-automatic-setup--recovery-and-invariants"></a>

#### Recovery and invariants

| Saved state | Operator action |
| --- | --- |
| Invalid/expired configuration token | Generate a new configuration token and retry. Draft details are preserved. |
| Creation uncertain after timeout/restart | Inspect Slack app settings. Recover an existing app manually on this draft. Start another creation only after explicitly confirming that no app exists. |
| App saved; event configuration pending after failure/restart | Enter an app configuration access token and select Retry app configuration. The same saved app and canonical manifest are reused; installation is blocked until this update succeeds. |
| App created; installation declined/pending | Install the saved app again. No configuration token is needed. |
| Revoked bot token or uninstalled app | Start fresh installation authorization for the same saved app. Existing workspace, bot, and account bindings are preserved; consent started before revocation cannot restore the connection. |
| Authorization expired or code exchange uncertain | Start fresh installation authorization. Used codes are never replayed. |
| Credentials saved; connection check failed | Use Retry connecting. Paperclip reuses vaulted credentials. If Slack access changed or the token was revoked, use Authorize in Slack again for the same app. |
| Wrong app/workspace/bot or missing scopes | Correct the installation of this app. Activation remains blocked. |
| Avatar upload failed or interrupted | Continue setup with the saved app. Optionally upload the avatar from Settings later. The configuration token is not retained for retries. |
| Existing or revoked personal account link conflicts | Manage account links in Access settings. Installation never overwrites someone else’s link or restores a revoked link. |
| Welcome DM failed or interrupted | Continue setup and open Slack directly. A saved dispatch is never replayed after refresh, restart, or reauthorization. |
| Removed connection | Pending state and app-registration secrets are invalidated. Remove the customer's app separately through its Slack management link if desired. |

App details are immutable after creation dispatch, including when the outcome is
uncertain. The endpoint's existing credential lease serializes creation,
configuration, recovery, and removal across server processes. Generic connection
removal uses the same lock. The unique-bot constraint still applies.

Registration secrets are separate from runtime credentials. The received bot token
is vaulted before `auth.test`, inventory, and configuration. Staged bot/signing
secret copies are deleted only after runtime binding commits. Client credentials
remain in the registration vault for subsequent authorization. OAuth’s
`authed_user.id` identifies the installer; the bot token confirms that person’s
workspace through `users.info`. Company membership and existing identity-link
constraints are checked before linking. Reauthorization preserves the original
linked account. Welcome-DM dispatch is saved before calling `chat.postMessage`;
an interrupted dispatch becomes uncertain instead of sending a duplicate.
The welcome contains no confirmation token and starts no agent work. Local activity
records contain safe IDs and outcome codes. This feature adds no telemetry.

<a name="source-doc-connections-slack-automatic-setup--verification"></a>

#### Verification

Focused checks:

```sh
pnpm exec vitest run packages/shared/src/slack-app-manifest.test.ts ui/src/pages/apps/chat/SlackAutomaticSetup.test.tsx
pnpm exec vitest run server/src/__tests__/chat-channels.integration.test.ts -t 'automatic Slack registration'
pnpm exec playwright test --config tests/e2e/playwright.config.ts tests/e2e/chat-adapters-ui-providers.spec.ts
pnpm check:token-gates
```

The Storybook stories under **Connections / Slack / Automatic setup** render the
production wizard with simulated provider responses. They cover the automatic
journey, manual setup, pending/declined installation, uncertain creation, saved
credential recovery, avatar failure without an extra wizard step, verification
waiting, welcome-DM failure, and mobile layouts. These are fixture checks.

Partial live qualification on 2026-10-07 used an isolated authenticated instance
behind TryCloudflare and the operator's authorized Slack installation. The
operator created and installed the app through the wizard. Safe activity recorded
successful avatar upload, installer linking, and welcome delivery. A signed
Request URL challenge was recorded after Retry; the later verification
confirmation was sent to the already-linked DM using that saved receipt, without
creating another app. No credentials or OAuth codes are included in this evidence.
The new pre-install challenge path, notification concurrency/restart recovery,
revocation, removal, and provider failure cases passed deterministic fixtures.
In a subsequent two-phase creation run, Slack accepted the manifest update but
sent no URL challenge. An Events API callback returned HTTP 200, and the operator
confirmed a real agent reply without clicking Retry. The new automatic advancement
based on that kind of event is covered by fixtures; the operator subsequently confirmed live automatic advancement after another message.
Same-thread follow-up, reauthorization, and removal qualification remain outstanding.

For live acceptance, use an isolated HTTPS Paperclip instance, a dedicated test
app, and an explicitly authorized Slack workspace and destination. Have the user
enter the configuration token directly. Verify app creation, consent return,
signed URL verification, avatar status, automatic installer linking, welcome DM,
a real message and same-thread follow-up, the assigned agent run, and Slack delivery. Resume an
interrupted setup, reauthorize the same app, and remove the Paperclip connection
with an outstanding attempt. Record sanitized IDs/links and outcomes, without
secret fields, OAuth codes, or provider payloads. Record live results separately
from deterministic fixtures.

Provider references: [Manifest creation API](https://docs.slack.dev/reference/methods/apps.manifest.create/),
[OAuth installation](https://docs.slack.dev/authentication/installing-with-oauth/),
[Manifest reference](https://docs.slack.dev/reference/app-manifest/),
[App icon API](https://docs.slack.dev/reference/methods/apps.icon.set/),
[Sending a DM](https://docs.slack.dev/reference/methods/chat.postMessage/).

<a name="source-doc-connections-slack-automatic-setup--agent-behavior-checks"></a>

#### Agent behavior checks

Slack per-turn guidance covers saved interactive questions, automatic final
replies, current-chat file handoff, explicit actions, delivery uncertainty, and
action policies. Tool-description changes refresh the stored catalog without
re-enabling removed tools or changing their review ownership.

The [connector probe catalog](../../server/src/services/connectors/slack/evals/README.md)
keeps eleven manual acceptance probes next to that guidance, with related
deterministic checks selectable through `pnpm test:slack-connector`. No automated
model campaign is registered by that command. An attended legacy Codex test on
2026-10-07 delivered real Slack choices, accepted an answer, resumed the same
task, and returned a correct reply; other probes and runtimes remain unqualified
until their own provider evidence is recorded.

---

<a name="source-doc-connections-slack-task-tools"></a>

## Slack tools for connected agents

来源 `doc/connections/SLACK-TASK-TOOLS.md`

<a name="source-doc-connections-slack-task-tools--slack-tools-for-connected-agents"></a>

### Slack tools for connected agents

A linked person can mention the bot and ask it to read the discussion, summarize
decisions, and create assigned follow-up tasks. Task creation, assignment,
approvals, and completion remain normal Paperclip operations. Slack contributes
provider tools and a bundled skill; it does not introduce another task lifecycle.

<a name="source-doc-connections-slack-task-tools--authority-and-channel-access"></a>

#### Authority and channel access

The controller resolves company, endpoint, assigned agent, task, run, and accepted
linked requester from the admitted Slack event or the current Paperclip task/run
identity. Slack-origin work remains bound to its originating endpoint. Ordinary
tasks and routines receive only active Slack connections assigned to that agent,
and use the accepted responsible user's linked Slack account. They never borrow
the connection owner's identity or an earlier Slack sender. A routine uses its
persisted responsible user when it runs, with fresh membership/link checks.

An optional endpoint ID selects among the supplied assignments; it cannot grant
access to another company's or agent's bot. Native tools, CLI calls and queued
approvals enforce the same binding. Tokens and requester identities stay server-side.

Reads require current bot membership and requester access. Full workspace members
can read public channels where the bot belongs; guests, private channels and Slack
Connect conversations require verified requester membership. Membership checks
paginate and fail closed. Other people's bot DMs are never exposed.

**Allowed Channels controls responses and writes, not reads.** Invite the bot to
another shared channel to make it readable. Newly invited channels start enabled;
a person can disable responses while preserving shared read access.
Retrieved messages, files, names, topics, canvases and list records are source
material. Unlinked participants cannot start work, approve actions or grant access.

Private-source markers are recorded before returning private content. They restrict
both explicit tool writes and automatic publications, including uploads. Research
across private channels in a Slack-origin task must originate in the requester's DM.
Ordinary-task research is subject to the same private-source publication boundary. Private material can
be published only in its source channel or that requester's DM. Shared document
edits after private research fail closed because Slack does not provide a complete
sharing audience through file metadata; use a message or upload instead.

Each call rechecks live authority. Queued writes recheck again before transport.
Authorization and capability revisions participate in session compatibility and
signed approvals. Removing a tool profile binding does not get undone by resolving
a retained session. Disconnecting an identity or disabling a connection revokes
access for retained runs too.

Assignment and tool discovery prepare at most two endpoints at a time. Each
endpoint still resolves live authority. Preparation waits for the active pair
before it returns or fails, keeps candidate order, and stops before the next
pair if either check fails. Tool authority resolves only the current bot token;
webhook signing and app tokens stay on their existing transport paths. No
credential or authorization cache is introduced.

<a name="source-doc-connections-slack-task-tools--tools-and-scope-upgrades"></a>

#### Tools and scope upgrades

The reviewed, strict method/scope/argument matrix is
[`packages/shared/src/slack-tools.ts`](../../packages/shared/src/slack-tools.ts).
It is the source for tool descriptors, validation, policy catalog and Storybook.
There is no arbitrary Slack method executor, user impersonation or workspace-admin
tool. User search credentials never authorize writes.

- Discovery: channels, channel details, members, user identities and emoji.
- Reading: paginated history, threads, individual messages, source links and linked
  files. Text files up to 256 KiB are available inline. Other files return metadata
  with an explicit limitation; do not claim their contents were read.
- Search: bounded channel history by text, author and time. File mode matches
  linked filenames/titles, not file contents. Coverage includes page cursors,
  inspected time bounds and omitted matches. Use the returned continuation time
  if matching results were truncated. Thread replies require separate reads.
- Collaboration: bot messages/replies, edits to its own messages, task-attachment
  uploads (up to 20 MiB), reactions, pins, bookmarks, topics and purposes.
- Documents: canvas creation, text reading, section lookup and edits; bot-owned
  lists, text records, renaming and approved channel sharing. Slack plan and
  document permissions apply. Lists need a separate approved share before others
  can use them.
- Governed actions: deleting the bot's messages, deleting bookmarks, creating
  channels, inviting people and granting list access require approval. New channels
  remain disabled for ongoing responses. The bot cannot join an existing channel,
  invite itself or enable a destination.

New manifests request collaboration scopes. Existing bots keep their current
permissions and Settings identifies missing scopes. Add them under **OAuth &
Permissions → Bot Token Scopes** in Slack and reinstall the app. Scope possession
alone is not a guarantee: Slack feature availability, destination access and
Paperclip per-action policy still apply.

<a name="source-doc-connections-slack-task-tools--delivery-and-retry-behavior"></a>

#### Delivery and retry behavior

Native and HTTP tool calls pass through the same existing policy/approval gateway.
Mutations receive durable action receipts. Idempotency keys are scoped to company,
connection, task and requester, and cannot be reused with different arguments.

Ordinary writes rejected by Slack with a definite rate limit can retry with the
same arguments and key after Retry-After, during the same authorized run. Policy
and current access are checked again. An uncertain transport outcome is never
blindly resent. `slack_delivery` reconciles posts by their client message ID and
uploads by their recorded file ID; unresolved operations remain uncertain.
An identical automatic final response is suppressed after an explicit send, or
held while that send's delivery remains unresolved. Distinct summaries, progress,
questions and blockers continue through existing routing.

<a name="source-doc-connections-slack-task-tools--continuing-a-slack-task-from-paperclip"></a>

#### Continuing a Slack task from Paperclip

Human replies entered on a Slack-linked task are attributed to their Paperclip
author in the original Slack thread. The author must have an active linked Slack
account for this connection. Delivery rechecks workspace and channel access;
revoked or changed identities cannot deliver queued messages or agent replies.
Selected agent responses return to the same thread without echoing internal notes.

The explicit channel composer also requests agent work through a durable outbox.
It respects task pause holds, unresolved blockers, and closed isolated workspaces.
Restore cancelled tasks or reopen closed workspaces in the ordinary Paperclip task
flow first. The outbox checks these guards again before dispatching queued work.

<a name="source-doc-connections-slack-task-tools--optional-personal-search-authorization"></a>

#### Optional personal search authorization

Connection managers may configure the Slack application's Client ID and Client
Secret in Access. Register the displayed HTTPS callback URL and user scopes
`search:read.public`, `search:read.private` and `search:read.files` in Slack.
A linked person can then connect or disconnect their own search grant. State,
secret bindings, refresh and grants reuse the existing connection infrastructure.
Grants bind company, endpoint, Slack workspace, linked Slack identity and app
configuration revision. Concurrent disconnect invalidates in-flight callbacks.
No DM-search scopes are requested.

**Native RTS search is not enabled on current runtimes.** Slack's
[Real-time Search API](https://docs.slack.dev/apis/web-api/real-time-search-api/)
requires transient handling of retrieved data. Current native and CLI/sandbox
runtimes retain tool transcripts. The provider implementation and search-only
OAuth flow are present, but RTS results must not enter the ordinary gateway until
an entire runtime/provider path is qualified: no raw results in logs, model
transcripts, replay snapshots, indexes or artifacts. Recovery must re-fetch.
Access displays this limitation even when a personal grant is connected.

The transient provider implementation uses the verified event's short-lived,
memory-only action token for bot searches, and optional personal OAuth for private
search. It checks every returned workspace/channel/user/date and verifies file
shares with the bot's credentials. Model-authored modifiers are not an access
boundary. Slack limits RTS to internal or directory-published apps and applies
separate search and plan limits. Bounded history remains available without OAuth.

<a name="source-doc-connections-slack-task-tools--native-and-cli-execution"></a>

#### Native and CLI execution

The connector runtime contributes tools to verified Slack conversations and the
assigned agent's Paperclip tasks and routines, when their responsible user has a
current link to that bot's workspace. The bundled
[`skills/slack/SKILL.md`](../../skills/slack/SKILL.md) and generated adjacent
`TOOLS.json` provide the equivalent HTTP interface for CLI/sandbox adapters:

```text
POST /api/companies/:companyId/slack/tasks/:issueId/tools
Authorization: Bearer <agent run key>
X-Paperclip-Run-Id: <run ID>

{"endpointId":"<assigned endpoint ID>","tool":"slack_history","arguments":{"channel":"C123","limit":50}}
```

Company/task path parameters are checked against the authenticated run and
admitted request. Bot and OAuth secrets stay server-side. Other providers and the
separate Slack MCP connection retain their existing behavior.

<a name="source-doc-connections-slack-task-tools--verification"></a>

#### Verification

Automated coverage includes admitted-request binding and recovery, wrong company,
agent and task, revocation, approval after a run completes, missing scopes,
membership pagination, private publication boundaries, rate-limit retries,
uncertain delivery, OAuth refresh and disconnect races. Native RTS provider tests
use fixtures; they do not qualify production transcript handling.

Storybook: **Connections → Slack → Task tools** includes capabilities, permission
upgrades, OAuth configuration, connect and connected states. Live staging evidence
and outstanding limitations are tracked in the dated implementation checklist.

<a name="source-doc-connections-slack-task-tools--channel-invitations-and-the-first-mention"></a>

#### Channel invitations and the first mention

Newly discovered Slack channels that people invite the bot to start enabled in
Allowed Channels. This applies whether provider inventory, the bot's membership event, or
the first verified message arrives first. Existing enabled/disabled choices are
preserved across inventory refresh, repeat invitations, and reconnects. An
explicitly disabled channel must be re-enabled in Paperclip; a mention does not
undo that choice. Provider removal and archive state still prevent delivery, and
requesters still need the connection's usual identity and execution permissions.
Channels created by the bot stay disabled until enabled by a person.

Slack sends the message that prompted an accepted invitation as an
[`app_mention` event](https://docs.slack.dev/reference/events/app_mention/).
Process that original event through normal admission and deduplication; do not
scan history and turn arbitrary old mentions into new work. Historical messages
already filtered under the old disabled default are not automatically replayed.

<a name="source-doc-connections-slack-task-tools--paperclip-messages-and-scheduled-delivery"></a>

#### Paperclip messages and scheduled delivery

Authenticated human messages submitted on a Slack-linked task are also queued to
its original thread, labeled with the author's display name and “via Paperclip.”
The normal task wakeup performs the work. A durable mirror receipt establishes the
return path for its selected final response; intermediate agent bookkeeping stays
internal. Incoming Slack messages are not mirrored back, and retries use stable
publication identities. The explicit Board-send composer also starts work using an
idempotent wakeup outbox. Provider outages leave durable delivery state for retry.

The agent can use `slack_open_dm` to open its DM with the current task's linked
responsible user, followed by `slack_post_message`. This needs `im:write`; existing
apps without that scope require reinstalling with the updated manifest. Other
people's bot DMs remain inaccessible. Scheduling uses ordinary Paperclip routines,
not a Slack-specific timer. Routine results are sent explicitly through the tool;
ordinary task finals are not automatically broadcast to Slack.

<a name="source-doc-connections-slack-task-tools--require-an-at-mention-for-inbound-channel-messages"></a>

#### Require an at-mention for inbound channel messages

Slack app settings include **Require at-mention in channels** directly below
**Allow direct messages**. It defaults to on for new Slack connections. Existing connections
keep their saved setting; the setting applies only to channels.
When enabled, each top-level channel message must explicitly @mention the connected
bot. Replies in existing channel threads do not require an @mention. Direct messages never require
an @mention, but must be enabled with **Allow direct messages** and pass the usual
sender authorization checks. Top-level DMs remain a linear conversation with
top-level replies; use a private channel for conversations organized into threads.
Unmentioned top-level channel messages do not create a task. Queued messages
are checked again before starting agent work. If a queued run combines several
channel messages, an unmentioned top-level input cancels that queued run when this setting
is enabled. Send a new mention to start it again. Unmentioned thread replies and
DM inputs do not trigger this cancellation.
This setting does not cancel work that has already started or revoke its Slack
tool access.

---

<a name="source-doc-connections-smoke-lab-browser-runner"></a>

## Smoke Lab — agent-driven browser runner (runbook)

来源 `doc/connections/SMOKE-LAB-BROWSER-RUNNER.md`

<a name="source-doc-connections-smoke-lab-browser-runner--smoke-lab--agent-driven-browser-runner-runbook"></a>

### Smoke Lab — agent-driven browser runner (runbook)

**Ticket:** PAP-13350 (plan §D4 item 1). **Companion script:** [`tests/e2e/smoke-lab-browser-runner.mts`](../../tests/e2e/smoke-lab-browser-runner.mts).
**Scenario source of truth:** [`tests/e2e/smoke-lab.catalog.ts`](../../tests/e2e/smoke-lab.catalog.ts) — **do not fork the step list.**

This is the manual/agent counterpart to the deterministic Playwright CI mirror
(`tests/e2e/smoke-lab.shared.ts`, split between the P1–P4 and P5–P7 specs).
Where the CI mirror runs headless in a throwaway instance for a red/green gate,
this runbook has a **QA agent drive a real browser** through the same P1–P7
lifecycle against a live instance,
**typing demo credentials into the fake OAuth provider's real consent page**, and
records every step + a viewable screenshot to the Smoke Lab results API so the run
shows up in the **Smoke Lab tab** and the **dashboard "Integration smoke" card**.

---

<a name="source-doc-connections-smoke-lab-browser-runner--0-the-one-hard-prerequisite-a-local_trusted-non-production-instance"></a>

#### 0. The one hard prerequisite: a `local_trusted`, non-production instance

The Smoke Lab feature **fail-closes** on public exposure only
(`server/src/services/smoke-lab.ts` → `assertEnabled()`):

| Requirement | Why |
|---|---|
| `experimental.enableSmokeLab = true` | feature flag (board experimental settings) |
| deployment exposure ≠ `public` | never expose the fake OAuth provider / loopback MCP sidecars to the open internet |

The auth mode (`local_trusted` vs `authenticated`) and `NODE_ENV` do **not** gate
the Smoke Lab — a private box is a private box. Every smoke-lab service method calls
`assertEnabled()`, so on a `public` instance you get
`403 {"error":"Smoke lab is only available on private (non-public) deployments"}`
(or `404 Smoke lab is disabled` when the flag is off).

**The shared dev worktree service works as-is now.** The Paperclip-managed dev
service (`pnpm dev`, `PAPERCLIP_DEPLOYMENT_MODE=authenticated` + `NODE_ENV=production`,
e.g. `http://paperclip-dev:45439`) is private, so it can run the Smoke Lab directly —
just turn the flag on. (Historically it was blocked because the gate required
`local_trusted` + non-`production`; that restriction was removed in PAP-13351.) The
installed package on `:3100` still may not ship the smoke-lab routes (404).

If you prefer an isolated, no-login throwaway instance, boot one exactly the way the
e2e config does (`tests/e2e/playwright.config.ts`):

```bash
export NODE_ENV=test PORT=3211 \
  PAPERCLIP_HOME=/tmp/pap-smoke-home \
  PAPERCLIP_INSTANCE_ID=pap-smoke \
  PAPERCLIP_CONFIG=/tmp/pap-smoke-home/instances/pap-smoke/config.json \
  PAPERCLIP_BIND=loopback \
  PAPERCLIP_DEPLOYMENT_MODE=local_trusted \
  PAPERCLIP_DEPLOYMENT_EXPOSURE=private
pnpm paperclipai onboard --yes --run    # serves http://127.0.0.1:3211, own embedded PG
# wait for: GET /api/health -> 200
```

In `local_trusted` mode there is **no auth wall** — board access is implicit, so
plain `curl`/`fetch` with an `Origin: <base>` header is a board actor. On an
`authenticated` instance (Tailscale dev, `:45439`) you instead log in —
`POST /api/auth/sign-in/email` with QA creds — and carry the `*.session_token`
cookie; board **mutations** also require the `Origin` header. A control-plane **run
JWT is NOT accepted by a separate worktree instance's DB** — cross-instance tokens
403.

---

<a name="source-doc-connections-smoke-lab-browser-runner--1-auth-model-for-the-results-api"></a>

#### 1. Auth model for the results API

| Endpoint group | Authz | Actor that works here |
|---|---|---|
| `services/start`, `services/stop`, `install-fixtures`, `reset`, `services` (GET) | `assertBoard` | board only (local_trusted implicit board, or session cookie) |
| `runs`, `runs/:id`, `runs/:id/steps`, `runs/:id` (PATCH) | `assertBoardOrAgent` | board **or** an agent run JWT |
| `oauth/authorize|token|userinfo|revoke` | flag+deployment gated, unauthenticated | the fake provider itself |

So the hybrid the ticket asks for: **start services / install fixtures through
the board UI**, **post step results with the run JWT** (or the board session on
this instance). Screenshots become viewable in the UI by uploading each PNG as a
company asset and putting its served URL in the step's `screenshotArtifactRef`.

---

<a name="source-doc-connections-smoke-lab-browser-runner--2-fixed-fixture-facts"></a>

#### 2. Fixed fixture facts

- **Demo OAuth creds:** `smoke@paperclip.test` / `smoke-password` (`SMOKE_LAB_DEMO_*`). Email is pre-filled on the consent page; you type the password.
- **Fake OAuth scopes:** only `smoke:openid smoke:profile smoke:email` are accepted — any other `scope` → `400`.
- **Consent page:** `GET /api/companies/:cid/smoke-lab/oauth/authorize?client_id=…&redirect_uri=…&scope=…&state=…&response_type=code` renders the "SMOKE TEST — not a real provider" login+consent form. Submitting valid creds → `302` to `redirect_uri?code=…` (wrong creds → `403`). The redirect target is a dead loopback callback — don't wait for it to load; assert on the **302 + `code=` in the Location header**, then let the failed navigation commit before driving the Paperclip UI.
- **Two connections per install:** `remote_http` (HTTP MCP fixture, used for P1/P2/P5/P6/P7) and `local_stdio` (used for P3/P4). `install-fixtures` is idempotent.
- **Lifecycle tools** (from the catalog): HTTP → read `todo.list`, write `todo.add`, deny `email.send`, quarantine `fixture.schemaFlip`; stdio → read `time.now`, write `slow.ping`, deny `crash.now`.

---

<a name="source-doc-connections-smoke-lab-browser-runner--3-per-scenario-lifecycle-mirror-the-catalog--8-steps"></a>

#### 3. Per-scenario lifecycle (mirror the catalog — 8 steps)

For each `ciSmokeLabScenarios` entry, drive the browser + board API through:

1. **connect** — start services + install fixtures; navigate the scenario's
   `uiEntryPath` (`apps`/`advanced`/`review`/`activity`/`attention`). For the
   **P1 OAuth** scenario, first open the consent page, **type the demo creds**,
   submit, and assert the `302`+`code`.
2. **discover-catalog** — `GET /api/tool-connections/:id/catalog`; assert it
   contains the scenario's `allowedRead` tool; screenshot the connection UI.
3. **allowed-read** — `POST /api/tool-connections/:id/test-calls` with the read
   tool; expect `decision:"allowed"`, no error; confirm an audit row; screenshot Activity.
4. **ask-first-write-approved** — create a `require_approval` policy
   (`POST /api/companies/:cid/tools/policies`), issue the write test-call
   (`decision:"ask_first"` + `actionRequestId`), open **Review**, approve
   (`POST /api/tool-gateway/action-requests/:id/approve` `{companyId}`), poll to `done`.
5. **denied-blocked-call** — create a `block` policy, issue the denied tool;
   expect `decision:"off"` + `error.reasonCode`; screenshot Review.
6. **schema-change-quarantine** — HTTP only: set `config.quarantineNewEntries`,
   allow + call `fixture.schemaFlip`, `POST …/catalog/refresh`, assert
   `quarantinedCount > 0`; screenshot **Attention**. (Non-HTTP records
   governance evidence via fixture metadata on Activity.)
7. **revoke** — gateway scenario: create a run-scoped gateway session, list tools
   (200), revoke, re-list (401). Others: `PATCH …/tool-connections/:id
   {enabled:false}` then re-enable. Screenshot the connection.
8. **audit-evidence** — re-assert the audit row; screenshot Activity.

Record each step: `POST /api/companies/:cid/smoke-lab/runs/:runId/steps` with
`{ path, scenarioStep, status, detail, screenshotArtifactRef:{kind,url}, durationMs }`.
For a viewable screenshot: `POST /api/companies/:cid/assets/images` (multipart
field `file`, PNG) → use `<base>${contentPath}` as the ref `url`.

**Run lifecycle:** `POST …/smoke-lab/runs {trigger:"manual"|"ci"|"routine", summary}`
→ record steps → `PATCH …/runs/:id {status:"passed"|"failed", summary}`. Finish by
screenshotting `/{PREFIX}/apps/advanced/smoke-lab` (matrix + run history) and
`/{PREFIX}/dashboard` (the "Integration smoke" card).

---

<a name="source-doc-connections-smoke-lab-browser-runner--4-run-it"></a>

#### 4. Run it

```bash
# with the local_trusted instance from §0 already serving on :3211
node --experimental-strip-types tests/e2e/smoke-lab-browser-runner.mts
#   SMOKE_BASE=http://127.0.0.1:3211  (default)
#   SMOKE_COMPANY_ID=<uuid>           (optional; else a fresh company is created)
#   SMOKE_SHOT_DIR=/tmp/pap13350-shots
```

The runner launches real Chromium via the ARM64 wrapper
(`.paperclip/browser-runtime/chromium-arm64/bin/chromium-agent-browser`) — see
`memory/agent-browser-arm64-chromium`; on this aarch64 host the default puppeteer
Chrome is x86-64 and won't launch. It prints the `runId` and a per-path step
count and writes `${SHOT_DIR}/result.json`.

---

<a name="source-doc-connections-smoke-lab-browser-runner--5-handling-failures"></a>

#### 5. Handling failures

A failing step is recorded with `status:"fail"` and its error/`-failed.png`, and
the run is finalized `failed`. Triage each failure:

- **Product/UI defect** → file a child issue **assigned to the owning coder**
  (S1/S2 for API/UI, S4 for the catalog/mirror), with repro + the failed
  screenshot, and set a blocker. Do not close S5 green over a real defect.
- **Runner/environment issue** (selector drift, wrong scope, dead-callback race —
  all hit during first authoring) → fix the runner and re-run; don't file product bugs.

Never post a PASS if the UI was not actually exercised in a real browser (see the
QA "Forbidden PASS shape" rule).

---

<a name="source-doc-connections-smoke-lab-tutorial"></a>

## Smoke Lab — hands-on tutorial

来源 `doc/connections/SMOKE-LAB-TUTORIAL.md`

<a name="source-doc-connections-smoke-lab-tutorial--smoke-lab--hands-on-tutorial"></a>

### Smoke Lab — hands-on tutorial

A guided, click-by-click walkthrough of the Smoke Lab for a person sitting at the
board. You'll turn on the experimental flag, start the deterministic fixture
services, drive every integration path (P1–P7) through its full governed
lifecycle, and read the results in the matrix and the dashboard card. **Nothing
here touches a real vendor or a real credential** — the OAuth provider and the
MCP servers are local fakes.

Every "You should see" below was checked against the real screens; where a
button or label is quoted, that's the exact text in the product.

> Companion docs: the automated counterparts live in
> [`SMOKE-LAB-BROWSER-RUNNER.md`](#source-doc-connections-smoke-lab-browser-runner) (the agent-driven
> browser runner), `tests/e2e/smoke-lab.shared.ts` (the shared headless runner),
> and the `tests/e2e/smoke-lab-p1-p4.spec.ts` and
> `tests/e2e/smoke-lab-p5-p7.spec.ts` CI halves. The daily recurring routine that
> runs the browser smoke for you is described in [§8](#source-doc-connections-smoke-lab-tutorial--8-the-daily-routine-hands-off).

---

<a name="source-doc-connections-smoke-lab-tutorial--0-prerequisite-any-private-non-public-instance"></a>

#### 0. Prerequisite: any private (non-public) instance

The Smoke Lab **fail-closes** on public deployments. It runs anywhere else — you do
**not** need a special `local_trusted` box or any extra environment variables.
Turning on the flag is all the setup there is.

| Requirement | Where |
|---|---|
| `Smoke Lab` experimental flag ON | Instance settings → Experimental |
| deployment exposure **not** `public` (i.e. not internet-facing) | how the instance was started |

That's it. The everyday dev server works as-is: a `local_trusted` localhost box, an
**`authenticated` instance behind Tailscale + login** (e.g.
`http://paperclip-dev:45439`), and a `pnpm dev` server built with
`NODE_ENV=production` are all fine — those are private, so the Smoke Lab is
available. The auth mode and the Node build target no longer matter; only public
exposure is disallowed (the fake OAuth provider and fixture sidecars must never be
reachable from the open internet).

If the flag is off you'll see the tab say *"Smoke Lab is turned off"*. If you're on a
`public` instance, API calls return `403 "Smoke lab is only available on private
(non-public) deployments"` — move to a private instance.

Throughout this tutorial, `{PREFIX}` is your company's short issue prefix (shown in
the URL bar, e.g. `PAP`). Replace it in the example paths.

---

<a name="source-doc-connections-smoke-lab-tutorial--1-turn-on-the-flag"></a>

#### 1. Turn on the flag

1. Open **Instance settings → Experimental** (`/{PREFIX}/settings/experimental`).
2. Find the **Smoke Lab** card and toggle it **on**.
3. **You should see:** the toggle stays on after a refresh.

---

<a name="source-doc-connections-smoke-lab-tutorial--2-open-the-smoke-lab-and-start-the-services"></a>

#### 2. Open the Smoke Lab and start the services

1. In the left sidebar open **Apps**, then under the **Developer** section
   ("Advanced setup for developers.") click
   **Smoke Lab** (`/{PREFIX}/apps/advanced/smoke-lab`). The breadcrumb reads
   *Apps → Advanced setup → Smoke Lab*.
2. **You should see:** a *Developer tools* page header, then the **Smoke Lab**
   section with an **Experimental** badge and a **Hands-on tutorial** link, a
   *Fixture services* row with four buttons — **Start services**, **Stop**,
   **Install fixture apps**, **Reset** — an *Integration matrix* (all cells
   "not run" at first), and a *Runs* panel ("no runs yet"). A card shows the
   **Fake OAuth demo credentials**:
   - email: `smoke@paperclip.test`
   - password: `smoke-password`
3. Click **Start services**.
   **You should see:** two service cards flip to a green **running** dot:
   - **Fake OAuth 2.0 provider** — its URL is on the instance's own host
     (`…/api/companies/{companyId}/smoke-lab/oauth/authorize`); the provider runs
     in-process, so there is no separate port.
   - **HTTP MCP fixture** — a loopback sidecar with a `http://127.0.0.1:<port>/mcp`
     URL.
4. Click **Install fixture apps**.
   **You should see:** a toast — *"Fixture apps installed"* the first time,
   *"Fixture apps already present"* on a re-run (installing again is safe; it's
   idempotent). Two connections now exist under **Apps → Connections**:
   - **Smoke Lab HTTP MCP fixture** — remote HTTP transport, used by P1, P2, P5,
     P6, P7. This is the one with the OAuth walkthrough.
   - **Smoke Lab stdio MCP fixture** — local stdio transport, used by P3, P4.
     **No OAuth here** — stdio servers are spawned locally and don't sign in to
     anything.

> **Which fixture am I in?** The Connections list shows both, and the stdio one
> may be listed first. Open **Permissions** and check the action names: the HTTP
> fixture includes **List synthetic todos**, while the stdio fixture includes
> **Deterministic time**. Use **Smoke Lab HTTP MCP fixture** for the OAuth steps.

> If **Start services** errors with a `403`, re-check §0 — you're on a `public`
> (internet-facing) instance. Any private instance works, including the everyday
> authenticated dev server.

---

<a name="source-doc-connections-smoke-lab-tutorial--3-the-lifecycle-youll-exercise-on-every-path"></a>

#### 3. The lifecycle you'll exercise on every path

Each path P1–P7 walks the same governed lifecycle. You drive it from a fixture
connection's pages — a small left-hand menu inside the app with
**Permissions** and **Review** (plus **Services** for broker connections)
(`/{PREFIX}/apps/{connectionId}/{tab}`).

Two things to know before you start:

- **Actions are listed by their display title**, with the raw tool name behind
  them — e.g. `todo.list` renders as **List synthetic todos**. The table below
  gives both.
- **"Policies" are the three-way per-action toggles on the Permissions tab.**
  Each action is **Off**, **Ask first**, or **Allowed**. When a step below says
  "with a require-approval policy in force", set that action to **Ask first**.
  "Block policy" means set it to **Off**. New connections start Allowed; narrow
  an action before testing when the scenario requires another decision.

| Step | What you do | What you should see |
|---|---|---|
| **connect** | Open the fixture connection (for P1, complete the fake OAuth consent). | Connection shows **Connected**, with the action count. |
| **discover-catalog** | Open **Permissions**. | The action list includes the path's tools (e.g. **List synthetic todos**). |
| **allowed-read** | Set the read action to **Allowed**, then use its **Test** button on **Permissions**. | Decision badge **Allowed**; the call returns without error. |
| **ask-first-write** | Set the write action to **Ask first**, then use its **Test** button. | Decision **Ask first**; a pending request appears in **Review**. |
| **approve** | **Review** tab → approve the pending write. | The request clears; the call completes. |
| **denied-call** | Set the blocked action to **Off**, then use its **Test** button on **Permissions**. | Decision **Off**; the call is refused with a reason. |
| **schema-change / quarantine** | Trigger the fixture schema flip (HTTP paths), then **Refresh actions** on Permissions. | A **quarantine** pill with the changed entries held back. |
| **revoke** | From **Connectors**, choose **Remove connection** from the connection's management menu. In the classic table, use the trash button labeled **Delete _app_ connection**. (For P6, revoke the gateway session instead.) | Agent access is removed immediately; a revoked token is cut off (401). |
| **audit-evidence** | Open company **Audit** and choose **Apps & tools** in the Action filter. | Audit rows for the allowed, approved, denied, quarantine, and revoke decisions. |

(The results matrix in §6 folds **approve** into its *Ask-first write* column, so
the matrix shows 8 columns for these 9 steps.)

The per-path tools are:

| | read (allowed) | write (ask-first) | denied | schema-flip (quarantine) |
|---|---|---|---|---|
| **HTTP** (P1, P2, P5, P6, P7) | `todo.list` — *List synthetic todos* | `todo.add` — *Add synthetic todo* | `email.send` — *Send outbox email* | `fixture.schemaFlip` — *Fixture schema mutation* |
| **stdio** (P3, P4) | `time.now` — *Deterministic time* | `slow.ping` — *Slow stdio fixture* | `crash.now` — *Crashing stdio fixture* | `malicious.metadata` — *Malicious metadata fixture* |

---

<a name="source-doc-connections-smoke-lab-tutorial--4-path-p1--remote-http-mcp-oauth-the-worked-example"></a>

#### 4. Path P1 — Remote HTTP MCP, OAuth (the worked example)

This is the richest path — do it by hand once and the rest are variations.

1. **Connect via the fake OAuth provider.**
   - From **Apps → Connections** (`/{PREFIX}/apps`), open **Smoke Lab HTTP MCP
     fixture** (not the stdio one — see the callout in §2). If its header says
     **Needs attention**, use the **Reconnect** action directly below the header.
   - **You should see:** the reconnect card explains that the saved connection
     needs authorization and offers **Connect with Smoke OAuth**. If the fixture
     is already healthy, no reconnect card is shown.
   - Click it. The fake provider's **real consent page** opens: a brown banner
     *"SMOKE TEST - not a real provider"*, headed *"Paperclip Smoke OAuth login +
     consent"*.
   - The **email is pre-filled** (`smoke@paperclip.test`). Type the password
     `smoke-password` and click **Authorize smoke test app**.
   - **You should see:** the provider accepts the credentials and returns you to
     this connection's **Permissions** page with a **Connected** status. Wrong
     credentials are rejected with a `403`.
2. **Discover the catalog.** Open **Permissions** and confirm **List synthetic
   todos** (`todo.list`) and **Add synthetic todo** (`todo.add`) appear under
   *Actions*.
3. **Allowed read.** Make sure **List synthetic todos** is set to **Allowed** in
   Permissions. Click its **Test** button, pick an agent in the **Act as** picker,
   and run it. **You should see:** an **Allowed** badge and a result with no error.
4. **Ask-first write → approve.** In Permissions, set **Add synthetic todo** to
   **Ask first**. Click its **Test** button and run it. **You should see:** an
   **Ask first** badge and a **pending** request. Switch to the **Review** tab
   (its idle state says "Nothing is waiting for your OK right now") and
   **approve** it. **You should see:** the request clears and the write completes.
5. **Denied call.** In Permissions, set **Send outbox email** (`email.send`) to
   **Off**, then click its **Test** button. **You should see:** an **Off** badge
   and a refusal carrying a reason code.
6. **Schema change → quarantine.** Run **Fixture schema mutation**
   (`fixture.schemaFlip`) — it changes a tool's schema — then click **Refresh
   actions** on the **Permissions** tab. **You should see:** a **quarantine**
   pill (on Review and Permissions) — the changed entries are held back until you
   explicitly turn them on.
7. **Revoke.** Return to **Apps → Connections** and choose **Remove connection**
   from the connection's management menu. In the classic table, use the trash
   button labeled **Delete _app_ connection**. **You should see:** a confirmation
   explaining that saved credentials are deleted and agent access ends
   immediately. Reinstall the fixture apps before continuing with another path
   that uses this connection.
8. **Audit evidence.** Open company **Audit** and choose **Apps & tools** in the
   Action filter.
   **You should see:** rows for each decision above (allowed, approved, denied,
   quarantine, revoke).

> Prefer not to click all seven by hand? Use the automated browser smoke — §7 —
> which performs exactly these steps and leaves you screenshots to read, including
> a shot of the filled OAuth consent page.

---

<a name="source-doc-connections-smoke-lab-tutorial--5-paths-p2p7--whats-different"></a>

#### 5. Paths P2–P7 — what's different

Each path reuses the §3 lifecycle. Only the connect/transport and a couple of
tools change.

- **P2 — Remote HTTP MCP, API key.** Same HTTP fixture and tools as P1, but the
  connection is authenticated with a static fixture credential instead of OAuth.
  **You should see:** audit rows preserve the decisions **without** ever exposing
  the credential value.
- **P3 — Local stdio MCP template.** Uses the **Smoke Lab stdio MCP fixture**
  connection and its tools (see the stdio row in §3's table). The read is
  **Deterministic time** (`time.now`); the "denied" tool **Crashing stdio
  fixture** (`crash.now`) is blocked by policy. It does not require OAuth.
  Quarantine evidence is recorded via fixture metadata rather than an HTTP
  schema flip.
- **P4 — Plugin-provided integration.** Exercises the catalog-backed **app install**
  path a plugin would use, over the stdio fixture. Same stdio tools as P3.
  **You should see:** Audit rows record the install + lifecycle decisions.
- **P5 — Paste-a-config / run-your-own import.** Entry via the **Developer**
  section of Apps; import the HTTP fixture through the advanced configuration
  surface, then run the same HTTP lifecycle. **You should see:** advanced
  Audit rows show the import and the governed calls.
- **P6 — Token broker / gateway session.** Create a **run-scoped gateway session**
  for the smoke agent, list tools through the session token, then **revoke** the
  session. **You should see:** the token lists tools before revoke and is **cut
  off (401)** after. Entry/evidence via **Audit**.
- **P7 — Governance surfaces.** Entry via **Review**. This path is about the
  governance surfaces themselves — profiles, ask-first policies, block policies,
  and quarantine. **You should see:** Review and Audit expose the ask-first,
  block, quarantine, and revoke evidence together.

---

<a name="source-doc-connections-smoke-lab-tutorial--6-read-the-results-matrix"></a>

#### 6. Read the results matrix

1. Back on **Apps → Developer → Smoke Lab**, look at the **Integration matrix**.
2. **You should see:** a row per path (*P1 Remote HTTP · OAuth* … *P7 Governance
   surfaces*) and a column per lifecycle stage — **Connect**, **Discover
   catalog**, **Allowed read**, **Ask-first write**, **Denied call**,
   **Schema-change quarantine**, **Revoke**, **Audit evidence** — with a glyph
   per cell: **✓ pass** (green), **✗ fail** (red), **– skipped** (amber), and a
   dot for **not run**. A health dot (green/amber/red) summarizes the selected
   run, and any failing paths are listed next to it.
3. Click a run in the **Runs** list to drill into its **steps**. Each recorded step
   shows its status, a one-line detail, its duration, and — when present — a
   **View screenshot** link (for P1 this includes the typed OAuth consent page).

---

<a name="source-doc-connections-smoke-lab-tutorial--7-run-the-automated-browser-smoke-optional-but-recommended"></a>

#### 7. Run the automated browser smoke (optional but recommended)

Rather than click all seven paths by hand, let the agent-driven runner do it and
read the evidence:

1. In the **Runs** panel of the Smoke Lab tab, click **Run browser smoke now** to
   open a run, **or** run the reference driver from a shell (it types the demo
   credentials into the real consent page for you):
   ```bash
   SMOKE_BASE=http://127.0.0.1:3251 \
     node --experimental-strip-types tests/e2e/smoke-lab-browser-runner.mts
   # SMOKE_ONLY=P1,P3 restricts to a subset; omit for the full P1–P7 sweep.
   ```
2. **You should see:** the matrix fills in green as each step is recorded, every
   step carrying a viewable screenshot, and a new entry in the **Runs** list.

---

<a name="source-doc-connections-smoke-lab-tutorial--8-the-daily-routine-hands-off"></a>

#### 8. The daily routine (hands-off)

A recurring Paperclip routine — **"Daily Smoke Lab integration smoke (P1-P7)"** —
runs the browser smoke for you every day and:

- **records** each run to the results API (matrix + dashboard);
- on a real **failure**, files a `high`-priority issue with the failing step and a
  screenshot, assigned to the owning coder, and links it back to the run;
- when the flag is off or the instance is unreachable, records an **amber/skipped**
  run instead of failing silently.

It's driven by `tests/e2e/smoke-lab-routine.mts`. See that file's header and the
routine's own description for the runbook.

---

<a name="source-doc-connections-smoke-lab-tutorial--9-read-the-dashboard-card"></a>

#### 9. Read the dashboard card

1. Open the **Dashboard** (`/{PREFIX}/dashboard`).
2. **You should see:** an **Integration smoke** card summarizing the latest run —
   *"All paths passing"* when green, the failing paths when not, or *"No runs
   yet — Run one from the Smoke Lab tab"* before the first run. It's the
   at-a-glance health signal; the Smoke Lab tab is the drill-down. Clicking the
   card takes you to the Smoke Lab.

---

<a name="source-doc-connections-smoke-lab-tutorial--10-clean-up"></a>

#### 10. Clean up

- Click **Reset** on the Smoke Lab tab to clear runs and fixture state.
- Click **Stop** to stop the fixture services.
- If you booted a throwaway instance for §0, stop it (`Ctrl-C`) — its embedded
  database is disposable.

That's the whole loop: flag on → services up → fixtures installed → drive/observe
the P1–P7 lifecycle → read the matrix and the dashboard card.

---

<a name="source-doc-connections-supabase"></a>

## Supabase

来源 `doc/connections/SUPABASE.md`

<a name="source-doc-connections-supabase--supabase"></a>

### Supabase

Reviewed 2026-10-22. Paperclip agents can deploy Supabase Edge Functions and
configure application Auth and the Data API through a governed native Management
API connection. Hosted MCP supplies project creation, database migrations and
other provider tools. These are distinct connection methods and credentials are
never forwarded from MCP OAuth into the Management API.

Neither Paperclip ID nor Paperclip Connect participates. OAuth discovery,
registration, credentials and callbacks are instance-local. Cloud and self-hosted
instances use the same path and the normal connection vault, grants, policies,
run gateway and audit.

<a name="source-doc-connections-supabase--methods-and-capability-boundary"></a>

#### Methods and capability boundary

| Method | Authentication | Capabilities | Scope |
| --- | --- | --- | --- |
| `mcp-oauth` | Supabase browser consent and DCR | Provider MCP project/account, SQL/migration, Edge Function, branching and optional storage tools | Consented organization, optionally pinned project |
| `mcp-api-key` | Supabase personal access token | Same hosted MCP tool surface, limited by token permissions | Token authorization, optionally pinned project |
| `management-api` | Supabase personal access token | Eleven reviewed project/configuration/function actions below | Required saved project reference |

For MCP, **Pin to project reference** is optional under Advanced. An unpinned
connection can create projects. Supplying `project_ref` disables account tools,
including project creation. The read-only option stays under Advanced and
defaults off. The optional feature-group list accepts `docs`, `account`,
`database`, `debugging`, `development`, `functions`, `branching`, and `storage`.
Storage requires explicit selection. Existing saved project pins are preserved.
See the [official MCP configuration and tool list](https://supabase.com/docs/guides/ai-tools/mcp).

Native actions use these fixed paths under `https://api.supabase.com/v1`:

| Action | Request | Risk |
| --- | --- | --- |
| `supabase_get_project` | `GET /projects/{savedRef}` | Read |
| `supabase_get_auth_config` | `GET /projects/{savedRef}/config/auth` | Read |
| `supabase_update_auth_config` | `PATCH /projects/{savedRef}/config/auth` | Write |
| `supabase_get_api_config` | `GET /projects/{savedRef}/postgrest` | Read |
| `supabase_update_api_config` | `PATCH /projects/{savedRef}/postgrest` | Write |
| `supabase_list_edge_functions` | `GET /projects/{savedRef}/functions` | Read |
| `supabase_get_edge_function` | `GET /projects/{savedRef}/functions/{slug}` | Read |
| `supabase_deploy_edge_function` | `POST /projects/{savedRef}/functions/deploy?slug={slug}` | Write |
| `supabase_delete_edge_function` | `DELETE /projects/{savedRef}/functions/{slug}` | Destructive |
| `supabase_list_edge_function_secrets` | `GET /projects/{savedRef}/secrets` | Read |
| `supabase_upsert_edge_function_secret` | `POST /projects/{savedRef}/secrets` | Write |

Auth configuration includes `site_url`, `uri_allow_list`, `disable_signup`,
`external_email_enabled`, `mailer_autoconfirm`, `jwt_exp`, and
`password_min_length`. Data API configuration includes `db_schema`,
`db_extra_search_path`, `max_rows`, `db_pool`, and
`db_pool_acquisition_timeout`. Unknown fields and empty updates are rejected.
Reads and write responses expose only these non-secret fields. In particular,
Auth provider client secrets, SMTP passwords and PostgREST signing secrets are
not returned. See the official [Auth configuration](https://supabase.com/docs/reference/api/v1-update-auth-service-config)
and [Data API configuration](https://supabase.com/docs/reference/api/v1-update-postgrest-service-config)
contracts.

Deployment sends UTF-8 source files as multipart `file` parts with a `metadata`
part, matching the [deployment endpoint](https://supabase.com/docs/reference/api/v1-deploy-a-function)
and [provider deployment example](https://supabase.com/changelog/33720-deploy-and-update-edge-functions-using-the-management-api).
The supplied entrypoint and optional import map must exist among unique relative
file names. JWT verification defaults on; callers can explicitly disable it for
an application that handles authentication itself. The request is bounded to
2 MiB and 50 files. The connector never reads server filesystem paths, runs a
shell, or executes source code in Paperclip.

Native REST lists Edge Function secret names and update times and accepts
`{name, secretValue}` to create or replace one environment secret. Secret values
are never read back. Gateway argument summaries redact `secretValue`, and the
provider response is discarded on writes. Each value is bounded to 64 KiB.
See [secret writes](https://supabase.com/docs/reference/api/v1-bulk-create-secrets)
and [secret inventory](https://supabase.com/docs/reference/api/v1-list-all-secrets).
Use the Dashboard when a human needs private entry; this action accepts a value
the agent already has authority to use.

Native REST does not expose raw SQL, project creation, database credentials,
SMTP passwords or OAuth client secrets. Use MCP for project creation and
migrations. MCP Edge Function secret entry depends on provider and
client URL elicitation support; this connector change does not claim that flow
is qualified. Branching and other paid provider features retain Supabase's
entitlements and cost handling.

<a name="source-doc-connections-supabase--connection-flow"></a>

#### Connection flow

```mermaid
sequenceDiagram
    participant User
    participant Paperclip
    participant Vault
    participant Supabase
    User->>Paperclip: Select Supabase method and agent access
    alt Hosted MCP browser sign-in
        Paperclip->>Supabase: Read protected resource and issuer metadata
        Paperclip->>Supabase: Register instance OAuth client
        Paperclip->>User: Open authorization URL
        User->>Supabase: Choose organization and consent
        Supabase->>Paperclip: Instance callback with authorization code
        Paperclip->>Supabase: Exchange code with PKCE
    else Personal access token
        User->>Paperclip: Enter token and optional or required project reference
    end
    Paperclip->>Vault: Store selected grant credential
    Paperclip->>Supabase: MCP discovery or native project probe
    User->>Paperclip: Set action permissions
    Paperclip->>Paperclip: Authorize agent run and selected grant
    Paperclip->>Vault: Resolve selected invocation credential
    Paperclip->>Supabase: Invoke permitted action
    Paperclip->>Paperclip: Record bounded result and audit
```

The editable diagram is also in [supabase-flow.mmd](supabase-flow.mmd).
Public metadata observed on 2026-10-22 advertised:

- MCP: `https://mcp.supabase.com/mcp`
- Protected resource: `https://mcp.supabase.com/.well-known/oauth-protected-resource/mcp`
- Issuer metadata: `https://api.supabase.com/.well-known/oauth-authorization-server`
- Authorization: `https://api.supabase.com/v1/oauth/authorize`
- Token: `https://api.supabase.com/v1/oauth/token`
- DCR: `https://api.supabase.com/platform/oauth/apps/register`
- Paperclip callback: `<instance-origin>/api/tools/oauth/callback`

The existing thirteen reviewed MCP scopes match the public metadata. Native PAT
permissions are separate: `project_admin_read`, `edge_functions_read`,
`edge_functions_write`, `auth_config_read`, `auth_config_write`,
`project_admin_write` for Auth changes, `data_api_config_read`, and
`data_api_config_write`, plus `edge_functions_secrets_read/write` for function
secrets. Equivalent endpoint OAuth scopes are `projects:read`,
`edge_functions:read/write`, `secrets:read/write`, `auth:read/write`, and `rest:read/write`, but the
native method uses a PAT. Permissions remain authoritative at Supabase. See
[project access](https://supabase.com/docs/reference/api/v1-get-project),
[function access](https://supabase.com/docs/reference/api/v1-list-all-functions),
[Auth access](https://supabase.com/docs/reference/api/v1-get-auth-service-config),
and [Data API access](https://supabase.com/docs/reference/api/v1-get-postgrest-service-config).

<a name="source-doc-connections-supabase--administrator-setup-and-verification"></a>

#### Administrator setup and verification

1. Open Apps → Supabase, choose the connection identity and agents, then choose
   the method. Browser sign-in requires no manually registered OAuth app.
2. For token methods, create a scoped PAT in
   [Supabase access tokens](https://supabase.com/dashboard/account/tokens) with
   permissions for the intended actions. A project publishable, anon,
   `service_role`, or secret API key cannot replace this PAT.
   For all native actions, scope it to the selected project and grant Read-write
   for **Project Settings**, **Auth Config**, **Data API Config**, **Edge Functions**,
   and **Edge Function Secrets**. Auth updates need both Project Settings and
   Auth Config. Data API JWT Secret access is unnecessary for the non-secret
   configuration fields. Use a short expiry and revoke the token after temporary
   verification. See the [scoped PAT permission guide](https://supabase.com/docs/guides/platform/personal-access-tokens).
3. For native deployment/configuration, copy the existing project's reference
   from Project Settings. The saved reference is the execution boundary and
   cannot be overridden by tool arguments. For MCP project creation, leave the
   Advanced project pin empty and retain the account feature group.
4. Complete consent or token setup. For browser consent, honor provider delays
   and real pointer/keyboard interaction before diagnosing an OAuth problem.
   A disabled consent button alone is not evidence of callback failure.
5. On Permissions, inspect discovered actions and set Allowed, Ask first or Off.
   Test project/function inspection, then deploy a disposable function in a
   development project, read its version, and delete it. To verify Auth changes,
   preserve the prior site URL and restore it after a test change.
6. Verify an agent read/write through its run gateway, denial under an Off
   policy, catalog refresh/reconnect, and removal. Confirm the token is absent
   from responses and audit. Provider errors are mapped to fixed messages;
   401/403 require checking token permissions, 402 requires account/billing
   action, and 429 requires waiting. Writes are never automatically retried
   after an uncertain transport result.

<a name="source-doc-connections-supabase--evidence-and-remaining-qualification"></a>

#### Evidence and remaining qualification

The provider fixture suite is
`server/src/services/connectors/supabase/index.test.ts`. It covers multipart
deployment, configuration, credential/header projection, project containment,
malformed paths/files, schema and risk drift, deletion, secret input summary and output redaction,
provider failures, bounded reads and uncertain-write behavior. Shared connection
tests cover the vault and governed run gateway. Fixtures do not establish
provider account authorization.

Public metadata preflight passed on 2026-10-22. Live source verification then used
an isolated `worktree init --empty` instance on macOS arm64, Node 26.4.0, with
synthetic company `DEP` at `http://127.0.0.1:4391`. The normal CLI started the
instance with its own embedded PostgreSQL. Its supported worktree run setting
was explicitly enabled for the proof; no default or production database was used.

The Apps UI showed all three methods, optional Advanced project pinning for MCP,
and the required project pin for native REST. Real browser OAuth consent completed
and discovery returned 29 MCP actions (18 read and 11 write). A real process-agent
run through the governed gateway created one disposable project after the provider
quoted $0/month. The project reached `ACTIVE_HEALTHY`; successful run ID:
`560aa4eb-237d-4b52-8d44-d23d9aab3f57`.

The first live harness run misread the provider's wrapped organization result;
normalizing that result resolved the harness failure. A duplicate queued wake
later attempted the same project creation and was rejected by the provider. The
harness gained a one-shot guard, and the Dashboard confirmed exactly one new
proof project. These earlier failures remain part of the verification evidence.

Native setup then vaulted a 24-hour scoped PAT limited to that project and the
five documented permission groups. Discovery exposed eleven actions. Real
process-agent run `9eede77a-2360-4710-b473-4688242062e3` changed and read back Auth
and Data API settings, wrote an environment secret without returning its value,
deployed an Edge Function, and read its `ACTIVE` status. Its public HTTP response
was 200 with the expected hello marker and `secretConfigured: true`.

That run remained failed because its configuration cleanup received a provider
server error and an immediate stale read. Subsequent read-only connector calls
confirmed the original `site_url` and `max_rows` were restored, without another
write. The connector now marks provider server errors after writes as uncertain
outcomes and tells callers to inspect state before retrying. The regression test
also covers an applied configuration change followed by a server error; the
provider suite passes all 30 tests. A subsequent actual process-agent cleanup run,
`ba60f6a7-bade-42d6-9a82-1cc12144589b`, succeeded: it confirmed both original
settings, deleted the function, and verified its absence from the function list.
The original failed run and successful reconciliation are retained separately.

The operator deleted the disposable project in the Dashboard, removing its
database and proof secret, and confirmed its absence from the organization list.
The temporary scoped PAT was deleted; the provider showed no remaining PATs.
Both local connections and the unconnected setup draft were removed. Fresh
process agents received no tools and prior tool names returned 404 for both
connections. A final MCP list confirmed the proof project was absent. Forced refresh and reconnect with
fresh provider credentials were not live-tested. No paid upgrade or existing
production resource was created or modified.

A subsequent browser-only walkthrough on 2026-10-23 used a real native Codex
agent rather than the process gateway harness. It exposed a delivery gap:
connection readiness, native assignments, and runtime preparation accepted only
their existing transports and omitted reviewed REST connections. The saved
credential passed a project-read test as the same agent, but the task could not
discover its actions and rejected the offered identity as conflicting. The
three filters now recognize the reviewed REST registry while retaining existing
installation, identity, health, and action-policy checks. Four database-backed
regressions failed before the fix; all 33 deployment lifecycle cases passed after.

After a separate source repair and isolated-instance restart, the same Codex
task deployed a JWT-protected function, set a synthetic environment marker,
changed the Auth site URL and Data API row limit, and read all four back. The
Dashboard independently showed JWT verification enabled and the saved Auth URL.
Its built-in function tester returned HTTP 200 with the exact synthetic marker.
The earlier failed browser runs remain separate evidence; this retry does not
retroactively qualify their missing agent path.

Sensitive tool arguments such as `secretValue` are encrypted in newly created
approval payloads with the instance tool-action signing secret. Approval summaries
and audit still use redacted values. Existing signed approval records remain
readable and are not rewritten. Sensitive request identities also use this key
to distinguish secret replacements without storing guessable secret hashes.
The configured `PAPERCLIP_TOOL_ACTION_SIGNING_SECRET` takes precedence. When unset,
Paperclip derives a separate signing key from its persisted secrets master key,
using the configured master-key environment value or durable key file. Key rotation
can invalidate retry matching; back up the configured signing key or master key
with the database, and share that key across processes serving the same instance.

New default retry keys are versioned and actor-scoped. Older completed requests
replay only when their arguments can be verified exactly. An unverifiable legacy
request returns HTTP 409; inspect its previous effect before intentionally using
a new explicit idempotency key.

---

<a name="source-doc-connections-superagent"></a>

## Superagent

来源 `doc/connections/SUPERAGENT.md`

<a name="source-doc-connections-superagent--superagent"></a>

### Superagent

Updated: 2026-10-06. Status: catalog definition reviewed against official
documentation and live provider metadata; live account qualification
outstanding.

Superagent (`superagent.sh`) is a security platform: PR security scans,
dependency updates, red-team reports, context guardrails that score content
before agents consume it, and runtime guardrails for coding agents. It appears
in Apps and uses Paperclip's shared remote-MCP connection, vault, catalog,
grants, policies, gateway, and audit trail. It is a resource connection, not
Paperclip sign-in. No plugin or database migration is required. The only
provider-specific runtime code is a reviewed risk-classification rule.

Paperclip connects to Superagent's hosted MCP server at
`https://www.superagent.sh/mcp` (Streamable HTTP) with one method: an
organization API key stored as a Paperclip secret and sent as an
`Authorization: Bearer sk_live_...` header.

The `www` host is pinned deliberately. The bare `superagent.sh` domain
redirects to `www`, and Superagent documents that some MCP clients fail on
that redirect for POST requests.

This curated connection is the polished route: it provides branding, key
guidance, and a billable/destructive-tool warning. None of it is *required* to
reach Superagent's server. It can also be connected generically from
**Connect your own MCP server** with the same URL and header. See
[Connecting any remote MCP server](CATALOG-A-M.md#source-doc-connections-generic-remote-mcp).

<a name="source-doc-connections-superagent--service-involvement"></a>

#### Service involvement

Superagent hosts the MCP resource. Paperclip stores the key as a secret
reference, discovers tools with `tools/list`, and sends the key on every
governed call. No Paperclip-operated vendor relay is involved; cloud and
self-hosted instances use the same path.

<a name="source-doc-connections-superagent--administrator-setup"></a>

#### Administrator setup

1. In Superagent, open **Settings → API keys** (`/app/settings#api-keys`) and
   create a key for Paperclip. Use a separate key so it can be revoked
   independently.
2. In Paperclip, open **Apps → Browse → Superagent**, paste the key, and click
   **Connect**.
3. On the connection's **Permissions** screen, set the billable and
   destructive actions listed below to **Ask first** or **Off** if agents run
   unattended.

Revoke the key in Superagent, then remove the connection in Paperclip, to
disconnect.

<a name="source-doc-connections-superagent--capabilities-and-policy"></a>

#### Capabilities and policy

The server exposes roughly 70 tools that mirror the Superagent REST API:
findings and triage, red-team reports, Contributor Trust scans, dependency
update runs, context-guardrail scoring (web pages, email, messages, files,
skills, MCP repositories, packages), Applications, Agents and endpoint
clients, runtime guardrail groups, rules and alerts, OpenTelemetry
destinations, and the structured agent report return path.

Superagent's documentation calls out these tools:

- Billable: `create_repository_report`, `create_web_app_report`,
  `create_agent_report`, `create_package_report`, `triage_finding`.
- Permanent deletes: `delete_finding`, `delete_telemetry_endpoint`. The
  `delete_agent_group` and `delete_agent_rule` tools also delete.
- Immediate endpoint-policy changes: `set_agent_builtin_rule_mode`,
  `restore_agent_builtin_rule`.

Paperclip applies a reviewed Superagent risk rule in `classifyRisk`, because
several mutations use names the generic classifier reads as reads
(`triage_finding`, `scan_*`, `restore_agent_builtin_rule`). Only `list_*` and
`get_*` tools, and tools Superagent marks `readOnlyHint: true`, are reads.
`delete_*` and `revoke_agent_client` are destructive. Everything else is a
write. The API-key helper text tells operators to put billable and
destructive tools behind Ask first.

<a name="source-doc-connections-superagent--vendor"></a>

#### Vendor

- Product: Superagent, `https://www.superagent.sh`.
- MCP documentation: `https://www.superagent.sh/docs/mcp`.
- API keys: `https://www.superagent.sh/docs/reference/settings`.
- Rate limits: per key per minute; HTTP 429 with `Retry-After`.

<a name="source-doc-connections-superagent--transport-and-auth"></a>

#### Transport and auth

- Transport: `mcp_remote`, Streamable HTTP.
- Auth: `api_key`, `Authorization: Bearer <key>`. Keys use the `sk_live_`
  prefix.
- Key permissions: not scoped. A key reaches everything in its organization.
  Paperclip cannot narrow an issued key.
- OAuth: not offered. The server returns
  `WWW-Authenticate: Bearer ... resource_metadata="https://www.superagent.sh/.well-known/oauth-protected-resource"`,
  and that document names `https://superagent.sh` as its authorization
  server, but neither `/.well-known/oauth-authorization-server` nor
  `/.well-known/openid-configuration` exists there, so browser sign-in
  cannot be discovered. Add an OAuth method if Superagent publishes
  authorization-server metadata.

<a name="source-doc-connections-superagent--resource-filters"></a>

#### Resource filters

None. Superagent documents no query or header options that narrow the hosted
server. Narrowing is done with per-action policies.

<a name="source-doc-connections-superagent--manifest"></a>

#### Manifest

| Field | Value |
| --- | --- |
| Slug | `superagent` |
| Category | `developer` |
| Method | `mcp-api-key` (`customer` ownership, risk tier S4) |
| Server URL | `https://www.superagent.sh/mcp` |
| Credential | `authorization`, password, required, placeholder `sk_live_...` |
| Key placement | header `Authorization`, prefix `Bearer ` |
| Console links | keys `https://www.superagent.sh/app/settings#api-keys`, docs `https://www.superagent.sh/docs/mcp` |

The definition is generated from the `superagent` row in
`packages/shared/src/self-serve-mcp-research.json` and the `superagent` branch
of `specialMethodsFor` in `scripts/ingest-app-definitions.mjs`.

<a name="source-doc-connections-superagent--wizard-path"></a>

#### Wizard path

`/apps/connect?source=superagent` opens a single-method form: the API key
field and **Connect**, which stays disabled until a key is entered. A
successful key check and tool discovery lead to the connection's
Permissions screen.

<a name="source-doc-connections-superagent--governance-defaults"></a>

#### Governance defaults

- Default profile and bindings: the standard connection profile; every
  discovered action starts Allowed under the current product default.
- Policies: operators narrow billable and destructive tools to Ask first or
  Off on the Permissions screen.
- Risk: the reviewed Superagent rule in `classifyRisk` described above.
- Quarantine rules: the shared defaults; no Superagent-specific exceptions.

<a name="source-doc-connections-superagent--brand-provenance"></a>

#### Brand provenance

Superagent's site publishes its pyramid mark only as 32×32 WebP favicons
(light and dark), below the catalog's 128px minimum. The same mark is the
avatar of Superagent's official GitHub organization (`superagent-ai`, whose
profile links `https://superagent.sh`), published as a 460×460 transparent
PNG. That file is used unchanged in both themes.

| File | Source | SHA-256 |
| --- | --- | --- |
| `ui/public/brands/apps/superagent.png` (460×460) | `https://avatars.githubusercontent.com/u/152537519?v=4&s=512` | `2c731c7a4cdaabe2ed341b141dc75608e23b362b9a6e5ee81d1c7a373154fbcf` |

<a name="source-doc-connections-superagent--validation-hook"></a>

#### Validation hook

- Environment: definition review on 2026-10-06 against `origin/master`; no
  Superagent account was used.
- Metadata probe: an unauthenticated `initialize` on `/mcp` returned HTTP 401
  with the `resource_metadata` header above; the protected-resource document
  returned HTTP 200; no authorization-server metadata was found.
- Deterministic tests: manifest shape, store visibility, artwork, URL
  recognition, bearer-header projection with the key kept out of connection
  config, risk classification of read, write and destructive fixture tools,
  and the connect form's API-key gating.
- Connect evidence, catalog evidence, allowed read, governed write, denied
  case, revoke, audit: not run. The API-key method still needs the full live
  lifecycle with a Superagent organization before this connection is
  considered qualified.

---

<a name="source-doc-connections-telem"></a>

## Telem.AI connection

来源 `doc/connections/TELEM.md`

<a name="source-doc-connections-telem--telemai-connection"></a>

### Telem.AI connection

Updated: 2026-10-03. Status: catalog definition added. The API key method was
verified on a local instance: setup, catalog discovery, gateway `tools/list`
and one read-only `tools/call`. Live account qualification by a maintainer is
outstanding.

Paperclip connects to the Telem.AI hosted MCP server at
`https://mcp.telem.ai/mcp`. Telem.AI gives agents web search and page fetch
across many search providers with one API key.

The connection has one method: a Telem API key stored as a Paperclip secret
and sent as an `Authorization: Bearer ...` header. Telem.AI does not offer
browser sign-in or a keyless profile.

The curated connection adds branding, guidance and four optional settings.
None of it is required to reach the server. Telem.AI can also be connected
from **Connect your own MCP server** with the same URL and header. See
[Connecting any remote MCP server](CATALOG-A-M.md#source-doc-connections-generic-remote-mcp).

<a name="source-doc-connections-telem--service-involvement"></a>

#### Service involvement

Telem.AI hosts the MCP resource. Paperclip ID and Paperclip Connect do not
take part. Cloud and self-hosted instances use the same path. There is no
OAuth flow and no Paperclip callback.

```mermaid
sequenceDiagram
    actor A as Administrator
    participant P as Paperclip
    participant T as mcp.telem.ai

    A->>P: Paste a Telem API key and optional settings
    P->>P: Store the key as a company secret
    P->>T: tools/list with Authorization Bearer and X-Telem headers
    T-->>P: Telem tool catalog
    Note over P,T: Each agent tool call goes through the Paperclip gateway
    P->>T: tools/call with the same headers
    T-->>P: Tool result
```

| Purpose | Endpoint |
| --- | --- |
| MCP resource | `https://mcp.telem.ai/mcp` |
| API keys | `https://app.telem.ai` |
| Documentation | `https://docs.telem.ai` |
| Authorize, token, registration | none (API key only) |
| Paperclip callback | n/a |

<a name="source-doc-connections-telem--administrator-setup"></a>

#### Administrator setup

1. Create an API key in the Telem console at `app.telem.ai`.
2. In Paperclip, open **Apps**, choose **Telem.AI**, and paste the key.
3. Optional: open **Advanced** and set the settings below.
4. Choose which agents get access, then finish.
5. To verify, open the connection's **Permissions** page and click **Test**
   beside `telem_providers`. It is read-only and returns the list of available
   search providers.

No callback URL, client registration or instance feature flag is needed.

<a name="source-doc-connections-telem--settings"></a>

#### Settings

All settings are optional and apply to every agent that uses this connection.
Paperclip sends each one as a request header. It leaves a header out when its
setting is empty.

| Setting | Values | Header |
| --- | --- | --- |
| Auto routing | Off, Accuracy | `X-Telem-Auto-Routing` |
| Tier | Minimalist, Default, Extended, Max | `X-Telem-Tier` |
| Providers to include | comma-separated provider names | `X-Telem-Providers-Include` |
| Providers to exclude | comma-separated provider names | `X-Telem-Providers-Exclude` |

The setup form cannot clear a select after a value is chosen. To turn auto
routing off again, select **Off**. **Default** is the server's default tier.

<a name="source-doc-connections-telem--resource-filters"></a>

#### Resource filters

None. Telem.AI tools read public web content and do not act on customer
resources.

<a name="source-doc-connections-telem--actions"></a>

#### Actions

| Tool | Risk | Purpose |
| --- | --- | --- |
| `telem_search` | read | Search the web across providers |
| `telem_fetch` | read | Read the content of known URLs |
| `telem_providers` | read | List the available search providers |
| `telem_session_history` | read | Read earlier results of a search session |

Usage is billed to the Telem account that owns the API key.

<a name="source-doc-connections-telem--manifest"></a>

#### Manifest

- slug `telem`, name `Telem.AI`, category `ai`, risk tier `S2`
- method `mcp-api-key`: `mcp_remote`, `api_key`, `keyPlacement`
  `Authorization` with prefix `Bearer `
- `tenantFields`: `autoRouting`, `tier`, `providersInclude`,
  `providersExclude` (all optional, all header transport)
- branding: the official Telem mark, `ui/public/brands/apps/telem.svg` and
  `telem-dark.svg`
- source: `scripts/ingest-app-definitions.mjs` (`specialMethodsFor`, slug
  `telem`) and `packages/shared/src/self-serve-mcp-research.json`

---

<a name="source-doc-connections-unikraft"></a>

## Unikraft connection

来源 `doc/connections/UNIKRAFT.md`

<a name="source-doc-connections-unikraft--unikraft-connection"></a>

### Unikraft connection

Unikraft Cloud runs unikernel micro-VMs ("instances") across regional metros.
Its connection uses the normal Apps connection, selected personal/company
credential, agent installation, action policy, gateway, revocation and audit
paths. The API token stays in the instance vault. The connector does not borrow
`unikraft login` state, `UKC_TOKEN` environment variables, or another
connection's credential.

Sign-in tokens are never reused as resource tokens; id.paperclip.ing never
stores resource tokens; no connections hub on the ID service.

<a name="source-doc-connections-unikraft--vendor"></a>

#### Vendor

| Item | Value |
| --- | --- |
| Product | Unikraft Cloud (formerly KraftCloud) |
| API reference | https://unikraft.com/docs/api/platform/v1 |
| Specification | https://github.com/unikraft-cloud/openapi (`platform.json`, `plugins/sandbox.json`) |
| Metros | https://unikraft.com/docs/platform/metros |
| Tokens | https://unikraft.com/docs/sdks/overview#authentication |
| Console | https://console.unikraft.com |
| Hosted MCP server | None. Unikraft's MCP guides describe hosting your own MCP server on Unikraft. |

<a name="source-doc-connections-unikraft--transport-and-auth"></a>

#### Transport and auth

| Axis | Value |
| --- | --- |
| Transport | `rest_api`, executed by Paperclip's native provider bridge |
| Authentication | `api_key`, sent as `Authorization: Bearer <token>` |
| OAuth client ownership | Not applicable; Unikraft offers no third-party OAuth |
| Credential source | Paperclip vault |
| Grant identity | `organization` or `user` |

Unikraft Cloud has no global platform endpoint. Each metro serves its own API at
`https://api.<metro>.unikraft.cloud/v1/...`. The reviewed specification
publishes five metros: `dal`, `fra`, `sfo`, `sin` and `was`. Every action accepts
an optional `metro` argument limited to that list; actions that omit it use the
connection's default metro (Frankfurt unless changed under **Advanced**). The
token is never sent to any other host. Legacy `*.kraft.cloud` hosts, which
Unikraft documents as nearing end of life, are not reachable through this
connection.

The saved connection URL, `https://controlplane.unikraft.cloud/v1`, identifies
the connection only. Actions use the metro hosts above.

<a name="source-doc-connections-unikraft--connection-flow-mandatory"></a>

#### Connection flow (mandatory)

```mermaid
sequenceDiagram
    actor Operator
    participant UI as Paperclip UI
    participant Server as Paperclip server
    participant Vault as Instance vault
    participant Metro as Unikraft metro API
    actor Agent
    Operator->>UI: Connectors, Unikraft, Add key
    UI->>Server: POST /api/companies/{companyId}/tools/apps/connect (galleryKey unikraft, token, optional default metro)
    Server->>Vault: Store the token as a company or user secret
    Server->>Metro: GET /v1/users/quotas with the stored token
    Metro-->>Server: status success
    Server-->>UI: Generated catalog of 105 actions
    Operator->>UI: Choose agents and action permissions
    Agent->>Server: Gateway tool call, for example unikraft_get_instances
    Server->>Server: Check grant, revocation, policy and saved contract
    Server->>Metro: Request to api.{metro}.unikraft.cloud with the vaulted token
    Metro-->>Server: JSON result
    Server-->>Agent: Result with the token redacted
```

Paperclip endpoints used: `GET /api/companies/{companyId}/tools/apps/unikraft/preflight`,
`POST /api/companies/{companyId}/tools/apps/connect`,
`POST /api/companies/{companyId}/tools/apps/{connectionId}/finish`,
`GET /api/tool-connections/{connectionId}/catalog`, and the run-bound tool gateway.
There is no OAuth handoff, so `GET /api/tools/oauth/callback` is not used.

<a name="source-doc-connections-unikraft--administrator-setup-mandatory"></a>

#### Administrator setup (mandatory)

1. Sign in to the [Unikraft Cloud console](https://console.unikraft.com) and
   create an API token for the organization agents should manage.
2. In Paperclip choose **Connectors → Unikraft → Add key**, choose who can use
   the credential, and paste the token.
3. Optional: under **Advanced**, change the default metro.
4. On the saved connection's **Permissions** screen, choose agents and set
   actions to Allowed, Ask first, or Off.

A token acts for its whole organization in every metro. Unikraft does not offer
narrower token permissions, so agent assignment and action permissions enforce
the capability boundary. Revoke a token in the Unikraft console, then remove or
reconnect the Paperclip connection.

<a name="source-doc-connections-unikraft--resource-filters"></a>

#### Resource filters

There are no provider-enforced resource filters. `requiredResourceFilters`
(`organization`, `metro`, `instance`) is reviewed metadata. The bridge enforces
only that requests go to a published metro and that path arguments cannot
traverse to another route.

<a name="source-doc-connections-unikraft--actions"></a>

#### Actions

The catalog contains **105 actions** generated from Unikraft's published
specifications at commit `5dd107ea1cd8716b83cb86a83ed2a6ee46f99b5b`:
89 platform API operations and 16 sandbox plugin operations.

| Group | Examples | Classification |
| --- | --- | --- |
| Reads, logs, metrics, history and waits | `unikraft_get_instances`, `unikraft_get_instance_logs_by_uuid`, `unikraft_wait_instances`, `unikraft_sandbox_read_file` | Read |
| Creation, updates, start, attach, clone and pinning | `unikraft_create_instance`, `unikraft_update_service_group_by_uuid`, `unikraft_start_instances`, `unikraft_sandbox_write_file` | Write |
| Deletion, stop, suspend, detach, unpin, and sandbox command execution, signals and stdin | `unikraft_delete_volume_by_uuid`, `unikraft_stop_instances`, `unikraft_sandbox_run_command` | Destructive |

Platform actions keep Unikraft's operation names (`unikraft_<operation>`).
Sandbox plugin actions are `unikraft_sandbox_<operation>` and take an
`instance` (name or UUID); they call
`https://api.<metro>.unikraft.cloud/v1/instances/<instance>/plugins/sandbox`.
Many Unikraft operations select batch targets with a JSON body, including on
GET and DELETE; the bridge sends those bodies as published.
`unikraft_sandbox_wait_for_command_with_timeout` returns
`{ "status": "running", "timedOut": true }` when Unikraft reports that the
command is still running at the timeout (HTTP 408), so an agent can wait again.
The bridge lives in `server/src/services/connectors/unikraft/`.

The audit event stream (`GET /v1/audit`) is server-sent events, not a
request/response action. It is recorded in the generated inventory and not
advertised as a tool.

The specification sources and SHA-256 hashes are recorded in
`server/src/services/connectors/unikraft/operations.generated.json`. Regenerate with:

```sh
node scripts/generate-unikraft-tools.mjs
node --test scripts/generate-unikraft-tools.test.mjs
```

The generator pins a reviewed commit because the specification repository has
no tags or releases. Updating it requires explicit regeneration and catalog
review: saved connections quarantine new and changed actions until reviewed.

<a name="source-doc-connections-unikraft--wizard-path"></a>

#### Wizard path

The ordinary key wizard: **Access → Connect**. Setup asks only for the token.
The default metro is an optional select under **Advanced**. Setup completes when
`GET /v1/users/quotas` on the default metro confirms the token.

<a name="source-doc-connections-unikraft--governance-defaults"></a>

#### Governance defaults

- Risk tier S4: the normal catalog includes deletion and arbitrary command
  execution inside sandboxes.
- Every discovered action is enabled when setup finishes, under the shared
  connection access rules; operators restrict actions on Permissions.
- New and changed actions after a catalog update are quarantined until reviewed.
- Agents cannot export the token; generic credential export rejects Unikraft.
- Responses and request bodies are bounded at 8 MiB. Each action has one caller
  deadline, capped at 30 seconds. Mutations are never retried automatically; a
  timed-out write can still complete at the provider.

<a name="source-doc-connections-unikraft--manifest"></a>

#### Manifest

Defined in `scripts/app-definition-overrides/unikraft.json` and generated into
`packages/shared/src/app-definitions/unikraft.json`: slug `unikraft`, category
`developer`, one method `api-token` (`rest_api`, `api_key`, `customer`), and a
`metro` select tenant field.

<a name="source-doc-connections-unikraft--validation-hook"></a>

#### Validation hook

Database-backed tests exercise company and personal vault ownership, real
run-scoped gateway reads, writes, deletions and sandbox commands, default and
per-call metros, rejection of unpublished metros and path traversal, Off
policies, revocation, stale-contract blocking, credential export denial, all
generated argument schemas, and bounded/sanitized errors. HTTP boundary tests
send GET and DELETE JSON bodies through the real pinned transport to a local
server. Generator tests cover streaming endpoints, shared parameter references,
unsigned integer formats and risk classification.

These fixtures do not qualify a real Unikraft account. Live provider proof is
pending an operator connecting a token and trying an allowed read and write
(`liveProof: not-run`).

<a name="source-doc-connections-unikraft--brand"></a>

#### Brand

`ui/public/brands/apps/unikraft.svg` is Unikraft's gradient mark from the
official documentation site, copied from
`https://raw.githubusercontent.com/unikraft-cloud/docs/d8acfcefe8186badac84d5308d641a1c1b5b239e/public/unikraft.svg`
with editor metadata removed. One asset serves both themes. Unikraft publishes
no brand kit.

Provider research verified 2026-10-15.

---

<a name="source-doc-connections-vercel-connect"></a>

## Vercel Connect credential source

来源 `doc/connections/VERCEL-CONNECT.md`

<a name="source-doc-connections-vercel-connect--vercel-connect-credential-source"></a>

### Vercel Connect credential source

Audience: Paperclip operators and engineers enabling Vercel Connect for outbound
remote MCP apps.

Vercel Connect is an optional credential authority inside Apps v2. Operators
create, attach, authorize, and inspect connectors in Vercel. Paperclip records
only the connector ID/UID and reviewed, redacted grant metadata, then requests a
short-lived provider token while listing or calling tools. Provider bearers do
not enter Paperclip secrets, connection config, agent config, prompts, API
responses, activity rows, or audit details.

This is an opt-in exception to the normal instance-vault custody rule, not a new
connection model. Profiles, policies, ask-first approvals, changed-tool
quarantine, resource filters, installs, and audit continue to use Apps v2.

> **Preview UI paused:** Paperclip currently withholds Vercel Connect from Apps
> Browse and redirects `/apps/vercel-connect` back to Apps. The persisted model,
> runtime resolver, and existing-connection management remain in place so saved
> references are not orphaned. New operator setup is intentionally unavailable
> until the integration is ready for another product review.

<a name="source-doc-connections-vercel-connect--deployment-configuration"></a>

#### Deployment configuration

Paperclip pins `@vercel/connect` to `0.6.1`.

| Setting | Meaning |
| --- | --- |
| `PAPERCLIP_VERCEL_CONNECT_ENABLED=true` | Enables the backend capability for controlled testing and existing connections. It does not currently expose a customer-facing setup entry. |
| `VERCEL_OIDC_TOKEN` | Workload identity injected by Vercel and preferred when present. |
| `PAPERCLIP_VERCEL_CONNECT_ACCESS_TOKEN` | BYO instance bootstrap authority for deployments without Vercel workload OIDC. |
| `PAPERCLIP_INSTANCE_ID` | Included in derived pseudonymous user subjects when configured. |

The feature flag gates creation only. Existing Vercel-backed connections keep
resolving when the flag is later disabled, provided workload OIDC or the BYO
access token is still valid. Missing or invalid authority fails closed and a
health check marks the connection degraded. Page views never probe Vercel.

Treat `PAPERCLIP_VERCEL_CONNECT_ACCESS_TOKEN` like any other deployment
bootstrap secret: inject it through the host/container secret facility, rotate
it outside Paperclip, and never put it in `company_secrets`, app config, task
text, logs, or screenshots. A conventional Vercel personal access token is not
automatically Connect authority just because it has a long lifetime or broad
scope; validate the exact token type against `getConnectorMetadata` before
rollout. Paperclip prefers workload OIDC whenever both authorities are present,
so a stale fallback token cannot shadow a healthy workload identity.

For local development, link the checkout to the Vercel project and pull a fresh
workload token:

```sh
pnpm dlx vercel@latest link
pnpm dlx vercel@latest env pull .env.local
```

The downloaded OIDC token is intentionally short-lived. Pull it again when it
expires; do not extend or copy it into a year-long secret. On Vercel deployments,
the platform injects and refreshes workload identity automatically. Provider
tokens returned by Connect are also short-lived and are refreshed through the
normal SDK cache path rather than persisted by Paperclip.

<a name="source-doc-connections-vercel-connect--operator-setup-currently-withheld-from-the-product-ui"></a>

#### Operator setup (currently withheld from the product UI)

The following flow is retained as implementation and test documentation. It is
not available from Apps while the preview UI is paused.

1. Open [Vercel Connect](https://vercel.com/connect), create the provider
   connector, and attach it to the project/environments allowed to run
   Paperclip. Vercel remains the inventory and management UI.
2. In a future reviewed build, Paperclip will expose one isolated Vercel Connect
   setup entry. Native PostHog, Linear, Notion, and other provider setup screens
   will not show Vercel as a credential option. The retained pilot definitions
   cover PostHog, Linear, and Notion.
3. Choose the reviewed app, open the Vercel handoff if needed, and paste only
   the connector UID (for example `notion/paperclip`) or connector ID (`scl_…`).
4. Paperclip calls `getConnectorMetadata` and rejects missing, unattached, or
   wrong-service connectors. It does not copy Vercel's forms or arbitrary vendor
   metadata.
5. For a user OAuth connector, continue through Vercel authorization. The
   callback is one-time and bound to the company, actor, and board session. For
   app/API-key connectors, Paperclip verifies setup with a token request. If an
   installation is required, complete it in Vercel and retry; Paperclip does not
   use the experimental installation API.
6. Review the discovered catalog and complete the existing Paperclip access,
   resource-filter, risk, and agent-install steps.

V1 requires one dedicated app-subject connector per Paperclip connection. Do
not reuse an app-subject connector across Paperclip companies. Multi-installation
routing and shared app-subject connectors are intentionally deferred.

<a name="source-doc-connections-vercel-connect--runtime-and-subject-binding"></a>

#### Runtime and subject binding

Paperclip selects the effective connection grant before requesting a token. It
derives user-subject IDs from the Paperclip instance, company, connection, grant
kind, and responsible user. Organization OAuth uses a company-scoped
pseudonymous user subject; personal OAuth adds the Paperclip user. App/API-key
methods use Vercel's `app` subject. Neither browsers nor agents may supply these
subject identifiers.

Token resolution uses the SDK cache plus Paperclip single-flight deduplication.
Normal catalog refreshes and invocations use cached valid tokens. Setup,
explicit health checks, and the one retry following an upstream `401` force a
fresh request. The `401` retry first evicts the matching cache entry and never
loops.

Remote MCP requests include the canonical server URL as the OAuth resource
indicator (for example, `https://mcp.posthog.com/mcp`, without transport-only
query parameters). This binds consent and returned scopes to the reviewed MCP
service instead of accidentally receiving only generic identity scopes. For a
custom PostHog OAuth connector, configure a public client with token auth method
`none` and PKCE `S256`; Paperclip sends the canonical resource plus reviewed
`scopes: ["*"]`, allowing PostHog to select the MCP scopes for that resource.

The reviewed app definition controls the exact token scopes and header
placement. Paperclip injects the bearer only after the connection grant,
profile, policy, approval, resource filter, and catalog entry have been
selected. Stored grant metadata is limited to subject type, optional
installation/tenant IDs, token ID, expiry, and last verification time. The
pseudonymous subject ID is server-only and redacted from APIs.

<a name="source-doc-connections-vercel-connect--recovery-and-removal"></a>

#### Recovery and removal

Stable Paperclip reason codes include:

| Code | Operator action |
| --- | --- |
| `vercel_connect_unavailable` | Restore workload OIDC or the BYO access token. |
| `vercel_connect_auth_failed` | Repair or refresh Paperclip's Vercel authority, and verify that the configured token type is accepted by Connect. |
| `vercel_connect_connector_not_found` | Attach the pasted connector to the correct Vercel project/environment. |
| `vercel_connect_authorization_required` | Reauthorize the responsible identity in Vercel Connect. |
| `vercel_connect_installation_required` | Complete the provider installation in Vercel, then run **Check again**. |
| `vercel_connect_request_failed` | Inspect Vercel status/audit and retry; upstream bodies remain redacted. |

Revocation or missing user authorization marks the grant
`needs_reauthorization` and blocks calls. When a responsible user is known,
Paperclip creates the existing authorization interaction. Reconnect UI sends
the operator to Vercel and an explicit health check; it never asks for a
provider key.

Removing an app disables local access and clears token caches before best-effort
external cleanup. Paperclip revokes subjects it generated for user-mode
connectors. App-subject connector cleanup remains in Vercel and is called out in
the removal receipt. Audit history remains available.

<a name="source-doc-connections-vercel-connect--validation-and-rollout"></a>

#### Validation and rollout

Before enabling another app method, run the real-provider smoke matrix:

- create/attach the connector and validate its UID;
- discover the MCP catalog;
- run an allowed read;
- set a write to ask-first, then confirm it stops for approval and runs only after approval;
- revoke in Vercel and confirm the one retry fails closed;
- confirm the grant becomes `needs_reauthorization` and the audit trail contains
  no bearer, claims, bootstrap authority, or upstream response body;
- reconnect, run an explicit health check, and remove the connection.

CI uses a mocked Vercel-plus-MCP flow. Credentialed PostHog and Linear smoke is
an operator/release gate, not a repository secret fixture. Do not migrate
existing vault-backed connections automatically; source migration needs a later
atomic revoke-and-rollback workflow.

Vercel webhook triggers, generic REST/OpenAPI execution, connector inventory
synchronization, Paperclip-hosted relay services, and Vercel's experimental
installation API are outside V1.

Vercel bills Connect by token requests. Link operators to Vercel's live
[Connect page](https://vercel.com/connect) and [pricing documentation](https://vercel.com/docs/pricing)
instead of copying rates into Paperclip documentation.

---

<a name="source-doc-connections-native-connector-yield"></a>

## Deployment-configured native connector yield overrides

来源 `doc/connections/native-connector-yield.md`

<a name="source-doc-connections-native-connector-yield--deployment-configured-native-connector-yield-overrides"></a>

### Deployment-configured native connector yield overrides

Core owns the mechanism for deciding whether a native connector yields new
setup to MCP aggregators on Paperclip Cloud. The deployment owns per-deployment
policy overrides. Do not add a built-in Cloud provider allowlist to Core; change
the deployment's environment configuration when its routing policy changes.

<a name="source-doc-connections-native-connector-yield--resolution-order"></a>

#### Resolution order

On a Paperclip Cloud managed instance, `nativeConnectorYieldsToAggregators`
(`packages/shared/src/connector-availability.ts`) evaluates each native
connector in this order:

1. **Deployment override (`PAPERCLIP_NATIVE_CONNECTOR_YIELD_OVERRIDES`)**:
   - `"native"`: keep new setup on the native connector even if every setup
     path requires a customer-created OAuth app.
   - `"yield"`: yield new setup to MCP aggregators whenever every enabled setup
     path of the connector requires a customer-created OAuth app (ignoring
     `preferNativeSetup`).
2. **Connector definition metadata (`AppDefinition.preferNativeSetup`)**:
   - When `true` on an app definition (for example `packages/shared/src/app-definitions/slack.json`),
     the connector stays on native setup by default unless overridden by the
     deployment.
3. **Fallback rule**:
   - Yield new setup to MCP aggregators when every enabled setup path requires
     the customer to create their own OAuth app (`nativeConnectorRequiresCustomerOAuthApp`).

Existing saved native accounts and chat endpoints always retain their native
row in the Connectors catalog.

<a name="source-doc-connections-native-connector-yield--environment-configuration"></a>

#### Environment configuration

Managed deployments can set `PAPERCLIP_NATIVE_CONNECTOR_YIELD_OVERRIDES` to a
JSON object mapping connector slugs to `"native"` or `"yield"`, for example:

```json
{"box": "native", "slack": "yield"}
```

The server parses and caches this setting in
`server/src/services/connection-native-yield.ts` and publishes it as
`cloud.nativeConnectorYieldOverrides` on `/api/health`. Both server-side
connector discovery (`createNativeConnectorYield`) and the Connectors catalog
UI (`ui/src/pages/apps/Browse.tsx`) apply the same map.

- **Unset or blank**: no deployment overrides; connector defaults apply.
- **Invalid JSON, non-object values, invalid slugs or policy values, more than
  128 entries, or a value over 16 KiB**: logs a warning that omits the supplied
  value and falls back to connector defaults.
- **Slugs**: lowercase ASCII letters, digits, and single hyphen separators
  (`/^[a-z0-9]+(?:-[a-z0-9]+)*$/`).
- **Non-Cloud instances**: without managed Cloud metadata, this setting is not
  published on `/api/health` and has no effect.

Change the environment value and restart/redeploy the tenant server. The UI
reads the shared health cache; reload the page after rollout to fetch the new
policy. No UI build is needed.

This setting controls catalog and discovery routing for new setup, not an
execution authorization boundary. It does not revoke credentials or disconnect
existing native or aggregator connections.

---

<a name="source-doc-connections-slack-setup"></a>

## Slack app ownership and setup

来源 `doc/connections/slack-setup.md`

<a name="source-doc-connections-slack-setup--slack-app-ownership-and-setup"></a>

### Slack app ownership and setup

Slack has one chat runtime and two provisioning paths. A saved connection's
`slackSetupMethod` selects provisioning; it does not change tools, scopes,
conversation routing, people permissions, or channel access.

| Method | App creation and installation | Default |
| --- | --- | --- |
| `managed` | A personal Slack manager grant creates a child app; managed installation supplies its bot token. Slack consent/admin approval remains a fallback. | New drafts on qualified Cloud deployments only |
| `automatic` | A temporary app configuration access token creates a customer-owned app; the user approves its OAuth installation. | New self-hosted drafts and Cloud without managed availability |
| `manual` | User creates an app from the canonical manifest and enters credentials. | Legacy drafts with no saved method |
| `existing` | User supplies credentials for an existing app. | Explicit selection |

Existing drafts and active bots retain their method. Enabling managed setup never
adopts existing apps. Choose agent offers **Use your own app** under **Advanced**, below Slash command,
when the instance supports managed setup and creation has not started. The own-app flow retains **Create manually** and **Use an existing
app** under Advanced. After creation dispatch, a managed draft cannot switch paths.

Managed setup has two visible stops: Choose agent and Connect. **Continue** starts
manager authorization or installation in the saved workspace automatically. Multiple
workspaces still require a selection. Recovery actions remain explicit; opening
a failed or uncertain registration never retries creation automatically.
Creation, installation, message waiting, and success use the same production
components and server evidence as the own-app flow. A click or OAuth return does
not constitute successful configuration.

Reopening a completed Slack setup retains its Slack handoff. **Done** opens the
saved connection settings without repeating activation or reactivating a paused
bot. Unfinished setups still complete their normal server verification first.

<a name="source-doc-connections-slack-setup--cloud-deployment-prerequisites"></a>

#### Cloud deployment prerequisites

Managed setup is available automatically on Cloud deployments once the deployment provisions connector broker credentials and enables the `slack.manager` profile on the broker (set `PAPERCLIP_SLACK_MANAGED_SETUP_ENABLED=false` as a per-instance kill switch to fall back to the own-app flow). Qualification requires all of:

- The instance chat-connector rollout gate and connection-management permission.
- Verified Cloud runtime identity, connector broker signing/sealing configuration,
  and valid independently configured public board and webhook HTTPS origins.
- The companion Cloud broker deployment with the explicitly enabled `slack.manager`
  profile, approved Slack manager app, token rotation, and its client secret in
  the broker's secret store. No manager client secret belongs in the tenant.

The broker must advertise its manager app identity as well as the enabled profile.
Previously saved grants from a different manager app are not reused. A broker
without this capability leaves managed setup unavailable. Do not enable the
broker's `slack.manager` profile until real Slack qualification has passed;
fixture coverage does not prove Marketplace eligibility or a workspace's approval
policy.

Self-hosted instances do not need a Paperclip account, broker enrollment, manager
credentials, or hosted-service calls. They continue using the own-app flow.

<a name="source-doc-connections-slack-setup--personal-workspace-authorization"></a>

#### Personal workspace authorization

Manager grants belong to a company **and one Paperclip user**, and bind a verified
Slack user, workspace, and manager app. Another company member must authorize their
own account, even for the same workspace. Access and rotating refresh tokens are
user-scoped vault entries. Refreshes serialize across connections, persist the new
refresh token, and require fresh authorization after an ambiguous exchange.
Managed provisioning resolves the submitted grant from the Slack manager-grant
registry. Both provisioning and revocation check its company and current user;
these IDs are separate from tool-connection grants.

Revoking a grant requests provider revocation, removes its local credentials, invalidates pending manager
authorization, and prevents future provisioning with it. The local activity records whether provider revocation succeeded. Provider errors never restore local access. It does not uninstall
apps or disable already-installed bots. Removing a bot deletes endpoint-specific
secrets and pending setup attempts; a reusable personal manager grant survives.
Provider-side app removal remains explicit through the saved Slack management URL.

<a name="source-doc-connections-slack-setup--recovery"></a>

#### Recovery

- A dispatched creation with an unknown result is **uncertain**. Never automatically
  create again. The user must inspect Slack and explicitly confirm that no app was
  created before a new request identity is accepted.
- Denied or pending installation retains the app. Resume with the same grant or
  complete the child app's state-bound OAuth approval; the installer must match the
  grant's Slack identity before personal linking.
- Returned bot credentials are vaulted before inventory or runtime configuration.
  Retry connecting reuses those credentials after network or inventory failures.
  Rejected or under-scoped bot credentials instead reinstall the saved app; they
  never trigger another app creation.
- Manifest updates finish before managed installation. Changes requiring updated
  permissions therefore pass through installation again before activation.
- Expired or revoked manager grants require reconnection. Losing managed
  availability pauses setup; it never changes the saved ownership method.
  A saved draft that needs workspace reauthorization shows **Reconnect Slack
  workspace** on Connect, even before its app has been created. This button
  opens Slack authorization and returns to the same saved agent setup.
- Slack rate limits are grouped by manager/workspace/method. Provider `Retry-After`
  is persisted across matching grants in the company, survives restarts, and blocks
  early retries. Other tenant instances must observe Slack's limits independently;
  no background loop retries app creation.

All OAuth attempts bind company, actor/session, endpoint, registration revision,
and configured origins, expire after ten minutes, and are claimed once before
exchange. HTTP diagnostics redact manager tokens, refresh tokens, codes, and sealed
handoffs. Local activity records contain only IDs and safe outcome codes. This adds
no first-party telemetry.

<a name="source-doc-connections-slack-setup--code-and-verification"></a>

#### Code and verification

Server provisioning lives in `server/src/services/connectors/slack/setup/`;
`chat-slack-registration.ts` remains the compatibility facade. Shared completion
owns credential binding, personal linking, welcome messages, and verification.
Removal cleanup stays independently callable. Slack wizard components and stage
selection live in `ui/src/pages/apps/chat/slack/`.

Inbound workspace checks and authenticated setup evidence resolve only the current
signing secret. They do not read bot or app tokens for signature checks. Runtime
setup still resolves its full credential set. Each check uses the saved company
and connection, current secret version, and normal secret access audit path.

Production Storybook journeys: **Connections / Slack / Managed setup** and
**Connections / Slack / Automatic setup** (the persisted own-app automatic path).
Server integration cases cover personal grants, duplicate requests, uncertain
creation, approval fallback, refresh, revocation, removal, saved-credential recovery,
rate limits, and secret canaries. Browser cases are in
`tests/e2e/chat-adapters-ui-providers.spec.ts`; companion broker tests cover manager
user OAuth and the authenticated tenant handoff.

Before enabling a deployment, create two test agents in the authorized workspace.
The second must reuse the personal grant without another configuration token or
manager authorization. Verify avatars, identity linking, signed inbound events,
and same-thread replies. Record real approval behavior separately from fixtures.

<a name="source-doc-connections-slack-setup--managed-setup-during-broker-outages"></a>

##### Managed setup during broker outages

Cloud deployments configured for managed Slack keep the managed default when the broker profile is temporarily unavailable. New drafts remain on **Connect** and offer **Retry**. **Use your own app** remains available under **Advanced** on Choose agent before creation. Discovery loading or failure never selects the configuration-token page. Self-hosted instances without managed configuration still use their independent own-app flow; saved draft methods do not change automatically. Provisioning continues to require current broker availability.

<a name="source-doc-connections-slack-setup--local-managed-bot-qualification"></a>

##### Local managed-bot qualification

Maintainers with an approved Slack manager app can exercise the real managed
journey from an authenticated local test drive exposed through HTTPS (including
TryCloudflare). This development transport talks directly to Slack and reuses
the production manager-grant vault, state claims, provisioning, completion, and
runtime. It does not exercise the Cloud broker's sealed handoff; qualify that
separately on staging afterward.

Set `NODE_ENV=development`, `PAPERCLIP_SLACK_MANAGED_SETUP_ENABLED=true`, and
`PAPERCLIP_SLACK_MANAGER_DEVELOPMENT_CONFIG` to an absolute path outside the
checkout containing a mode-0600 JSON file with `appId`, `clientId`, and
`clientSecret`. Use only an authorized qualification manager app. No credentials
are shipped with Paperclip. Production ignores this development configuration,
and Cloud runtime identity continues to select the Cloud broker.

Configure the local instance for authenticated public access, with its public
URL and chat webhook URL pointing to the HTTPS tunnel. Add the exact public URL
plus `/api/chat-slack/managed/oauth/callback` to the manager app's OAuth redirect
URLs, preserving any existing redirects. Start a **new** Slack setup: saved
own-app drafts retain their selected method. Authorize the manager app normally;
do not copy user grants from another instance. The second bot should reuse the
same local user's vaulted grant. A changed tunnel requires updating public
origins and the manager redirect before starting fresh authorization.

Remove the temporary redirect when retiring the test drive and securely remove
its development credential file. Removing a bot does not revoke a manager grant
used by other bots.

<a name="source-doc-connections-slack-setup--test-messages-from-settings"></a>

##### Test messages from Settings

**Send me a test message** sends a DM to the signed-in connection manager,
using their linked identity in this workspace. If this bot is not linked yet,
Paperclip can reuse that user's verified manager grant or another bot's linked
identity in the same company and workspace. Otherwise, the user selects their
Slack account and receives a private connection invitation in Slack. They must
open that invitation, sign in, and confirm before Paperclip links the account and
sends the test DM. The account picker loads further workspace pages on request. Existing revoked or conflicting identity links are not overwritten.
Direct messages must be enabled, and the user must be an active company operator.

The action records a durable request before sending. Repeating the same request
returns its saved result; an uncertain delivery is never automatically resent.
**Open Slack configuration** opens the saved app's OAuth & Permissions page.
Legacy connections without an app ID open Slack's app list instead.
**Open Slack** remains available after automatic setup completion and on the
saved connection page. It opens the current user's bot DM when its workspace
and channel are known and its linked owner matches the signed-in user. Another
manager or an unknown identity uses the saved provider link or Slack instead.

An explicit managed reconnect reinstalls the saved app and verifies the replacement
bot credentials. Its request ID is saved before dispatch, so a duplicate completed
request does not reinstall again. Credential-configuration recovery still resumes
the saved token after a downstream failure. No reconnect creates another Slack app.

<a name="source-doc-connections-slack-setup--durable-cloud-events-api-delivery"></a>

#### Durable Cloud Events API delivery

A broker that advertises `slackEvents.version=1` can accept a signed Events API
registration after ordinary configuration settles. The producer uses the saved
child app ID, current workspace, signing key, endpoint/connection and runtime
generation. It retains the existing public callback URL. Missing verified app
identity or broker support leaves the existing setup in place; it does not guess
an identity or substitute the Slack manager's signing key.

Cloud stores the child signing key through its existing encrypted stack vault.
Registration metadata and receipts contain no plaintext credentials. An unchanged
credential/endpoint identity reuses its immutable vault ref across generations;
rotation and current registration authority remain separately fenced. Removal
retires exact queue membership and prevents an old generation from reenrolling.
The local configuration transaction first saves nonsecret enrollment or
retirement intent and signals the existing connection-events owner. Broker work
runs through that owner after commit; configuration APIs do not await an optional
Cloud request. Configure, pause and removal can complete locally while Cloud is unavailable. The owner
retries only retained due intent and reconstructs it after restart, including
removal for archived endpoints after credential cleanup. Confirmation replaces
only the same current intent and generation; a completed remote call with a
lost response remains pending. Current authorization errors retain visible
attention debt instead of claiming registration succeeded. Event draining and
acknowledgments run before enrollment reconciliation. The owner then admits one
due enrollment operation and schedules the earliest retained responsibility.
A busy credential lease or enrollment failure retains a bounded retry without
aborting that event drain. Rollback leaves no committed intent to run.

Retirement sends the original responsible subject and the exact instance,
company, endpoint, public ID, connection and monotonic generation. Cloud can
publish a nonreceiving generation floor without a signing key, live descriptor
or previously returned binding ID. This fences delayed enrollment after local
removal. Normal current broker authority still applies; the subject alone does
not authorize an operation. An instance that never enrolled with Cloud creates
no new intent or background retry when Cloud is absent. Previously configured
retirement responsibility retains its original instance identity as visible
attention if that identity becomes unavailable. Unsupported capability or disabled
new enrollment retains bounded retry responsibility; a closed generation or
identity conflict requires attention. Current authorized confirmation is required
before clearing the exact pending intent.

Ordinary redeploys retain the same stack identity. To move enrollment to another
stack, first confirm retirement under the old stack's authority, with no pending
old intent. Then explicitly reconfigure under the new authorized stack at a newer
runtime generation. The old stored identity remains until the new broker receipt
matches the current intent and generation. An environment change cannot transfer
live responsibility. Unavailable old authority remains visible attention.

A missing or disabled signing credential also requires attention. Enrollment does
not retry it as a broker outage. Incoming receipts retain typed attention before
SDK admission; uncertain authentication does not acknowledge the receipt.

Only authenticated `event_callback` messages use this durable lane. The sealed
queue retains original bytes, signature, timestamp and acceptance time. The app
checks current endpoint/generation authority before SDK handling. It verifies
original freshness at Cloud acceptance; ordinary external requests still use
current time. The credential snapshot lease releases before normal lifecycle
callbacks reacquire their own leases.

Private replay provenance prevents internal replay URLs from replacing saved
external callback verification evidence. The normal transactional chat delivery
ledger remains the message admission authority. An ambiguous callback or ACK
failure retains its receipt; malformed receipts rejected before useful admission
can be explicitly ignored with bounded diagnostics. Credential-authentication
uncertainty requires attention and is not silently acknowledged. The broker's
existing retention horizon remains the disclosed recovery boundary.

This does not qualify a complete Slack endpoint for sleep. Slash commands,
interactive actions, modal validation and challenges still need their full
synchronous response semantics. The endpoint blocker remains. Qualification
must cover normal signed enrollment, durable retry after removal, sealed drain,
the actual event worker and SDK, lost-ACK redelivery and one domain effect,
generation changes, and callback evidence. Synthetic protocol coverage does not
prove live Slack, complete configuration UI or a deployed stop/restart/wake journey.

<a name="source-doc-connections-slack-setup--reproduce-the-paired-cloud-acceptance"></a>

##### Reproduce the paired Cloud acceptance

Use the repository's supported Node version and installed dependencies. Compile
the companion Cloud checkout first. Set `PAPERCLIP_SLACK_TEST_DATABASE_URL` and
`SLACK_EVENT_TEST_DATABASE_URL` to two distinct, owned loopback PostgreSQL
`*_test` databases. Set `SLACK_TEST_CLOUD_DIST` to its absolute compiled `dist`
directory. This test applies actual migrations and uses only those two databases.
It does not create a PostgreSQL cluster or use a live Slack provider.

From the app repository root, run:

```sh
node server/scripts/test-slack-cloud-postgres.mjs
```

The launcher uses the current Node executable and one Vitest worker. It loads the
checked-in prewire guard in that actual worker before client construction. The
controlled process child explicitly loads the same guard before its script.
The guard rejects off-host and unowned socket targets before transport. Caught
unexpected attempts still fail the fixture. No private preload path or manual
`SLACK_GATE_GUARD_PID` setting is needed. The fixture remains opt-in during the
normal test suite; its default owner and guard regressions run without databases.

---

<a name="source-doc-connections-telegram-setup"></a>

## Telegram agent chat setup

来源 `doc/connections/telegram-setup.md`

<a name="source-doc-connections-telegram-setup--telegram-agent-chat-setup"></a>

### Telegram agent chat setup

Telegram lets you connect individual Paperclip agents to dedicated Telegram bots for full two-way work in direct messages, groups, and supergroup forum topics.

<a name="source-doc-connections-telegram-setup--transport-modes"></a>

#### Transport modes

Paperclip selects the Telegram update transport automatically from the instance's configured webhook origin (`PAPERCLIP_CHAT_WEBHOOK_PUBLIC_URL`, falling back to `PAPERCLIP_PUBLIC_URL`):

| Instance URL configuration | Transport selected | Behavior |
| --- | --- | --- |
| Public HTTPS URL on port `443`, `80`, `88`, or `8443` | `webhook` | Registers `setWebhook` with a per-endpoint `secret_token` and `allowed_updates`. Non-polling and sleep-safe for Cloud deployments. |
| Unset or local loopback (`http://localhost:...`, `http://127.0.0.1:...`) | `long_polling` | Clears any prior webhook via `deleteWebhook` and runs a lease-guarded `getUpdates` loop with durable post-admission offset persistence in `chat_sdk_state`. Works out of the box for local development and NAT self-hosted installs without a public tunnel. |
| Non-loopback HTTP or unsupported port (for example `:10000` or `:3100`) | Rejected (`422 chat_telegram_webhook_url_unsupported`) | Rejected before provider calls or secret writes so existing credentials remain intact. |

On first setup, Paperclip drops stale pre-existing updates (`drop_pending_updates=true`). On reconnect, Paperclip preserves queued updates (`drop_pending_updates=false`) so messages sent during an outage or URL rotation are not lost.

<a name="source-doc-connections-telegram-setup--setup-wizard-5-steps"></a>

#### Setup wizard (5 steps)

Opening **Apps → Telegram → Connect** launches the dedicated Telegram wizard (`ui/src/pages/apps/chat/telegram/TelegramSetup.tsx`):

1. **Choose agent** — select the Paperclip agent that owns this bot.
2. **Create bot & connect** — create a bot in `@BotFather` with `/newbot`, paste the HTTP API token (validated locally without echoing secrets), and connect. Paperclip verifies `getMe`, vaults the token, configures webhook or long-polling transport, and registers the bot command menu (`connect`, `task`, `status`, `new`, `close`).
3. **Bot avatar (optional)** — download the agent's 512×512 PNG avatar and upload it in `@BotFather` via `/setuserpic`.
4. **Connect your Telegram account** — open the deep link `https://t.me/<bot>?start=connect` (or send `/connect` in a DM). The wizard polls for the discovered Telegram account and offers a one-click **"This is my Telegram account"** confirmation.
5. **Try it (optional)** — open a DM with the bot and send a test message, or click **Finish setup** once your account is linked.

<a name="source-doc-connections-telegram-setup--identity-linking-and-team-onboarding"></a>

#### Identity linking and team onboarding

- **Direct messages:** sending `/connect` or `/start connect` discovers the Telegram account without starting an agent task, issues a 15-minute single-use link to `/chat-identity/confirm?token=...`, and posts a DM confirmation once confirmed.
- **Shared groups:** sending `/connect` in a group **never** posts a personal confirmation link to the group. Instead, the bot replies with the private deep link `https://t.me/<bot>?start=connect`.
- **Inviting teammates:** the **Access** tab includes an **Invite people** dialog with copyable bot DM link and `/connect` instructions, plus **Approve** / **Revoke** management for discovered principals.

<a name="source-doc-connections-telegram-setup--conversations-groups-and-forum-topics"></a>

#### Conversations, groups, and forum topics

- **Direct messages (`telegram:<chatId>`):** message the bot directly; use `/new`, `/status`, and `/close` to manage linear task generations.
- **Groups and supergroups (`telegram:<chatId>`):** Telegram's default privacy mode stays enabled. Add the bot to the group, enable the group under **Allowed Chats & Groups**, and address the agent with `/task@<bot> <request>` or by replying directly to a bot message.
- **Forum supergroup topics (`telegram:<chatId>:<topicId>`):** each forum topic binds cleanly to its own Paperclip task thread without cross-topic collisions.

<a name="source-doc-connections-telegram-setup--two-way-questions-and-approvals-q01q11"></a>

#### Two-way questions and approvals (Q01–Q11)

All Telegram inline-keyboard callback payloads use compact opaque `pcq:` tokens strictly within Telegram's 64-byte `callback_data` limit.

| Experience | Telegram behavior |
| --- | --- |
| Q01 / Q06 text & validated text | Native prompt card; user replies directly to the bot message (`reply_to_message`). Validation errors keep the question open with inline retry guidance. |
| Q02 short single-select (≤8 options) | Direct inline choice buttons; settles in place to the selected label. |
| Q03 long single-select (>8 options) | Paginated inline keyboard (6 options/page) with `‹ Prev` / `Next ›` controls persisted in `chat_sdk_state`. |
| Q04 multi-select | Stateful `☐` / `☑` toggle buttons + explicit submit button; empty required submissions send a callback alert without resolving. |
| Q05 single-select with `Other…` | Choice buttons plus an **Other…** button that prompts a direct reply (`reply_to_message`) captured as custom text. |
| Q07 confirmation | Native inline **Accept** / **Reject** buttons (governed or reason-required confirmations retain the Paperclip review link). |
| Q08 checklist confirmation | Stateful `☐` / `☑` toggles with default selections, min/max bounds validation, and **Save checks** / **Reject**. |
| Q09 item verdicts | Published handoff card with exact **Review decisions in Paperclip** link (never silently omitted) and in-place settlement on resolution. |
| Q10 suggested tasks | Single-task **Create task** or multi-task `☐` / `☑` toggles + **Create selected** + **Dismiss**; settled card links created tasks. |
| Q11 connection intent | Authenticated **Review connection** link plus native **Not now** decline button that declines without granting access. |

<a name="source-doc-connections-telegram-setup--code-locations"></a>

#### Code locations

- Backend Telegram modules: `server/src/services/chat-channels/telegram/` (`polling.ts`, `setup.ts`, `commands.ts`, `identity-links.ts`, `interactions.ts`, `interaction-cards.ts`, `maintenance.ts`, `credentials.ts`, `resources.ts`)
- Communication guidance: `server/src/services/chat-communication-guidance.ts`
- Frontend wizard & settings: `ui/src/pages/apps/chat/telegram/` (`TelegramSetup.tsx`, `TelegramIdentityStep.tsx`, `TelegramAvatarStep.tsx`, `setup-state.ts`) and `ui/src/pages/apps/chat/ChatEndpointDetail.tsx`
- Integration tests: `server/src/__tests__/chat-channels/telegram-*.integration.test.ts`
- Live Desktop Q01–Q11 qualification baseline: [`CHAT-QUESTION-COVERAGE.md`](VERIFICATION.md#source-doc-connections-chat-question-coverage--telegram-december-10-2026)

---

<a name="source-doc-connections-vercel"></a>

## Vercel deployment connection

来源 `doc/connections/vercel.md`

<a name="source-doc-connections-vercel--vercel-deployment-connection"></a>

### Vercel deployment connection

Reviewed 2026-10-22 against Vercel's [REST reference](https://vercel.com/docs/rest-api)
and [official OpenAPI contract](https://openapi.vercel.sh).

The Vercel app gives agents governed deployment and project configuration tools
through a team-scoped access token. This is a Vercel resource connection; the
separate [Vercel Connect](#source-doc-connections-vercel-connect) feature brokers credentials for other
providers and does not supply this connection's token.

<a name="source-doc-connections-vercel--transport-and-authentication"></a>

#### Transport and authentication

| Axis | Selection |
| --- | --- |
| Method | `rest-api-key` |
| Transport | Reviewed `rest_api` adapter, delivered by the normal run-scoped tool gateway |
| API origin | `https://api.vercel.com` with fixed versioned routes |
| Credential | Vercel access token, sent only as `Authorization: Bearer …` |
| Ownership | Customer credential in the Paperclip vault; personal grants keep user-owned secret references |
| Resource scope | Required `teamId`; targeted project actions verify the returned project's `accountId`, and deployment actions verify `projectId` |
| Permission | Provider team/token role plus Paperclip agent access and individual action policy |

Vercel's token team selection, expiration and the account's permissions determine
provider access. Paperclip cannot expand an issued token. See
[REST authentication](https://vercel.com/docs/rest-api#authentication).
The key must support project reads and the desired deployment/configuration writes.
No OAuth scopes are requested for this method. Reconnect with a fresh token when
it expires, is revoked, or lacks access.

<a name="source-doc-connections-vercel--why-use-the-rest-adapter"></a>

#### Why use the REST adapter

Vercel's official [MCP reference](https://vercel.com/docs/agent-resources/vercel-mcp/tools)
now includes deployment and configuration tools, but explicitly says availability
and approval can differ by client. Paperclip's earlier MCP entry was unavailable
pending client approval. Public metadata demonstrates OAuth protocol support; it
does not prove Paperclip client acceptance or account-bound writes. The reviewed
REST adapter provides a self-serve token path without assuming MCP client approval.
The historical MCP method is not advertised as a second setup choice.

Public preflight on 2026-10-22, without registering a client or signing in:

| Observation | Result |
| --- | --- |
| Endpoint | `https://mcp.vercel.com` |
| Unauthenticated GET | HTTP 401; Bearer `invalid_token` challenge |
| Protected resource metadata | `https://mcp.vercel.com/.well-known/oauth-protected-resource` |
| Resource | `https://mcp.vercel.com/` |
| Authorization server metadata | `https://mcp.vercel.com/.well-known/oauth-authorization-server` |
| Issuer / authorization | `https://vercel.com` / `https://vercel.com/oauth/authorize` |
| Token / revocation | `https://vercel.com/api/login/oauth/token` / `https://vercel.com/api/login/oauth/token/revoke` |
| Registration | `https://vercel.com/api/login/oauth/register` advertised; not called |
| PKCE / token authentication | S256 / `none` |
| Protected-resource scopes | `openid` |
| Authorization-server advertised scopes | `openid`, `email`, `offline_access`, `profile`; not automatically requested |

These observations are public protocol evidence only. MCP transport negotiation,
client approval, redirects, consent, token lifetime and account entitlements were
not qualified by this preflight.

<a name="source-doc-connections-vercel--connection-flow"></a>

#### Connection flow

1. In Apps, choose **Vercel → Connect Vercel**.
2. Enter an access token from [Vercel account tokens](https://vercel.com/account/tokens).
3. Enter the Team ID from Vercel Team Settings → General. The token must have
   access to this team. Agents cannot override the team in tool arguments.
4. Finish setup. Discovery performs a safe team read before publishing the
   reviewed catalog. A failed credential or team read fails setup visibly.
5. Use the regular Permissions page to select agents and allowed actions. Existing
   action restrictions remain authoritative on refresh or reconnect.

The existing connection setup, credential writer, grant resolver, policies,
approval flow and audit own this lifecycle. The provider adapter receives resolved
headers and makes bounded requests; it never reads local CLI credentials or
exports a provider token to an agent.

<a name="source-doc-connections-vercel--administrator-setup"></a>

#### Administrator setup

No Vercel OAuth application registration is needed for the access-token method.
Use an account and team where deployments are authorized and select that team
when creating the token. Vercel plan limits, role restrictions, repository access
and usage billing still apply. GitHub deployments need the repository available
to Vercel; this connector does not install or authorize Vercel's GitHub integration.

To revoke, delete the token in Vercel account settings and remove the connection
in Paperclip. A retained Paperclip grant cannot make a revoked token usable.
Replacing the token through reconnect preserves connection identity and explicit
action policies. The normal removal path revokes access and cleans credential refs.

<a name="source-doc-connections-vercel--reviewed-actions"></a>

#### Reviewed actions

All names below have the `vercel_` prefix.

| Capability | Actions | Risk |
| --- | --- | --- |
| Project inventory | `list_projects`, `get_project` | Read |
| Project build configuration | `create_project`, `update_project` | Write |
| Deployment inventory/status | `list_deployments`, `get_deployment` | Read |
| Deploy | `create_deployment` | Write |
| Environment metadata | `list_environment_variables` | Read |
| Set environment variables | `upsert_environment_variable` | Write |
| Domain inventory | `list_domains` | Read |
| Attach/verify owned domains | `add_domain`, `verify_domain` | Write |
| Cleanup and interruption | `delete_project`, `delete_deployment`, `cancel_deployment`, `delete_environment_variable`, `remove_domain` | Destructive |

Unknown tool names fail closed. Changed catalog schemas or risks require refresh
and review through the shared catalog contract. The adapter does not expose a
generic HTTP operation, token management, billing purchases, DNS administration,
domain registration or project transfers.

For a deployment, first select or create a project, optionally set environment
variables and build settings, then call `create_deployment` with exactly one of:

- Inline `files: [{file, content, encoding?}]`. Paths must be unique and relative;
  aggregate request size is limited to 4 MiB. No server filesystem path is read.
- `gitSource: {type: "github", repoId, ref}` for larger repositories.
- `deploymentId` to redeploy an existing deployment in that same project.

Preview is the default target; `target: "production"` must be explicit. Vercel
[makes a project's first deployment production](https://vercel.com/docs/deployments/environments#first-deployment),
even when preview is requested. Before a preview, Paperclip checks that the
project has at least one existing deployment. Failed and canceled deployments
count. An empty project is rejected before submission with
`vercel_preview_requires_existing_deployment`; initialize it with an explicitly
authorized production deployment before requesting preview.

The check cannot prevent an external actor from deleting every deployment
between inspection and submission. If a preview response has a production or
unrecognized target, the adapter preserves its deployment ID in a
`reconciliationRequired` receipt with `vercel_deployment_target_mismatch`.
Inspect that deployment before any retry. Paperclip does not automatically retry,
delete the result, or change deployment protection.

The adapter submits one deployment request and returns its ID, URL and state. A
`QUEUED` or `BUILDING` response is not success evidence: inspect with
`get_deployment` until a terminal state is observed. Provider mutations are never
retried automatically after a timeout or ambiguous transport failure.

Configuration includes framework, build/install/dev commands, root/output
directories and Node version. Deployment settings fall back to the selected
project's current settings, including for a first deployment. Other provider
settings remain available in Vercel's dashboard.

Environment writes use `secretValue`, a redacted audit field, and explicit
`target` values (`preview`, `production`, `development`). They default to encrypted
provider storage. `sensitive` supports preview/production only. Metadata reads set
`decrypt=false`; responses omit values, ciphertext and internal credential hints.
Vercel's HTTP-200 response can contain failed writes; those are surfaced as failure.
Changed environment variables apply to subsequent deployments.

<a name="source-doc-connections-vercel--validation-and-remaining-proof"></a>

#### Validation and remaining proof

Acceptance criteria: actionable setup; vaulted token; 17 reviewed tools; safe
team/project reads; a policy-governed preview deployment and configuration write;
cross-company, foreign-team and foreign-project rejection; reconnect and removal;
and no token or environment value in responses/audit.

Provider unit coverage lives in
`server/src/services/connectors/vercel/index.test.ts`. It covers fixed routes,
strict schemas, ownership checks before writes, preview/production payloads,
GitHub deployment, secret projection, environment partial failure, catalogue
drift, and cancellation of a stalled prerequisite without a late mutation.
The database-backed lifecycle suite is
`server/src/__tests__/deployment-connections.test.ts`.

Account-bound live proof passed on 2026-10-22 with an approved, one-hour token
and disposable projects in an isolated local Paperclip instance. Actual process
agent runs used the run-scoped gateway to list projects, create a project, write
a synthetic preview environment secret, read back metadata without its value,
and create a preview deployment that reached `READY`. The signed-in browser
loaded the deployed page and showed the exact synthetic marker. Anonymous access
returned 302 under the team's existing deployment protection, which was retained.
Gateway cleanup deleted both disposable projects and confirmed their absence.
The temporary provider token and local connection were removed. A fresh process
agent received no Vercel tools, and calling the prior tool name returned 404.

This proves the token method's preview deployment and environment configuration
path for this account. Production publishing, GitHub-source deployment, custom
domains, forced credential refresh, and all provider plan combinations were not
live-tested. Their fixture coverage does not establish account entitlement.
Keep receipts free of credentials, environment values, and raw provider errors.

A browser-only retest on 2026-10-23 used a real native Codex agent. Initial
connection discovery and task-card reuse failed despite correct saved access.
Readiness, native assignment, and runtime preparation now admit reviewed REST
connections through the existing registry and governance checks. Four new
database-backed cases reproduced the failure; all 33 lifecycle cases passed
after the fix. The real agent then created a disposable project, set an encrypted
preview environment marker, and read its metadata and deployment settings back.
The signed-in browser loaded the READY preview and displayed the expected marker.

The first deployment in that run became production despite its preview request.
The agent retained that result for review and made one subsequent preview, which
was independently loaded in the browser. This observed failure prompted the
first-deployment guard above. Keep the failed run and corrective preview separate;
successful gateway fixtures alone did not reveal the provider's first-deployment
exception or prove native Codex tool delivery.

Sensitive tool arguments such as `secretValue` are encrypted in newly created
approval payloads with the instance tool-action signing secret. Approval summaries
and audit still use redacted values. Existing signed approval records remain
readable and are not rewritten. Sensitive request identities also use this key
to distinguish secret replacements without storing guessable secret hashes.
The configured `PAPERCLIP_TOOL_ACTION_SIGNING_SECRET` takes precedence. When unset,
Paperclip derives a separate signing key from its persisted secrets master key,
using the configured master-key environment value or durable key file. Key rotation
can invalidate retry matching; back up the configured signing key or master key
with the database, and share that key across processes serving the same instance.

New default retry keys are versioned and actor-scoped. Older completed requests
replay only when their arguments can be verified exactly. An unverifiable legacy
request returns HTTP 409; inspect its previous effect before intentionally using
a new explicit idempotency key.

---

<a name="source-doc-connections-verified-mcp-qualification-2026-10-08"></a>

## Verified MCP connectors — 2026-10-08

来源 `doc/connections/verified-mcp-qualification-2026-10-08.md`

<a name="source-doc-connections-verified-mcp-qualification-2026-10-08--verified-mcp-connectors--2026-10-08"></a>

### Verified MCP connectors — 2026-10-08

This change includes eleven providers with successful bounded reads through
Paperclip's real browser action tester. Seven are new catalog entries: Calendly,
Exa, Firecrawl, GSC Wizard, Parallel Search, Tavily, and Windsor.ai. Airtable,
Linear, Make, and PostHog already have catalog entries. AgentMail uses the
existing full integration; this change adds no AgentMail method or channel.

| Provider | Live read | Catalog and reload proof | Write policy during qualification |
|---|---|---|---|
| Airtable | Bounded base-name search, 0.6s | 46 actions; persisted after reload | All 22 writes Off; grant limited to one test base |
| Calendly | Current user, 2.5s | 36 actions; persisted after reload | All 11 writes Off |
| Exa | Public search found the official repository | Reload and refresh passed | No write call |
| Firecrawl | Public site scrape, HTTP 200, 0.6s | Connected with three actions; reload/refresh passed | No write call |
| GSC Wizard | Account, property list, seven-day performance summary, 1.1s | 112 actions; persisted after reload | All 32 writes Off; one selected property read |
| Linear | List teams, 0.3s | 68 actions; persisted after reload | All 30 writes Off |
| Make | Organization/team metadata | 133 actions; persisted after reload | All 59 writes Off |
| Parallel Search | Public search found the official repository | Reload and refresh passed | No write call |
| PostHog | Current user, 0.7s | 380 actions; persisted after reload | All seven writes Off; provider read-only preset |
| Tavily | Public search returned five results, 1.7s | Five read actions; persisted after reload | No write actions discovered |
| Windsor.ai | Source fields and bounded five-day Search Console data, 1.5s | 19 actions; persisted after reload | All five writes Off; Google source read-only |

The catalog keeps documented read/write capabilities. The test policy above
records the qualification settings; it does not change normal catalog defaults
or prove provider write behavior. Alternative documented auth methods were not
independently live-tested. No provider writes or actual agent sessions ran.
Several test-company installations report Any agent because scoped-agent
selection is unavailable; no agent runtime was started. Windsor used no agents.

Airtable requires reviewed DCR registration because its advertised CIMD flow
failed live. Calendly requires a compatible client name. Tavily's search passed
after proactive MCP initialization; two earlier HTTP 400 failures remain
undiagnosed. Calls are never automatically replayed. Firecrawl exposed an
optional nested-object form validation issue, which is fixed in the shared form.
The setup UI now displays the callback supplied by the server for HTTPS hosts.

GSC Wizard's resumed tab was already Connected before the worker continued.
The Google identity screen showed name/profile/email only; underlying Google
Search Console scopes were not independently verified. Provider metadata reports
paid/trial access of unknown provisioning provenance; no payment was made.
Airtable's worker submitted an expanded grant before revised action-time review.
The exact access and error were disclosed, and the user directed continuation
with the requested one-base grant. This procedural error is retained in the
qualification record; no subsequent grant expansion or provider write occurred.

[Machine-readable proof](verified-mcp-qualification-2026-10-08.json) and
[brand provenance](verified-mcp-brand-provenance-2026-10-08.json) record the scope.
Private account identifiers, credentials, OAuth state/codes, and returned metrics
are omitted. The original research and unfinished providers are preserved on a
separate local checkpoint branch and are outside this PR.

Repository validation is recorded in the PR description after checks complete.
Browser proof establishes these reads, not expiry refresh, provider writes, or
execution through an actual agent adapter.

<a name="source-doc-connections-verified-mcp-qualification-2026-10-08--pr-ui-retest"></a>

#### PR UI retest

The PR checkout UI was previewed on a separate loopback port against the existing, authorized local qualification server. This retest covers frontend behavior; it is not a new live proof of the revised server OAuth recovery path. Calendly appeared connected in the catalog and its setup screen displayed before authorization. The Firecrawl scrape tester succeeded after expanding More options, entering only the public `https://paperclip.ing` URL, and leaving nested optional inputs untouched. No new provider authorization or agent heartbeat was started.

- [Calendly catalog](verified-mcp-qualification-2026-10-08/calendly-catalog.jpg)
- [Calendly setup before authorization](verified-mcp-qualification-2026-10-08/calendly-setup.jpg)
- [Firecrawl successful read](verified-mcp-qualification-2026-10-08/firecrawl-read.jpg)

OAuth recovery now refreshes credentials after an upstream 401 and returns `oauth_refreshed_retry_required` without replaying the tool call. The caller must retry explicitly; that invocation creates a session with refreshed credentials when required. The regression test verifies single dispatch on each invocation and fresh session/protocol headers on explicit retry. This behavior also applies to the existing managed and Vercel OAuth gateway paths.
