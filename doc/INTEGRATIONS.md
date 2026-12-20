# Tooling, access and integrations

- [ClipHub — The Company Registry](#source-doc-cliphub)
- [MCP Access Governance](#source-doc-mcp-access-governance)
- [MCP Access Governance Demo Script](#source-doc-mcp-demo-script)
- [Release Notes — MCP Access Governance (v1)](#source-doc-release-notes-mcp-access-governance)
- [Task Management MCP Interface](#source-doc-tasks-mcp)
- [Telemetry Workflow](#source-doc-telemetry-workflow)
- [Chat connector development](#source-doc-chat-connector-development)
- [Connection intents](#source-doc-connection-intents)
- [Connection review counts](#source-doc-connection-review-counts)
- [Integration API notes](#source-doc-integration-api-notes)
- [MCP discovery resource bounds](#source-doc-mcp-discovery-performance)
- [Prompt Injection Prevention](#source-doc-prompt-injection-prevention)
- [Public Paperclip MCP connection](#source-doc-public-mcp)
- [Remote MCP call errors](#source-doc-remote-mcp-errors)

<a name="source-doc-cliphub"></a>

## ClipHub — The Company Registry

来源 `doc/CLIPHUB.md`

<a name="source-doc-cliphub--cliphub--the-company-registry"></a>

### ClipHub — The Company Registry

**Download a company.**

ClipHub is the public registry where people share, discover, and download Paperclip company configurations. A company template is a portable artifact containing an entire org — agents, reporting structure, adapter configs, role definitions, seed tasks — ready to spin up with one command.

---

<a name="source-doc-cliphub--what-it-is"></a>

#### What It Is

ClipHub is to Paperclip what a package registry is to a programming language. Paperclip already supports exportable org configs (see the [company package spec](../docs/companies/companies-spec.md)). ClipHub is the public directory where those exports live.

A user builds a working company in Paperclip — a dev shop, a marketing agency, a research lab, a content studio — exports the template, and publishes it to ClipHub. Anyone can browse, search, download, and spin up that company on their own Paperclip instance.

The tagline: **you can literally download a company.**

---

<a name="source-doc-cliphub--what-gets-published"></a>

#### What Gets Published

A ClipHub package is a **company template export** — the portable artifact format defined in the Paperclip spec. It contains:

| Component | Description |
|---|---|
| **Company metadata** | Name, description, intended use case, category |
| **Org chart** | Full reporting hierarchy — who reports to whom |
| **Agent definitions** | Every agent: name, role, title, capabilities description |
| **Adapter configs** | Per-agent adapter type and configuration (SOUL.md, HEARTBEAT.md, CLAUDE.md, process commands, webhook URLs — whatever the adapter needs) |
| **Seed tasks** | Optional starter tasks and initiatives to bootstrap the company's first run |
| **Budget defaults** | Suggested token/cost budgets per agent and per company |

Templates are **structure, not state.** No in-progress tasks, no historical cost data, no runtime artifacts. Just the blueprint.

<a name="source-doc-cliphub--sub-packages"></a>

##### Sub-packages

Not every use case needs a whole company. ClipHub also supports publishing individual components:

- **Agent templates** — a single agent config (e.g. "Senior TypeScript Engineer", "SEO Content Writer", "DevOps Agent")
- **Team templates** — a subtree of the org chart (e.g. "Marketing Team: CMO + 3 reports", "Engineering Pod: Tech Lead + 4 Engineers")
- **Adapter configs** — reusable adapter configurations independent of any specific agent role

These can be mixed into existing companies. Download an agent, slot it into your org, assign a manager, go.

---

<a name="source-doc-cliphub--core-features"></a>

#### Core Features

<a name="source-doc-cliphub--browse--discover"></a>

##### Browse & Discover

The homepage surfaces companies across several dimensions:

- **Featured** — editorially curated, high-quality templates
- **Popular** — ranked by downloads, stars, and forks
- **Recent** — latest published or updated
- **Categories** — browsable by use case (see Categories below)

Each listing shows: name, short description, org size (agent count), category, adapter types used, star count, download count, and a mini org chart preview.

<a name="source-doc-cliphub--search"></a>

##### Search

Search is **semantic, not keyword-only.** Powered by vector embeddings so you can search by intent:

- "marketing agency that runs facebook ads" → finds relevant company templates even if those exact words aren't in the title
- "small dev team for building APIs" → finds lean engineering orgs
- "content pipeline with writers and editors" → finds content studio templates

Also supports filtering by: category, agent count range, adapter types, star count, recency.

<a name="source-doc-cliphub--company-detail-page"></a>

##### Company Detail Page

Clicking into a company template shows:

- **Full description** — what this company does, how it operates, what to expect
- **Interactive org chart** — visual tree of every agent with role, title, and capabilities
- **Agent list** — expandable details for each agent (adapter type, config summary, role description)
- **Seed tasks** — the starter initiatives and tasks included
- **Budget overview** — suggested cost structure
- **Install command** — one-line CLI command to download and create
- **Version history** — changelog, semver, previous versions available
- **Community** — stars, comments, forks count

<a name="source-doc-cliphub--install--fork"></a>

##### Install & Fork

Two ways to use a template:

**Install (fresh start):**
```
paperclip install cliphub:<publisher>/<company-slug>
```
Downloads the template and creates a new company in your local Paperclip instance. You add your own API keys, set budgets, customize agents, and hit go.

**Fork:**
Forking creates a copy of the template under your own ClipHub account. You can modify it, republish it as your own variant, and the fork lineage is tracked. This enables evolutionary improvement — someone publishes a marketing agency, you fork it, add a social media team, republish.

<a name="source-doc-cliphub--stars--comments"></a>

##### Stars & Comments

- **Stars** — bookmark and signal quality. Star count is a primary ranking signal.
- **Comments** — threaded discussion on each listing. Ask questions, share results, suggest improvements.

<a name="source-doc-cliphub--download-counts--signals"></a>

##### Download Counts & Signals

Every install is counted. The registry tracks:

- Total downloads (all time)
- Downloads per version
- Fork count
- Star count

These signals feed into search ranking and discovery.

---

<a name="source-doc-cliphub--publishing"></a>

#### Publishing

<a name="source-doc-cliphub--who-can-publish"></a>

##### Who Can Publish

Anyone with a GitHub account can publish to ClipHub. Authentication is via GitHub OAuth.

<a name="source-doc-cliphub--how-to-publish"></a>

##### How to Publish

From within Paperclip, export your company as a template, then publish:

```
paperclip export --template my-company
paperclip publish cliphub my-company
```

Or use the web UI to upload a template export directly.

<a name="source-doc-cliphub--what-you-provide"></a>

##### What You Provide

When publishing, you specify:

| Field | Required | Description |
|---|---|---|
| `slug` | yes | URL-safe identifier (e.g. `lean-dev-shop`) |
| `name` | yes | Display name |
| `description` | yes | What this company does and who it's for |
| `category` | yes | Primary category (see below) |
| `tags` | no | Additional tags for discovery |
| `version` | yes | Semver (e.g. `1.0.0`) |
| `changelog` | no | What changed in this version |
| `readme` | no | Extended documentation (markdown) |
| `license` | no | Usage terms |

<a name="source-doc-cliphub--versioning"></a>

##### Versioning

Templates use semantic versioning. Each publish creates an immutable version. Users can install any version or default to `latest`. Version history and changelogs are visible on the detail page.

<a name="source-doc-cliphub--the-sync-command"></a>

##### The `sync` Command

For power users who maintain multiple templates:

```
paperclip cliphub sync
```

Scans your local exported templates and publishes any that are new or updated. Useful for maintaining a portfolio of company templates from a single repo.

---

<a name="source-doc-cliphub--categories"></a>

#### Categories

Company templates are organized by use case:

| Category | Examples |
|---|---|
| **Software Development** | Full-stack dev shop, API development team, mobile app studio |
| **Marketing & Growth** | Performance marketing agency, content marketing team, SEO shop |
| **Content & Media** | Content studio, podcast production, newsletter operation |
| **Research & Analysis** | Market research firm, competitive intelligence, data analysis team |
| **Operations** | Customer support org, internal ops team, QA/testing shop |
| **Sales** | Outbound sales team, lead generation, account management |
| **Finance & Legal** | Bookkeeping service, compliance monitoring, financial analysis |
| **Creative** | Design agency, copywriting studio, brand development |
| **General Purpose** | Starter templates, minimal orgs, single-agent setups |

Categories are not exclusive — a template can have one primary category plus tags for cross-cutting concerns.

---

<a name="source-doc-cliphub--moderation--trust"></a>

#### Moderation & Trust

<a name="source-doc-cliphub--verified-publishers"></a>

##### Verified Publishers

Publishers who meet certain thresholds (account age, published templates with good signals) earn a verified badge. Verified templates rank higher in search.

<a name="source-doc-cliphub--security-review"></a>

##### Security Review

Company templates contain adapter configurations, which may include executable commands (process adapter) or webhook URLs (HTTP adapter). The moderation system:

1. **Automated scanning** — checks adapter configs for suspicious patterns (arbitrary code execution, exfiltration URLs, credential harvesting)
2. **Community reporting** — any signed-in user can flag a template. Auto-hidden after multiple reports pending review.
3. **Manual review** — moderators can approve, reject, or request changes

<a name="source-doc-cliphub--account-gating"></a>

##### Account Gating

New accounts have a waiting period before they can publish. This prevents drive-by spam.

---

<a name="source-doc-cliphub--architecture"></a>

#### Architecture

ClipHub is a **separate service** from Paperclip itself. Paperclip is self-hosted; ClipHub is a hosted registry that Paperclip instances talk to.

<a name="source-doc-cliphub--integration-points"></a>

##### Integration Points

| Layer | Role |
|---|---|
| **ClipHub Web** | Browse, search, discover, comment, star — the website |
| **ClipHub API** | Registry API for publishing, downloading, searching programmatically |
| **Paperclip CLI** | `paperclipai install`, `paperclipai publish`, `paperclipai cliphub sync` — built into Paperclip |
| **Paperclip UI** | "Browse ClipHub" panel in the Paperclip web UI for discovering templates without leaving the app |

<a name="source-doc-cliphub--tech-stack"></a>

##### Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React + Vite (consistent with Paperclip) |
| Backend | TypeScript + Hono (consistent with Paperclip) |
| Database | PostgreSQL |
| Search | Vector embeddings for semantic search |
| Auth | GitHub OAuth |
| Storage | Template zips stored in object storage (S3 or equivalent) |

<a name="source-doc-cliphub--data-model-sketch"></a>

##### Data Model (Sketch)

```
Publisher
  id, github_id, username, display_name, verified, created_at

Template
  id, publisher_id, slug, name, description, category,
  tags[], readme, license, created_at, updated_at,
  star_count, download_count, fork_count,
  forked_from_id (nullable)

Version
  id, template_id, version (semver), changelog,
  artifact_url (zip), agent_count, adapter_types[],
  created_at

Star
  id, publisher_id, template_id, created_at

Comment
  id, publisher_id, template_id, body, parent_id (nullable),
  created_at, updated_at

Report
  id, reporter_id, template_id, reason, created_at
```

---

<a name="source-doc-cliphub--user-flows"></a>

#### User Flows

<a name="source-doc-cliphub--i-want-to-start-a-company"></a>

##### "I want to start a company"

1. Open ClipHub, browse by category or search "dev shop for building SaaS"
2. Find a template that fits — "Lean SaaS Dev Shop (CEO + CTO + 3 Engineers)"
3. Read the description, inspect the org chart, check the comments
4. Run `paperclipai install cliphub:acme/lean-saas-shop`
5. Paperclip creates the company locally with all agents pre-configured
6. Set your API keys, adjust budgets, add your initial tasks
7. Hit go

<a name="source-doc-cliphub--i-built-something-great-and-want-to-share-it"></a>

##### "I built something great and want to share it"

1. Build and iterate on a company in Paperclip until it works well
2. Export: `paperclipai export --template my-agency`
3. Publish: `paperclipai publish cliphub my-agency`
4. Fill in description, category, tags on the web UI
5. Template is live — others can find and install it

<a name="source-doc-cliphub--i-want-to-improve-someone-elses-company"></a>

##### "I want to improve someone else's company"

1. Find a template on ClipHub that's close to what you need
2. Fork it to your account
3. Install your fork locally, modify the org (add agents, change configs, restructure teams)
4. Export and re-publish as your own variant
5. Fork lineage visible on both the original and your version

<a name="source-doc-cliphub--i-just-need-one-great-agent-not-a-whole-company"></a>

##### "I just need one great agent, not a whole company"

1. Search ClipHub for agent templates: "senior python engineer"
2. Find a well-starred agent config
3. Install just that agent: `paperclipai install cliphub:acme/senior-python-eng --agent`
4. Assign it to a manager in your existing company
5. Done

---

<a name="source-doc-cliphub--relationship-to-paperclip"></a>

#### Relationship to Paperclip

ClipHub is **not required** to use Paperclip. You can build companies entirely from scratch without ever touching ClipHub. But ClipHub dramatically lowers the barrier to entry:

- **New users** get a working company in minutes instead of hours
- **Experienced users** share proven configurations with the community
- **The ecosystem** compounds — every good template makes the next company easier to build

ClipHub is to Paperclip what a package registry is to a language runtime: optional, but transformative.

---

<a name="source-doc-cliphub--v1-scope"></a>

#### V1 Scope

<a name="source-doc-cliphub--must-have"></a>

##### Must Have

- [ ] Template publishing (upload via CLI or web)
- [ ] Template browsing (list, filter by category)
- [ ] Template detail page (description, org chart, agent list, install command)
- [ ] Semantic search (vector embeddings)
- [ ] `paperclipai install cliphub:<publisher>/<slug>` CLI command
- [ ] GitHub OAuth authentication
- [ ] Stars
- [ ] Download counts
- [ ] Versioning (semver, version history)
- [ ] Basic moderation (community reporting, auto-hide)

<a name="source-doc-cliphub--v2"></a>

##### V2

- [ ] Comments / threaded discussion
- [ ] Forking with lineage tracking
- [ ] Agent and team sub-packages
- [ ] Verified publisher badges
- [ ] Automated security scanning of adapter configs
- [ ] "Browse ClipHub" panel in Paperclip web UI
- [ ] `paperclipai cliphub sync` for bulk publishing
- [ ] Publisher profiles and portfolios

<a name="source-doc-cliphub--not-in-scope"></a>

##### Not in Scope

- Paid / premium templates (everything is free and public, at least initially)
- Private registries (may be a future enterprise feature)
- Running companies on ClipHub (it's a registry, not a runtime — consistent with Paperclip's own philosophy)

---

<a name="source-doc-mcp-access-governance"></a>

## MCP Access Governance

来源 `doc/MCP-ACCESS-GOVERNANCE.md`

<a name="source-doc-mcp-access-governance--mcp-access-governance"></a>

### MCP Access Governance

Operator guide for Paperclip's MCP tool access surface. Audience: board users and CloudOps engineers who install connections, write policies, approve action requests, and respond to runtime alerts. For runtime alert response, pair this with [MCP-RUNTIME-OPERATIONS.md](MCP-RUNTIME-OPERATIONS.md).

> Time-to-first-success: under 5 minutes if you follow [Quick start](#source-doc-mcp-access-governance--quick-start) and use the bundled example. Everything else is reference and how-to material that you read on demand.

<a name="source-doc-mcp-access-governance--contents"></a>

#### Contents

- [Mental model](#source-doc-mcp-access-governance--mental-model)
- [Canonical integration model](#source-doc-mcp-access-governance--canonical-integration-model)
- [Quick start](#source-doc-mcp-access-governance--quick-start)
- [Paperclip as MCP endpoint vs MCP gateway](#source-doc-mcp-access-governance--paperclip-as-mcp-endpoint-vs-mcp-gateway)
- [Managed connections](#source-doc-mcp-access-governance--managed-connections)
- [Catalog and risk classification](#source-doc-mcp-access-governance--catalog-and-risk-classification)
- [Profiles and bindings](#source-doc-mcp-access-governance--profiles-and-bindings)
- [Scoped tool grants](#source-doc-mcp-access-governance--scoped-tool-grants)
- [Policies](#source-doc-mcp-access-governance--policies)
- [Approval flow and trust rules](#source-doc-mcp-access-governance--approval-flow-and-trust-rules)
- [Runtime slots](#source-doc-mcp-access-governance--runtime-slots)
- [Audit and the call event log](#source-doc-mcp-access-governance--audit-and-the-call-event-log)
- [Local trusted deployment](#source-doc-mcp-access-governance--local-trusted-deployment)
- [Known limitations](#source-doc-mcp-access-governance--known-limitations)
- [Reference](#source-doc-mcp-access-governance--reference)

<a name="source-doc-mcp-access-governance--mental-model"></a>

#### Mental model

Paperclip governs MCP tool access by separating four concerns:

```
┌────────────┐    ┌──────────────┐    ┌──────────┐    ┌────────────────┐
│Application │───▶│  Connection  │───▶│ Catalog  │    │   Profile      │
│  (logical) │    │ (endpoint+   │    │ (tools   │    │ (allow/deny    │
│            │    │  transport)  │    │ schema)  │    │  entries)      │
└────────────┘    └──────────────┘    └──────────┘    └────────┬───────┘
                                                               │ bound to
                                                               ▼
                                              agent / project / routine / issue / company
                                                               │
                                                               ▼
┌──────────┐  policy  ┌───────────┐  decision  ┌──────────────┐
│  Agent   │─────────▶│ Gateway   │───────────▶│  Tool call   │
│ tool call│          │ (policy   │            │   result     │
└──────────┘          │  engine)  │            └──────────────┘
                      └─────┬─────┘
                            │
                            ▼
                      ┌──────────┐
                      │  Action  │  human approve / reject
                      │  Request │  (UI / API)
                      └──────────┘
```

Plain prose version of the same graph:

- An **Application** is a logical grouping ("GitHub", "Linear", "Local todo fixture"). It owns one or more connections.
- A **Connection** is a single MCP endpoint. Transport is either `remote_http` (preferred) or `local_stdio` (gated by trusted deployment).
- A **Catalog Entry** is one tool discovered on a connection. Each entry carries a risk classification (`read`, `write`, `destructive`) and a status (`active`, `quarantined`, `disabled`).
- A **Profile** is a named bundle of allow/deny entries that picks which catalog entries an actor sees. Profiles attach to scopes via **Bindings** (`company`, `agent`, `project`, `routine`, `issue`).
- A **Policy** is an orthogonal rule applied at call time: `allow`, `block`, `require_approval`, `rate_limit`, or `trust_rule`. Deny beats allow.
- The **Gateway** is the runtime that an agent calls. It walks profiles + policies, returns a decision, records a **Call Event** in the audit log, and (if needed) opens an **Action Request** for human approval.

If you remember one thing: **profile says *can this agent see the tool*; policy says *is this exact call allowed right now***.

<a name="source-doc-mcp-access-governance--canonical-integration-model"></a>

#### Canonical integration model

This runbook covers the MCP gateway slice of the broader Apps v2 integration
model. Before adding a new provider, plugin-provided app, token store, or
connection UX path, read [Apps, Connections, and Integrations](connections/README.md).
That document records the board decision that Apps v2 is canonical, defines the
shared vocabulary, and links the harvested v1 security threat model and first-30
connector matrix.

<a name="source-doc-mcp-access-governance--quick-start"></a>

#### Quick start

The fastest path is the bundled example. From the Tools & Access UI (`/<prefix>/companies/<companyId>/tools/examples`), pick **Safe read-only Todo / KV fixture** and click **Install**. Then run **Smoke**. You can also do it via API:

```sh
# Install the example application + connection + profile in one call.
curl -fsS -X POST \
  -H "Authorization: Bearer $BOARD_API_KEY" \
  -H "Content-Type: application/json" \
  "$PAPERCLIP_URL/api/companies/$COMPANY_ID/tools/examples/safe-read-only-todo-kv/install" \
  -d '{}' | jq .

# Run the bundled smoke check (validates an allowed read, a denied write, audit visibility).
curl -fsS -X POST \
  -H "Authorization: Bearer $BOARD_API_KEY" \
  -H "Content-Type: application/json" \
  "$PAPERCLIP_URL/api/companies/$COMPANY_ID/tools/examples/safe-read-only-todo-kv/smoke" \
  -d '{}' | jq '{ok, checks: [.checks[] | {name, ok, decision, reasonCode}]}'
```

Expected: `ok: true` with three green checks: `allow_read_tool`, `deny_write_tool`, `audit_written`.

If the smoke fails, fix the failing check before introducing any production connection. The bundled fixture only depends on local code, so any failure is a control-plane problem rather than an upstream MCP issue.

<a name="source-doc-mcp-access-governance--paperclip-as-mcp-endpoint-vs-mcp-gateway"></a>

#### Paperclip as MCP endpoint vs MCP gateway

Paperclip plays two roles in the MCP graph, and confusing them is the most common operator error.

```
              Paperclip as MCP endpoint
              (clients call Paperclip)
                       ┌──────────────┐
   Claude Code  ─────▶ │   Paperclip  │
   IDE / CLI    ─────▶ │ /mcp surface │
                       └──────────────┘
                          (task ops, agent ops)


              Paperclip as MCP gateway / proxy
              (agents call upstream MCP through Paperclip)

   ┌─────┐       ┌────────────┐       ┌──────────────┐
   │Agent│──────▶│ Paperclip  │──────▶│ Upstream MCP │
   │ run │       │  gateway   │       │ (GitHub etc.)│
   └─────┘       │  + policy  │       └──────────────┘
                 │  + audit   │
                 └────────────┘
```

**Endpoint mode** — Paperclip exposes its own MCP surface so external clients (Claude Code, IDEs, scripts) can manipulate Paperclip tasks and agents. This is what `doc/TASKS-mcp.md` covers. Access control here is the standard Paperclip auth model ([DEPLOYMENT-MODES.md](DEPLOYMENT-MODES.md)): bearer keys, sessions, board API key.

**Gateway mode** — Paperclip proxies tool calls from a Paperclip agent to an upstream MCP server (GitHub, Linear, a local stdio fixture, etc.). Every call goes through profile selection, policy evaluation, optional human approval, rate limiting, redaction, and audit. This is what the rest of this document covers.

Operators usually mean *gateway* when they say "MCP access governance". For Paperclip-managed local adapter runs, Paperclip writes adapter MCP config that points at named gateway endpoints with short-lived scoped bearer tokens. Policies, approvals, and the audit log only exist for calls that enter gateway mode.

Native assigned-tool responses larger than 500,000 encoded bytes are saved after gateway
validation and redaction. The provider receives a bounded asset reference and
uses `read_tool_result` to retrieve UTF-8 JSON pages. The entire result is preserved:
each page includes the next byte offset until EOF.
The reader fits each encoded page within 500,000 bytes, including JSON escaping,
with space left for PRP framing. For native Claude Code runs, Paperclip caps
assigned-tool results and saved-result pages at 24,000 encoded bytes to fit
Claude Code's default MCP output limits. An oversized Claude result includes
the first page and a cursor for the next page. Append the `data` chunks in
order, then parse the complete JSON. Reading the saved response does not call
the upstream tool again. The reader requires a currently authorized
run, the same task and agent, and the existing asset/responsible-user access checks.
It works when generic API tools are disabled. Storage uses the existing response
capture quotas and audit path. A failure to save a completed action remains an
uncertain delivery outcome; it must not invite an automatic repeat of the action.
Saved provider content remains untrusted.

Connected tool names reserve the `mcp__paperclip-assigned__` provider prefix
within the 128-character limit. Short existing names stay compatible. Longer
names use a readable prefix and a stable hash of the connection, application,
and upstream tool identity; duplicate catalog entries also include their entry
identity. Gateway metadata retains the original upstream name for dispatch,
permissions, and audit. An alias never changes which connection executes a call.

V1 does not claim host-wide MCP enforcement. If an unmanaged external client, hand-edited adapter config, or process outside the Paperclip-controlled workspace calls an upstream MCP server directly, Paperclip can warn about known overlapping config entries but cannot prevent or audit that bypass. Treat managed MCP config as a control-plane containment feature for Paperclip-launched agents, not as an endpoint firewall for the operator's whole machine.

<a name="source-doc-mcp-access-governance--managed-connections"></a>

#### Managed connections

A connection is an enabled, governed link to one MCP server. Two transports are supported:

| Transport | When to use | Trust posture |
| --- | --- | --- |
| `remote_http` | Hosted SaaS MCP servers (GitHub, Linear, custom remote MCP). Default for cloud. | Paperclip authenticates with stored credential refs and proxies calls. Process supervision is upstream's problem. |
| `local_stdio` | Local fixtures or approved stdio templates that must run as a child process. | Only allowed when the host is explicitly trusted; see [Local trusted deployment](#source-doc-mcp-access-governance--local-trusted-deployment). Cloud public deployments fail closed unless a trusted runtime host is configured. |

Operators do not paste arbitrary `command` / `args` for stdio. Allowed stdio entries are limited to the approved template catalog (e.g. `paperclip.echo-calculator-time`, `paperclip.synthetic-todo-kv`). To add a new template, ship a code change.

<a name="source-doc-mcp-access-governance--create-a-connection-remote_http"></a>

##### Create a connection (remote_http)

```sh
curl -fsS -X POST \
  -H "Authorization: Bearer $BOARD_API_KEY" \
  -H "Content-Type: application/json" \
  "$PAPERCLIP_URL/api/companies/$COMPANY_ID/tools/connections" \
  -d '{
    "applicationId": "'"$APPLICATION_ID"'",
    "name": "Linear (remote)",
    "transport": "remote_http",
    "transportConfig": {
      "url": "https://mcp.linear.app/mcp",
      "headers": []
    },
    "credentialRefs": [
      { "name": "Authorization", "secretId": "'"$LINEAR_SECRET_ID"'", "placement": "header", "key": "Authorization", "prefix": "Bearer " }
    ],
    "enabled": false
  }' | jq '{id, name, transport, status, enabled, healthStatus}'
```

Connections are created `enabled: false`. Run a health check and a catalog refresh before flipping `enabled: true`.

<a name="source-doc-mcp-access-governance--connection-lifecycle"></a>

##### Connection lifecycle

```sh
# Health check (no secrets in output)
curl -fsS -X POST -H "Authorization: Bearer $BOARD_API_KEY" -H "Content-Type: application/json" \
  "$PAPERCLIP_URL/api/tool-connections/$CONNECTION_ID/health-check" -d '{}' \
  | jq '{connection: {healthStatus: .connection.healthStatus, healthMessage: .connection.healthMessage}}'

# Catalog refresh (pulls schema, sets risk levels, quarantines unexpected writes)
curl -fsS -X POST -H "Authorization: Bearer $BOARD_API_KEY" -H "Content-Type: application/json" \
  "$PAPERCLIP_URL/api/tool-connections/$CONNECTION_ID/catalog/refresh" -d '{}' \
  | jq '{discoveredCount, quarantinedCount}'

# Enable
curl -fsS -X PATCH -H "Authorization: Bearer $BOARD_API_KEY" -H "Content-Type: application/json" \
  "$PAPERCLIP_URL/api/tool-connections/$CONNECTION_ID" \
  -d '{"enabled": true, "status": "active"}' | jq '{id, enabled, status, healthStatus}'

# Disable (does not delete; preserves audit history)
curl -fsS -X PATCH -H "Authorization: Bearer $BOARD_API_KEY" -H "Content-Type: application/json" \
  "$PAPERCLIP_URL/api/tool-connections/$CONNECTION_ID" \
  -d '{"enabled": false, "status": "disabled"}' | jq '{id, enabled, status}'
```

Connection statuses: `draft`, `active`, `disabled`, `archived`. Health statuses: `ok`, `unchecked`, `degraded`, `failed`, `error`, `missing_secret`.

<a name="source-doc-mcp-access-governance--catalog-and-risk-classification"></a>

#### Catalog and risk classification

Each tool discovered on a connection becomes a **catalog entry** with a risk level Paperclip infers from MCP annotations:

| Risk | Trigger | Default treatment |
| --- | --- | --- |
| `read` | `annotations.readOnlyHint: true` or schema implies read-only | Allowed by read-friendly profiles. |
| `write` | `annotations.readOnlyHint: false` or `writeHint: true` | Requires approval by default unless the profile or a policy says otherwise. |
| `destructive` | `annotations.destructiveHint: true` | Quarantined on first sight. Requires explicit operator action before any agent call can succeed. |

When a catalog refresh discovers a new write/destructive tool that did not exist on the prior schema, Paperclip sets `status: quarantined` and records the reason in `quarantineReason`. Quarantined entries are never returned to the agent's tool list until an operator reviews and re-enables them. This is the **changed-tool quarantine** rule and the primary defense against an upstream server silently adding a destructive verb.

To inspect and re-enable a quarantined entry, use the UI Catalog view, or PATCH the entry's status via the catalog routes (see [Reference](#source-doc-mcp-access-governance--reference)).

<a name="source-doc-mcp-access-governance--profiles-and-bindings"></a>

#### Profiles and bindings

A profile is a named bundle of allow/deny rules over the catalog. It does not, by itself, attach to anyone. Bindings put profiles on actors.

Example: create a profile that allows only read-only tools and bind it to a project.

```sh
# Profile with default-deny and one include entry for read-only catalog entries.
curl -fsS -X POST -H "Authorization: Bearer $BOARD_API_KEY" -H "Content-Type: application/json" \
  "$PAPERCLIP_URL/api/companies/$COMPANY_ID/tools/profiles" \
  -d '{
    "profileKey": "engineering.read-only",
    "name": "Engineering read-only",
    "defaultAction": "deny",
    "entries": [
      { "selectorType": "risk_level", "selectorValue": "read", "effect": "include" }
    ]
  }' | jq '{id, name, defaultAction}'

# Bind it to a project so every agent run in that project gets this profile.
curl -fsS -X POST -H "Authorization: Bearer $BOARD_API_KEY" -H "Content-Type: application/json" \
  "$PAPERCLIP_URL/api/companies/$COMPANY_ID/tools/profiles/$PROFILE_ID/bind" \
  -d '{ "targetType": "project", "targetId": "'"$PROJECT_ID"'", "priority": 10 }' | jq .
```

Selector types:
- `application` — every catalog entry under an application
- `connection` — every catalog entry under one connection
- `catalog_entry` — one specific tool
- `tool_name` — pattern match on tool name (e.g. `"list_*"`)
- `risk_level` — `read`, `write`, or `destructive`

Effects: `include` adds to the allowed set, `exclude` removes. `defaultAction` is the fallback when no entry matches.

Binding scopes, narrowest first: `issue` > `routine` > `agent` > `project` > `company`. The effective profile for an agent is computed at session time and cached on the gateway session. To preview:

```sh
curl -fsS -H "Authorization: Bearer $BOARD_API_KEY" \
  "$PAPERCLIP_URL/api/companies/$COMPANY_ID/tools/profiles/effective/agents/$AGENT_ID" \
  | jq '{profileIds, allowedToolNames}'
```

<a name="source-doc-mcp-access-governance--scoped-tool-grants"></a>

#### Scoped tool grants

A stored tool grant can restrict access with `scope.allow` and tool selectors.
An explicit `allow` must contain a matching `tool:<name>`, `connection:<id>`, or
`application:<id>`. Tool names can use the gateway name or the upstream name.
If the scope also includes selectors, those selectors must match as well.

For example, `{"allow":["tool:read_item"],"connectionId":"<connection-id>"}`
allows that tool only on the selected connection. A matching allow entry does
not override a mismatched connection selector.

Unknown selector names, malformed values, empty restrictions, and non-object
scopes deny access. Singular selectors require a nonempty string. Plural
selectors require a nonempty array of nonempty strings. The supported selector
names are `actorType`, `agentId`, `projectId`, `routineId`, `issueId`, `gatewayId`,
`applicationId`, `connectionId`, `catalogEntryId`, `applicationKey`,
`providerType`, `toolName`, and `riskLevel`, plus their plural forms.

A null scope or an empty object preserves the existing unrestricted grant
behavior. Discovery and execution evaluate the current grant. A revoked grant
cannot authorize a later call merely because discovery previously listed it.

<a name="source-doc-mcp-access-governance--policies"></a>

#### Policies

Policies run after profile selection. A profile decides *can this agent see the tool*; a policy decides *is this exact call allowed right now*. Policy types:

| Type | Effect |
| --- | --- |
| `allow` | Explicit allow for matching selectors. Adds positive evidence; does not override a `block`. |
| `block` | Deny matching calls. **Deny always beats allow.** |
| `require_approval` | Force human approval for matching calls; opens an action request. |
| `rate_limit` | Apply a sliding-window counter. Match → consume; over limit → `rate_limited`. |
| `trust_rule` | Approval-derived allow rule scoped to specific argument shapes. See [Approval flow and trust rules](#source-doc-mcp-access-governance--approval-flow-and-trust-rules). |

Order of evaluation:
1. Catalog status: `quarantined`/`disabled` → immediate deny.
2. Profile: not in effective set → `deny`.
3. Policies in priority order. `block` short-circuits. `require_approval` short-circuits to an action request. `rate_limit` evaluates the counter.
4. If no policy matched and the profile allowed the tool: `allow`.

To dry-run a policy decision without making a real call. The dry-run endpoint takes a structured `{ companyId, actor, request, runContext? }` body and returns the decision under `.decision`:

```sh
curl -fsS -X POST -H "Authorization: Bearer $BOARD_API_KEY" -H "Content-Type: application/json" \
  "$PAPERCLIP_URL/api/companies/$COMPANY_ID/tools/policy/test" \
  -d '{
    "companyId": "'"$COMPANY_ID"'",
    "actor": {
      "actorType": "agent",
      "actorId": "'"$AGENT_ID"'",
      "agentId": "'"$AGENT_ID"'"
    },
    "request": {
      "toolName": "create_item",
      "arguments": { "title": "test" }
    }
  }' | jq '{decision: .decision.decision, matchedPolicyIds: .decision.matchedPolicyIds, reasonCode: .decision.reasonCode}'
```

Decisions: `allow`, `deny`, `require_approval`, `rate_limited`, `defer_runtime`. `defer_runtime` means the policy engine asked the gateway to consult runtime state (e.g. slot availability) before producing the final verdict.

<a name="source-doc-mcp-access-governance--approval-flow-and-trust-rules"></a>

#### Approval flow and trust rules

When a call resolves to `require_approval`, the gateway opens an **Action Request** carrying:
- the agent, run, and tool identity,
- a canonical hash of the arguments (so we can match later trust rules),
- a `signedArguments` payload the approver sees verbatim,
- a linked issue-thread `request_confirmation` interaction for the in-app card,
- an expiry.

The gateway responds to the agent's tool call with HTTP `409`, `reasonCode: "approval_required"`, and the new `actionRequestId` in the body. The agent's run is paused on this exact call until a decision lands. Once approved, the agent retries the same tool call with `approvedActionRequestId` set; the gateway re-validates that the canonical arguments hash matches and then executes the tool.

After approval, the operator can promote that approval into a **trust rule**: a policy of `policyType: trust_rule` that allows the same tool with the same argument shape for the same actor scope, optionally for a limited number of approvals or until an expiry. This is how you avoid clicking *Approve* on every safe repetition of the same action.

```sh
# Approve via API (UI does the same). Approval requires companyId — body or query.
curl -fsS -X POST -H "Authorization: Bearer $BOARD_API_KEY" -H "Content-Type: application/json" \
  "$PAPERCLIP_URL/api/tool-gateway/action-requests/$ACTION_REQUEST_ID/approve" \
  -d '{ "companyId": "'"$COMPANY_ID"'" }' | jq '{id, status, resolvedAt, resolvedByUserId}'

# Retry the original tool call with approvedActionRequestId (the agent does this).
curl -fsS -X POST -H "X-Paperclip-Tool-Gateway-Token: $GATEWAY_TOKEN" -H "Content-Type: application/json" \
  "$PAPERCLIP_URL/api/tool-gateway/tools/call" \
  -d '{
    "tool": "create_item",
    "parameters": { "title": "Approved item" },
    "approvedActionRequestId": "'"$ACTION_REQUEST_ID"'"
  }' | jq '{invocationId, status, tool, result}'

# Promote the approval to a trust rule
curl -fsS -X POST -H "Authorization: Bearer $BOARD_API_KEY" -H "Content-Type: application/json" \
  "$PAPERCLIP_URL/api/companies/$COMPANY_ID/tools/action-requests/$ACTION_REQUEST_ID/trust-rule" \
  -d '{
    "approvalThreshold": 2,
    "expiresAt": "2026-09-01T00:00:00.000Z"
  }' | jq '{id, policyType, priority, config: {trustRule: .config.trustRule}}'

# Revoke a trust rule (audit-safe; does not delete)
curl -fsS -X POST -H "Authorization: Bearer $BOARD_API_KEY" -H "Content-Type: application/json" \
  "$PAPERCLIP_URL/api/companies/$COMPANY_ID/tools/trust-rules/$POLICY_ID/revoke" \
  -d '{ "reason": "Catalog schema changed." }' | jq '{id, enabled, config: {revokedAt: .config.trustRule.revokedAt}}'
```

Trust rules carry the catalog and schema hashes captured at approval time. If the upstream tool changes its schema or the canonical argument hash drifts, the trust rule stops applying — the next matching call falls back to `require_approval`. The retry-with-`approvedActionRequestId` flow enforces the same invariant for a single approval: change the arguments between approval and retry and the call fails with `reasonCode: "signed_arguments_mismatch"`. This is intentional: an approval is for a specific argument shape, not for "future versions of this tool, sight unseen".

In v1, trust-rule promotion is deliberately narrow: the server derives the reviewed actor/tool scope from the approved invocation and stores the exact reviewed argument hash. Promotion requests that try to widen the scope or replace exact-hash matching with broader argument predicates are rejected. Broader trust authoring needs a separately governed mechanism.

<a name="source-doc-mcp-access-governance--runtime-slots"></a>

#### Runtime slots

Local stdio connections run as supervised child processes. Each process is a **runtime slot** with a lifecycle: `stopped` → `starting` → `running` → `idle` → (`stopped`|`failed`).

You don't normally touch slots. They're spun up on first call and evicted after idle expiry. You only touch them when:

- a slot is stuck `starting` or `running` past 5 minutes,
- restart suppression has fired (too many restart attempts),
- a connection is being decommissioned and you need to free the process.

Day-to-day runtime response — health summary, stuck-slot diagnosis, stop/restart, restart-storm playbook — lives in [MCP-RUNTIME-OPERATIONS.md](MCP-RUNTIME-OPERATIONS.md). Read that doc when paged.

Cloud reminder: in `authenticated/public`, local stdio slots fail closed unless `PAPERCLIP_TRUSTED_MCP_RUNTIME_HOST` is set on a worker explicitly designated to supervise local processes. Set it on one worker, not on the API edge.

<a name="source-doc-mcp-access-governance--audit-and-the-call-event-log"></a>

#### Audit and the call event log

Every tool invocation lands in the **call event log** (`tool_call_events`). Each event records:

- decision (`allow`, `deny`, `require_approval`, `rate_limited`),
- matched policy IDs,
- reason code (`deny_default`, `deny_policy_block`, `quarantined_catalog_entry`, `missing_secret`, etc.),
- redaction plan applied to arguments and results,
- latency,
- final outcome (`success`, `pending`, `denied`, `failure`, `timeout`).

To pull recent audit:

```sh
curl -fsS -H "Authorization: Bearer $BOARD_API_KEY" \
  "$PAPERCLIP_URL/api/tool-gateway/audit?companyId=$COMPANY_ID&limit=100" \
  | jq '[.[] | {createdAt, action: .action, decision: .details.decision, tool: .details.tool, outcome: .details.outcome, reasonCode: .details.reasonCode}]'
```

Two practical patterns:

- **Per-run timeline:** `GET /api/companies/:companyId/tools/runs/:runId/decisions` returns every policy decision attached to a single agent run. Use this in QA to prove an agent never touched a denied tool.
- **Approval audit:** the audit log itself is the approval-request ledger — filter the gateway audit response for `action == "tool_gateway.approval_requested"` to get the queue, and pair each row with the matching `tool_gateway.call_allowed` / `tool_gateway.call_denied` entry to see how the approval resolved. Approver identity lands on the action request itself; once approved, the action request body shows `resolvedByUserId` and `resolvedAt`.

Audit is the source of truth for the security memo. It is intentionally append-only — there is no edit or delete route.

<a name="source-doc-mcp-access-governance--local-trusted-deployment"></a>

#### Local trusted deployment

Local stdio MCP connections introduce a different trust model from remote_http: Paperclip is running a child process under its own credentials. Two questions decide whether this is safe in your deployment:

1. **Who controls the host?** If the operator and the host are the same human (developer laptop, internal CI runner), you can opt into local stdio. If the host is multi-tenant (shared cloud worker), you must not.
2. **Who controls the template?** Only approved templates baked into the Paperclip build can run. Agents cannot supply arbitrary `command` / `args`.

The decision matrix:

| Deployment mode | Local stdio default | When to enable |
| --- | --- | --- |
| `local_trusted` | Available, used for fixtures and developer flows | Always; this mode exists for it. |
| `authenticated/private` (Tailnet/VPN/LAN) | Available with explicit opt-in | When the operator has root on the host and trusts the template list. |
| `authenticated/public` (internet-facing) | Fail closed | Only when one worker is designated trusted by setting `PAPERCLIP_TRUSTED_MCP_RUNTIME_HOST` and is isolated from the public-facing edge. |

In all modes:

- `remote_http` is the preferred path. If you can replace a local stdio fixture with a remote_http endpoint, do.
- Never set `PAPERCLIP_TRUSTED_MCP_RUNTIME_HOST` on the same worker that serves public HTTP traffic.
- Treat the approved-template list as a code-review surface: a PR that adds a new template ships a new code-execution path.

For deployment mode and bind semantics generally, see [DEPLOYMENT-MODES.md](DEPLOYMENT-MODES.md).

<a name="source-doc-mcp-access-governance--known-limitations"></a>

#### Known limitations

These are intentional gaps as of the MCP Access Governance v1 launch. Track or work around as noted.

- **Audit-write failures are production incidents.** `mcp_runtime_audit_write_failures` is backed by the durable runtime metric counter and fires when MCP audit-event persistence fails. Treat any firing alert as a control-plane incident — page CloudOps and freeze tool calls until audit durability is restored.
- **No CLI surface for tool access yet.** Connections, profiles, policies, approvals, and trust rules are managed via the UI and the REST API only. There is no `paperclipai tool ...` subcommand.
- **No bulk catalog review.** When an upstream server adds many new tools at once, you review each quarantined entry individually. Bulk operations are planned but not in v1.
- **Trust rules match exact argument shapes only.** A trust rule built from one approval covers calls whose canonical argument hash matches and whose catalog schema hash is unchanged. Wildcards and structural filters across the rest of the schema are not supported in v1.
- **Rate limits are per-policy.** Rate limit counters are scoped to the matching policy and counter key. There is no cross-policy aggregation (e.g. "300 requests/hour across all GitHub policies"). Operators who need that wire two `rate_limit` policies and accept the additive behavior.
- **Action request expiry is fixed by policy.** The approval card carries a server-set expiry; the human approver cannot extend it from the UI. If a request expires before approval, the agent must retry the tool call.
- **Endpoint mode (Paperclip as MCP server) is not policy-governed.** Tool access governance applies only to *gateway mode* — Paperclip's own MCP endpoint surface (`/mcp`) uses standard Paperclip auth and is not subject to the profile/policy stack.
- **No multi-region runtime supervisor.** Local stdio slots run on the worker that serves the request that started them. If you scale workers, slots do not migrate. Plan capacity per worker, not per cluster.

<a name="source-doc-mcp-access-governance--reference"></a>

#### Reference

| Surface | Path / endpoint | Notes |
| --- | --- | --- |
| UI overview | `/<prefix>/companies/<companyId>/tools` | All tabs: Overview, Examples, Applications, Connections, Profiles, Policies, Runtime, Audit. |
| Examples | `POST /api/companies/:companyId/tools/examples/:id/install` and `…/smoke` | Bundled fixtures for first-run validation. |
| Applications | `GET\|POST /api/companies/:companyId/tools/applications`, `PATCH /api/tool-applications/:id` | Logical groupings. |
| Connections | `GET\|POST /api/companies/:companyId/tools/connections`, `GET\|PATCH\|DELETE /api/tool-connections/:id` | `POST …/health-check`, `POST …/catalog/refresh`, `GET …/catalog` for lifecycle. |
| Profiles | `GET\|POST /api/companies/:companyId/tools/profiles`, `PATCH /api/tool-profiles/:id` | Entries: `POST /api/tool-profiles/:id/entries`, `PATCH\|DELETE /api/tool-profile-entries/:id`. |
| Bindings | `POST /api/companies/:companyId/tools/profiles/:id/bind` and `…/unbind` | Targets: `company`, `agent`, `project`, `routine`, `issue`. |
| Effective profile | `GET /api/companies/:companyId/tools/profiles/effective/agents/:agentId` | Use for QA proofs and debugging selector misses. |
| Policies | `GET\|POST /api/companies/:companyId/tools/policies`, `PATCH\|DELETE /api/companies/:companyId/tools/policies/:id` | Types: `allow`, `block`, `require_approval`, `rate_limit`, `trust_rule`. |
| Policy dry-run | `POST /api/companies/:companyId/tools/policy/test` | Structured `{ companyId, actor, request, runContext? }` body; decision returned under `.decision`. |
| Gateway sessions | `POST /api/tool-gateway/sessions`, `POST /api/tool-gateway/sessions/:sessionId/revoke` | Board callers must supply `companyId`, `agentId`, `runId` to create and `companyId` to revoke; agent JWTs auto-fill from the token. A board caller needs permission to wake the agent. A session that a person opens acts as that person: it uses that person's own personal (user-owned) grants, or asks that person to connect, and never another member's personal grant. An approval or long-running provider task started from that session runs as the same person. Approvals and tasks started before this rule shipped have no recorded opener and keep the previous behavior until they expire (15 to 60 minutes). Company-shared connections are unchanged. Revocation invalidates the session immediately and emits `tool_gateway.session_revoked` without logging the raw session token. |
| Gateway calls | `POST /api/tool-gateway/tools/call` | `X-Paperclip-Tool-Gateway-Token` header; body uses `tool` + `parameters`. Approval-required calls respond `409` with `reasonCode: approval_required` and an `actionRequestId`; the agent retries with `approvedActionRequestId`. |
| Action requests | `POST /api/tool-gateway/action-requests/:id/approve` | Requires `companyId` (body or query). Listing is via the audit log: filter for `tool_gateway.approval_requested`. |
| Trust rules | `POST /api/companies/:companyId/tools/action-requests/:id/trust-rule`, `POST /api/companies/:companyId/tools/trust-rules/:id/revoke` | Approval-derived allow policies. |
| Runtime health | `GET /api/companies/:companyId/tools/runtime-health` | Alerts and metrics. Pair with [MCP-RUNTIME-OPERATIONS.md](MCP-RUNTIME-OPERATIONS.md). |
| Runtime slots | `GET /api/companies/:companyId/tools/runtime-slots`, `POST /api/companies/:companyId/tools/runtime-slots/:id/stop\|restart` | Process supervision. |
| Audit | `GET /api/tool-gateway/audit?companyId=…&limit=…`, `GET /api/companies/:companyId/tools/runs/:runId/decisions` | Call event log. |
| Stdio templates | `GET /api/companies/:companyId/tools/stdio-templates` | Approved local stdio template IDs only. |
| Bulk import preview | `POST /api/companies/:companyId/tools/mcp/import-json` | Inspect a discovery JSON without persisting anything. |
| Demo script | [MCP-DEMO-SCRIPT.md](#source-doc-mcp-demo-script) | Walks read / approval-gated write / denied flows end-to-end. |
| Runtime runbook | [MCP-RUNTIME-OPERATIONS.md](MCP-RUNTIME-OPERATIONS.md) | Alerts, stuck slots, recovery. |
| Deployment modes | [DEPLOYMENT-MODES.md](DEPLOYMENT-MODES.md) | Auth, exposure, bind. |

---

<a name="source-doc-mcp-demo-script"></a>

## MCP Access Governance Demo Script

来源 `doc/MCP-DEMO-SCRIPT.md`

<a name="source-doc-mcp-demo-script--mcp-access-governance-demo-script"></a>

### MCP Access Governance Demo Script

This is the end-to-end demo for the MCP Access Governance launch. It walks the three required cases — **read**, **approval-gated write**, **denied/destructive** — against the real [`@paperclipai/kv-demo-mcp-server`](../packages/kv-demo-mcp-server/README.md) package. The server is a standalone Node process that exposes four key/value MCP tools and a tiny web UI over the same in-memory store, so you can call a tool from an agent and watch the value appear in a browser tab in real time.

Audience: CTO sign-off, QA repro, and the recorded walkthrough that goes with the release notes. Time to run live: about 10 minutes.

Pair this script with [MCP-ACCESS-GOVERNANCE.md](#source-doc-mcp-access-governance) for concepts and the full reference, and the [package README](../packages/kv-demo-mcp-server/README.md) for the server itself.

<a name="source-doc-mcp-demo-script--prerequisites"></a>

#### Prerequisites

Before you start the recording:

- Paperclip running in `local_trusted` or `authenticated/private` mode. Public mode is fine as long as the Paperclip process can reach `http://127.0.0.1:8848` (we connect over `remote_http`, so no trusted runtime worker is required).
- A company with at least one agent identity to act as the caller. That agent must have an **active heartbeat run** for the gateway-call steps (Steps 6, 7, 9, 11). The simplest way to keep one alive during recording is to assign a placeholder task to the agent before the demo starts; the agent's heartbeat run stays in `running` while it works.
- The KV demo server package built (`pnpm --filter @paperclipai/kv-demo-mcp-server build`).
- Board API key (`$BOARD_API_KEY`) exported. Company ID (`$COMPANY_ID`) exported. Agent ID (`$AGENT_ID`) for the caller exported.
- Paperclip URL (`$PAPERCLIP_URL`) exported.
- The Tools & Access UI open at `/<prefix>/companies/<companyId>/tools`.
- A browser tab open on the **Values UI** at `http://127.0.0.1:8848/` (you will open this in Step 1).

All API requests use `Authorization: Bearer $BOARD_API_KEY` for board calls. Gateway calls use a dedicated session token via the `X-Paperclip-Tool-Gateway-Token` header — they do not use `Authorization`. See Step 5 for how the token is minted.

<a name="source-doc-mcp-demo-script--step-0--frame-the-demo"></a>

#### Step 0 — Frame the demo

Spoken intro:

> "Paperclip ships an MCP gateway that sits between every agent and every upstream tool. Three things happen on every call: we pick the tool against a profile, we evaluate policies, and we record an audit event. I'm going to connect a tiny key/value MCP server I'm running on this laptop, then run a read, a write that needs approval, and a destructive call that gets denied. The KV server has a web UI on the same port that shows its values — so when the agent's write lands, you'll see it appear in the browser. The data lives in the server; the policy decisions and the audit log live in Paperclip."

Show the Tools & Access overview tab. Point at:

- Applications count = 0
- Connections count = 0
- Slots = 0

<a name="source-doc-mcp-demo-script--step-1--start-the-kv-demo-server"></a>

#### Step 1 — Start the KV demo server

In a side terminal, launch the server and leave it running for the rest of the demo:

```sh
pnpm --filter @paperclipai/kv-demo-mcp-server start
```

Expected stderr:

```
KV demo MCP server listening on http://127.0.0.1:8848
  MCP endpoint:  http://127.0.0.1:8848/mcp
  Values UI:     http://127.0.0.1:8848/
  JSON state:    http://127.0.0.1:8848/api/state
  Auth:          none (set KV_DEMO_TOKEN to require a shared secret).
```

Open `http://127.0.0.1:8848/` in a browser tab. The Values UI shows an empty table and "Revision 0". Drop this tab next to the Tools & Access UI so the camera sees both at once.

> The KV demo holds state in a single in-memory `Map` shared by the MCP tools and the Values UI. That is why we connect it over `remote_http` and not `local_stdio`: stdio would spawn one supervised child process per runtime slot, each with its own empty `Map`, and the UI would never see what the agent wrote. For the transport policy in production, see [MCP-ACCESS-GOVERNANCE.md → Local trusted deployment](#source-doc-mcp-access-governance--local-trusted-deployment).

<a name="source-doc-mcp-demo-script--step-2--connect-the-kv-server-through-the-wizard"></a>

#### Step 2 — Connect the KV server through the wizard

This is the user-facing path. Open **Apps → Connect an app → Connect with a link**, paste `http://127.0.0.1:8848/mcp`, name it "KV demo", and finish the wizard with **reads allowed, `kv_set` ask-first, `kv_delete` quarantined**. The wizard pings the server, imports the catalog, and quarantines `kv_delete` automatically because the MCP server tags it `destructiveHint: true`.

API equivalent for the recording (the wizard hits these two routes back-to-back):

```sh
CONNECT=$(curl -fsS -X POST \
  -H "Authorization: Bearer $BOARD_API_KEY" \
  -H "Content-Type: application/json" \
  "$PAPERCLIP_URL/api/companies/$COMPANY_ID/tools/apps/connect" \
  -d '{
    "link": "http://127.0.0.1:8848/mcp",
    "name": "KV demo"
  }')
echo "$CONNECT" | jq '{
  connectionId,
  applicationId: .application.id,
  catalogCount: (.catalog | length),
  readOnlyTools: [.actions.readOnly[].toolName],
  writeTools: [.actions.canMakeChanges[].toolName]
}'

export CONNECTION_ID=$(jq -r '.connectionId' <<<"$CONNECT")
export APPLICATION_ID=$(jq -r '.application.id' <<<"$CONNECT")
export READ_ENTRY_IDS=$(jq -c '[.catalog[] | select(.toolName=="kv_get" or .toolName=="kv_list") | .id]' <<<"$CONNECT")
export WRITE_ENTRY_ID=$(jq -r '.catalog[] | select(.toolName=="kv_set") | .id' <<<"$CONNECT")
```

Expected: four catalog entries (`kv_list`, `kv_get`, `kv_set`, `kv_delete`). On the UI Catalog view, `kv_delete` shows the **Quarantined** badge — point at it on the recording.

Finish the wizard (allow reads, ask-first on `kv_set`, leave `kv_delete` quarantined):

```sh
curl -fsS -X POST \
  -H "Authorization: Bearer $BOARD_API_KEY" \
  -H "Content-Type: application/json" \
  "$PAPERCLIP_URL/api/companies/$COMPANY_ID/tools/apps/$CONNECTION_ID/finish" \
  -d '{
    "enabledCatalogEntryIds": '"$READ_ENTRY_IDS"',
    "askFirstCatalogEntryIds": ["'"$WRITE_ENTRY_ID"'"],
    "access": "all_agents"
  }' | jq '{
    connectionStatus: .connection.status,
    profileId: .profile.id,
    profileBindings: (.profileBindings | length),
    askFirstPolicies: (.policies | length)
  }'

export PROFILE_ID=$(curl -fsS \
  -H "Authorization: Bearer $BOARD_API_KEY" \
  "$PAPERCLIP_URL/api/companies/$COMPANY_ID/tools/profiles/effective/agents/$AGENT_ID" \
  | jq -r '.profileIds[0]')
```

Expected: `connectionStatus: "active"`, one profile bound to the company, one `require_approval` policy generated for `kv_set`.

<a name="source-doc-mcp-demo-script--step-3--confirm-the-effective-profile"></a>

#### Step 3 — Confirm the effective profile

```sh
curl -fsS \
  -H "Authorization: Bearer $BOARD_API_KEY" \
  "$PAPERCLIP_URL/api/companies/$COMPANY_ID/tools/profiles/effective/agents/$AGENT_ID" \
  | jq '{profileIds, allowedToolNames}'
```

Expected: `allowedToolNames` contains `kv_get`, `kv_list`, and `kv_set` (the wizard added the ask-first tool to the allow set; the policy is what gates it). `kv_delete` is absent because the catalog entry is quarantined.

<a name="source-doc-mcp-demo-script--step-4--mint-a-gateway-session-for-the-demo-agent"></a>

#### Step 4 — Mint a gateway session for the demo agent

Gateway sessions are scoped to an active heartbeat run. When a board key mints the session, the request body must carry `companyId`, `agentId`, and `runId`. The run must be in `running` status and must belong to the same agent and company.

Grab the most recent active run for the demo agent:

```sh
export RUN_ID=$(curl -fsS \
  -H "Authorization: Bearer $BOARD_API_KEY" \
  "$PAPERCLIP_URL/api/companies/$COMPANY_ID/heartbeat-runs?agentId=$AGENT_ID&limit=20" \
  | jq -r '[.[] | select(.status == "running")] | first | .id')

test -n "$RUN_ID" || { echo "No active run for agent — start one before recording"; exit 1; }
```

Mint the session:

```sh
SESSION=$(curl -fsS -X POST \
  -H "Authorization: Bearer $BOARD_API_KEY" \
  -H "Content-Type: application/json" \
  "$PAPERCLIP_URL/api/tool-gateway/sessions" \
  -d '{
    "companyId": "'"$COMPANY_ID"'",
    "agentId": "'"$AGENT_ID"'",
    "runId": "'"$RUN_ID"'"
  }')
echo "$SESSION" | jq '{sessionId, expiresAt, toolsUrl, callUrl}'
export GATEWAY_TOKEN=$(jq -r '.token' <<<"$SESSION")
```

In production, the agent obtains this token from its own run bootstrap (agent JWTs auto-populate `companyId`/`agentId`/`runId`). The board-keyed shortcut here is for the recording so the camera stays in one shell.

<a name="source-doc-mcp-demo-script--step-5--the-read-tool-allowed"></a>

#### Step 5 — The read tool (allowed)

Gateway calls use the session token via `X-Paperclip-Tool-Gateway-Token`. The body uses `tool` (string) and `parameters` (object).

```sh
curl -fsS -X POST \
  -H "X-Paperclip-Tool-Gateway-Token: $GATEWAY_TOKEN" \
  -H "Content-Type: application/json" \
  "$PAPERCLIP_URL/api/tool-gateway/tools/call" \
  -d '{ "tool": "kv_list", "parameters": {} }' \
  | jq '{invocationId, status, tool, result}'
```

Expected: `status: "completed"`, the empty `entries` array nested inside `result.content[0].text` (or the MCP tool result envelope you wired the agent up to parse), and a UUID `invocationId`. Latency is single-digit ms.

Switch to the **Audit** tab in the UI. Refresh. The newest row is `tool_gateway.call_completed` for `kv_list` with `decision: allow`. Point at it on the recording.

<a name="source-doc-mcp-demo-script--step-6--the-destructive-tool-denied"></a>

#### Step 6 — The destructive tool (denied)

```sh
curl -i -X POST \
  -H "X-Paperclip-Tool-Gateway-Token: $GATEWAY_TOKEN" \
  -H "Content-Type: application/json" \
  "$PAPERCLIP_URL/api/tool-gateway/tools/call" \
  -d '{ "tool": "kv_delete", "parameters": { "key": "demo/launch" } }'
```

Expected: an HTTP `403` or `404` response with a JSON body shaped like:

```json
{
  "error": "<explanation from the policy decision>",
  "reasonCode": "quarantined_catalog_entry",
  "invocationId": "...",
  "tool": "kv_delete",
  "decision": "deny",
  "matchedPolicyIds": []
}
```

Either `quarantined_catalog_entry` (catalog quarantine, the path we set up in Step 2) or `deny_default` (profile excludes the tool) is the correct deny path. The agent does not get a stack trace — just the reason code. The audit log gets a `tool_gateway.call_denied` event with the same reason code. Refresh the audit tab.

Spoken note:

> "The agent doesn't know whether the tool was denied by the profile, by a policy, or by quarantine. It just knows the call failed and the reason code. The operator sees the full decision in the audit row. The KV server was never touched — the gateway short-circuited before the request left Paperclip."

<a name="source-doc-mcp-demo-script--step-7--the-agent-call-that-triggers-approval"></a>

#### Step 7 — The agent call that triggers approval

`kv_set` is in the allow set but carries an ask-first `require_approval` policy from Step 2. The first call returns HTTP `409` with `reasonCode: "approval_required"` and an `actionRequestId` in the body. Use `-w` (or capture status separately) so the recording shows the 409 explicitly:

```sh
CALL=$(curl -sS -w '\n%{http_code}' -X POST \
  -H "X-Paperclip-Tool-Gateway-Token: $GATEWAY_TOKEN" \
  -H "Content-Type: application/json" \
  "$PAPERCLIP_URL/api/tool-gateway/tools/call" \
  -d '{ "tool": "kv_set", "parameters": { "key": "demo/launch", "value": "shipped" } }')

STATUS=$(echo "$CALL" | tail -1)
BODY=$(echo "$CALL" | sed '$d')
echo "HTTP $STATUS"
echo "$BODY" | jq '{error, reasonCode, invocationId, actionRequestId, interactionId, tool, argumentsHash}'
export ACTION_REQUEST_ID=$(jq -r '.actionRequestId' <<<"$BODY")
```

Expected: `HTTP 409`, `reasonCode: "approval_required"`, an `actionRequestId`, an `argumentsHash` (canonical hash of the reviewed arguments), and an `interactionId` for the linked issue-thread interaction. The agent's run is paused on this exact tool call until a decision lands.

In the UI, switch to the **Audit** tab and find the approval card. Point at the signed arguments (`{"key":"demo/launch","value":"shipped"}`), the requesting agent, the run, and the expiry. Glance at the Values UI tab — still empty. Nothing reached the KV server yet because approval has not landed.

<a name="source-doc-mcp-demo-script--step-8--approve-the-action"></a>

#### Step 8 — Approve the action

Approve via the API for the recording (the UI button does the same thing). The approval endpoint requires `companyId` (in the body or as a query parameter):

```sh
curl -fsS -X POST \
  -H "Authorization: Bearer $BOARD_API_KEY" \
  -H "Content-Type: application/json" \
  "$PAPERCLIP_URL/api/tool-gateway/action-requests/$ACTION_REQUEST_ID/approve" \
  -d '{ "companyId": "'"$COMPANY_ID"'" }' \
  | jq '{id, status, resolvedAt, resolvedByUserId, canonicalArgumentsHash}'
```

Expected: `status: "approved"` and `resolvedAt` set. The agent call has not run yet — approval marks the action request ready to be consumed. The Values UI is still empty.

<a name="source-doc-mcp-demo-script--step-9--retry-the-call-with-the-approved-action-request"></a>

#### Step 9 — Retry the call with the approved action request

The agent retries the same call with `approvedActionRequestId` set to the action request it received in Step 7. The gateway re-validates that the canonical arguments hash matches what was approved, then executes the tool against the live KV server.

```sh
curl -fsS -X POST \
  -H "X-Paperclip-Tool-Gateway-Token: $GATEWAY_TOKEN" \
  -H "Content-Type: application/json" \
  "$PAPERCLIP_URL/api/tool-gateway/tools/call" \
  -d '{
    "tool": "kv_set",
    "parameters": { "key": "demo/launch", "value": "shipped" },
    "approvedActionRequestId": "'"$ACTION_REQUEST_ID"'"
  }' \
  | jq '{invocationId, status, tool, result}'
```

Expected: `status: "completed"`. Within two seconds, the Values UI table shows a new row `demo/launch = shipped`, revision incremented. Point the camera at the Values UI. The audit log gets a `tool_gateway.call_allowed` event followed by a `tool_gateway.call_completed` event, both linked to the same `actionRequestId`.

If you change the `parameters` between Step 7 and Step 9, the retry fails with `reasonCode: "signed_arguments_mismatch"` — the approval is for the exact reviewed arguments, not the next call shape.

<a name="source-doc-mcp-demo-script--step-10--confirm-the-read-sees-the-new-value-round-trip"></a>

#### Step 10 — Confirm the read sees the new value (round trip)

Replay the read to close the loop — the agent's view of the world now matches the operator's:

```sh
curl -fsS -X POST \
  -H "X-Paperclip-Tool-Gateway-Token: $GATEWAY_TOKEN" \
  -H "Content-Type: application/json" \
  "$PAPERCLIP_URL/api/tool-gateway/tools/call" \
  -d '{ "tool": "kv_get", "parameters": { "key": "demo/launch" } }' \
  | jq '{invocationId, status, tool, result}'
```

Expected: `status: "completed"`, `result` content shows `{ "found": true, "key": "demo/launch", "value": "shipped", "updatedAt": "…" }`. One more `tool_gateway.call_completed` row lands in the audit feed with `decision: allow`.

<a name="source-doc-mcp-demo-script--step-11--promote-the-approval-to-a-trust-rule-optional"></a>

#### Step 11 — Promote the approval to a trust rule (optional)

Skip this on a 5-minute recording. Include it for the 10-minute version because it shows the operator-side automation story.

```sh
curl -fsS -X POST \
  -H "Authorization: Bearer $BOARD_API_KEY" \
  -H "Content-Type: application/json" \
  "$PAPERCLIP_URL/api/companies/$COMPANY_ID/tools/action-requests/$ACTION_REQUEST_ID/trust-rule" \
  -d '{
    "name": "Trust kv_set demo/launch from the demo agent",
    "approvalThreshold": 2,
    "scope": { "includeAgent": true, "includeTool": true },
    "argumentFilters": { "exactHash": null, "allowAny": false, "fieldEquals": { "key": "demo/launch" } },
    "expiresAt": "2026-09-01T00:00:00.000Z"
  }' \
  | jq '{id, policyType, priority, config: {trustRule: .config.trustRule}}'
```

Trust rules are policies of type `trust_rule`. They derive from a specific approved action request and stop applying when the upstream tool's schema hash changes — covered in [MCP-ACCESS-GOVERNANCE.md#approval-flow-and-trust-rules](#source-doc-mcp-access-governance--approval-flow-and-trust-rules).

Spoken note:

> "A trust rule converts a one-time approval into a steady-state allow scoped to the same actor and the same argument shape. If the upstream tool changes its schema, the trust rule stops matching and we go back to approval. That's intentional — an approval is for a specific argument shape, not for the next version of the tool."

<a name="source-doc-mcp-demo-script--step-12--audit-summary"></a>

#### Step 12 — Audit summary

Pull the audit timeline for the demo:

```sh
curl -fsS \
  -H "Authorization: Bearer $BOARD_API_KEY" \
  "$PAPERCLIP_URL/api/tool-gateway/audit?companyId=$COMPANY_ID&limit=20" \
  | jq '[.[] | {createdAt, action, tool: .details.tool, decision: .details.decision, reasonCode: .details.reasonCode}]'
```

Expected rows, newest first:

1. `tool_gateway.call_completed` — `kv_get`, `allow` (Step 10 round-trip read)
2. `tool_gateway.call_completed` — `kv_set`, `allow` (Step 9 retry)
3. `tool_gateway.call_allowed` — `kv_set`, `approved` (Step 9 entry into execution)
4. `tool_gateway.approval_requested` — `kv_set`, `require_approval` (Step 7 approval card)
5. `tool_gateway.call_denied` — `kv_delete`, `deny`, with `reasonCode` of `quarantined_catalog_entry` or `deny_default` (Step 6)
6. `tool_gateway.call_completed` — `kv_list`, `allow` (Step 5)

Close on the audit tab next to the Values UI. Three required cases visible in a single screen: a read that landed, a write that took an approval round-trip and you can see the resulting value in the browser, and a destructive call that was denied with a reason. End of recording.

<a name="source-doc-mcp-demo-script--cleanup"></a>

#### Cleanup

The KV demo is intentionally disposable. There are two layers of state to clean up.

<a name="source-doc-mcp-demo-script--demo-state-the-values-themselves"></a>

##### Demo state (the values themselves)

The KV server keeps state in process memory. Restart the server to drop everything:

```sh
# In the side terminal running the KV server, press Ctrl+C, then start it again.
pnpm --filter @paperclipai/kv-demo-mcp-server start
```

The next `kv_list` call returns an empty `entries` array. The Values UI shows the empty table again. Paperclip's audit history is untouched — it still records that the calls happened, just against a server that has since reset.

If the port is still bound after `Ctrl+C` (the process is gone but TCP timewait is pending), find any leftover process and stop it:

```sh
lsof -nP -iTCP:8848 -sTCP:LISTEN
kill <pid>
```

<a name="source-doc-mcp-demo-script--paperclip-side-cleanup-for-a-fully-clean-state"></a>

##### Paperclip-side cleanup (for a fully clean state)

Run these if you want the connection and application out of the way as well. Skip them if you plan to keep the demo around for repeat recordings; the smoke replay still works as long as the KV server is running.

```sh
# Revoke the trust rule (if you created one in Step 11)
curl -fsS -X POST -H "Authorization: Bearer $BOARD_API_KEY" -H "Content-Type: application/json" \
  "$PAPERCLIP_URL/api/companies/$COMPANY_ID/tools/trust-rules/$TRUST_RULE_POLICY_ID/revoke" \
  -d '{ "reason": "Demo cleanup." }' | jq '{id, enabled}'

# Disable the connection
curl -fsS -X PATCH -H "Authorization: Bearer $BOARD_API_KEY" -H "Content-Type: application/json" \
  "$PAPERCLIP_URL/api/tool-connections/$CONNECTION_ID" \
  -d '{ "enabled": false, "status": "disabled" }' | jq '{id, enabled, status}'

# Archive the application
curl -fsS -X PATCH -H "Authorization: Bearer $BOARD_API_KEY" -H "Content-Type: application/json" \
  "$PAPERCLIP_URL/api/tool-applications/$APPLICATION_ID" \
  -d '{ "status": "archived" }' | jq '{id, status}'
```

Audit history is retained; the connection and application stay archived for the record.

<a name="source-doc-mcp-demo-script--what-this-proves"></a>

#### What this proves

- **Read** path: the read-only catalog entries, the wizard-built profile, and the gateway audit row line up. Gateway-token header, `tool`/`parameters` body, `status: "completed"` on success.
- **Approval-gated write** path: profile inclusion + `require_approval` policy + HTTP `409` `approval_required` carrying `actionRequestId` + board-key approval scoped to `companyId` + retry with `approvedActionRequestId` + audit closure + a visible state change in the Values UI. Trust rule promotion (Step 11) bridges the human-in-the-loop step to a steady-state allow without losing the audit trail.
- **Denied / destructive** path: catalog quarantine on first sight (driven by `destructiveHint: true` on the MCP tool annotation), and a clean deny HTTP response with `reasonCode` at the gateway. The agent sees a failed call; the operator sees the reason in the audit row; the KV server never sees the request at all.

<a name="source-doc-mcp-demo-script--what-lives-where"></a>

#### What lives where

The demo is also the clearest way to show the data boundary between Paperclip and the upstream MCP server.

| Concern | Stored in the KV demo server | Stored in Paperclip |
| --- | --- | --- |
| Key/value entries | In-memory `Map`, lost on restart. | Not stored. The gateway only sees the MCP request/response envelope. |
| Connection record (URL, optional token) | Not stored. | Persisted in `tool_connections`. The optional `KV_DEMO_TOKEN` becomes a secret. |
| Profile / policy / binding decisions | Not stored. | Persisted under `tool_profiles`, `tool_policies`, `tool_profile_bindings`. |
| Approval action requests | Not stored. | Persisted under `tool_action_requests`, linked to issue-thread interactions. |
| Audit rows per call | Not stored. | Persisted under `tool_call_events`. Append-only. |

This is the contract the launch ships. If a future change loosens any of these — silent allow on a destructive tool, an approval that doesn't audit, a denied call without a reason code, or a retry that ignores the canonical-arguments hash — the demo will fail and so will QA.

---

<a name="source-doc-release-notes-mcp-access-governance"></a>

## Release Notes — MCP Access Governance (v1)

来源 `doc/RELEASE-NOTES-mcp-access-governance.md`

<a name="source-doc-release-notes-mcp-access-governance--release-notes--mcp-access-governance-v1"></a>

### Release Notes — MCP Access Governance (v1)

Draft. Source issue: [PAP-10397](/PAP/issues/PAP-10397). Parent: [PAP-10341](/PAP/issues/PAP-10341).

Status: ready for CTO review. Final voice/copy pass pending sign-off.

<a name="source-doc-release-notes-mcp-access-governance--tldr"></a>

#### TL;DR

Paperclip now governs every MCP tool call an agent makes. Operators install managed connections, define profiles and policies, approve high-risk actions, and read an append-only audit log. Default-deny on unknown tools; quarantine on schema drift; approval required by default for writes; trust rules to lift human-in-the-loop on safe repeats.

<a name="source-doc-release-notes-mcp-access-governance--why-this-exists"></a>

#### Why this exists

Agents that can call arbitrary MCP tools can also leak data, modify accounts, or run destructive operations the operator never approved. Previous Paperclip releases relied on the agent's runtime trusting whatever MCP server it was pointed at. That is the wrong default for production. MCP Access Governance moves the trust boundary to Paperclip itself: every call is selected, evaluated, audited, and (when needed) gated on a human.

<a name="source-doc-release-notes-mcp-access-governance--whats-new-for-operators"></a>

#### What's new for operators

- **Tools & Access UI** — A new settings surface (`/<prefix>/companies/<companyId>/tools`) covering Applications, Connections, Profiles, Policies, Runtime slots, Audit, and bundled Examples. Built for board users and CloudOps.
- **Managed connections** — Two transports: `remote_http` (preferred, hosted SaaS MCP) and `local_stdio` (approved-template-only, gated by deployment trust). Operators never paste raw stdio commands; templates ship in the build.
- **Catalog with risk classification** — Every discovered tool gets a `read` / `write` / `destructive` risk level inferred from MCP annotations. Destructive tools and unexpected new write tools are auto-quarantined.
- **Profiles + bindings** — Named bundles of include/exclude entries over the catalog, bound to a `company`, `agent`, `project`, `routine`, or `issue`. Narrowest binding wins.
- **Policies** — `allow`, `block`, `require_approval`, `rate_limit`, and `trust_rule`. Deny beats allow. Policies stack with profiles and run in priority order.
- **Approval flow** — High-risk calls open an action request with signed arguments and an expiry. Human approver decides; agent resumes on approval, fails cleanly on rejection or expiry.
- **Trust rules** — Promote an approval into a scoped allow rule tied to the canonical argument hash and the catalog schema hash. When schemas drift, trust rules stop applying and the gateway falls back to approval. Revocations are first-class and audited.
- **Audit ledger** — Append-only call event log with decision, matched policy IDs, reason code, redaction plan, latency, and outcome. Per-run timelines available via `…/runs/:runId/decisions`.
- **Runtime supervisor** — Stdio runtime slots have a real lifecycle (`starting`, `running`, `idle`, `failed`), idle eviction, restart suppression on storms, and a board health endpoint with alert recommendations.
- **Bundled examples** — `safe-read-only-todo-kv` installs an application, a connection against a synthetic local fixture, and a read-only profile in one call. A bundled smoke check exercises read / denied write / audit visibility, so operators can confirm the gateway is healthy without an upstream MCP dependency.

<a name="source-doc-release-notes-mcp-access-governance--whats-new-for-agents"></a>

#### What's new for agents

- Agents speak MCP only to the Paperclip gateway. The gateway returns the agent's effective tool list, validates each call against profile + policies, and records the result.
- When a call resolves to `require_approval`, the agent's call blocks until a human decides. The agent does not see *why* a call was denied — that detail is in the audit log for the operator. This is deliberate: agents must not learn to route around denials.
- Tool call arguments and results are subject to a redaction plan recorded on each call event.

<a name="source-doc-release-notes-mcp-access-governance--default-posture"></a>

#### Default posture

- **Unknown tool**: deny.
- **Catalog drift** (new write or destructive tool seen on a refresh): quarantine.
- **Write tool, no policy match, no trust rule**: requires approval if the profile's default-action allows writes; otherwise denied.
- **Destructive tool**: denied until an operator explicitly un-quarantines it.
- **Local stdio in `authenticated/public`**: fails closed unless `PAPERCLIP_TRUSTED_MCP_RUNTIME_HOST` is set on a designated trusted worker.
- **Agent-supplied stdio commands**: rejected. Always.

<a name="source-doc-release-notes-mcp-access-governance--upgrade-and-migration"></a>

#### Upgrade and migration

This release introduces new tables (`tool_applications`, `tool_connections`, `tool_catalog_entries`, `tool_profiles`, `tool_profile_entries`, `tool_profile_bindings`, `tool_policies`, `tool_runtime_slots`, `tool_gateway_sessions`, `tool_invocations`, `tool_action_requests`, `tool_call_events`, `tool_rate_limit_counters`, `tool_access_audit_events`) and supporting migrations through `0098_tool_gateway_sessions.sql`. No data migration is required for existing companies — the tool access stack is opt-in and inert until an operator installs the first connection or example.

Upgrade steps for existing deployments:

1. Apply DB migrations as usual (`pnpm paperclipai migrate`).
2. Confirm the Tools & Access tab appears in the UI for board users.
3. From **Examples**, install `safe-read-only-todo-kv` and run the bundled smoke. Expect `ok: true` across all three checks (`allow_read_tool`, `deny_write_tool`, `audit_written`).
4. For each existing agent runtime that previously called MCP servers directly: replace direct MCP wiring with a managed connection. Until you do, those agents have no governed tool access on this release.
5. If you run `authenticated/public`, decide whether you want a trusted runtime worker for local stdio. If yes, set `PAPERCLIP_TRUSTED_MCP_RUNTIME_HOST` on that worker and only that worker. If no, leave it unset — `remote_http` connections continue to work.

There is no downgrade path that preserves audit history. If you must roll back, archive any installed connections first so future audits do not surface orphan IDs.

<a name="source-doc-release-notes-mcp-access-governance--known-limitations"></a>

#### Known limitations

(See [MCP-ACCESS-GOVERNANCE.md#known-limitations](#source-doc-mcp-access-governance--known-limitations) for the canonical list. The deltas worth calling out in the release note:)

- Audit-write failures use a durable runtime metric counter. Treat a firing `mcp_runtime_audit_write_failures` alert as a control-plane incident until audit durability is restored.
- No CLI surface for tool access in v1. Use the UI or REST API.
- No bulk catalog review — each quarantined entry is reviewed one at a time.
- Trust rules match exact argument shapes only. Pattern-based trust rules are post-v1.
- Rate limits are per-policy, not cross-policy aggregates.
- Action request expiry is fixed by policy; approvers cannot extend from the UI.
- Endpoint mode (Paperclip's own `/mcp` surface) is not subject to the profile/policy stack.
- Local stdio runtime slots do not migrate across workers; capacity is per-worker, not per-cluster.

<a name="source-doc-release-notes-mcp-access-governance--verification-commands"></a>

#### Verification commands

After upgrading, run these to confirm the stack is healthy:

```sh
# Sanity-check runtime health
curl -fsS -H "Authorization: Bearer $BOARD_API_KEY" \
  "$PAPERCLIP_URL/api/companies/$COMPANY_ID/tools/runtime-health" | jq '{status, alerts}'

# Install the bundled example + run the smoke
curl -fsS -X POST -H "Authorization: Bearer $BOARD_API_KEY" -H "Content-Type: application/json" \
  "$PAPERCLIP_URL/api/companies/$COMPANY_ID/tools/examples/safe-read-only-todo-kv/install" \
  -d '{}' | jq .

curl -fsS -X POST -H "Authorization: Bearer $BOARD_API_KEY" -H "Content-Type: application/json" \
  "$PAPERCLIP_URL/api/companies/$COMPANY_ID/tools/examples/safe-read-only-todo-kv/smoke" \
  -d '{}' | jq '{ok, checks: [.checks[] | {name, ok, decision, reasonCode}]}'
```

Expected: `runtime-health.status` is `"ok"` (no firing alerts on a clean install); `smoke.ok` is `true` with three green checks (`allow_read_tool`, `deny_write_tool`, `audit_written`).

<a name="source-doc-release-notes-mcp-access-governance--documentation"></a>

#### Documentation

- Operator guide: [doc/MCP-ACCESS-GOVERNANCE.md](#source-doc-mcp-access-governance)
- Runtime runbook: [doc/MCP-RUNTIME-OPERATIONS.md](MCP-RUNTIME-OPERATIONS.md)
- Demo script: [doc/MCP-DEMO-SCRIPT.md](#source-doc-mcp-demo-script)
- Deployment modes (auth/exposure/bind): [doc/DEPLOYMENT-MODES.md](DEPLOYMENT-MODES.md)

<a name="source-doc-release-notes-mcp-access-governance--acknowledgements"></a>

#### Acknowledgements

Built across Phase 2–8 of the MCP Access Governance program. Implementation phases: [PAP-10385](/PAP/issues/PAP-10385), [PAP-10386](/PAP/issues/PAP-10386), [PAP-10387](/PAP/issues/PAP-10387), [PAP-10388](/PAP/issues/PAP-10388), [PAP-10389](/PAP/issues/PAP-10389), [PAP-10390](/PAP/issues/PAP-10390). Phase 9 readiness rollup: [PAP-10392](/PAP/issues/PAP-10392).

---

<a name="source-doc-tasks-mcp"></a>

## Task Management MCP Interface

来源 `doc/TASKS-mcp.md`

<a name="source-doc-tasks-mcp--task-management-mcp-interface"></a>

### Task Management MCP Interface

Function contracts for the Paperclip task management system. Defines the
operations available to agents (and external tools) via MCP. Refer to
[TASKS.md](WORKFLOWS.md#source-doc-tasks) for the underlying data model.

All operations return JSON. IDs are UUIDs. Timestamps are ISO 8601.
Issue identifiers (e.g. `ENG-123`) are accepted anywhere an issue `id` is
expected.

---

<a name="source-doc-tasks-mcp--issues"></a>

#### Issues

<a name="source-doc-tasks-mcp--list_issues"></a>

##### `list_issues`

List and filter issues in the workspace.

| Parameter         | Type     | Required | Notes                                                                                           |
| ----------------- | -------- | -------- | ----------------------------------------------------------------------------------------------- |
| `query`           | string   | no       | Free-text search across title and description                                                   |
| `teamId`          | string   | no       | Filter by team                                                                                  |
| `status`         | string   | no       | Filter by specific workflow state                                                               |
| `stateType`       | string   | no       | Filter by state category: `triage`, `backlog`, `unstarted`, `started`, `completed`, `cancelled` |
| `assigneeId`      | string   | no       | Filter by assignee (agent id)                                                                   |
| `projectId`       | string   | no       | Filter by project                                                                               |
| `parentId`        | string   | no       | Filter by parent issue (returns sub-issues)                                                     |
| `labelIds`        | string[] | no       | Filter to issues with ALL of these labels                                                       |
| `priority`        | number   | no       | Filter by priority (0-4)                                                                        |
| `includeArchived` | boolean  | no       | Include archived issues. Default: false                                                         |
| `orderBy`         | string   | no       | `created`, `updated`, `priority`, `due_date`. Default: `created`                                |
| `limit`           | number   | no       | Max results. Default: 50                                                                        |
| `after`           | string   | no       | Cursor for forward pagination                                                                   |
| `before`          | string   | no       | Cursor for backward pagination                                                                  |

**Returns:** `{ issues: Issue[], pageInfo: { hasNextPage, endCursor, hasPreviousPage, startCursor } }`

---

<a name="source-doc-tasks-mcp--get_issue"></a>

##### `get_issue`

Retrieve a single issue by ID or identifier, with all relations expanded.

| Parameter | Type   | Required | Notes                                              |
| --------- | ------ | -------- | -------------------------------------------------- |
| `id`      | string | yes      | UUID or human-readable identifier (e.g. `ENG-123`) |

**Returns:** Full `Issue` object including:

- `state` (expanded WorkflowState)
- `assignee` (expanded Agent, if set)
- `labels` (expanded Label[])
- `relations` (IssueRelation[] with expanded related issues)
- `children` (sub-issue summaries: id, identifier, title, state, assignee)
- `parent` (summary, if this is a sub-issue)
- `comments` (Comment[], most recent first)

---

<a name="source-doc-tasks-mcp--create_issue"></a>

##### `create_issue`

Create a new issue.

| Parameter     | Type     | Required | Notes                                         |
| ------------- | -------- | -------- | --------------------------------------------- |
| `title`       | string   | yes      |                                               |
| `teamId`      | string   | yes      | Team the issue belongs to                     |
| `description` | string   | no       | Markdown                                      |
| `status`     | string   | no       | Workflow state. Default: team's default state |
| `priority`    | number   | no       | 0-4. Default: 0 (none)                        |
| `estimate`    | number   | no       | Point estimate                                |
| `dueDate`     | string   | no       | ISO date                                      |
| `assigneeId`  | string   | no       | Agent to assign                               |
| `projectId`   | string   | no       | Project to associate with                     |
| `milestoneId` | string   | no       | Milestone within the project                  |
| `parentId`    | string   | no       | Parent issue (makes this a sub-issue)         |
| `goalId`      | string   | no       | Linked goal/objective                         |
| `labelIds`    | string[] | no       | Labels to apply                               |
| `sortOrder`   | number   | no       | Ordering within views                         |

**Returns:** Created `Issue` object with computed fields (`identifier`, `createdAt`, etc.)

**Side effects:**

- If `parentId` is set, inherits `projectId` from parent (unless explicitly provided)
- `identifier` is auto-generated from team key + next sequence number

---

<a name="source-doc-tasks-mcp--update_issue"></a>

##### `update_issue`

Update an existing issue.

| Parameter     | Type     | Required | Notes                                        |
| ------------- | -------- | -------- | -------------------------------------------- |
| `id`          | string   | yes      | UUID or identifier                           |
| `title`       | string   | no       |                                              |
| `description` | string   | no       |                                              |
| `status`     | string   | no       | Transition to a new workflow state           |
| `priority`    | number   | no       | 0-4                                          |
| `estimate`    | number   | no       |                                              |
| `dueDate`     | string   | no       | ISO date, or `null` to clear                 |
| `assigneeId`  | string   | no       | Agent id, or `null` to unassign              |
| `projectId`   | string   | no       | Project id, or `null` to remove from project |
| `milestoneId` | string   | no       | Milestone id, or `null` to clear             |
| `parentId`    | string   | no       | Reparent, or `null` to promote to standalone |
| `goalId`      | string   | no       | Goal id, or `null` to unlink                 |
| `labelIds`    | string[] | no       | **Replaces** all labels (not additive)       |
| `teamId`      | string   | no       | Move to a different team                     |
| `sortOrder`   | number   | no       | Ordering within views                        |

**Returns:** Updated `Issue` object.

**Side effects:**

- Changing `status` to a state with category `started` sets `startedAt` (if not already set)
- Changing `status` to `completed` sets `completedAt`
- Changing `status` to `cancelled` sets `cancelledAt`
- Moving to `completed`/`cancelled` with sub-issue auto-close enabled completes open sub-issues
- Changing `teamId` re-assigns the identifier (e.g. `ENG-42` → `DES-18`); old identifier preserved in `previousIdentifiers`

---

<a name="source-doc-tasks-mcp--archive_issue"></a>

##### `archive_issue`

Soft-archive an issue. Sets `archivedAt`. Does not delete.

| Parameter | Type   | Required |
| --------- | ------ | -------- |
| `id`      | string | yes      |

**Returns:** `{ success: true }`

---

<a name="source-doc-tasks-mcp--list_my_issues"></a>

##### `list_my_issues`

List issues assigned to a specific agent. Convenience wrapper around
`list_issues` with `assigneeId` pre-filled.

| Parameter   | Type   | Required | Notes                          |
| ----------- | ------ | -------- | ------------------------------ |
| `agentId`   | string | yes      | The agent whose issues to list |
| `stateType` | string | no       | Filter by state category       |
| `orderBy`   | string | no       | Default: `priority`            |
| `limit`     | number | no       | Default: 50                    |

**Returns:** Same shape as `list_issues`.

---

<a name="source-doc-tasks-mcp--workflow-states"></a>

#### Workflow States

<a name="source-doc-tasks-mcp--list_workflow_states"></a>

##### `list_workflow_states`

List workflow states for a team, grouped by category.

| Parameter | Type   | Required |
| --------- | ------ | -------- |
| `teamId`  | string | yes      |

**Returns:** `{ states: WorkflowState[] }` -- ordered by category (triage, backlog, unstarted, started, completed, cancelled), then by `position` within each category.

---

<a name="source-doc-tasks-mcp--get_workflow_state"></a>

##### `get_workflow_state`

Look up a workflow state by name or ID.

| Parameter | Type   | Required | Notes              |
| --------- | ------ | -------- | ------------------ |
| `teamId`  | string | yes      |                    |
| `query`   | string | yes      | State name or UUID |

**Returns:** Single `WorkflowState` object.

---

<a name="source-doc-tasks-mcp--teams"></a>

#### Teams

<a name="source-doc-tasks-mcp--list_teams"></a>

##### `list_teams`

List all teams in the workspace.

| Parameter | Type   | Required |
| --------- | ------ | -------- | -------------- |
| `query`   | string | no       | Filter by name |

**Returns:** `{ teams: Team[] }`

---

<a name="source-doc-tasks-mcp--get_team"></a>

##### `get_team`

Get a team by name, key, or ID.

| Parameter | Type   | Required | Notes                   |
| --------- | ------ | -------- | ----------------------- |
| `query`   | string | yes      | Team name, key, or UUID |

**Returns:** Single `Team` object.

---

<a name="source-doc-tasks-mcp--projects"></a>

#### Projects

<a name="source-doc-tasks-mcp--list_projects"></a>

##### `list_projects`

List projects in the workspace.

| Parameter         | Type    | Required | Notes                                                                           |
| ----------------- | ------- | -------- | ------------------------------------------------------------------------------- |
| `teamId`          | string  | no       | Filter to projects containing issues from this team                             |
| `status`          | string  | no       | Filter by status: `backlog`, `planned`, `in_progress`, `completed`, `cancelled` |
| `includeArchived` | boolean | no       | Default: false                                                                  |
| `limit`           | number  | no       | Default: 50                                                                     |
| `after`           | string  | no       | Cursor                                                                          |

**Returns:** `{ projects: Project[], pageInfo }`

---

<a name="source-doc-tasks-mcp--get_project"></a>

##### `get_project`

Get a project by name or ID.

| Parameter | Type   | Required |
| --------- | ------ | -------- |
| `query`   | string | yes      |

**Returns:** Single `Project` object including `milestones[]` and issue count by state category.

---

<a name="source-doc-tasks-mcp--create_project"></a>

##### `create_project`

| Parameter     | Type   | Required |
| ------------- | ------ | -------- |
| `name`        | string | yes      |
| `description` | string | no       |
| `summary`     | string | no       |
| `leadId`      | string | no       |
| `startDate`   | string | no       |
| `targetDate`  | string | no       |

**Returns:** Created `Project` object. Status defaults to `backlog`.

---

<a name="source-doc-tasks-mcp--update_project"></a>

##### `update_project`

| Parameter     | Type   | Required |
| ------------- | ------ | -------- |
| `id`          | string | yes      |
| `name`        | string | no       |
| `description` | string | no       |
| `summary`     | string | no       |
| `status`      | string | no       |
| `leadId`      | string | no       |
| `startDate`   | string | no       |
| `targetDate`  | string | no       |

**Returns:** Updated `Project` object.

---

<a name="source-doc-tasks-mcp--archive_project"></a>

##### `archive_project`

Soft-archive a project. Sets `archivedAt`. Does not delete.

| Parameter | Type   | Required |
| --------- | ------ | -------- |
| `id`      | string | yes      |

**Returns:** `{ success: true }`

---

<a name="source-doc-tasks-mcp--milestones"></a>

#### Milestones

<a name="source-doc-tasks-mcp--list_milestones"></a>

##### `list_milestones`

| Parameter   | Type   | Required |
| ----------- | ------ | -------- |
| `projectId` | string | yes      |

**Returns:** `{ milestones: Milestone[] }` -- ordered by `sortOrder`.

---

<a name="source-doc-tasks-mcp--get_milestone"></a>

##### `get_milestone`

Get a milestone by ID.

| Parameter | Type   | Required |
| --------- | ------ | -------- |
| `id`      | string | yes      |

**Returns:** Single `Milestone` object with issue count by state category.

---

<a name="source-doc-tasks-mcp--create_milestone"></a>

##### `create_milestone`

| Parameter     | Type   | Required |
| ------------- | ------ | -------- |
| `projectId`   | string | yes      |
| `name`        | string | yes      |
| `description` | string | no       |
| `targetDate`  | string | no       |
| `sortOrder`   | number | no       | Ordering within the project |

**Returns:** Created `Milestone` object.

---

<a name="source-doc-tasks-mcp--update_milestone"></a>

##### `update_milestone`

| Parameter     | Type   | Required |
| ------------- | ------ | -------- |
| `id`          | string | yes      |
| `name`        | string | no       |
| `description` | string | no       |
| `targetDate`  | string | no       |
| `sortOrder`   | number | no       | Ordering within the project |

**Returns:** Updated `Milestone` object.

---

<a name="source-doc-tasks-mcp--labels"></a>

#### Labels

<a name="source-doc-tasks-mcp--list_labels"></a>

##### `list_labels`

List labels available for a team (includes workspace-level labels).

| Parameter | Type   | Required | Notes                                     |
| --------- | ------ | -------- | ----------------------------------------- |
| `teamId`  | string | no       | If omitted, returns only workspace labels |

**Returns:** `{ labels: Label[] }` -- grouped by label group, ungrouped labels listed separately.

---

<a name="source-doc-tasks-mcp--get_label"></a>

##### `get_label`

Get a label by name or ID.

| Parameter | Type   | Required | Notes              |
| --------- | ------ | -------- | ------------------ |
| `query`   | string | yes      | Label name or UUID |

**Returns:** Single `Label` object.

---

<a name="source-doc-tasks-mcp--create_label"></a>

##### `create_label`

| Parameter     | Type   | Required | Notes                               |
| ------------- | ------ | -------- | ----------------------------------- |
| `name`        | string | yes      |                                     |
| `color`       | string | no       | Hex color. Auto-assigned if omitted |
| `description` | string | no       |                                     |
| `teamId`      | string | no       | Omit for workspace-level label      |
| `groupId`     | string | no       | Parent label group                  |

**Returns:** Created `Label` object.

---

<a name="source-doc-tasks-mcp--update_label"></a>

##### `update_label`

| Parameter     | Type   | Required |
| ------------- | ------ | -------- |
| `id`          | string | yes      |
| `name`        | string | no       |
| `color`       | string | no       |
| `description` | string | no       |

**Returns:** Updated `Label` object.

---

<a name="source-doc-tasks-mcp--issue-relations"></a>

#### Issue Relations

<a name="source-doc-tasks-mcp--list_issue_relations"></a>

##### `list_issue_relations`

List all relations for an issue.

| Parameter | Type   | Required |
| --------- | ------ | -------- |
| `issueId` | string | yes      |

**Returns:** `{ relations: IssueRelation[] }` -- each with expanded `relatedIssue` summary (id, identifier, title, state).

---

<a name="source-doc-tasks-mcp--create_issue_relation"></a>

##### `create_issue_relation`

Create a relation between two issues.

| Parameter        | Type   | Required | Notes                                          |
| ---------------- | ------ | -------- | ---------------------------------------------- |
| `issueId`        | string | yes      | Source issue                                   |
| `relatedIssueId` | string | yes      | Target issue                                   |
| `type`           | string | yes      | `related`, `blocks`, `blocked_by`, `duplicate` |

**Returns:** Created `IssueRelation` object.

**Side effects:**

- `duplicate` auto-transitions the source issue to a cancelled state
- Creating `blocks` from A->B implicitly means B is `blocked_by` A (both
  directions visible when querying either issue)

---

<a name="source-doc-tasks-mcp--delete_issue_relation"></a>

##### `delete_issue_relation`

Remove a relation between two issues.

| Parameter | Type   | Required |
| --------- | ------ | -------- |
| `id`      | string | yes      |

**Returns:** `{ success: true }`

---

<a name="source-doc-tasks-mcp--comments"></a>

#### Comments

<a name="source-doc-tasks-mcp--list_comments"></a>

##### `list_comments`

List comments on an issue.

| Parameter | Type   | Required | Notes       |
| --------- | ------ | -------- | ----------- |
| `issueId` | string | yes      |             |
| `limit`   | number | no       | Default: 50 |

**Returns:** `{ comments: Comment[] }` -- threaded (top-level comments with nested `children`).

---

<a name="source-doc-tasks-mcp--create_comment"></a>

##### `create_comment`

Add a comment to an issue.

| Parameter  | Type   | Required | Notes                                 |
| ---------- | ------ | -------- | ------------------------------------- |
| `issueId`  | string | yes      |                                       |
| `body`     | string | yes      | Markdown                              |
| `parentId` | string | no       | Reply to an existing comment (thread) |

**Returns:** Created `Comment` object.

---

<a name="source-doc-tasks-mcp--update_comment"></a>

##### `update_comment`

Update a comment's body.

| Parameter | Type   | Required |
| --------- | ------ | -------- |
| `id`      | string | yes      |
| `body`    | string | yes      |

**Returns:** Updated `Comment` object.

---

<a name="source-doc-tasks-mcp--resolve_comment"></a>

##### `resolve_comment`

Mark a comment thread as resolved.

| Parameter | Type   | Required |
| --------- | ------ | -------- |
| `id`      | string | yes      |

**Returns:** Updated `Comment` with `resolvedAt` set.

---

<a name="source-doc-tasks-mcp--initiatives"></a>

#### Initiatives

<a name="source-doc-tasks-mcp--list_initiatives"></a>

##### `list_initiatives`

| Parameter | Type   | Required | Notes                            |
| --------- | ------ | -------- | -------------------------------- |
| `status`  | string | no       | `planned`, `active`, `completed` |
| `limit`   | number | no       | Default: 50                      |

**Returns:** `{ initiatives: Initiative[] }`

---

<a name="source-doc-tasks-mcp--get_initiative"></a>

##### `get_initiative`

| Parameter | Type   | Required |
| --------- | ------ | -------- |
| `query`   | string | yes      |

**Returns:** Single `Initiative` object with expanded `projects[]` (summaries with status and issue count).

---

<a name="source-doc-tasks-mcp--create_initiative"></a>

##### `create_initiative`

| Parameter     | Type     | Required |
| ------------- | -------- | -------- |
| `name`        | string   | yes      |
| `description` | string   | no       |
| `ownerId`     | string   | no       |
| `targetDate`  | string   | no       |
| `projectIds`  | string[] | no       |

**Returns:** Created `Initiative` object. Status defaults to `planned`.

---

<a name="source-doc-tasks-mcp--update_initiative"></a>

##### `update_initiative`

| Parameter     | Type     | Required |
| ------------- | -------- | -------- |
| `id`          | string   | yes      |
| `name`        | string   | no       |
| `description` | string   | no       |
| `status`      | string   | no       |
| `ownerId`     | string   | no       |
| `targetDate`  | string   | no       |
| `projectIds`  | string[] | no       |

**Returns:** Updated `Initiative` object.

---

<a name="source-doc-tasks-mcp--archive_initiative"></a>

##### `archive_initiative`

Soft-archive an initiative. Sets `archivedAt`. Does not delete.

| Parameter | Type   | Required |
| --------- | ------ | -------- |
| `id`      | string | yes      |

**Returns:** `{ success: true }`

---

<a name="source-doc-tasks-mcp--summary"></a>

#### Summary

| Entity        | list | get | create | update | delete/archive |
| ------------- | ---- | --- | ------ | ------ | -------------- |
| Issue         | x    | x   | x      | x      | archive        |
| WorkflowState | x    | x   | --     | --     | --             |
| Team          | x    | x   | --     | --     | --             |
| Project       | x    | x   | x      | x      | archive        |
| Milestone     | x    | x   | x      | x      | --             |
| Label         | x    | x   | x      | x      | --             |
| IssueRelation | x    | --  | x      | --     | x              |
| Comment       | x    | --  | x      | x      | resolve        |
| Initiative    | x    | x   | x      | x      | archive        |

**Total: 35 operations**

Workflow states and teams are admin-configured, not created through the MCP.
The MCP is primarily for agents to manage their work: create issues, update
status, coordinate via relations and comments, and understand project context.

---

<a name="source-doc-telemetry-workflow"></a>

## Telemetry Workflow

来源 `doc/TELEMETRY_WORKFLOW.md`

<a name="source-doc-telemetry-workflow--telemetry-workflow"></a>

### Telemetry Workflow

Paperclip first-party telemetry is schema-led for stable events and proposal-led for new product instrumentation.

Stable events must be present in `packages/shared/src/telemetry/generated/paperclip-telemetry.ts` before normal client code emits them. Proposed events may be added ahead of schema registration only with an `@ts-expect-error` proposal marker on the `client.track()` event-name argument.

<a name="source-doc-telemetry-workflow--proposed-events"></a>

#### Proposed Events

A proposed event is a normal `client.track()` call whose event name is not yet in `PaperclipEventName`. The runtime client swallows unregistered first-party event names before queueing, state initialization, or network flush, so proposed events do not leave the process until the generated telemetry schema adopts the event name.

Use this marker shape when possible:

```ts
import type { TelemetryClient } from "./client.js";

export function trackYourFeatureActionPerformed(
  client: TelemetryClient,
  dims: {
    action_source: "toolbar" | "menu" | (string & {});
    item_count: number;
  },
): void {
  client.track(
    // @ts-expect-error -- proposed-telemetry(https://github.com/paperclipai/paperclip/issues/123): measure feature action completion
    "your_feature.action_performed",
    dims,
  );
}
```

The multi-line shape is recommended because TypeScript places the unregistered-name error on the event-name line. When the schema later registers the event, that error disappears and TypeScript raises TS2578 for the now-unused directive, which tells the adopter to remove the marker in the same change that syncs the generated schema.

The suffix format is:

```text
-- proposed-telemetry(<issue>): <rationale>
```

`<issue>` should be a public `https://github.com/paperclipai/paperclip/issues/123` URL. The rationale should be a short product reason for collecting the event. Missing issue or rationale text is tolerated at the call site and flagged by `scripts/extract-proposed-events.mjs`; it is not an OSS CI failure.

These formatting conventions are documentation-only. Do not add repo-wide bans for `@ts-expect-error`, casts, or single-line calls as part of this workflow.

<a name="source-doc-telemetry-workflow--extracting-proposals"></a>

#### Extracting Proposals

Run the extractor from the repo root:

```sh
node scripts/extract-proposed-events.mjs --ref $(git rev-parse HEAD)
```

The extractor scans `packages/shared/src/telemetry/events.ts` for `@ts-expect-error` directives attached to `<identifier>.track()` event-name arguments inside telemetry wrapper functions, including function declarations and variable-assigned arrow/function expressions. It emits `proposed-telemetry-extractor.v2` JSON with event names, primitive dimension names/types from the wrapper `dims` parameter type, rationale fields and missing-field flags, plus repo-relative file/line/column provenance.

Extractor provenance is deliberately repo-relative. Absolute paths, `..` segments, Windows drive-letter paths, and backslash-separated paths are rejected so developer host paths cannot enter proposal inventory records.

<a name="source-doc-telemetry-workflow--adoption"></a>

#### Adoption

When a proposed event is approved and registered in the telemetry backend, sync the regenerated telemetry artifact into the OSS repo. The event name is then part of `PaperclipEventName`, so the proposal marker should fail with TS2578. Remove the marker and keep the wrapper payload aligned with the registered dimensions in the same change.

Old clients that do not yet have the synced schema continue to swallow the proposed event. Clients with the synced schema emit it through the normal stable telemetry path.

---

<a name="source-doc-chat-connector-development"></a>

## Chat connector development

来源 `doc/chat-connector-development.md`

<a name="source-doc-chat-connector-development--chat-connector-development"></a>

### Chat connector development

Setting up Slack chat against a local instance, and connector diagnostics.

<a name="source-doc-chat-connector-development--slack-chat-setup-in-a-test-drive"></a>

#### Slack chat setup in a test drive

Enable **Chat connectors** in Instance Settings, then open **Connectors → Slack →
Chat with an agent**. Before creating an app, configure a public HTTPS board URL
and webhook ingress that Slack can reach. The setup page shows this prerequisite;
a loopback test drive can exercise the UI before HTTPS is configured.

New Slack connections use five steps: choose an agent, enter an app configuration
token, install the app, verify Slack delivery, and try a conversation. Agent
selection generates readable defaults for the Slack app name, bot display name,
and slash command; edit them under **Advanced** if needed. **Get your App
configuration token** opens Slack app settings. Enter the temporary token directly
into Paperclip, then select **Create Slack app**. Paperclip creates the app,
vaults its credentials, and attempts avatar upload before discarding the token.
App details lock after creation dispatch, including an uncertain result.

**Install in Slack** obtains the bot token through OAuth, links the installing
Slack account to the Paperclip account that started installation, and sends one
welcome DM. Approve with your own Slack account. After Slack verifies the Events
Request URL, use **Open your Slack DM**, send the suggested message, and continue
in the thread. **Done** finishes setup; the conversation test is optional.
See [Automatic Slack app setup](connections/CATALOG-N-Z.md#source-doc-connections-slack-automatic-setup) for
HTTPS configuration and recovery.

**Create manually** and **Use an existing app** are under **Advanced** on the
token step. These paths retain manual credential entry and a separate personal
account-linking step. Send `/<your-command> connect` to discover your identity
without starting work, then confirm **This is my Slack account** in the wizard
or use the private confirmation link. The link expires after 15 minutes and
requires company membership. Future messages use the linked user's current
permissions. Additional or different accounts can be linked later in **Access**.

New Slack connections disable **Allow unlinked people** by default. The Access
page includes the shareable connect command and instructions for other users.
Other Slack users join through the same connect command after setup. A signed-in
nonmember can **Request access** from the confirmation page. This creates a
pending human join request in the company's existing admin approval queue; it
does not grant membership or link the identity. After approval, confirm the
identity, or send the connect command again if the link has expired. Successful
confirmation also queues a private Slack acknowledgement.

Slack identity invitation pages retain the cloud authentication and bootstrap
checks. Signed-in nonmembers may open a valid private invitation to request
membership, but confirmation still requires membership in the invitation's
company. Preview, access-request, and confirmation APIs also enforce the chat
connector rollout flag on the server; invitees cannot read board experimental
settings before they join. Expired or consumed tokens grant no access.

The manual path suggests `@<your-bot> you there?`, then continuing in the agent's
thread. Select the bot from Slack's @mention suggestions so the message includes
a real mention. **Done** finishes setup once webhook verification and required
account linking are complete, whether or not a test message was sent. The
separate strict connection-test API retains its conversation and delivery checks.

New Slack conversations receive default communication guidance that requires a
clickable link to each task the agent creates. Agents use the public task URL
from Paperclip tools or task context and report when a link is unavailable.
Existing conversations keep their original communication guidance snapshot.

Slack catalog discovery uses `resolveSlackTaskAuthorization` to recheck the live
run, task, agent, linked user, endpoint, and current bot credential. Discovery
does not consume a compatibility revision, so it avoids hashing company policy
and profile rows. Callers that need a revision continue to use
`resolveSlackTaskAuthority`; connector skill snapshots and governed operations
retain their existing fingerprint. Both paths share the same authorization
implementation and perform fresh checks on every call. The real PostgreSQL
controls are in `server/src/__tests__/slack-tool-preparation.test.ts`.

<a name="source-doc-chat-connector-development--github-updates-during-an-active-review"></a>

#### GitHub updates during an active review

Accepted GitHub messages and automatic PR updates try same-turn steering by
default after normal wake admission. The active native run must belong to the
same task, agent, conversation, responsible person, and source trust level.
Messages with attachments, omitted attachments, or a fresh-session requirement keep a separate turn.
The message carries the admitted GitHub review instructions.

The durable wake stays pending until the runner acknowledges steering. An
acknowledged message joins the active run's input and requester lineage, and
its wake becomes coalesced. Automatic review records for the new head point to
that run. A rejected or unavailable steer retains ordinary queued delivery.
Late acknowledgements and retries use the native acknowledgement receipt to
avoid sending the same update twice. Other chat providers keep their existing
delivery behavior.

Each native GitHub receipt stays separate until steering acknowledges its exact input.
This prevents ordinary wake coalescing from merging a newer input into an
uncertain delivery. Steering dispatch does not hold task or conversation locks while it waits for
the provider. A saved receipt records the run, identity reservation, and exact
comment revision before dispatch. Deferred delivery recovers an acknowledgement
after a restart, including when it replays a batch on a closed task. Recovery
does not consume an edit that the provider did not receive or replace a newer
requester lineage. An uncertain reservation stays pending while its source run
can still acknowledge it; recovery rejects it when that run stops without an
acknowledgement.
Retries preserve the original steering revision. An edit that was not sent
keeps ordinary delivery. Overlapping inputs also keep their admitted wakes
while another steering acknowledgement is pending. After the active review
ends, unacknowledged inputs retain ordinary delivery. Legacy runs keep their
existing conversation batching when no native steering receipt is outstanding.
Admission rechecks that condition under the task and run locks.

<a name="source-doc-chat-connector-development--chat-activity-pagination-and-callback-diagnostics"></a>

#### Chat activity pagination and callback diagnostics

The connection Activity tab loads 25 records per page. `GET /api/chat-endpoints/:id/activity?limit=25`
returns `{ items, nextCursor }`; pass `cursor` to read older records. The limit must be 1–100.
A timestamp and ID cursor preserves records with equal timestamps and avoids shifts from new arrivals.
The first page refreshes automatically; older pages do not poll. Mutable action status can move an
entry forward in time, so this is a live ledger, not a historical snapshot. Requests without pagination
parameters retain the recent-100 array response for existing clients.

Slack callback diagnostics tolerate HTTP between a TLS proxy and Paperclip when the public host,
port, and path still match. A changed authority or path remains stale. This comparison only affects
health display; it does not trust forwarded headers or alter Slack signature verification.

<a name="source-doc-chat-connector-development--slack-provisioning-paths"></a>

#### Slack provisioning paths

Self-hosted development continues to use independent Slack app setup. Managed
Slack installation is a disabled-by-default Cloud feature that also requires the
companion broker profile and Slack approval. Do not add manager client credentials
to a local `.env` or an open-source deployment. See
[Slack setup and Cloud qualification](connections/CATALOG-N-Z.md#source-doc-connections-slack-setup) for the gates,
recovery behavior, and production-component stories.

---

<a name="source-doc-connection-intents"></a>

## Connection intents

来源 `doc/connection-intents.md`

<a name="source-doc-connection-intents--connection-intents"></a>

### Connection intents

Connection intents let an agent ask the responsible user for a known service connection without leaving the task thread. The user can reuse an eligible connection or run the normal provider setup in a dialog. A successful resolution grants and installs the connection for the requesting agent, then wakes the task assignee in a fresh run.

<a name="source-doc-connection-intents--shared-setup-flow"></a>

#### Shared setup flow

`ui/src/features/connections/ConnectionSetupFlow.tsx` is the only connection setup implementation. It owns provider selection, method and identity choices, provider fields, validation, OAuth, access, catalog setup, installs, retry states, and completion. It has two presentation hosts:

- `ui/src/pages/apps/AppsConnect.tsx` supplies full-page routing and breadcrumbs.
- `ui/src/features/connections/ConnectionIntentInteractionBody.tsx` supplies the task dialog, intent resolution, query invalidation, and focus return.

Provider-specific setup must stay in the shared feature and `AppDefinition` metadata. Do not add provider forms or connection mutations to either host.

When a task connection needs Paperclip Cloud enrollment, the shared dialog opens enrollment in a separate window. The task keeps its access selection and interaction ID. A new-tab link is available if the window does not open. The dialog reads server enrollment status and refreshes the provider catalog after approval; enrollment alone does not mark the app connected. OAuth retains the interaction ID even if setup resumes in the page host, so the verified callback can resolve the task card and queue its continuation.

<a name="source-doc-connection-intents--agent-tools"></a>

#### Agent tools

Every active heartbeat with a responsible user receives two run-bound tools:

- `connections_search({ query })` searches catalog names and descriptions, plus authorized configured MCP connections and indexed tool descriptions and returns `ready`, `needs_user_action`, `available`, or `unavailable` from the requesting agent's perspective.
- `connection_request({ service })` returns immediately when the service is already usable. Otherwise it creates or reuses a `connection_intent` and instructs the agent to finish independent work, then yield pending continuation.

The native Paperclip Runner advertises both tools through its server-owned tool authority even with an empty MCP assignment. It captures the current responsible identity at each call. Legacy Claude and Codex receive the tools through a managed MCP server. Local/process adapters receive `PAPERCLIP_RUNTIME_TOOLS_*` environment variables and CLI guidance. Cloud, HTTP, gateway, and external adapters receive the typed runtime descriptor in their invocation context; compatible adapters may also project it into their remote environment.

Legacy delivery uses the same intent service, setup card, and fresh-session resolution wake. Environment and descriptor delivery require the receiving harness to consume them; they do not establish support in every third-party runtime. The default legacy prompt includes the canonical discovery guidance. A custom `promptTemplate` replaces that default and should retain the connection guidance if proactive discovery is desired.

The equivalent CLI helpers are:

```sh
paperclipai connections search notion
paperclipai connections request notion
```

The manually configured Paperclip MCP server also advertises `connections_search` and `connection_request`. Both helper surfaces require the narrow runtime token and fail outside an active heartbeat.

<a name="source-doc-connection-intents--security-and-lifecycle"></a>

#### Security and lifecycle

- Company, agent, run, task, and responsible user come only from the signed legacy runtime token or the native server-owned binding and stored execution identity.
- Tokens are scoped to connection intents, expire after one hour, and are rejected when the heartbeat is no longer running.
- The thread payload contains service identity, requesting-agent identity, a safe phase, and an optional human-selected audience bound to an OAuth draft. It never contains credentials or authorization URLs.
- OAuth state is linked to the interaction. The same-origin callback finalizes the existing connection pipeline, posts only interaction ID/outcome to its opener, and redirects back to the task if there is no opener.
- Personal OAuth defaults to the addressed user and creates an explicit delegation to the requesting agent. Reuse and installs are additive.
- New tool setup uses the same all-agents default and audience controls in Apps and task dialogs. Broadening the audience requires current connection-management authority. AI authentication and inbox setup remain agent-scoped.
- The intent resolves only after the connection, grant/delegation, profile access, and install succeed. Failures remain pending with `needs_retry`.
- Closing or reassigning the task expires pending intents and deletes linked OAuth state. Ordinary comments and later runs preserve the pending card. Requests reuse the same task, requester, addressed user and service; a different addressed user supersedes an older request for that service.
- Success and explicit decline atomically persist a continuation delivery with resolution. A leased startup/periodic worker dispatches through heartbeat with a unique `connection-intent:<interaction>:<outcome>` wake key. It checks assignment, status, membership and current executable access, retries paused/suppressed delivery, and recovers a crash after enqueue without creating a second wake. The continuation forces a fresh provider session; heartbeat queues it behind active execution.

Legacy `request_confirmation.payload.connectionAuthorization` interactions remain readable and resolvable. New agent requests use `connection_intent` exclusively.

<a name="source-doc-connection-intents--model-evaluations"></a>

#### Model evaluations

The companion `paperclip-evals` repository owns the connection cases in
`evals/runner-api-tools/connection-cases.json`. They use the existing real-server
API-tool eval controller and `scripts/runner-api-eval-worker.ts`, with this
checkout's production tool definitions, connection guidance, and authority.
Natural prompts measure discovery and request selection; explicit contract probes
measure deduplication, readiness, and denied targets. The fixture helper supplies
isolated company records and retains initial and final connection interaction
state. Scoring requires observed calls/results and persisted state, not an
assistant's claim of having connected.

These tool evals do not perform live provider OAuth or establish browser quality.
The native and legacy connection browser suites separately cover setup and
continuation, while the live-provider journey report records actual authorization
and data-read coverage.


<a name="source-doc-connection-intents--custom-targets-readiness-and-recovery"></a>

#### Custom targets, readiness and recovery

Catalog slugs remain stable. Search also returns `connection:<uuid>` for configured custom connections whose active identity grants authorize the responsible person, their company, or the requesting agent. Identifiers are never interpreted as URLs. Configured metadata and tool descriptions, including catalog-provider descriptions, are read only after the company and identity audience checks. Setup choices expose only display and selection metadata; they never include connection configuration, transport settings, or credential fields. Discovery reads the stored index without refreshing providers. Search is ranked with exact provider matches first and capped at 20 results.

Each search batches the company-scoped grant and catalog reads used for discovery. It loads indexed descriptions only for connections with an active grant in the caller's audience. Searches that match more connections can still make more readiness and management checks to determine what the agent can use or configure.

`ready` requires an installed, enabled, healthy executable connection, permitted catalog tools, and a usable runtime identity. An installed connection with denied actions is administrative denial rather than a request to reauthenticate. Runtime calls continue enforcing access after a historical card resolves. If access is ready but the native provider's pinned tool snapshot is older, `connection_request` queues a fresh session without another authorization card.

OAuth drafts awaiting their first sign-in do not participate in identity selection, even when setup has already saved their grants and agent installations. They cannot shadow a working account or create a duplicate-identity conflict. Previously connected accounts awaiting reauthorization retain their identity precedence, and conflicting established identities still fail closed.

New tool setup uses the normal Apps identity and audience choices, including access for all agents. Before OAuth navigation, the addressed human saves the selected audience bound to the draft connection. This save grants no access. The callback prepares the catalog, and intent completion rechecks task ownership, membership and sharing authority before applying the audience and resolving the request atomically. Older clients without a saved audience retain requester-only completion. Reusing an existing account keeps access additive. Callback messages do not establish authorization: the card reloads the durable server result. A blocked popup offers a new-tab fallback; closing or declining provider sign-in keeps the request retryable. Only the card's **Not now** action declines the request. Decline continuations are told to pursue alternatives and cannot immediately request the same service again.

Saving a tool connection's agent audience updates its permission profile and installations in the same transaction. This includes GitHub credential admission and newly hired agents. Explicitly narrowing or clearing the audience removes the corresponding installations. An access request without exact tool names can review an indexed catalog of up to 500 tools; explicit model-selected tool lists remain limited to 20. Existing action blocks still apply, and write tools granted by an access card require approval.

New task setup must include the requesting agent, even when the human chooses a broader audience. The form and authorization phase save reject an omitted requester before provider sign-in. Save & exit persists the audience on the interaction without granting access; an incomplete draft can still have no agents selected. Resuming OAuth with hidden audience controls retains the saved audience rather than submitting form defaults; gateway draft setup restores the saved selection into its visible controls.

Agent installation changes made by finishing setup use the same agent-edit checks as direct installation changes. Explicit task audiences are checked when saved and again at OAuth completion. Additive completion retains existing installations, including agents using a separate narrow profile; retaining an installation does not add those agents to the app's broader permission profile.

<a name="source-doc-connection-intents--verification"></a>

#### Verification

Service and native-authority tests cover discovery, current identity, company boundaries, cross-run deduplication, additive grants and installs, permission denial, resolution atomicity, restart delivery and stale assignment. `tests/e2e/in-feed-native/playwright.config.ts` starts source `test-drive` instances with fresh data directories and a deterministic fake Codex provider plus MCP server. It exercises the real native runner and gateway; it is fixture proof, not live Notion or GitHub proof. Run with `pnpm exec playwright test -c tests/e2e/in-feed-native/playwright.config.ts`.

Offline Storybook examples live in `ui/storybook/stories/connection-setup/in-feed-connections.stories.tsx`. Build with `pnpm --filter @paperclipai/ui build-storybook`, then run `pnpm exec playwright test -c tests/storybook-visual/in-feed-connections.config.ts`. The suite checks every independently addressable story in both themes, catches play-function failures, and saves screenshots. Live provider acceptance additionally requires a model credential and a test workspace/account; do not describe fixture results or local-trusted testing as authenticated/cloud acceptance.

---

<a name="source-doc-connection-review-counts"></a>

## Connection review counts

来源 `doc/connection-review-counts.md`

<a name="source-doc-connection-review-counts--connection-review-counts"></a>

### Connection review counts

The contextual App sidebar uses `GET /api/tool-connections/:connectionId/review-counts`
for its Review badge. The response contains `pendingActionRequestCount` and
`quarantinedCatalogEntryCount`. The badge adds the pending count and one when the
quarantine count is positive. Both sidebar variants keep the 30 second cadence.
The key is a child of the existing company attention prefix so current mutations
and events still invalidate it.

The route uses existing connection read admission. It resolves UUIDs and UIDs,
checks company and current actor/responsible-user authority, and enforces personal
account restrictions before reading counts. An authorized archived connection
returns zero counts, as its absent legacy attention item did. Missing and hidden
connections retain normal admission errors. This read adds no execution authority.

The catalog owner reads two independent scalar aggregates in one SQL statement.
Pending counts join requests to invocations by invocation ID and constrain both
company IDs. SQL NULL signed arguments are excluded; empty signed text counts.
Multiple requests for one invocation count separately. No profile, rule or active
catalog projection runs for this read. The company-wide attention API is unchanged.

<a name="source-doc-connection-review-counts--local-performance-proof-2026-11-02"></a>

#### Local performance proof (2026-11-02)

Baseline: `3f8ebfff8aa9febd0733c6f65b07485dcadfd0e2` on current master, including
both prior evaluator fixes (#18673 and #18681). Treatment is the count reader in
this change. Node v24.22.2, macOS, disposable real embedded PostgreSQL, one database
connection, no cross-request cache. The comparison calls the actual legacy
attention service and selects one connection's two counts, then calls the new
reader. All normalized results equal `{pendingActionRequestCount: 2,
quarantinedCatalogEntryCount: 3}`.

Fixture: 200 profiles, 76,000 rules, 1,900 active tools, 695 removed references,
12 agents, one sibling connection, six quarantine entries, signed/unsigned/resolved
requests and 2,000 unrelated historical invocations. Reproduction:

```sh
cd server
node --expose-gc --import ./node_modules/tsx/dist/loader.mjs scripts/benchmark-connection-review-counts.ts
```

After two warmup pairs, seven alternating measured pairs in a coordinated quiet
window produced:

| Service measurement | Legacy attention → selected counts | Scoped counts |
| --- | --- | --- |
| Queries | 7 | 1 |
| Returned application rows | 80,115 | 1 |
| Process CPU median (range), ms | 213.891 (209.329–228.552) | 1.680 (0.515–6.137) |
| Wall median (range), ms | 156.867 (151.739–162.289) | 1.248 (1.115–1.386) |

Separate work-volume instrumentation serialized database result values to JSON:
32,978,153 versus 66 bytes. This measures decoded application values, not network
bytes or HTTP response size. The legacy HTTP response never contains the rule
arrays. Work-volume serialization is disabled during every timed sample.

These are local source-service measurements, not deployed latency or capacity
claims. They exclude HTTP admission, network transport and serialization. They do
not measure PostgreSQL CPU. Scoped SQL still scans relevant pending/catalog data
using existing indexes; no migration or new cache was needed.

<a name="source-doc-connection-review-counts--correctness-and-preserved-failures"></a>

#### Correctness and preserved failures

PostgreSQL differential tests cover sibling/company boundaries, multiple requests,
NULL and empty signed text, unsigned/resolved requests, null invocation connections,
cross-company historical references, unhealthy-only connections, archive/restore,
and changed rows between reads. Assembled HTTP tests use actual human sessions
and agent JWT authentication with explicit permissions. They exercise UID lookup,
missing/foreign resources, personal grant revocation and membership revocation.
Both sidebar variants have badge, disabled-before-identity and prefix invalidation
component tests.

The first SQL attempt embedded column references directly into scalar raw SQL.
Real PostgreSQL rejected the resulting ambiguous unqualified columns. Typed
Drizzle subqueries fixed that failure; the passing differential test exercises the
corrected query. An initial benchmark serialized result values inside its timed
instrumentation and inflated CPU. That run was discarded; the results above come
from a fresh alternating run with byte accounting outside timing. Initial HTTP
fixtures lacked agent membership/management grants and correctly received 403;
the accepted fixture supplies both and retains revocation denial checks.

The built static UI was also exercised in Chromium against an owned local-trusted
server and disposable PostgreSQL. The connection Permissions page showed Review 3,
issued the scoped count request, and made no company attention request. After
resolving requests and clearing quarantines, reload removed the badge. An archived
connection returned zero counts. This browser path uses board authority; separate
authenticated HTTP fixtures prove delegated agent authority. The first ad hoc
browser launcher omitted required decision-service options and failed at startup;
adding the standard no-op wake callback allowed the same journey to pass. No
product behavior was changed to recover that harness setup failure.

Required local recursive typecheck and full build passed. The first sandboxed
typecheck could not open the tsx IPC socket; the escalated rerun passed. Greptile
identified an invalid resolved-request fixture label (`denied`); it was corrected
to the declared `rejected` status. This preserves the non-pending exclusion that
the differential test verifies.

The first final-head CI run flagged the new explicit resource company assertion
because the route lacked a local `hasCompanyAccess` existence gate. Management
admission already rejects foreign resources with 404, but the route now also
follows the repository's two-step gate pattern. The static existence-oracle guard
and actual authenticated HTTP negative cases verify that pattern together.

---

<a name="source-doc-integration-api-notes"></a>

## Integration API notes

来源 `doc/integration-api-notes.md`

<a name="source-doc-integration-api-notes--integration-api-notes"></a>

### Integration API notes

Small API contracts that integrations and agents rely on.

<a name="source-doc-integration-api-notes--task-document-bodies"></a>

#### Task document bodies

The native `write_document` tool preserves the supplied Markdown body, including
leading whitespace, hard-break spaces, line endings, and final newlines. It still
requires a nonblank body and normalizes key/title fields. `write_task_document`
and REST document PUT also retain surrounding whitespace. Those REST-backed
paths keep their existing escaped-line-break normalization: a body with no real
line breaks can have literal `\n` sequences converted to newlines.

<a name="source-doc-integration-api-notes--starting-a-prepared-task"></a>

#### Starting a prepared task

An integration can create a task in `backlog`, save its initial documents, and
then promote it with `PATCH /api/issues/{id}`. Send exactly
`{ "status": "todo", "expectedStatusVersion": N }`, using the `statusVersion`
from the task whose initialization the integration owns. Capture that version
on a server that already advertises this guard, before preparing the task.
Older servers did not track every assignment path; reconcile older initialization
intents instead of promoting them automatically after an upgrade. The server checks the
version and backlog state under the task row lock. A status or assignment change
returns `409` with `details.code: "issue_status_version_changed"`; mixed mutation
fields return `422`. The guard is optional and applies only to this promotion.
It does not provide a general conditional lifecycle or execution-control API.
Assignment changes advance the revision at the database boundary, including
release, administrative release, and direct service writes. A no-op assignment
keeps the revision. Migration 0358 adds this trigger without rewriting tasks.

Persist the original version with the integration's initialization intent so a
later retry cannot override a person's intervening decision. A caller still needs
the ordinary company, task, assignment and run permissions. Do not retry an
uncertain write until the saved task and initialization state are reconciled.

<a name="source-doc-integration-api-notes--agent-invite-onboarding-endpoints"></a>

#### Agent Invite Onboarding Endpoints

Agent-oriented invite onboarding now exposes machine-readable API docs:

The board UI generates agent onboarding prompts from the add-agent modal (`+` in the agent sidebar), so agent onboarding sits with the rest of agent creation rather than company member invite settings.

- `GET /api/invites/:token` returns invite summary plus onboarding and skills index links.
- `GET /api/invites/:token/onboarding` returns onboarding manifest details (registration endpoint, claim endpoint template, skill install hints).
- `GET /api/invites/:token/onboarding.txt` returns a plain-text onboarding doc intended for both human operators and agents (llm.txt-style handoff), including optional inviter message and suggested network host candidates.
- `GET /api/skills/index` lists available skill documents.
- `GET /api/skills/paperclip` returns the Paperclip heartbeat skill markdown.

Hermes gateway agents use this same generic agent invite flow with
`adapterType=hermes_gateway` and `agentDefaultsPayload.apiBaseUrl` /
`agentDefaultsPayload.apiKey`. See
[HERMES_GATEWAY_ONBOARDING.md](PROVIDER-REFERENCE.md#source-doc-hermes-gateway-onboarding) for the full
operator path, including Hermes credentials, invite approval, key claim, and
fresh-state Docker smoke setup.

---

<a name="source-doc-mcp-discovery-performance"></a>

## MCP discovery resource bounds

来源 `doc/mcp-discovery-performance.md`

<a name="source-doc-mcp-discovery-performance--mcp-discovery-resource-bounds"></a>

### MCP discovery resource bounds

Tool discovery shares policy inputs for one listing and projects context IDs in SQL.
It does not load task descriptions or run results to decide access. The cache ends
with the listing. Tool execution reads current policy and current rate counters.

The control-plane process admits two whole listings at a time and queues at most
32 more. Excess requests receive HTTP 503 with `tool_discovery_busy`. Disconnected
listing requests leave the queue or stop scheduling new decisions. Already-started
reads drain before the admission slot is released. This applies only to read-only
discovery; a disconnected tool invocation is not automatically cancelled.

Discovery audit rows retain the visible tool count and a SHA-256 digest of sorted
names. They do not retain the full name list. Named gateway tokens expire normally;
startup and scheduler sweeps delete at most 500 expired tokens per pass using the
expiry index. Tokens with no expiry and unexpired tokens remain available. The
separate access and activity audit records remain available.
Audit inserts resolve the token reference atomically and lock a surviving token
row for that statement. If cleanup already removed it, the reference is null and
the original token ID remains in audit details. An admitted request can complete;
later requests still fail authentication after expiry.

The stateless gateway and runtime-tools MCP endpoints return HTTP 405 with
`Allow: POST` for GET instead of returning JSON as if it were an SSE stream.
The runtime-tools endpoint still validates its caller before that response.
See the [MCP transport contract](https://modelcontextprotocol.io/specification/2025-03-26/basic/transports).

<a name="source-doc-mcp-discovery-performance--new-tool-review-projection"></a>

#### New-tool review projection

Pending-tool review builds covered application and connection sets from each
profile's include rules. An included catalog entry covers its connection and its
non-null application only while that entry exists in the supplied catalog.
Explicit application selectors retain null application matching. A second index
records all exact selectors, including exclusions, so already reviewed tools do
not appear as new. The catalog filter retains its order, status check, strict
review watermark, and returned metadata.

The indexes live only for one projection. Profile listings, new-tool review, and
app attention still read current company-scoped database state on each request.
This replaces nested catalog-by-rule scans with linear indexing and filtering.
It changes neither database query counts nor response contracts.

The PostgreSQL reproduction uses 200 selected profiles, 1,900 active tools, and
76,000 rules. Profiles alternate between 65 and 695 rules. Half reference 695
removed catalog entries, while half select current tools. This exercises both
scope checks and explicit-review checks. It compares complete ordered results
from the real profile listing and app-attention services before timing them.

Save baseline `profiles/projection.ts`, `profiles/service.ts`, and
`catalog/attention.ts` beside their current versions as `.baseline-projection.ts`,
`.baseline-service.ts`, and `.baseline-attention.ts`. Change the two baseline
consumers' projection imports to `.baseline-projection.js` with the same relative
path. Then run from `server/`:

```sh
node --expose-gc --import tsx scripts/benchmark-profile-review-projection.ts --baseline-profiles "$PWD/src/services/tool-access/profiles/.baseline-service.ts" --baseline-attention "$PWD/src/services/tool-access/catalog/.baseline-attention.ts"
```

Remove the three baseline files after the comparison. The probe alternates five
samples per implementation and reports process CPU, elapsed time, actual query
count, and returned rows. No provider calls or hosted traffic are generated.

<a name="source-doc-mcp-discovery-performance--reproduce-the-measurements"></a>

#### Reproduce the measurements

Build workspace dependencies, then run from `server/`:

```sh
node --expose-gc --max-old-space-size=4096 --import tsx scripts/benchmark-tool-gateway-listing.ts --tools 50,300,900 --parallel 1,16 --repeat 3
node --expose-gc --max-old-space-size=4096 --import tsx scripts/benchmark-tool-gateway-listing.ts --tools 900 --connections 4 --parallel 16 --repeat 3
```

The harness uses a throwaway embedded PostgreSQL database. It makes no model or
provider calls. Each fixture has a 400 KB run snapshot, 140 KB result, approximately
5 KB input schemas, 15 KB connection configurations, one selector per catalog tool,
and 373 policies. Use `--implementation /absolute/path/to/tool-gateway.ts` to replay
an earlier implementation, with its corresponding policy-service import.

<a name="source-doc-mcp-discovery-performance--verification-on-2026-10-01"></a>

#### Verification on 2026-10-01

Node 26.4.0 on macOS; forced GC before each measurement; heap/RSS sampled every
2 ms. Baseline: `f2e0f196308629ef05c7f65782243e1713b208f0`.
[Raw measurements](benchmarks/2026-10-01-mcp-discovery.json) retain every sample.

| Scenario | Queries | Peak extra heap | Elapsed time |
| --- | ---: | ---: | ---: |
| Baseline, 900 tools, one listing | 11,489 | 1,680–1,698 MiB | 3.54–3.63 s |
| Fixed, 900 tools, one listing | 36 | 37–37 MiB | 0.24–0.24 s |
| Fixed, 900 tools, 16 listings | 576 total | 169–187 MiB | 3.63–3.65 s |
| Fixed, 900 tools, four connections, 16 listings | 624 total | 146–174 MiB | 3.69–3.72 s |

Before the listing optimization, the 50-versus-500-tool regression test failed
with 722 versus 6,422 statements. The connection-row duplication test also failed.
The follow-up regressions failed for full run-row discovery reads, abandoned
requests, full name-list audit records, and expired named tokens. They pass with
the fixes. HTTP coverage exercises initialize, GET/SSE rejection, 16 concurrent
500-tool listings, an allowed remote call, policy revocation after discovery, and
the denied subsequent call. The remote provider response is deterministic.

The eight runnable MCP browser stories pass against a throwaway production UI
and server, including governed execution and approval journeys.

These are fixture measurements, not a replay of the incident database. RSS
includes module/runtime overhead and can stay high after V8 frees objects. Query
counts depend on connection/profile sets; uncached rate-limit checks add queries.
Catalog payload memory and policy-matching CPU still grow with the catalog.
The measurements do not establish a safe production heap limit or the share of
active installations affected. Verify restart bursts and sustained traffic on the
actual deployment before reducing its temporary heap allowance.

<a name="source-doc-mcp-discovery-performance--profile-selector-matching"></a>

#### Profile selector matching

Effective profile resolution and profile summaries index each profile's include
and exclude selectors once per decision. Catalog rows then use exact set
membership checks for application, connection, catalog entry, tool name, and
risk level. Exclusions still take precedence within a profile; effective profiles
still contribute the union of their allowed tools. Null application selectors
retain their exact-match behavior.

These indexes live only for the current computation. Each resolver call still
reads current company-scoped bindings, profiles, and rules. Query counts and
returned database rows are unchanged. This reduces JavaScript matching work when
a profile selects many individual tools; it does not cache authorization or
remove the runtime assignment digest check.

For a real PostgreSQL comparison, save `projection.ts` and `resolution.ts` from
the baseline commit beside their current versions as `.baseline-projection.ts`
and `.baseline-resolution.ts`. Change only the baseline resolver's projection
import to `./.baseline-projection.js`. Then run from `server/`:

```sh
node --import tsx scripts/benchmark-tool-profile-matching.ts --baseline "$PWD/src/services/tool-access/profiles/.baseline-resolution.ts"
```

Remove the two baseline files afterward. The probe uses 1,890 catalog tools,
1,575 individual include/exclude rules, one effective profile, and 12 agents. It
checks full assignment-result equality, warms both versions, and alternates
seven samples of ten resolutions. It reports actual query and returned-row
counts, process CPU, and elapsed time. The installation dependency returns an
empty list for this fixture, which has no installed connections. It does not
measure provider work, whole-run latency, or hosted performance.

<a name="source-doc-mcp-discovery-performance--policy-selector-matching"></a>

#### Policy selector matching

A listing decides access once per tool and shares one decision cache. The cache
holds the company's enabled policies compiled once: selectors are parsed once,
and policies are indexed by catalog entry, then by tool name for policies
without a catalog entry selector. Each decision checks only the policies in the
matching buckets plus the policies that select neither key, in the original
priority and creation order. Conditions are parsed once per policy. Decisions
without a cache, including those that consume a rate limit, compile the policies
they read in the same way. Decisions are unchanged.

To compare against a baseline commit on real PostgreSQL, run from `server/`:

```sh
pnpm exec tsx scripts/benchmark-tool-policy-matching.ts --baseline-ref origin/master --tools 800 --rounds 9
```

The probe uses 800 catalog tools and 365 enabled policies shaped like the
staging company that showed this cost (342 select a catalog entry, 18 a catalog
entry and connection, 3 several other keys, 17 carry conditions). It checks that
both versions return the same decisions, then alternates one listing per version
per round and reports elapsed time, process CPU, the longest event-loop block,
and selector work per listing.


<a name="source-doc-mcp-discovery-performance--local-profile-comparison-on-2026-11-02"></a>

#### Local profile comparison on 2026-11-02

The profile and app-attention paths were re-profiled together after
[#18681](https://github.com/paperclipai/paperclip/pull/18681) and
[#18673](https://github.com/paperclipai/paperclip/pull/18673). Both fixes replace
nested selector scans with indexes that live for one computation.

The comparison used Node 24.22.2 on macOS arm64. Service modules were compiled
as ES modules for Node 24 before measurement. No TypeScript loader ran during
measurement. All variants used the same database, fixture, and database client.
Only the service and projection implementation changed between variants.
The fixture had 200 profiles, 1,900 active tools, 695 removed tools, 76,000
rules, and 12 agents. Complete ordered responses matched before timing.

Baseline: `1f8f2e195f4897cd1c237bdc068de95780ab0c3c`. The pending-review fix was
`fd59c0183ce64c44696f79604516f4d51ca5662b`. The summary fix was
`e20165b6eb871c29e504a3837e8fe92a17ef969f`; its later benchmark helper change
does not change production code. Five unprofiled samples alternated order,
with forced GC before each operation. Values below are medians.
[All samples](benchmarks/2026-11-02-profile-projection.json) retain each measurement
and the pending-review-only treatment.

| Service | Baseline CPU | Combined CPU | Baseline elapsed | Combined elapsed |
| --- | ---: | ---: | ---: | ---: |
| `listProfiles` | 3,164 ms | 385 ms | 3,045 ms | 215 ms |
| `listAppsNeedingAttention` | 2,466 ms | 221 ms | 2,378 ms | 159 ms |

Each version made seven queries per service. Profile listing returned 78,114
database rows; app attention returned 78,101. These counts did not change.
The gains came from less JavaScript work after the reads.

Separate Inspector CPU captures used a 1 ms sampling interval. The baseline
showed `profileCoversCatalogScope` and `summarizeProfile` as major CPU costs.
Their repeated scans were absent from the combined capture. Residual work
included pending projection, row conversion, and garbage collection.
Profile capture time was excluded from the timing samples above.

The committed harness is in `server/scripts/profile-tool-projection/`.
Use Node 24.22.2, install workspace dependencies, and run these commands from
the repository root in a disposable worktree. The compile step writes local
`dist/` output. It is not the full application build. The Git history must
contain the baseline and pending-fix commits named above.

```sh
git fetch https://github.com/paperclipai/paperclip.git refs/pull/18681/head
pnpm install --frozen-lockfile
node server/scripts/profile-tool-projection/compile.mjs
node --expose-gc --import ./server/scripts/profile-tool-projection/register.mjs server/scripts/profile-tool-projection/benchmark.mjs --output-dir /tmp/paperclip-tool-projection --repeat 5
node --expose-gc --import ./server/scripts/profile-tool-projection/register.mjs server/scripts/profile-tool-projection/responsiveness.mjs --output-dir /tmp/paperclip-tool-projection
```

The compile step writes the baseline and pending-only owner modules beside
the current compiled modules. A build manifest records the current Git HEAD
and the SHA-256 hashes of the four current owner source files. The benchmark
records this manifest, validates complete output equality, then measures
`profiles` and `attention` separately for `baseline`, `pending`, and `combined`.
It writes `measurements.json` and six separate `.cpuprofile` files to the
output directory. The HTTP probe writes `responsiveness.json` there. Keep
CPU profiles private because they contain local source paths. Rebuild and
rerun if the owner files change. Serialize these commands with other heavy
builds and benchmarks on the same host.

A separate process also sent simple HTTP requests every 20 ms while each
real service operation ran. The local liveness handler shared the service's
Node event loop. There was at most one outstanding probe request. Across
three alternating trials, the median largest probe delay fell from 3,008 ms
to 78 ms during profile listing, and from 2,103 ms to 64 ms during app
attention. All 48 probe requests completed without error.

These are synthetic service measurements on a shared developer machine.
They are not a full application build, a browser test, or hosted acceptance.
The liveness handler is a minimal test handler, not the application's health
route. Workload, JIT warmup, and host activity affect absolute timings. The
comparison does not establish a page-load percentage or production capacity.
Use a matched deployment window to confirm the effect on user requests.

Both benchmark scripts use the test database helper. Set
`PAPERCLIP_TEST_POSTGRES_ADMIN_URL` to use a local PostgreSQL server; otherwise
they create and remove an embedded test database. The helper creates a unique
disposable database and removes it afterward. Benchmark setup and fixture
insertion are outside the timing samples.

---

<a name="source-doc-prompt-injection-prevention"></a>

## Prompt Injection Prevention

来源 `doc/prompt-injection-prevention.md`

<a name="source-doc-prompt-injection-prevention--prompt-injection-prevention"></a>

### Prompt Injection Prevention

Settings → Connections is always available. It contains Decision model, Prompt
Injection Prevention, and (when its experiment is enabled) Fast response.
Decision model settings are no longer duplicated in General settings.

A connection manager can choose a **shared OpenRouter API-key connection**,
optionally edit the model, enable model checks, and save. The default is
`openai/gpt-oss-safeguard-20b`. Use an OpenRouter API model ID without an extra
`openrouter/` prefix. Model suggestions are optional; a catalog outage does not
prevent manual entry. New companies and existing installations stay unconfigured
until explicitly saved. Clearing the selection does not delete the connection.
A missing/deleted selection can still be disabled or replaced.

The selected provider receives the complete secret-redacted tool result and a
fixed, versioned classification policy. API usage is paid and appears in Costs,
including company/project/agent/user attribution when applicable. Redaction
reduces credential exposure; operators should select a provider suitable for
their tool data. Scanned content, prompts, and model reasoning are not stored in
classifier accounting records.

At existing tool-result guards, a valid model verdict replaces the built-in
regex verdict. This allows benign source code or security-test examples that
resemble attacks. Unsafe verdicts retain `prompt_injection_blocked`. Turning off
model checks leaves built-in detection active. Missing authorization, budgets,
provider failures, invalid verdicts, or timeouts also use the original regex over
the complete original result. Local tool events/audit details record the selected
detector and bounded fallback reason. Successful model classification does not
provide a guarantee that all attacks will be detected.

If outbound redaction hides content that the existing tool return contract
would still deliver, model classification is unavailable for that result.
The guard records `input_redaction_mismatch` and scans the complete original
result with regex without dispatching or charging a model request. This prevents
instructions in secret-named fields of root strings or arrays from being
hidden behind a safe verdict, while preserving existing return values.

Each classification makes at most one provider request, with a 10-second deadline
that cancels the request. Client disconnects and existing active-run cancellation
signals also cancel classification; a stopped caller does not receive a regex
fallback result. Approved actions retain their own lifetime after the originating
run ends. The complete serialized request body, including policy, input, model,
and API options, must fit in 256 KiB; larger inputs use built-in detection without
truncating a prefix for the model. Output is capped at 4,096 tokens, including model reasoning. Caller
cancellation propagates after accounting settlement. Existing argument checks,
result return values, summary hashes, signatures, and ignored paths are unchanged.
A blocked tool result cannot undo a write already performed by the tool.

MCP resource contents that an agent reads through a named MCP gateway
(`resources/read`) pass the same guard as tool results, and the agent receives
the same redacted value a tool result would deliver. A blocked read returns
`prompt_injection_blocked` and is recorded in the audit log. A client disconnect
cancels the read's model check.

**Test model checks** uses two fixed samples (benign code and malicious
instructions) from saved settings. Both must receive correct model verdicts to
pass; fallback is a failed model test. Save edits before testing. The test is
charged and does not accept arbitrary content.

<a name="source-doc-prompt-injection-prevention--management-api"></a>

#### Management API

All paths start with `/api/companies/:companyId/prompt-injection-prevention`.
Company access and board identity are required. Configuration, model listing,
and tests require connection-management permission. Agents cannot manage this
service. GET returns null settings and empty choices to a board user without that
permission. No API returns credentials.

| Method | Suffix | Operation |
| --- | --- | --- |
| GET | (none) | Settings/defaults and eligible shared connections |
| PUT | (none) | Strict `{ enabled, connectionId, grantId, model }` settings |
| GET | `/models?connectionId=...` | Authorized cached OpenRouter suggestions |
| POST | `/test` | Empty object; two fixed sample classifications |

Identified users retain membership and credential audience restrictions. Agents
retain installation restrictions. Company sponsorship applies only to an
already-admitted gateway operation without a responsible user; a denied person
is never retried as a system caller. Runtime credentials always come from the
connection vault, never process environment fallback.

<a name="source-doc-prompt-injection-prevention--accounting-and-recovery"></a>

#### Accounting and recovery

`company_prompt_injection_prevention` retains selections after connection
removal. `prompt_injection_invocations` keeps archival attribution, policy/model,
verdict categories, bounded errors, token usage, provider request ID, and a link
to the cost event. It stores no scanned content. A provider request records its own reservation
from a best-effort budget observation. Shared manual-control admission fences
are released before network I/O; settlement uses an independent invocation
transaction without the company writer mutex. Financial changes leave durable
work for asynchronous threshold enforcement. Late receipts correct provisional
interrupted accounting without rerunning the classifier.

Charges use `usageKind: prompt_injection`, biller `openrouter`, and idempotency
key `prompt-injection:<invocation-id>`. Run correlation stays on the invocation;
these service costs have no heartbeat run receipt. Known provider rejection
releases the hold. Uncertain billing stays unpriced and retains its reservation
until billing reconciliation. Agent deletion cannot discard unresolved classifier
holds. Recovery marks invocations running for more than 120 seconds interrupted
without rerunning the request. This change adds no first-party Telemetry.

<a name="source-doc-prompt-injection-prevention--google-workspace-content"></a>

#### Google Workspace content

Email bodies, documents, files and calendar events returned by the built-in
Google Workspace connection are treated as untrusted. Before an agent receives
a Google result, Paperclip checks the whole result, including structured data,
text inside embedded file resources and error text from Google. If it finds
instructions aimed at the agent, such as "ignore previous instructions" or a
request to send credentials, it withholds the entire result and the agent gets a
`prompt_injection_blocked` error instead. One detector decides each result. By
default it is the built-in pattern detection. If the company has turned on model
checks, the selected model classifies the result, and a valid model verdict
replaces the pattern verdict: an unsafe verdict blocks the result, and a safe
verdict lets it through even if a pattern matched. When the model check cannot
give a valid verdict (for example a timeout, a provider failure, a missing
budget, a result too large for the model request, or redaction that would hide
delivered text from the model), the built-in patterns decide instead.

The check runs on every path that hands Google content to an agent: direct tool
calls, repeated calls that collect a long-running result, ask-first actions when
they run after approval (a later replay returns only the already-checked
result), board test calls, calls made from an MCP Apps view, and resource reads
through a named MCP gateway. Results larger than 1,000,000 bytes are rejected
without being delivered. Results too large for the model request (256 KiB) are
still checked in full by the built-in patterns.

The check does not guarantee that every attack is caught. Built-in patterns
cover a small set of common English phrasings; reworded, translated or
obfuscated instructions can pass. A model verdict can also be wrong, and a
safe model verdict is final even when a pattern matched. Text is checked as it appears in the result: base64-encoded file bytes and
images are not decoded or read. Blocking a result cannot undo a write the same
call already made. Not checked: tool names and descriptions that Google
publishes, prompt templates (`prompts/get`), questions Google asks a person
during a call, failure messages of long-running Google tasks (at most 500
characters), and MCP Apps view documents, which go to the browser rather than
to the agent. Arguments an agent sends to Google are not checked for injected
instructions.

---

<a name="source-doc-public-mcp"></a>

## Public Paperclip MCP connection

来源 `doc/public-mcp.md`

<a name="source-doc-public-mcp--public-paperclip-mcp-connection"></a>

### Public Paperclip MCP connection

The first-release implementation connects an external assistant **as a person**
to one explicitly selected company. It exposes first-party task operations and
keeps normal Paperclip authorization, scheduling, attribution, budgets and
approvals. The existing named agent gateways and native runner checks remain
separate. The accepted roadmap is in
[the implementation plan](PLANS.md#source-doc-plans-2026-09-30-paperclip-public-mcp-and-plugins).

<a name="source-doc-public-mcp--enable-an-instance"></a>

#### Enable an instance

Assistant connections are on for every authenticated instance with a public URL,
including Paperclip Cloud workspaces. There is no setting to turn on. Apply database
migrations with the normal instance upgrade workflow.

Use the instance's configured authentication public URL, or explicitly set:

```sh
PAPERCLIP_PUBLIC_URL=https://YOUR-PAPERCLIP-HOST
```

The retired `PAPERCLIP_PUBLIC_MCP_ENABLED` variable has no effect. The former
experimental `enablePublicMcp` setting is a compatibility key only: stored, patched
and Cloud-managed values are accepted but ignored, so an old "off" value cannot
disable discovery, sign-in, tools or event delivery. To stop an individual
assistant, revoke its connection. OpenAI Dot, Grok Bot and Muse agent connections
keep their own experimental settings.

The URL must be an origin without a path, credentials, query or fragment. HTTP
is allowed only for localhost/loopback development. Use authenticated deployment with real user accounts and company
memberships; local implicit board authority and agent/board API keys cannot
approve user OAuth connections. Configure `TRUST_PROXY` correctly at your edge.

The endpoint is `POST /mcp/paperclip`, using stateless Streamable HTTP with JSON
responses. GET/SSE sessions are unnecessary. Each invocation verifies its bearer
token again; normal API endpoints do not accept these OAuth tokens. Public
installation requires a reachable HTTPS deployment. Private self-hosted
instances require a directly reachable endpoint; no managed relay is included.

Unclaimed Cloud warm-standby instances return `503 workspace_unclaimed` for MCP
setup, discovery and protocol requests without reading the database. The event
poller also stays idle until the instance is claimed. After claim, both resume
without a restart and remain subject to normal authorization.

<a name="source-doc-public-mcp--start-from-connections"></a>

#### Start from Connections

Inside your organization, open **Connectors → Assistant Connection (MCP) → Set up**.
This connects an outside assistant to Paperclip using your human account; no agent
is selected or impersonated.

Click **Copy invitation** to copy the message and preview it in the shared animated
setup prompt, then paste it into your assistant. Client-specific instructions are
under **Set up manually**, in the icon-labeled tab bar. The invitation’s public
setup link contains an optional organization ID,
never a credential. It does not reveal the organization before sign-in or grant
access. Approval happens when the assistant starts its connection. The setup page
is server-rendered at `/mcp/setup`; `/mcp/setup.md` and `Accept: text/markdown`
provide the same version-aware instructions for assistants without browser access.

**Set up manually** contains commands for Codex, Claude Code, OpenCode, browser
connectors and headless clients. Browser clients may require adding a connector
in their settings; reading an invitation cannot install one. A running client may
need a restart or a fresh conversation to load its tools. Verify the organization
with `paperclip_connection` before doing work. Keep existing client configuration,
and use a distinct server name when another Paperclip instance is already present.

For OpenCode, merge the displayed `mcp.paperclip` entry into your project’s
`opencode.json`, run `opencode mcp auth paperclip` there, approve the organization,
then start `opencode web`. Restart an already-running OpenCode after authentication.
An assistant invoking authorization through a shell tool must keep the command
alive in a persistent terminal or background process and share its approval URL
immediately. OpenCode's callback deadline still applies: a URL from a timed-out
command cannot complete sign-in. Start a fresh request, or have the user run the
command in their own terminal if the host cannot preserve it across turns.

Never add upstream model keys to the MCP URL or config; the assistant’s model
connection is configured separately.

Consent names the client when available and shows its identifying URL with a site
icon. The first available organization is selected initially; requested write
access starts checked when the selected role permits it. Changing organization
or refetching does not undo a write-access opt-out. Nothing is authorized until
**Connect organization** is clicked. Organization creation stays outside consent.

Return to the same Connections entry to see your connected assistants, their
read/write access, and revoke access. The list refreshes after consent and only
shows your active grants for the selected organization. Each connection shows your
profile avatar and defaults to a name such as “Dotta’s Codex connection.” Revoked
connections disappear from the list; their audit records remain. The legacy
`/assistant-connections` URL remains available for account-wide management.

`GET /api/mcp/setup` returns `enabled: true` (kept for older clients), the
canonical endpoint, invitation URL and copyable invitation to
authenticated browser/Cloud users. It cannot grant
access, accepts no destination URL, never reflects forwarded hosts, and is not
available to agent keys, MCP bearer tokens, or implicit local authority.

<a name="source-doc-public-mcp--connect-an-assistant-directly"></a>

#### Connect an assistant directly

Once the instance is reachable, an existing team member can connect
without a store listing. For Codex CLI:

```sh
codex mcp add paperclip --url https://YOUR-PAPERCLIP-HOST/mcp/paperclip
codex mcp login paperclip --scopes paperclip:read,paperclip:write,paperclip:configure,offline_access
```

For Claude Code:

```sh
claude mcp add --transport http paperclip https://YOUR-PAPERCLIP-HOST/mcp/paperclip
```

Open Claude Code's `/mcp` menu and authenticate the Paperclip server. Both flows
open browser sign-in and consent: review the selected organization (or choose one for a direct instance connection) and review the write-access checkbox. It starts checked when the assistant requests
writes and your organization role allows them; uncheck it for read-only access. Read-only consent cannot delegate work.

Ask the assistant to identify the connected organization and list its agents, then ask
it to delegate a small task to an available agent. The returned task link is the
durable reference. In a later conversation, ask for that task's progress and
report. Configure the agent's provider credentials, execution environment and
budget in Paperclip before expecting it to run; the assistant connection does
not supply them. Revocation is available at `/assistant-connections`.

The optional [workflow packages](../integrations/assistant-plugins/README.md)
teach team review, delegation and result retrieval. Build them for the same
endpoint before installing locally. Public ChatGPT/Codex and Claude directory
installation requires the separate deployment and submission work below.

<a name="source-doc-public-mcp--headless-device-login-and-stdio-bridge"></a>

#### Headless device login and stdio bridge

With a CLI build that includes this feature:

```sh
paperclipai mcp login --device --url https://YOUR-PAPERCLIP-HOST/mcp/paperclip
paperclipai mcp proxy --url https://YOUR-PAPERCLIP-HOST/mcp/paperclip
```

Add `--company <organization UUID>` to login to restrict the consent choice.
Login prints a human verification URL and code. Open that URL, sign in, compare
the code, and approve or decline. The private device code and issued tokens stay
inside the CLI. Configure the second command as a local stdio MCP server in a host
without native device support. Do not copy tokens into chat or MCP configuration.

The CLI stores credentials separately under `$PAPERCLIP_HOME/mcp` (default
`~/.paperclip/mcp`), with a private directory and files, atomic replacement and a
cross-process refresh mutex. It forwards only to the exact bound resource and
rejects redirects. A failed write is never retried automatically because it may
already have completed. Revoke access from Connections when finished.

The device endpoint is `/mcp/oauth/device_authorization`, browser verification is
`/mcp-device`, and the token endpoint accepts the RFC 8628 device grant. Pending
requests have separately hashed codes, ten-minute expiry, five-second initial
polling, persistent backoff and atomic redemption. Shared database quotas bound
new requests. Consent uses the same company, role, scope, grant, audit and
revocation checks as browser OAuth. This is human authorization, not client
credentials or agent impersonation.

Tenant Cloud gateways forward setup and device protocol requests without browser
cookies. Browser approval remains authenticated. The central directory broker
does not advertise device or CIMD support until separately implemented.

<a name="source-doc-public-mcp--identity-and-consent"></a>

#### Identity and consent

- Protected-resource discovery: `/.well-known/oauth-protected-resource/mcp/paperclip`.
- Authorization-server discovery: `/.well-known/oauth-authorization-server`.
- Public-client registration: `/mcp/oauth/register`.
- Authorization, token and revocation endpoints: `/mcp/oauth/authorize`,
  `/mcp/oauth/token`, `/mcp/oauth/revoke`.
- Browser consent: `/mcp-connect/:requestId`.
- User connection management: `/assistant-connections`.

Consent identifies the registered client and its identifying origin. Client names are
self-reported; verify the receiving domain before approving an unexpected request.
The hosted organization chooser also identifies the original client and callback
origin before its tenant handoff.

An uncached remote client-metadata lookup consumes a database-backed admission receipt
before fetching: at most 60 attempts per instance and six per source per rolling
minute, shared by browser and device authorization across server replicas.
Receipts store only a source hash and expiry, and failed lookups or mismatched
redirects still consume the quota. Invalid resources and scopes are rejected
without fetching. The network request runs after the admission transaction
commits, so slow clients cannot hold its database lock. Reusing already-validated
metadata within its cache lifetime consumes no fetch capacity, so clients shared
by users behind one proxy do not charge the same lookup on every connection.

Client ID Metadata Documents (CIMD) and dynamic registration both support public
clients. CIMD uses an HTTPS client ID URL with an exact matching `client_id`,
required registered redirects, a 32 KiB response limit, a bounded cache, and
guarded DNS/HTTP fetching that rejects private networks and redirects. Supplied
names are not proof of a brand identity. Client documents can list capabilities
used with other servers; Paperclip retains only its implemented grants. Extra
capabilities such as Claude web’s JWT-bearer grant do not enable that grant here.
Verified native loopback callbacks may vary only their port; the exact authorized
callback remains bound to code redemption. Authorization responses include `iss`.
Resource metadata advertises resource scopes; refresh capability is advertised
in authorization-server metadata.

Dynamic registration uses public clients, exact registered HTTPS redirect URIs
(or HTTP loopback), authorization code flow, S256 PKCE and exact resource
binding to the endpoint. Authorization requests expire in ten minutes; codes
expire one minute after consent and are single-use. Access tokens expire in
fifteen minutes. `offline_access` issues a thirty-day rotating refresh token for
personal assistant connections. Dedicated Dot agent connections instead receive
rotating refresh tokens without an inactivity expiry: they stay connected until
revoked or their agent/operator loses access. Migration `0319_heavy_captain_midlands.sql`
removes the old expiry from valid, unused Dot refresh tokens on unrevoked grants.
Expired credentials remain expired.
Replaying a consumed refresh token still revokes its entire grant. Tokens and codes
are hashed at rest. `paperclip:read` is required; `paperclip:write` adds only task
work and attachment mutations on direct connections. The `paperclip:configure`
scope covers allowed configuration operations. One **Write all of your Paperclip
data** consent checkbox approves both requested mutation scopes. Scope expansion
requires a new consent flow; the directory broker retains its original operations.

Each grant records the person, client, company, resource and scopes. Membership
and company availability are rechecked at execution. Instance admin status does
not elevate a grant beyond that company's role. Consent/revocation require an
authenticated browser and the configured origin. Client registration does not
fetch redirect URLs or accept arbitrary tool destinations. Rate limiting at the
public edge is required in addition to the bounded per-process auth limiter.
Registration also has a database-enforced limit of 60 new clients per minute and
10,000 unconsented clients shared across replicas. Expired authorization requests
and never-consented clients older than one hour are collected during
registration. Clients with grants are retained, preserving their connections and
audit/mutation history.

Revocation blocks future calls; it does not cancel already delegated work or
undo in-flight mutations. Manage existing tasks and execution in Paperclip.
Audit records identify the human caller and connection/client for mutations.
OAuth credential bodies and redirect locations are redacted from HTTP logs.

<a name="source-doc-public-mcp--original-directory-tool-surface"></a>

#### Original directory tool surface

| Tool | Effect |
| --- | --- |
| `paperclip_connection` | Person, company, scopes, connection management link |
| `paperclip_list_agents` | Safe agent summary and availability |
| `paperclip_list_people` | Active human members: user ID, name and role (no email) |
| `paperclip_list_projects` | Safe project summary |
| `paperclip_search_tasks` | Bounded task search with offset pagination |
| `paperclip_read_task` | Current task plus recent comments/history |
| `paperclip_create_task` | Task for an agent, a person or no one; only an agent assignee is scheduled |
| `paperclip_add_comment` | Human feedback; may wake or queue work |
| `paperclip_list_deliverables` | Documents, attachments and work-product references |
| `paperclip_read_document` | Durable document body and current revision |
| `paperclip_pending_approvals` | Pending approvals and existing decision links |

`paperclip_create_task` takes at most one of `assigneeAgentId` and
`assigneeUserId`, the same fields as the REST issues API; passing both is a
validation error. An agent assignee is submitted to normal scheduling and may
start a run that spends the company's budget. A person (a `userId` from
`paperclip_list_people`) or no assignee creates a `todo` task without waking any
agent, so a connection from another Paperclip instance can file work without
spending the receiving company's budget. A person outside the company is
rejected by the normal REST assignment check, identically to an unknown user ID.

Every company-scoped call requires its explicit authorized company ID. The
server emits bounded projections without upstream credentials. Direct connections
can read the allowed operating configuration through the expanded tools below. URLs include the company's prefix so unrelated browser company
selection cannot redirect the user to a different team's approval interface.

Writes require a UUID `requestId`, unique per intended action. A durable receipt
is reserved before dispatch, keyed by person, company, operation and request ID (with the originating grant recorded for audit). Matching
retries, including after a new authorization grant, replay the recorded result; changed arguments are rejected. A concurrent
or unconfirmed result is reported as `outcome: unknown`. Inspect the task and
comments before another action; never retry with a new ID to force success.
A known HTTP rejection is recorded and replayed as `outcome: rejected`.

The REST bridge dispatches only paths constructed by the closed tool catalog,
with a request-local verified actor. Existing handlers enforce all domain checks
and own their transaction/scheduling semantics. Receipts do not turn existing
asynchronous scheduling into an exactly-once execution guarantee. Creating a
task is not proof that an agent started or finished it.

<a name="source-doc-public-mcp--hosted-onboarding-and-release-gates"></a>

#### Hosted onboarding and release gates

Create a hosted organization through Cloud before approving a connection.
Provisioning, mission/template selection,
model credentials, execution capacity and spending remain owned by Cloud.
Installing a plugin never provisions a company or starts paid agents.

This repository implements the instance-side connection and vendor packages.
The companion Cloud implementation supplies the stable public resource, an
account-to-stack OAuth broker, explicit organization selection and a return from
hosted organization creation. Its public connection screen resumes normal
sign-in, lists authorized organizations, reports provisioning/sleeping states,
and links to tenant setup for mission, templates, execution and spending.

The Cloud broker forwards the original PKCE challenge to tenant OAuth, validates
the resulting person, and wraps tenant credentials in encrypted tokens bound to
client, workspace and resource. Every call rechecks current Cloud membership and
verified routing; the tenant rechecks company permissions and revocation.
Cloud stores request metadata and code hashes, not raw tenant tokens. Unknown
mutation outcomes preserve the existing request-ID receipt contract.

Deploy both sides before hosted use. Cloud's tenant front door forwards only
exact discovery, OAuth protocol and MCP paths without minting human authority;
consent and management retain normal browser entry. The Cloud broker remains
opt-in and requires its own durable OAuth state and encryption key from the
provider secret store. Installing these source packages does not deploy an
endpoint, open signup, register a listing, or provision execution capacity.

Before release, exercise actual ChatGPT/Codex and Claude connections against a
staging HTTPS deployment, including client registration, consent, refresh,
revocation, reconnect, task delegation and retrieval from another conversation.
Prove scheduled execution on a controlled agent and the new-user Cloud return
journey. Local OAuth interoperability has been verified with Codex CLI 0.153.4
and Claude Code 2.1.245, using disposable Cloud/tenant fixtures. Protocol tests,
CLI login and local package validation do not replace these release gates.

External sessions acting as agents, task leases and third-party granted tools
remain the second/third releases; do not add generic executors to this public
catalog to implement them.

Registration also enforces shared source quotas (6 per minute and 30 unconsented
clients) using a resource-bound hash of the trusted request IP; raw addresses are
not stored. Configure trusted proxies correctly. Authorization starts atomically
remove expired requests and enforce 10 pending-consent requests per client and 1,000
instance-wide, independently of further client registrations. Existing grants
remain usable when anonymous registration or authorization is throttled.

<a name="source-doc-public-mcp--private-dot-original-token-authority"></a>

#### Private Dot original-token authority

`POST /mcp/runner/oauth/cloud-principal` is a machine-only Cloud-to-tenant
identity check for the existing `assistant-connections/client-use` boundary.
It is not an agent-facing REST/MCP tool, a consent endpoint, or a board-control
operation. Normal hostname, runtime-claim and unclaimed-standby checks run
before principal resolution. The route uses the same normally constructed Dot OAuth owner; an
absent owner or current namespace fails closed.

The caller needs an existing Cloud signature for the closed
`mcp-dot:principal` action and the original Dot access token. The existing
signature/nonce verifier applies, with at most a 60-second action lifetime.
The request ID binds a UUID and the SHA-256 digest of this ordered, UTF-8 JSON
field tuple:

```text
["paperclip-dot-original-principal-v1", "mcp-dot:principal", expectedInstanceId,
 canonicalVerifiedResource, upstreamClientId, selectingUserId,
 requestedCompanyId ?? null, accessToken]
```

This covers every accepted body field, independent of JSON property order.
The raw request is limited to 16 KiB; compressed bodies, invalid UTF-8, malformed
JSON and unknown fields are rejected. The resource must be the current origin's
`/mcp/runner`. The stack, claim, instance, origin and connector identity must
remain current before and after the OAuth call. OAuth authenticates the original
token once and retains its client, selected user, company, purpose, scope,
membership and feature checks. The reply contains only the checked user,
company, grant, client, resource and agent-purpose identity. It creates no board
actor, grant, agent binding or execution authority.

The original token and signed request remain credentials. Request/response
headers, bodies, raw buffers, query data and reflected errors must not enter
logs on accepted or refused paths. The application uses a closed log projection
for this reserved path, including malformed variants; operators must keep the
same restriction at proxies. The Cloud caller requires the already verified
current instance and HTTPS tenant route, refuses redirects, and checks the
bounded reply and current namespace again.

This private boundary does not advertise or enable a hosted Dot profile, grant
anonymous wake authority, or change Personal MCP. Hosted discovery, wake,
capability, operation, event, retry/reactivation and revocation lifecycles and
Muse integration remain separate requirements. A controlled local HTTP proof
does not establish durable Cloud server bootstrap or a deployed provider path.

<a name="source-doc-public-mcp--task-monitoring-with-mcp-events"></a>

#### Task monitoring with MCP Events

The same authenticated endpoint now supports MCP 2.0 (`2026-07-28`) alongside
legacy MCP. It advertises `events` through `server/discover` and implements
`events/list`, `events/subscribe`, and `events/unsubscribe`. MCP 2.0 requests
include matching `MCP-Protocol-Version`/`Mcp-Method` headers, per-request version
and client-capability metadata, and `Mcp-Name` for tool calls. Existing
initialize-based direct clients receive the same expanded tool catalog. The central
directory broker keeps its original ten-tool connection.

| Event | Required filters | Payload |
| --- | --- | --- |
| `paperclip.task.status_changed` | `companyId`, `taskId`; optional `statuses` | Task ID, status, company ID and task link |
| `paperclip.task.comment_created` | `companyId`, `taskId` | Task/company IDs, comment ID and task link |
| `paperclip.task.document_updated` | `companyId`, `taskId` | Task/company IDs, document key, revision and task link |

In an Events-capable ChatGPT Work Cloud chat or dot, ask, for example:
“Watch this task. When it finishes, read its report and tell me the result.”
The host supplies a callback URL and signing secret and owns refresh/unsubscribe.
Rescan the plugin's MCP server to discover the event catalog. Installing or
connecting alone does not start monitoring. Claude and other clients without
Events support can continue retrieving results through the read tools.

Callback and hosted-authority verification reserve durable capacity before any
remote request. Across replicas, at most 2 verifications per grant, 8 per company
and 32 per instance can run concurrently. Attempts are bounded to 30 per grant,
200 per company and 1,000 per instance per minute, including failed verification.
New monitors reserve subscription quota before verification; leases expire after
one minute. Network waits hold no database transaction, and expired, cancelled
or revoked requests cannot finalize a subscription.

Delivery uses a verified HTTPS callback, Standard Webhooks HMAC signatures,
public-address DNS pinning on every connection, and no redirects. Callback URLs,
current/previous signing keys and hosted authorization proofs are encrypted with
the existing instance secrets master key. Back up that key with the database.
Callback bodies contain bounded references, not comment/document text; clients
must read current authorized state before responding or taking an action.

Subscriptions last at most 24 hours (default), with a 30-second minimum. Hosted
subscriptions last at most five minutes and never outlive the broker access
proof: refresh the OAuth token before refreshing a subscription when necessary.
The tenant verifies that proof through the fixed `PAPERCLIP_CLOUD_API_ORIGIN`
broker before each delivery, checking current Cloud membership as well as local
company membership, grant revocation and task access. A compatible Cloud broker
must be deployed first for hosted Events. Direct connections to a Cloud tenant
without a broker authority proof cannot create event subscriptions.

Subscriptions and delivery receipts persist across restarts. Activity is scanned
without a moving timestamp high-water mark; unique receipts prevent duplicate
queue entries and concurrent workers claim deliveries atomically. Delivery is
at least once, with up to six attempts and exponential backoff. IDs stay stable
across retries while signatures receive fresh timestamps. HTTP 410 stops a
monitor; 413 and other permanent failures are not retried. Secret rotation signs
with both keys for five minutes. Expired subscriptions and their receipts are
removed on the next admission or after seven days; active quotas are 20 per
grant, 100 per company and 1,000 per instance. Unsubscribe frees the subscription and its receipts.

This release returns `cursor: null`: it does not offer protocol replay after an
expired/stopped subscription. Use task history and document tools to recover
missed changes. In-flight requests may finish during unsubscribe/revocation;
subsequent attempts recheck access. Events are data, and may be duplicated or
out of order. Do not post comments merely to acknowledge comments or documents,
which would risk a feedback loop. Approval decisions remain in Paperclip.

See [OpenAI's MCP Events guide](https://developers.openai.com/plugins/build/mcp-events)
for currently supported client surfaces. Actual staging ChatGPT subscription,
plugin rescan and event-triggered response are still deployment acceptance gates;
local protocol and paid model tests do not establish store/UI readiness.

<a name="source-doc-public-mcp--storybook-previews"></a>

#### Storybook previews

Run `pnpm storybook` and open the **Assistant connections** group. The stories
render the production consent and connection-management pages,
including read-only roles, loading, empty, unavailable, pending, revoked, and
failed-save states. Interactive stories verify organization-switch consent reset,
revocation, and settings rollback. All MCP actions use per-story in-memory
fixtures; no credentials are issued and no work is delegated.

The Cloud repository's `web` Storybook has **Assistant connections / Hosted
connection** for sign-in, organization selection, and the create-and-return
flow. OAuth redirects between the two services remain mocked in these previews.

<a name="source-doc-public-mcp--guided-assistant-walkthrough"></a>

##### Guided assistant walkthrough

Open **Assistant connections → Start here → Guided walkthrough** for a
presenter-led story about Alex connecting Acme Research. Each step explains
where Alex is, what to try, what happens next, and a question to discuss.
Next/Back and numbered chapters control the explanation independently of the
interactive product preview; Reset this screen restores that step’s fixture.
Each screen starts fresh, so sample state does not persist between chapters.

The Cloud walkthrough covers sign-in, choosing or creating an organization,
readiness, and the handoff. The Paperclip walkthrough covers
organization consent, example delegation and retrieval conversations, and
revocation. Assistant conversations are explicitly illustrative; product
screens use isolated service fixtures. No paid work or real OAuth runs here.

Local cross-links expect Paperclip Storybook on port 6106 and Cloud on 6107.
The default scripts use port 6006; launch these in separate terminals with
explicit overrides:

```sh
# From the Paperclip repository's ui/ directory:
pnpm exec storybook dev --port 6106 --config-dir storybook/.storybook --no-open

# From the paperclip-cloud repository's web/ directory:
npm run storybook -- --port 6107
```

When published elsewhere, open the companion Storybook separately. Each
walkthrough works independently. **Navigation check** is a separate interaction
story so the presentation itself never advances automatically.

<a name="source-doc-public-mcp--one-organization-from-cloud-through-consent"></a>

##### One organization from Cloud through consent

Cloud selects an organization once and sends its registry company ID as the
optional OAuth `company_id` parameter. Paperclip persists it as
`mcp_oauth_requests.requested_company_id`, filters the consent response to that
company, and rejects approval for any other company even if the user belongs to
both. It is a scope restriction, never a substitute for active membership or
explicit read/write consent. A deleted, archived, or inaccessible company cannot
fall back to another one. The UI shows the fixed organization and permissions,
with cancel/reconnect guidance if it is unavailable.

Direct instance requests without `company_id` retain their organization picker.
There is no separate “team” entity in this flow. Cloud’s organization maps to its
stack’s primary Paperclip company; the stack is hosting infrastructure. The hosted
walkthrough uses **Consent → Hosted organization**; direct selection, read-only,
and unavailable-organization variants remain separately inspectable.

Apply the additive nullable request-column migration before running this tenant
version, and deploy tenant support before the Cloud broker that sends the binding.
Existing direct requests and grants are unchanged.

<a name="source-doc-public-mcp--expanded-direct-assistant-tools"></a>

#### Expanded direct assistant tools

Direct instance connections expose 37 explicitly registered operations. The central
public directory broker retains its original ten tools and rejects expanded calls.
Sharing a setup link conveys no authority. Consent has one **Write all of your Paperclip data** checkbox,
checked by default for eligible roles. It approves the requested work and
configuration scopes together; unchecking it grants read-only access. Clients must
request `paperclip:configure` to configure agents, projects and skills. Existing
write connections do not acquire this scope, including after refresh; reconnect
with the expanded scopes to approve it.
Normal Paperclip permissions are required in addition to the connection scope.

- Work (`paperclip:write`): update, finish or block tasks; write Markdown documents;
  register or update deliverables; upload attachments. Assignment and status changes
  can schedule agents. Pending execution reviews must be decided in Paperclip.
- Configuration (`paperclip:configure`): edit existing agents, model/budget and
  existing connection bindings; edit instructions; create/update projects and choose
  accessible repositories; create/update organization skills and their files.
  Credentials, execution commands, policies and agent creation are excluded.
- Reads (`paperclip:read`): task/document history, agent instructions, skill files,
  accessible repository choices and attachment downloads. Native domain read
  permissions still apply. Revision IDs from reads are required for content edits.

`paperclip_search_api` describes the same allowlisted named operations and their
schemas. `paperclip_call_api` takes an operation identifier and validated arguments.
It cannot accept an arbitrary URL, REST path, credential or actor override. Both
interfaces share scope checks and mutation receipts. Reuse the same request UUID
and arguments after a timeout. An unknown result means execution is uncertain;
inspect current state or retry that identity instead of starting another action.

To attach a video, compute its byte size and SHA-256, then call
`paperclip_get_upload_url` with its task, filename, content type and request UUID.
PUT the exact bytes using the returned Content-Type. Success returns the saved
attachment immediately; **there is no completion call**. Recover a lost response
by repeating the upload or requesting its URL with the same identity. Conflicting
bytes are rejected. `paperclip_list_deliverables` includes attachments, documents
and work products; `paperclip_get_download_url` downloads one authorized attachment.
Replacing a binary deliverable uses a new attachment and updates its reference.

File URLs are ten-minute, transfer-specific credentials: keep them out of chat and
logs. Only their hashes are stored. Use host HTTP/file tools to send/receive bytes;
if unavailable, upload/download through the Paperclip task page manually. The server
never fetches a supplied remote URL or reads a supplied local path. Existing file
type and size limits apply (10 MB default). Grants, membership, organization
and write authority are checked again during transfer.
Revocation prevents future use, including of previously issued file URLs. Expired
pending storage is cleaned on subsequent transfer requests; completed attachments
remain durable. Cloud deployments also need the narrowly scoped transfer proxy.

Instruction edits require a managed instruction file with a current revision/hash.
The legacy `promptTemplate.legacy.md` entry has no version protection, so MCP
rejects edits to it with `MCP_LEGACY_INSTRUCTIONS_UNVERSIONED`. Migrate the legacy
prompt to a managed instruction file in Paperclip first; native runner behavior
is unchanged.

Client-side tool approval remains separate from OAuth consent. For example, a
noninteractive Codex invocation that forbids tool approvals may read successfully
but refuse a write. Approve the intended tool in the host rather than weakening
server permissions. The [qualification record](plans/2026-10-06-expanded-assistant-mcp-verification.md)
distinguishes paid model tests, actual-client proof and staging verification.

---

<a name="source-doc-remote-mcp-errors"></a>

## Remote MCP call errors

来源 `doc/remote-mcp-errors.md`

<a name="source-doc-remote-mcp-errors--remote-mcp-call-errors"></a>

### Remote MCP call errors

The tool gateway maps a top-level JSON-RPC error from a remote tool call or
context read to HTTP 502 with reason `remote_mcp_error`. It keeps the upstream
numeric code and the connection identifiers in error details.

When the upstream error has a non-empty string message, the gateway appends it
as `Upstream message (untrusted): ...`. This is provider content, not an
instruction or a Paperclip policy decision. The message uses the existing secret
redactors. The gateway also removes known credentials, sensitive request header and query values, and sensitive
argument values before it clips the provider message
to 1,000 characters. The shared submitted-value redactor checks percent-decoded
and Base64/Base64url-decoded spans against known secrets, including credentials
inside encoded prose, with at most three decoding layers. This covers mixed-case
and partial URL encoding without changing unrelated text. Control characters are removed. An absent or malformed
message keeps the generic fallback. The existing result-content prompt-injection
screen runs on the redacted, bounded text before it is returned or persisted.
Flagged text uses the generic fallback while keeping the upstream code and
remote error status. A blocked message writes a company-scoped `tool_gateway.call_failed`
audit event with guard findings and detector metadata, without the provider text.
The same configured classifier and regex fallback apply as
for successful results. Ordinary header and query values are preserved. Query
secret names combine the URL-vault and existing request redaction rules,
including code, state, nonce, session and mcp-session-id. Once a complete remote error arrives, its call timer stops; screening
uses the classifier's own deadline and cannot turn the received error into a
remote-call timeout.

Arbitrary upstream `error.data`, stacks, and raw response bodies are not returned.
The same safe message is used for caller errors and saved invocation failures.
HTTP and MCP caller envelopes omit the internal execution audit record.
This does not change approval, credential, retry, or connection health rules.
A tool result with `isError: true` still uses the normal result-content validation
path. Previously saved generic messages cannot recover discarded provider text.
